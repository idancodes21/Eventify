import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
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

    const purchasedTickets = await prisma.purchasedTicket.findMany({
      where: {
        ticketOrder: {
          userId: session.user.id,
          status: "CONFIRMED",
        },
      },
      include: {
        ticketOrder: {
          include: {
            ticket: {
              include: {
                event: {
                  select: {
                    id: true,
                    title: true,
                    slug: true,
                    bannerUrl: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const tickets = purchasedTickets.map((purchasedTicket) => ({
      id: purchasedTicket.id,
      ticketCode: purchasedTicket.ticketCode,
      qrCode: purchasedTicket.qrCode,
      checkedIn: purchasedTicket.checkedIn,
      checkedInAt: purchasedTicket.checkedInAt,
      purchasedAt: purchasedTicket.createdAt,

      ticketOrderId: purchasedTicket.ticketOrderId,

      ticket: {
        id: purchasedTicket.ticketOrder.ticket.id,
        name: purchasedTicket.ticketOrder.ticket.name,
        description: purchasedTicket.ticketOrder.ticket.description,
        price: Number(purchasedTicket.ticketOrder.ticket.price),
      },

      event: {
        id: purchasedTicket.ticketOrder.ticket.event.id,
        title: purchasedTicket.ticketOrder.ticket.event.title,
        slug: purchasedTicket.ticketOrder.ticket.event.slug,
        bannerUrl:
          purchasedTicket.ticketOrder.ticket.event.bannerUrl,
      },

      quantity: purchasedTicket.ticketOrder.quantity,
      orderTotal: Number(
        purchasedTicket.ticketOrder.totalAmount,
      ),
    }));

    return NextResponse.json({
      success: true,
      tickets,
    });
  } catch (error) {
    console.error("My tickets error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load your tickets.",
      },
      { status: 500 },
    );
  }
}