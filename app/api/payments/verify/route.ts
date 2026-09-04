import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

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

    const body = await request.json();

    const reference = body.reference;

    if (!reference || typeof reference !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "Payment reference is required.",
        },
        { status: 400 },
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        reference,
        userId: session.user.id,
      },
      include: {
        items: {
          include: {
            ticket: true,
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

    if (order.status === "CONFIRMED") {
      return NextResponse.json({
        success: true,
        message: "Payment already verified.",
        order: {
          id: order.id,
          reference: order.reference,
          status: order.status,
        },
      });
    }

    if (!order.paymentTransaction) {
      return NextResponse.json(
        {
          success: false,
          error: "Payment transaction not found.",
        },
        { status: 404 },
      );
    }

    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(
        reference,
      )}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      },
    );

    const paystackData = await paystackResponse.json();

    if (!paystackResponse.ok || !paystackData.status) {
      console.error("Paystack verification failed:", paystackData);

      return NextResponse.json(
        {
          success: false,
          error: paystackData.message ?? "Unable to verify payment.",
        },
        { status: 400 },
      );
    }

    const transaction = paystackData.data;

    if (transaction.reference !== order.reference) {
      return NextResponse.json(
        {
          success: false,
          error: "Payment reference mismatch.",
        },
        { status: 400 },
      );
    }
    const expectedAmount = order.totalAmount.mul(100).toNumber();

    if (transaction.amount !== expectedAmount) {
      console.error("Payment amount mismatch:", {
        expected: expectedAmount,
        received: transaction.amount,
      });

      return NextResponse.json(
        {
          success: false,
          error: "Payment amount does not match the order.",
        },
        { status: 400 },
      );
    }

    if (transaction.status !== "success") {
      await prisma.paymentTransaction.update({
        where: {
          id: order.paymentTransaction.id,
        },
        data: {
          status: "FAILED",
          paymentMetadata: transaction,
        },
      });

      return NextResponse.json(
        {
          success: false,
          error: "Payment was not successful.",
          paymentStatus: transaction.status,
        },
        { status: 400 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const currentOrder = await tx.order.findUnique({
        where: {
          id: order.id,
        },
        include: {
          items: {
            include: {
              ticket: true,
            },
          },
          paymentTransaction: true,
        },
      });

      if (!currentOrder) {
        throw new Error("Order no longer exists.");
      }

      if (currentOrder.status === "CONFIRMED") {
        return {
          order: currentOrder,
          ticketOrderIds: [],
        };
      }

      for (const item of currentOrder.items) {
        const ticket = await tx.ticket.findUnique({
          where: {
            id: item.ticketId,
          },
        });

        if (!ticket) {
          throw new Error(
            `Ticket ${item.ticketId} no longer exists.`,
          );
        }

        const available =
          ticket.quantity - ticket.quantitySold;

        if (item.quantity > available) {
          throw new Error(
            `Not enough ${ticket.name} tickets remaining.`,
          );
        }
      }

      for (const item of currentOrder.items) {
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

      const ticketOrderIds: string[] = [];

      for (const item of currentOrder.items) {
        const ticketOrder = await tx.ticketOrder.create({
          data: {
            userId: currentOrder.userId,
            ticketId: item.ticketId,
            quantity: item.quantity,
            totalAmount: item.subtotal,
            status: "CONFIRMED",
          },
        });

        ticketOrderIds.push(ticketOrder.id);

        for (let i = 0; i < item.quantity; i++) {
          await tx.purchasedTicket.create({
            data: {
              ticketOrderId: ticketOrder.id,
              ticketCode: `EVT-${crypto.randomUUID()}`,
            },
          });
        }
      }

      await tx.paymentTransaction.update({
        where: {
          id: currentOrder.paymentTransaction!.id,
        },
        data: {
          status: "SUCCESS",
          paidAt: transaction.paid_at
            ? new Date(transaction.paid_at)
            : new Date(),
          paymentMetadata: transaction,
        },
      });

      const confirmedOrder = await tx.order.update({
        where: {
          id: currentOrder.id,
        },
        data: {
          status: "CONFIRMED",
        },
        include: {
          items: {
            include: {
              ticket: true,
            },
          },
        },
      });

      return {
        order: confirmedOrder,
        ticketOrderIds,
      };
    });

    const confirmedOrder = result.order;

    const purchasedTickets =
      result.ticketOrderIds.length > 0
        ? await prisma.purchasedTicket.findMany({
            where: {
              ticketOrderId: {
                in: result.ticketOrderIds,
              },
            },
            include: {
              ticketOrder: {
                include: {
                  ticket: true,
                },
              },
            },
            orderBy: {
              createdAt: "asc",
            },
          })
        : [];

    let payoutResult = null;

    try {
      const payoutResponse = await fetch(
        `${process.env.NEXT_PUBLIC_APP_URL}/api/payments/payout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderId: confirmedOrder.id,
          }),
        },
      );

      payoutResult = await payoutResponse.json();

      if (!payoutResponse.ok || !payoutResult.success) {
        console.error(
          "Organizer payout failed:",
          payoutResult,
        );
      }
    } catch (payoutError) {
      console.error(
        "Organizer payout request failed:",
        payoutError,
      );
    }

    return NextResponse.json({
      success: true,

      message: "Payment verified successfully.",

      order: {
        id: confirmedOrder.id,
        reference: confirmedOrder.reference,
        status: confirmedOrder.status,
        totalAmount: Number(
          confirmedOrder.totalAmount,
        ),

        items: confirmedOrder.items.map((item) => ({
          id: item.id,
          ticketId: item.ticketId,
          ticketName: item.ticket.name,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          subtotal: Number(item.subtotal),
        })),
      },

      purchasedTickets: purchasedTickets.map(
        (ticket) => ({
          id: ticket.id,
          ticketCode: ticket.ticketCode,
          qrCode: ticket.qrCode,
          checkedIn: ticket.checkedIn,
          checkedInAt: ticket.checkedInAt,
          ticketOrderId: ticket.ticketOrderId,
          ticketName:
            ticket.ticketOrder.ticket.name,
        }),
      ),
    });
  } catch (error) {
    console.error(
      "Payment verification error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to verify payment.",
      },
      { status: 500 },
    );
  }
}