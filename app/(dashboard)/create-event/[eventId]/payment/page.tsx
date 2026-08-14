import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import PaymentSetupForm from "@/components/PaymentSetupForm";

interface PaymentPageProps {
  params: Promise<{
    eventId: string;
  }>;
}

export default async function PaymentPage({
  params,
}: PaymentPageProps) {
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

  const formattedDate = session
    ? new Date(session.startDate).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <PaymentSetupForm
      eventId={event.id}
      title={event.title}
      location={event.venue.address}
      date={formattedDate}
      eventType={event.type}
    />
  );
}