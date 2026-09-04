import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

import PurchasedTicketCard from "@/components/tickets/PurchasedTicketCard";

export default async function MyTicketsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const purchasedTickets = await prisma.purchasedTicket.findMany({
    where: {
      ticketOrder: {
        userId: session.user.id,
        status: "CONFIRMED",
      },
    },
    include: {
      ticketOrder: {
        include: {
          ticket: {
            include: {
              event: {
                select: {
                  id: true,
                  title: true,
                  slug: true,
                  bannerUrl: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const tickets = purchasedTickets.map((purchasedTicket) => ({
    id: purchasedTicket.id,
    ticketCode: purchasedTicket.ticketCode,
    qrCode: purchasedTicket.qrCode,
    checkedIn: purchasedTicket.checkedIn,
    purchasedAt: purchasedTicket.createdAt.toISOString(),

    ticket: {
      id: purchasedTicket.ticketOrder.ticket.id,
      name: purchasedTicket.ticketOrder.ticket.name,
      description: purchasedTicket.ticketOrder.ticket.description,
      price: Number(purchasedTicket.ticketOrder.ticket.price),
    },

    event: {
      id: purchasedTicket.ticketOrder.ticket.event.id,
      title: purchasedTicket.ticketOrder.ticket.event.title,
      slug: purchasedTicket.ticketOrder.ticket.event.slug,
      bannerUrl: purchasedTicket.ticketOrder.ticket.event.bannerUrl,
    },

    quantity: purchasedTicket.ticketOrder.quantity,
    orderTotal: Number(purchasedTicket.ticketOrder.totalAmount),
  }));

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            My Tickets
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View and manage the tickets you have purchased.
          </p>
        </div>

        {/* Empty state */}
        {tickets.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              No tickets yet
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Tickets you purchase will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {tickets.map((ticket) => (
              <PurchasedTicketCard
                key={ticket.id}
                ticket={ticket}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}