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

    if (order.status !== "CONFIRMED") {
      return NextResponse.json(
        {
          success: false,
          error: "This order has not been confirmed.",
        },
        { status: 400 },
      );
    }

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

    if (order.items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Order has no items.",
        },
        { status: 400 },
      );
    }

    const eventIds = new Set(
      order.items.map((item) => item.ticket.event.id),
    );

    if (eventIds.size !== 1) {
      return NextResponse.json(
        {
          success: false,
          error: "An order must belong to a single event.",
        },
        { status: 400 },
      );
    }

    const event = order.items[0].ticket.event;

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
    const existingPayout = await prisma.payout.findFirst({
      where: {
        eventId: event.id,
        userId: organizerId,
        transferReference: `PAYOUT-${order.reference}`,
      },
    });

    if (existingPayout) {
      return NextResponse.json({
        success: true,
        message: "Payout already exists.",
        payout: {
          id: existingPayout.id,
          amount: Number(existingPayout.amount),
          status: existingPayout.status,
          transferReference: existingPayout.transferReference,
        },
      });
    }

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
          error:
            "The event organizer has not connected a payout account.",
        },
        { status: 400 },
      );
    }

    const totalAmount = Number(order.totalAmount);

    const commissionRate = 0.1;
    const commission = totalAmount * commissionRate;
    const organizerAmount = totalAmount - commission;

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

    const transferReference = `PAYOUT-${order.reference}`;

    const payout = await prisma.payout.create({
      data: {
        userId: organizerId,
        eventId: event.id,
        amount: organizerAmount,
        currency: "NGN",
        provider: "PAYSTACK",
        transferReference,
        status: "PENDING",
        metadata: {
          orderId: order.id,
          orderReference: order.reference,
          commission,
          commissionRate,
        },
      },
    });

    const paystackResponse = await fetch(
      "https://api.paystack.co/transfer",
      {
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
          reference: transferReference,
        }),
      },
    );

    const paystackData = await paystackResponse.json();

    if (!paystackResponse.ok || !paystackData.status) {
      console.error(
        "Paystack payout failed:",
        paystackData,
      );

      await prisma.payout.update({
        where: {
          id: payout.id,
        },
        data: {
          status: "FAILED",
          metadata: {
            orderId: order.id,
            orderReference: order.reference,
            commission,
            commissionRate,
            paystackResponse: paystackData,
          },
        },
      });

      return NextResponse.json(
        {
          success: false,
          error:
            paystackData.message ??
            "Unable to initiate organizer payout.",
        },
        { status: 400 },
      );
    }

    const transfer = paystackData.data;

    const updatedPayout = await prisma.payout.update({
      where: {
        id: payout.id,
      },
      data: {
        providerTransferId: transfer.transfer_code,
        status:
          transfer.status === "success"
            ? "SUCCESS"
            : "PENDING",
        paidAt:
          transfer.status === "success"
            ? new Date()
            : null,
        metadata: {
          orderId: order.id,
          orderReference: order.reference,
          commission,
          commissionRate,
          paystackResponse: transfer,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Organizer payout initiated successfully.",
      payout: {
        id: updatedPayout.id,
        amount: organizerAmount,
        commission,
        transferCode: transfer.transfer_code,
        reference: transfer.reference,
        status: updatedPayout.status,
      },
    });
  } catch (error) {
    console.error("Host payout error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to initiate host payout.",
      },
      { status: 500 },
    );
  }
}