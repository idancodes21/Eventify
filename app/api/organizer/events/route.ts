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

    const events = await prisma.event.findMany({
      where: {
        organizerId: session.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        venue: true,

        sessions: {
          orderBy: {
            startDate: "asc",
          },
          take: 1,
        },

        tickets: {
          select: {
            id: true,
            name: true,
            price: true,
            quantity: true,
            quantitySold: true,
          },
        },
      },
    });

    const formattedEvents = events.map((event) => {
      const totalTickets = event.tickets.reduce(
        (total, ticket) => total + ticket.quantity,
        0,
      );

      const ticketsSold = event.tickets.reduce(
        (total, ticket) => total + ticket.quantitySold,
        0,
      );

      const revenue = event.tickets.reduce(
        (total, ticket) => total + Number(ticket.price) * ticket.quantitySold,
        0,
      );

      return {
        id: event.id,
        title: event.title,
        slug: event.slug,
        bannerUrl: event.bannerUrl,

        status: event.status,
        isPublic: event.isPublic,

        venue: event.venue
          ? {
              name: event.venue.name,
              city: event.venue.city,
              state: event.venue.state,
            }
          : null,

        session: event.sessions[0]
          ? {
              startDate: event.sessions[0].startDate,
              endDate: event.sessions[0].endDate,
            }
          : null,

        totalTickets,
        ticketsSold,
        ticketsRemaining: Math.max(totalTickets - ticketsSold, 0),

        revenue,
      };
    });

    return NextResponse.json({
      success: true,
      events: formattedEvents,
    });
  } catch (error) {
    console.error("Organizer events error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load your events.",
      },
      { status: 500 },
    );
  }
}
