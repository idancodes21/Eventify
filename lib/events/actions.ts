"use server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import {
  eventEditSchema,
  type EventEditFormValues,
} from "@/lib/eventEditSchema";


export async function createEventDraft(values: EventEditFormValues) {
  try {
    const session = await auth();

    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        error: "You must be logged in to create an event.",
      };
    }

    const parsed = eventEditSchema.safeParse(values);

    if (!parsed.success) {
      return {
        success: false,
        error: "Please check your event details and try again.",
      };
    }

    const data = parsed.data;

    const venue = await prisma.venue.create({
      data: {
        name: data.location.name,
        address: data.location.address,
        city: data.location.city,
        state: data.location.state,
        country: data.location.country,
        latitude: data.location.latitude,
        longitude: data.location.longitude,
      },
    });

    const slug = `${data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now()}`;

    const event = await prisma.event.create({
      data: {
        title: data.title,
        slug,
        description: data.description,

        organizerId: userId,
        venueId: venue.id,
        categoryId: data.categoryId,

        status: "DRAFT",
        isPublic: true,
      },
    });

    await prisma.session.createMany({
      data: data.sessions.map((session) => {
        const startDateTime = new Date(
          `${session.startDate}T${session.startTime}`,
        );

        const endDateTime = session.endTime
          ? new Date(`${session.startDate}T${session.endTime}`)
          : startDateTime;

        return {
          eventId: event.id,
          startDate: startDateTime,
          endDate: endDateTime,
        };
      }),
    });

    return {
      success: true,
      eventId: event.id,
    };
  } catch (error) {
    console.error("Create event draft error:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to create your event. Please try again.",
    };
  }  
}


// Ticketing action
