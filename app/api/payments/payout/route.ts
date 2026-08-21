import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

interface PayoutRequest {
  orderId: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PayoutRequest;

    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          error: "Order ID is required.",
        },
        { status: 400 },
      );
    }

    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        user: true,

        items: {
          include: {
            ticket: {
              include: {
                event: {
                  include: {
                    organizer: true,
                  },
                },
              },
            },
          },
        },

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

    /*
     * Only completed/confirmed orders can be paid out.
     */
    if (order.status !== "CONFIRMED") {
      return NextResponse.json(
        {
          success: false,
          error: "This order has not been confirmed.",
        },
        { status: 400 },
      );
    }

    /*
     * Make sure the payment itself was successful.
     */
    if (
      !order.paymentTransaction ||
      order.paymentTransaction.status !== "SUCCESS"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Payment has not been completed.",
        },
        { status: 400 },
      );
    }

    /*
     * For now, make sure all items belong to the
     * same event.
     */
    const eventIds = new Set(order.items.map((item) => item.ticket.event.id));

    if (eventIds.size !== 1) {
      return NextResponse.json(
        {
          success: false,
          error: "An order must belong to a single event.",
        },
        { status: 400 },
      );
    }

    const event = order.items[0]?.ticket.event;

    if (!event) {
      return NextResponse.json(
        {
          success: false,
          error: "Event information could not be found.",
        },
        { status: 404 },
      );
    }

    /*
     * The event organizer is the person who receives
     * the payout.
     */
    const organizerId = event.organizerId;

    if (!organizerId) {
      return NextResponse.json(
        {
          success: false,
          error: "This event does not have an organizer.",
        },
        { status: 400 },
      );
    }

    /*
     * Get the organizer's connected Paystack account.
     */
    const paymentAccount = await prisma.paymentAccount.findUnique({
      where: {
        userId_provider: {
          userId: organizerId,
          provider: "PAYSTACK",
        },
      },
    });

    if (
      !paymentAccount ||
      paymentAccount.status !== "CONNECTED" ||
      !paymentAccount.providerAccountId
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "The event organizer has not connected a payout account.",
        },
        { status: 400 },
      );
    }

    /*
     * Prevent accidental duplicate payouts.
     *
     * Later we'll make this even stronger by storing
     * a dedicated payout/transfer record.
     */
    const existingTransfer = order.paymentTransaction.paymentMetadata;
    const existingPayout =
      existingTransfer &&
      typeof existingTransfer === "object" &&
      "payout" in existingTransfer
        ? (existingTransfer as { payout?: { transfer_code?: string } }).payout
        : undefined;

    if (existingPayout?.transfer_code) {
      return NextResponse.json({
        success: true,
        message: "Payout has already been initiated.",
        transferCode: existingPayout.transfer_code,
      });
    }

    /*
     * EVENTIFY'S COMMISSION
     *
     * For now 10%.
     */
    const totalAmount = Number(order.totalAmount);

    const commissionRate = 0.1;

    const commission = totalAmount * commissionRate;

    const organizerAmount = totalAmount - commission;

    /*
     * Paystack expects the amount in kobo.
     */
    const amountInKobo = Math.round(organizerAmount * 100);

    if (amountInKobo <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid payout amount.",
        },
        { status: 400 },
      );
    }

    /*
     * Initiate Paystack transfer.
     */
    const paystackResponse = await fetch("https://api.paystack.co/transfer", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source: "balance",
        amount: amountInKobo,
        recipient: paymentAccount.providerAccountId,
        reason: `Eventify payout for order ${order.reference}`,
        reference: `PAYOUT-${order.reference}`,
      }),
    });

    const paystackData = await paystackResponse.json();

    if (!paystackResponse.ok || !paystackData.status) {
      console.error("Paystack payout failed:", paystackData);

      return NextResponse.json(
        {
          success: false,
          error: paystackData.message ?? "Unable to initiate host payout.",
        },
        { status: 400 },
      );
    }

    const transfer = paystackData.data;

    /*
     * Save transfer information in the existing
     * payment metadata for now.
     */
    await prisma.paymentTransaction.update({
      where: {
        id: order.paymentTransaction.id,
      },
      data: {
        paymentMetadata: {
          ...(typeof existingTransfer === "object" && existingTransfer !== null
            ? existingTransfer
            : {}),

          payout: {
            transfer_code: transfer.transfer_code,
            transfer_reference: transfer.reference,
            amount: organizerAmount,
            commission,
            status: transfer.status,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      payout: {
        transferCode: transfer.transfer_code,
        reference: transfer.reference,
        amount: organizerAmount,
        commission,
        status: transfer.status,
      },
    });
  } catch (error) {
    console.error("Host payout error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to initiate host payout.",
      },
      { status: 500 },
    );
  }
}
