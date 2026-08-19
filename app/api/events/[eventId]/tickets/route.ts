import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{
    eventId: string;
  }>;
}

interface TicketSelection {
  ticketId: string;
  quantity: number;
}

export async function POST(
  request: Request,
  { params }: RouteContext,
) {
  try {
    const { eventId } = await params;

    const body = await request.json();

    const tickets = body.tickets as TicketSelection[];

    if (!Array.isArray(tickets) || tickets.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No tickets selected.",
        },
        { status: 400 },
      );
    }

    for (const item of tickets) {
      if (
        typeof item.ticketId !== "string" ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid ticket selection.",
          },
          { status: 400 },
        );
      }
    }

    const event = await prisma.event.findUnique({
      where: {
        id: eventId,
      },
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        {
          success: false,
          error: "Event not found.",
        },
        { status: 404 },
      );
    }

    if (event.status !== "PUBLISHED") {
      return NextResponse.json(
        {
          success: false,
          error: "This event is not available for purchase.",
        },
        { status: 400 },
      );
    }

    const ticketIds = tickets.map((ticket) => ticket.ticketId);

    const dbTickets = await prisma.ticket.findMany({
      where: {
        id: {
          in: ticketIds,
        },
        eventId,
      },
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
          quantity: true,
          quantitySold: true,
          salesStart: true,
          salesEnd: true,
        },
    });

    if (dbTickets.length !== tickets.length) {
      return NextResponse.json(
        {
          success: false,
          error: "One or more selected tickets are invalid.",
        },
        { status: 400 },
      );
    }

    const now = new Date();

    const selectedTickets = [];

    for (const selection of tickets) {
      const ticket = dbTickets.find(
        (item) => item.id === selection.ticketId,
      );

      if (!ticket) {
        return NextResponse.json(
          {
            success: false,
            error: "Ticket not found.",
          },
          { status: 404 },
        );
      }

      const available = Math.max(
        ticket.quantity - ticket.quantitySold,
        0,
      );

      if (selection.quantity > available) {
        return NextResponse.json(
          {
            success: false,
            error: `${ticket.name} only has ${available} ticket${
              available === 1 ? "" : "s"
            } remaining.`,
          },
          { status: 409 },
        );
      }

      if (ticket.salesStart && now < ticket.salesStart) {
        return NextResponse.json(
          {
            success: false,
            error: `${ticket.name} sales have not started yet.`,
          },
          { status: 400 },
        );
      }

      if (ticket.salesEnd && now > ticket.salesEnd) {
        return NextResponse.json(
          {
            success: false,
            error: `${ticket.name} ticket sales have ended.`,
          },
          { status: 400 },
        );
      }

      const price = Number(ticket.price);

      selectedTickets.push({
        id: ticket.id,
        name: ticket.name,
        description: ticket.description,
        price,
        quantity: selection.quantity,
        subtotal: price * selection.quantity,
        available,
      });
    }

    const total = selectedTickets.reduce(
      (sum, ticket) => sum + ticket.subtotal,
      0,
    );

    return NextResponse.json({
      success: true,
      event: {
        id: event.id,
        slug: event.slug,
        title: event.title,
      },
      tickets: selectedTickets,
      total,
    });
  } catch (error) {
    console.error("Ticket validation error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to validate tickets.",
      },
      { status: 500 },
    );
  }
}