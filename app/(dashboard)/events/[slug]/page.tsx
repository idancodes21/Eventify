import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import EventDetails from "@/components/EventDetails";

interface EventPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function EventPage({
  params,
}: EventPageProps) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: {
      slug,
      status: "PUBLISHED",
      isPublic: true,
    },
    include: {
      venue: true,

      organizer: {
        select: {
          firstName: true,
          lastName: true,
          avatarUrl: true,
        },
      },

      category: {
        select: {
          name: true,
          icon: true,
        },
      },

      sessions: {
        orderBy: {
          startDate: "asc",
        },
      },

      tickets: {
        orderBy: {
          price: "asc",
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
      },

      tags: {
        include: {
          tag: true,
        },
      },
    },
  });

  if (!event) {
    notFound();
  }

  const firstSession = event.sessions[0];

  const serializedEvent = {
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.description,
    bannerUrl: event.bannerUrl,
    type: event.type,

    venue: event.venue
      ? {
          name: event.venue.name,
          address: event.venue.address,
          city: event.venue.city,
          state: event.venue.state,
          country: event.venue.country,
          latitude: event.venue.latitude
            ? Number(event.venue.latitude)
            : null,
          longitude: event.venue.longitude
            ? Number(event.venue.longitude)
            : null,
          googleMapsUrl: event.venue.googleMapsUrl,
        }
      : null,

    organizer: {
      firstName: event.organizer.firstName,
      lastName: event.organizer.lastName,
      avatarUrl: event.organizer.avatarUrl,
    },

    category: event.category,

    session: firstSession
      ? {
          startDate: firstSession.startDate.toISOString(),
          endDate: firstSession.endDate.toISOString(),
        }
      : null,

    tickets: event.tickets.map((ticket) => ({
      id: ticket.id,
      name: ticket.name,
      description: ticket.description,
      price: Number(ticket.price),
      quantity: ticket.quantity,
      quantitySold: ticket.quantitySold,
      salesStart: ticket.salesStart?.toISOString() ?? null,
      salesEnd: ticket.salesEnd?.toISOString() ?? null,
    })),

    tags: event.tags.map((eventTag) => eventTag.tag.name),
  };

  const session = await auth();

  const savedEvent = session?.user?.id
    ? await prisma.savedEvent.findUnique({
        where: {
          userId_eventId: { userId: session.user.id, eventId: event.id },
        },
        select: { eventId: true },
      })
    : null;

  return (
    <EventDetails event={serializedEvent} isInterested={savedEvent !== null} />
  );
}