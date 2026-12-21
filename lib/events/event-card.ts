import type { EventStatus } from "@/lib/generated/prisma/enums";

export const eventCardInclude = {
  category: { select: { name: true, icon: true } },
  venue: { select: { name: true, city: true } },
  sessions: {
    orderBy: { startDate: "asc" },
    take: 1,
    select: { startDate: true, endDate: true },
  },
  tickets: {
    orderBy: { price: "asc" },
    take: 1,
    select: { price: true },
  },
  _count: { select: { savedBy: true } },
} as const;

interface EventCardSource {
  id: string;
  slug: string;
  title: string;
  description: string;
  bannerUrl: string | null;
  capacity: number | null;
  status: EventStatus;
  type: string;
  category: { name: string; icon: string | null };
  venue: { name: string; city: string };
  sessions: { startDate: Date; endDate: Date }[];
  tickets: { price: unknown }[];
  _count: { savedBy: number };
}

export function toEventCardData(event: EventCardSource) {
  const firstSession = event.sessions[0];
  const cheapestTicket = event.tickets[0];

  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.description,
    bannerUrl: event.bannerUrl ?? "/events/event1.jpg",
    capacity: event.capacity ?? 0,
    status: event.status,
    category: event.category,
    venue: event.venue,
    nextSession: firstSession
      ? {
          startDate: firstSession.startDate.toISOString(),
          endDate: firstSession.endDate.toISOString(),
        }
      : null,
    startingPrice: cheapestTicket
      ? Number(cheapestTicket.price)
      : event.type === "FREE"
        ? 0
        : null,
    interestedCount: event._count.savedBy,
  };
}
