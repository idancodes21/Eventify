"use server";

import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  ticketingSubmitSchema,
  type TicketingFormValues,
} from "@/lib/ticketingSchema";
import { auth } from "@/auth";


export async function saveEventTickets(
  eventId: string,
  values: TicketingFormValues,
) {
  try {
    const session = await auth();

    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        error: "You must be logged in.",
      };
    }

    const parsed = ticketingSubmitSchema.safeParse(values);

    if (!parsed.success) {
      return {
        success: false,
        error: "Please check your ticket details.",
      };
    }

    const data = parsed.data;

    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        organizerId: userId,
      },
      select: {
        id: true,
      },
    });

    if (!event) {
      return {
        success: false,
        error: "Event not found.",
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.event.update({
        where: {
          id: eventId,
        },
        data: {
          type: data.eventType === "free" ? "FREE" : "TICKETED",
        },
      });

      await tx.ticket.deleteMany({
        where: {
          eventId,
        },
      });

      await tx.ticket.createMany({
        data: data.tickets.map((ticket) => ({
          eventId,
          name: ticket.name.trim(),

          price:
            data.eventType === "free"
              ? new Prisma.Decimal(0)
              : new Prisma.Decimal(ticket.price),

          quantity: data.eventType === "free" ? 0 : ticket.quantity,
          quantitySold: 0,
        })),
      });
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Save event tickets error:", error);

    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to save tickets.",
    };
  }
}