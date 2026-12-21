import { prisma } from "@/lib/prisma";
import { eventCardInclude, toEventCardData } from "@/lib/events/event-card";

/** Which of these events has the user marked as interesting? */
export async function getInterestedEventIds(
  userId: string,
  eventIds: string[],
): Promise<Set<string>> {
  if (eventIds.length === 0) return new Set();

  const rows = await prisma.savedEvent.findMany({
    where: { userId, eventId: { in: eventIds } },
    select: { eventId: true },
  });

  return new Set(rows.map((row) => row.eventId));
}

/** Every public event the user is interested in, newest first. */
export async function getInterestedEvents(userId: string) {
  const rows = await prisma.savedEvent.findMany({
    where: {
      userId,
      event: { status: "PUBLISHED", isPublic: true },
    },
    orderBy: { createdAt: "desc" },
    include: { event: { include: eventCardInclude } },
  });

  return rows.map((row) => toEventCardData(row.event));
}
