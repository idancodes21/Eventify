import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const signature = request.headers.get("x-paystack-signature");

    if (!signature) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing Paystack signature.",
        },
        { status: 401 },
      );
    }

    const body = await request.text();

    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      console.error("PAYSTACK_SECRET_KEY is not configured.");

      return NextResponse.json(
        {
          success: false,
          error: "Payment configuration error.",
        },
        { status: 500 },
      );
    }

    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secretKey),
      {
        name: "HMAC",
        hash: "SHA-512",
      },
      false,
      ["sign"],
    );

    const signatureBuffer = await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(body),
    );

    const generatedSignature = Array.from(new Uint8Array(signatureBuffer))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    if (generatedSignature !== signature) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid Paystack signature.",
        },
        { status: 401 },
      );
    }

    const event = JSON.parse(body);

    if (event.event !== "charge.success") {
      return NextResponse.json({
        success: true,
        message: "Event ignored.",
      });
    }

    const payment = event.data;

    const reference = payment.reference;

    if (!reference) {
      return NextResponse.json(
        {
          success: false,
          error: "Payment reference is missing.",
        },
        { status: 400 },
      );
    }

    const paymentTransaction = await prisma.paymentTransaction.findUnique({
      where: {
        transactionReference: reference,
      },
      include: {
        order: {
          include: {
            items: true,
          },
        },
      },
    });

    if (!paymentTransaction) {
      console.error("Payment transaction not found:", reference);

      return NextResponse.json(
        {
          success: false,
          error: "Payment transaction not found.",
        },
        { status: 404 },
      );
    }

    if (
      paymentTransaction.status === "SUCCESS" &&
      paymentTransaction.order.status === "CONFIRMED"
    ) {
      return NextResponse.json({
        success: true,
        message: "Payment already processed.",
      });
    }

    const expectedAmount = Number(paymentTransaction.amount);
    const paidAmount = Number(payment.amount) / 100;

    if (expectedAmount !== paidAmount) {
      console.error("Payment amount mismatch:", {
        reference,
        expectedAmount,
        paidAmount,
      });

      return NextResponse.json(
        {
          success: false,
          error: "Payment amount mismatch.",
        },
        { status: 400 },
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.paymentTransaction.update({
        where: {
          id: paymentTransaction.id,
        },
        data: {
          status: "SUCCESS",
          paidAt: payment.paid_at ? new Date(payment.paid_at) : new Date(),

          paymentMetadata: {
            ...(paymentTransaction.paymentMetadata &&
            typeof paymentTransaction.paymentMetadata === "object"
              ? paymentTransaction.paymentMetadata
              : {}),
            webhook: payment,
          },
        },
      });

      await tx.order.update({
        where: {
          id: paymentTransaction.order.id,
        },
        data: {
          status: "CONFIRMED",
        },
      });

      for (const item of paymentTransaction.order.items) {
        await tx.ticket.update({
          where: {
            id: item.ticketId,
          },
          data: {
            quantitySold: {
              increment: item.quantity,
            },
          },
        });
      }
    });

    console.log(`Payment confirmed successfully: ${reference}`);

    return NextResponse.json({
      success: true,
      message: "Payment processed successfully.",
    });
  } catch (error) {
    console.error("Paystack webhook error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Webhook processing failed.",
      },
      { status: 500 },
    );
  }
}
