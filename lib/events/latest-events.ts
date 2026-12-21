import { prisma } from "@/lib/prisma";
import { eventCardInclude, toEventCardData } from "@/lib/events/event-card";

export async function getLatestEvents() {
  const events = await prisma.event.findMany({
    where: {
      status: "PUBLISHED",
      isPublic: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 6,
    include: eventCardInclude,
  });

  return events.map(toEventCardData);
}
