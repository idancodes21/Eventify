import BannerForm from "./BannerForm";
import { prisma } from "@/lib/prisma";

interface BannerPageProps {
  params: Promise<{
    eventId: string;
  }>;
}

export default async function BannerPage({
  params,
}: BannerPageProps) {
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
    return <div>Event not found.</div>;
  }

  return (
    <BannerForm
      eventId={event.id}
      title={event.title}
      location={event.venue.name}
      session={event.sessions[0]}
    />
  );
}