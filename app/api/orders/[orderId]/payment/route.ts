import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

interface PaymentRouteProps {
  params: Promise<{
    orderId: string;
  }>;
}

export async function POST(
  request: Request,
  { params }: PaymentRouteProps,
) {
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

    const { orderId } = await params;

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          error: "Order ID is required.",
        },
        { status: 400 },
      );
    }

    // Find the order belonging to the current user
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: session.user.id,
      },
      include: {
        paymentTransaction: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          error: "Order not found.",
        },
        { status: 404 },
      );
    }

    // Don't allow payment for an already completed order
    if (order.status === "CONFIRMED") {
      return NextResponse.json(
        {
          success: false,
          error: "This order has already been paid.",
        },
        { status: 400 },
      );
    }

    /*
     * If Paystack initialization has already happened,
     * reuse the existing payment instead of creating
     * another transaction.
     */
    if (order.paymentTransaction) {
      const metadata = order.paymentTransaction.paymentMetadata;

      if (
        metadata &&
        typeof metadata === "object" &&
        "authorization_url" in metadata
      ) {
        return NextResponse.json({
          success: true,
          authorizationUrl: metadata.authorization_url,
          reference:
            order.paymentTransaction.transactionReference,
        });
      }
    }

    /*
     * Paystack expects the amount in the smallest
     * currency unit.
     *
     * ₦5,000 -> 500,000 kobo
     */
    const amountInKobo = order.totalAmount
      .mul(100)
      .toFixed(0);

    const reference = order.reference;

    /*
     * Get the customer's email from the authenticated user.
     */
    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!user?.email) {
      return NextResponse.json(
        {
          success: false,
          error: "Your account does not have an email address.",
        },
        { status: 400 },
      );
    }

    /*
     * Initialize transaction with Paystack.
     */
    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: user.email,
          amount: amountInKobo,
          currency: "NGN",
          reference,

          callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/events/payment/callback`,

          metadata: {
            orderId: order.id,
            userId: user.id,
            custom_fields: [
              {
                display_name: "Customer",
                variable_name: "customer",
                value: `${user.firstName} ${user.lastName}`,
              },
              {
                display_name: "Order Reference",
                variable_name: "order_reference",
                value: order.reference,
              },
            ],
          },
        }),
      },
    );

    const paystackData = await paystackResponse.json();

    if (!paystackResponse.ok || !paystackData.status) {
      console.error("Paystack initialization failed:", paystackData);

      return NextResponse.json(
        {
          success: false,
          error:
            paystackData.message ??
            "Unable to initialize payment.",
        },
        { status: 400 },
      );
    }

    const {
      authorization_url,
      access_code,
      reference: paystackReference,
    } = paystackData.data;

    /*
     * Store the payment transaction in our database.
     */
    const paymentTransaction =
      await prisma.paymentTransaction.create({
        data: {
          orderId: order.id,
          provider: "PAYSTACK",
          transactionReference: paystackReference,
          amount: order.totalAmount,
          currency: "NGN",
          status: "PENDING",

          paymentMetadata: {
            authorization_url,
            access_code,
          },
        },
      });

    return NextResponse.json({
      success: true,
      authorizationUrl: authorization_url,
      accessCode: access_code,
      reference:
        paymentTransaction.transactionReference,
    });
  } catch (error) {
    console.error("Payment initialization error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to initialize payment.",
      },
      { status: 500 },
    );
  }
}