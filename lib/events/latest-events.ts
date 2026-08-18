import { prisma } from "@/lib/prisma";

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
    include: {
      category: {
        select: {
          name: true,
          icon: true,
        },
      },
      venue: {
        select: {
          name: true,
          city: true,
        },
      },
      sessions: {
        orderBy: {
          startDate: "asc",
        },
        take: 1,
        select: {
          startDate: true,
          endDate: true,
        },
      },
      tickets: {
        orderBy: {
          price: "asc",
        },
        take: 1,
        select: {
          price: true,
        },
      },
    },
  });

  return events.map((event) => ({
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.description,
    bannerUrl: event.bannerUrl ?? "/events/event1.jpg",
    capacity: event.capacity ?? 0,
    status: event.status,
    category: event.category,
    venue: event.venue,
    nextSession: event.sessions[0]
      ? {
          startDate: event.sessions[0].startDate.toISOString(),
          endDate: event.sessions[0].endDate.toISOString(),
        }
      : null,
    startingPrice: event.tickets[0]
      ? Number(event.tickets[0].price)
      : event.type === "FREE"
        ? 0
        : null,
    interestedCount: 0,
  }));
}