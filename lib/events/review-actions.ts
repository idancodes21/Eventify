"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function saveEventForLater(eventId: string) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        error: "You must be logged in.",
      };
    }

    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        organizerId: session.user.id,
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!event) {
      return {
        success: false,
        error: "Event not found.",
      };
    }

    if (event.status === "PUBLISHED") {
      return {
        success: false,
        error: "This event has already been published.",
      };
    }

    await prisma.event.update({
      where: {
        id: eventId,
      },
      data: {
        status: "DRAFT",
      },
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Save event error:", error);

    return {
      success: false,
      error: "Failed to save event.",
    };
  }
}

export async function publishEvent(eventId: string) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        error: "You must be logged in.",
      };
    }

    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        organizerId: session.user.id,
      },
      include: {
        venue: true,
        sessions: true,
        tickets: true,
      },
    });

    if (!event) {
      return {
        success: false,
        error: "Event not found.",
      };
    }

    if (event.status === "PUBLISHED") {
      return {
        success: false,
        error: "This event is already published.",
      };
    }

    // Basic event validation

    if (!event.title.trim()) {
      return {
        success: false,
        error: "Please add an event title.",
      };
    }

    if (!event.description.trim()) {
      return {
        success: false,
        error: "Please add an event description.",
      };
    }

    if (!event.bannerUrl) {
      return {
        success: false,
        error: "Please upload an event banner.",
      };
    }

    if (!event.venue) {
      return {
        success: false,
        error: "Please add an event location.",
      };
    }

    if (event.sessions.length === 0) {
      return {
        success: false,
        error: "Please add an event date and time.",
      };
    }

    // Ticket validation

    if (event.type === "TICKETED") {
      if (event.tickets.length === 0) {
        return {
          success: false,
          error: "Please add at least one ticket.",
        };
      }

      const invalidTicket = event.tickets.some(
        (ticket) =>
          !ticket.name.trim() ||
          Number(ticket.price) < 0,
      );

      if (invalidTicket) {
        return {
          success: false,
          error: "Please check your ticket information.",
        };
      }

      // Paystack validation

      const paystackAccount =
        await prisma.paymentAccount.findUnique({
          where: {
            userId_provider: {
              userId: session.user.id,
              provider: "PAYSTACK",
            },
          },
          select: {
            status: true,
          },
        });

      if (paystackAccount?.status !== "CONNECTED") {
        return {
          success: false,
          error:
            "You must connect your Paystack account before publishing a ticketed event.",
        };
      }
    }

    // Publish

    await prisma.event.update({
      where: {
        id: eventId,
      },
      data: {
        status: "PUBLISHED",
      },
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Publish event error:", error);

    return {
      success: false,
      error: "Failed to publish event.",
    };
  }
}