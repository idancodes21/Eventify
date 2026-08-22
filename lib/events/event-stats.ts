import { prisma } from "@/lib/prisma";

export async function getEventStats(
  eventId: string,
  organizerId: string,
) {
  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      organizerId,
    },
    include: {
      tickets: true,
    },
  });

  if (!event) {
    return null;
  }

  const orders = await prisma.order.findMany({
    where: {
      status: "CONFIRMED",
      items: {
        some: {
          ticket: {
            eventId,
          },
        },
      },
    },
    include: {
      items: {
        include: {
          ticket: true,
        },
      },
    },
  });

  const totalTickets = event.tickets.reduce(
    (total, ticket) => total + ticket.quantity,
    0,
  );

  const ticketsSold = event.tickets.reduce(
    (total, ticket) => total + ticket.quantitySold,
    0,
  );

  const ticketsRemaining = totalTickets - ticketsSold;

  const revenue = orders.reduce((total, order) => {
    return (
      total +
      order.items.reduce((orderTotal, item) => {
        if (item.ticket.eventId !== eventId) {
          return orderTotal;
        }

        return orderTotal + Number(item.subtotal);
      }, 0)
    );
  }, 0);

  const ticketStats = event.tickets.map((ticket) => ({
    id: ticket.id,
    name: ticket.name,
    price: Number(ticket.price),
    quantity: ticket.quantity,
    quantitySold: ticket.quantitySold,
    remaining: ticket.quantity - ticket.quantitySold,
    revenue: ticket.quantitySold * Number(ticket.price),
  }));

  return {
    event: {
      id: event.id,
      title: event.title,
      bannerUrl: event.bannerUrl,
      status: event.status,
      capacity: event.capacity,
    },

    stats: {
      totalTickets,
      ticketsSold,
      ticketsRemaining,
      revenue,
      totalOrders: orders.length,
    },

    tickets: ticketStats,
  };
}