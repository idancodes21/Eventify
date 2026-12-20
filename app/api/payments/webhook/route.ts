import { NextResponse } from "next/server";

import { fulfillOrder } from "@/lib/payments/fulfill-order";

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

    const result = await fulfillOrder({
      reference,
      paidAt: payment.paid_at,
      metadata: payment,
      amountInKobo: payment.amount,
    });

    if (result.status === "not_found") {
      console.error("Payment transaction not found:", reference);

      return NextResponse.json(
        { success: false, error: "Payment transaction not found." },
        { status: 404 },
      );
    }

    if (result.status === "amount_mismatch") {
      console.error("Payment amount mismatch:", { reference, ...result });

      return NextResponse.json(
        { success: false, error: "Payment amount does not match the order." },
        { status: 400 },
      );
    }

    if (result.status === "already_processed") {
      return NextResponse.json({
        success: true,
        message: "Payment already processed.",
      });
    }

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
