import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

interface OrderItemInput {
  ticketId: string;
  quantity: number;
}

interface CreateOrderRequest {
  eventId: string;
  items: OrderItemInput[];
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

    const body = (await request.json()) as CreateOrderRequest;

    const { eventId, items } = body;

    // Basic request validation
    if (!eventId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid order data.",
        },
        { status: 400 },
      );
    }

    // Validate quantities
    for (const item of items) {
      if (
        !item.ticketId ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid ticket quantity.",
          },
          { status: 400 },
        );
      }
    }

    // Fetch the tickets from the database.
    // We deliberately do NOT trust ticket prices from the client.
    const tickets = await prisma.ticket.findMany({
      where: {
        id: {
          in: items.map((item) => item.ticketId),
        },
        eventId,
      },
    });

    // Make sure every requested ticket actually exists
    if (tickets.length !== items.length) {
      return NextResponse.json(
        {
          success: false,
          error: "One or more selected tickets are invalid.",
        },
        { status: 400 },
      );
    }

    const orderItems = [];

    let totalAmount = 0;

    for (const item of items) {
      const ticket = tickets.find(
        (ticket) => ticket.id === item.ticketId,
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

      const availableQuantity =
        ticket.quantity - ticket.quantitySold;

      if (item.quantity > availableQuantity) {
        return NextResponse.json(
          {
            success: false,
            error: `${ticket.name} does not have enough tickets available.`,
          },
          { status: 409 },
        );
      }

      const unitPrice = Number(ticket.price);
      const subtotal = unitPrice * item.quantity;

      totalAmount += subtotal;

      orderItems.push({
        ticketId: ticket.id,
        quantity: item.quantity,
        unitPrice: ticket.price,
        subtotal,
      });
    }

    // Generate a payment reference.
    const reference = `EVT-${crypto.randomUUID()}`;

    // Create the order and its items together.
    const order = await prisma.order.create({
      data: {
        userId: session.user.id,
        totalAmount,
        status: "PENDING",
        reference,

        items: {
          create: orderItems,
        },
      },

      include: {
        items: {
          include: {
            ticket: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        order: {
          id: order.id,
          reference: order.reference,
          totalAmount: Number(order.totalAmount),
          status: order.status,
          items: order.items.map((item) => ({
            id: item.id,
            ticketId: item.ticketId,
            ticketName: item.ticket.name,
            quantity: item.quantity,
            unitPrice: Number(item.unitPrice),
            subtotal: Number(item.subtotal),
          })),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create order error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to create order.",
      },
      { status: 500 },
    );
  }
}