import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CalendarDays, MapPin } from "lucide-react";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDay, formatMonth, formatTime } from "@/lib/formatDate";
import PrintTicketButton from "@/components/tickets/PrintTicketButton";

interface TicketDetailPageProps {
  params: Promise<{
    ticketId: string;
  }>;
}

export default async function TicketDetailPage({
  params,
}: TicketDetailPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { ticketId } = await params;

  // Ownership check lives in the query: someone else's ticket is simply "not found".
  const purchasedTicket = await prisma.purchasedTicket.findFirst({
    where: {
      id: ticketId,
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
                  title: true,
                  slug: true,
                  bannerUrl: true,
                  venue: true,
                  sessions: {
                    orderBy: { startDate: "asc" },
                    take: 1,
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!purchasedTicket) {
    notFound();
  }

  const { ticket } = purchasedTicket.ticketOrder;
  const { event } = ticket;
  const firstSession = event.sessions[0];
  const startIso = firstSession?.startDate.toISOString();

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/my-tickets"
          className="text-sm text-slate-500 hover:text-slate-900 print:hidden"
        >
          ← Back to my tickets
        </Link>

        <article className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="relative h-56 w-full bg-slate-100">
            {event.bannerUrl ? (
              <Image
                src={event.bannerUrl}
                alt={event.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No event image
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  {ticket.name}
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                  {event.title}
                </h1>
              </div>

              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                  purchasedTicket.checkedIn
                    ? "bg-slate-100 text-slate-500"
                    : "bg-green-50 text-green-600"
                }`}
              >
                {purchasedTicket.checkedIn ? "Checked in" : "Valid"}
              </span>
            </div>

            <div className="mt-6 space-y-3 text-sm text-slate-600">
              {startIso && (
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 shrink-0" />
                  {formatMonth(startIso)} {formatDay(startIso)} ·{" "}
                  {formatTime(startIso)}
                </div>
              )}

              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0" />
                {event.venue.name}, {event.venue.address}, {event.venue.city}
              </div>
            </div>

            <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
              <p className="text-xs font-medium text-slate-400">Ticket code</p>
              <p className="mt-1 break-all font-mono text-base font-semibold text-slate-900">
                {purchasedTicket.ticketCode}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Show this code at the entrance.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 print:hidden">
              <p className="text-xs text-slate-400">
                Purchased{" "}
                {purchasedTicket.createdAt.toLocaleDateString("en-GB")}
              </p>

              <div className="flex gap-3">
                <PrintTicketButton />
                <Link
                  href={`/events/${event.slug}`}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  View event
                </Link>
              </div>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
