import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import TicketingForm from "@/components/TicketingForm";

interface TicketingPageProps {
  params: Promise<{
    eventId: string;
  }>;
}

export default async function TicketingPage({
  params,
}: TicketingPageProps) {
  const { eventId } = await params;

  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
    include: {
      venue: true,
      sessions: {
        orderBy: {
          startDate: "asc",
        },
        take: 1,
      },
    },
  });

  if (!event) {
    notFound();
  }

  const session = event.sessions[0];

  const formattedTime = session
    ? new Date(session.startDate).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <TicketingForm
      eventId={event.id}
      title={event.title}
      location={event.venue.address}
      time={formattedTime}
    />
  );
}