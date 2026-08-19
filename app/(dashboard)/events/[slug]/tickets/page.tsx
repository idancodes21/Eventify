import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import TicketSelection from "@/components/TicketSelection";

interface TicketsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function TicketsPage({
  params,
}: TicketsPageProps) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: {
      slug,
      status: "PUBLISHED",
    },
    include: {
      venue: true,
      sessions: {
        orderBy: {
          startDate: "asc",
        },
        take: 1,
      },
      tickets: {
        orderBy: {
          price: "asc",
        },
      },
    },
  });

  if (!event) {
    notFound();
  }

  if (event.type !== "TICKETED") {
    notFound();
  }

  const session = event.sessions[0] ?? null;

  const tickets = event.tickets.map((ticket) => ({
    id: ticket.id,
    name: ticket.name,
    description: ticket.description,
    price: Number(ticket.price),
    quantity: ticket.quantity,
    quantitySold: ticket.quantitySold,
  }));

  return (
    <TicketSelection
      event={{
        id: event.id,
        slug: event.slug,
        title: event.title,
        bannerUrl: event.bannerUrl,
        venue: event.venue
          ? {
              name: event.venue.name,
              city: event.venue.city,
              address: event.venue.address,
            }
          : null,
        session: session
          ? {
              startDate: session.startDate.toISOString(),
              endDate: session.endDate.toISOString(),
            }
          : null,
      }}
      tickets={tickets}
    />
  );
}