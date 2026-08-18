import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import ReviewEvent from "@/components/ReviewEvent";

interface ReviewPageProps {
  params: Promise<{
    eventId: string;
  }>;
}

export default async function ReviewPage({
  params,
}: ReviewPageProps) {
  const { eventId } = await params;

  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      organizerId: session.user.id,
    },
    include: {
      organizer: true,
      venue: true,
      category: true,
      sessions: {
        orderBy: {
          startDate: "asc",
        },
      },
      tickets: {
        orderBy: {
          price: "asc",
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

  const venue = event.venue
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
      }
    : null;

  const sessionData = event.sessions[0];

  const formattedDate = sessionData
    ? new Date(sessionData.startDate).toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date not set";

  const formattedStartTime = sessionData
    ? new Date(sessionData.startDate).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  const formattedEndTime = sessionData
    ? new Date(sessionData.endDate).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  return (
    <ReviewEvent
      eventId={event.id}
      title={event.title}
      description={event.description}
      bannerUrl={event.bannerUrl}
      date={formattedDate}
      time={
        formattedStartTime && formattedEndTime
          ? `${formattedStartTime} - ${formattedEndTime}`
          : "Time not set"
      }
      venue={venue}
      organizer={event.organizer}
      eventType={event.type}
      tickets={event.tickets.map((ticket) => ({
        id: ticket.id,
        name: ticket.name,
        price: ticket.price.toString(),
      }))}
      status={event.status}
    />
  );
}