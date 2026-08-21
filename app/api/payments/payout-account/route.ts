import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

interface PayoutAccountRequest {
  accountNumber: string;
  bankCode: string;
}

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          error: "You must be logged in.",
        },
        { status: 401 },
      );
    }

    const body = (await request.json()) as PayoutAccountRequest;

    const accountNumber = body.accountNumber?.trim();
    const bankCode = body.bankCode?.trim();

    if (!accountNumber || !bankCode) {
      return NextResponse.json(
        {
          success: false,
          error: "Account number and bank code are required.",
        },
        { status: 400 },
      );
    }

    if (!/^\d{10}$/.test(accountNumber)) {
      return NextResponse.json(
        {
          success: false,
          error: "Account number must be 10 digits.",
        },
        { status: 400 },
      );
    }

    /*
     * Check whether the user already has
     * a Paystack payout account.
     */
    const existingAccount = await prisma.paymentAccount.findUnique({
      where: {
        userId_provider: {
          userId: session.user.id,
          provider: "PAYSTACK",
        },
      },
    });

    if (
      existingAccount?.providerAccountId &&
      existingAccount.status === "CONNECTED"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "You already have an active payout account.",
        },
        { status: 409 },
      );
    }

    /*
     * Get the authenticated user's details.
     */
    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        firstName: true,
        lastName: true,
        email: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "User account not found.",
        },
        { status: 404 },
      );
    }

    /*
     * Create a Paystack transfer recipient.
     */
    const paystackResponse = await fetch(
      "https://api.paystack.co/transferrecipient",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "nuban",
          name: `${user.firstName} ${user.lastName}`,
          account_number: accountNumber,
          bank_code: bankCode,
          currency: "NGN",
          email: user.email,
        }),
      },
    );

    const paystackData = await paystackResponse.json();

    if (!paystackResponse.ok || !paystackData.status) {
      console.error(
        "Paystack recipient creation failed:",
        paystackData,
      );

      return NextResponse.json(
        {
          success: false,
          error:
            paystackData.message ??
            "Unable to create payout account.",
        },
        { status: 400 },
      );
    }

    const recipientCode = paystackData.data.recipient_code;

    /*
     * Save the Paystack recipient code.
     */
    const paymentAccount = await prisma.paymentAccount.upsert({
      where: {
        userId_provider: {
          userId: session.user.id,
          provider: "PAYSTACK",
        },
      },
      update: {
        providerAccountId: recipientCode,
        status: "CONNECTED",
      },
      create: {
        userId: session.user.id,
        provider: "PAYSTACK",
        providerAccountId: recipientCode,
        status: "CONNECTED",
      },
    });

    return NextResponse.json({
      success: true,
      account: {
        id: paymentAccount.id,
        provider: paymentAccount.provider,
        status: paymentAccount.status,
      },
    });
  } catch (error) {
    console.error("Payout account error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to setup payout account.",
      },
      { status: 500 },
    );
  }
}