import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Ticket,
  TrendingUp,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { getEventStats } from "@/lib/events/event-stats";
import { notFound, redirect } from "next/navigation";

interface ManageEventPageProps {
  params: Promise<{
    eventId: string;
  }>;
}

export default async function ManageEventPage({
  params,
}: ManageEventPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { eventId } = await params;

  const data = await getEventStats(
    eventId,
    session.user.id,
  );

  if (!data) {
    notFound();
  }

  const { event, stats, tickets } = data;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Back */}
        <Link
         href="/my-events"
          className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Events
        </Link>

        {/* Header */}
        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">
                {event.title}
              </h1>

              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                {event.status}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                Event management
              </div>

              <Link
                href={`/my-events/${event.id}`}
                className="font-medium text-slate-700 hover:underline"
              >
                View public event
              </Link>
            </div>
          </div>

          <Link
            href={`/my-events/${event.id}/stats`}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <TrendingUp className="h-4 w-4" />
            View detailed stats
          </Link>
        </div>

        {/* Overview cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Ticket className="h-5 w-5" />}
            label="Total tickets"
            value={stats.totalTickets.toLocaleString()}
          />

          <StatCard
            icon={<Users className="h-5 w-5" />}
            label="Tickets sold"
            value={stats.ticketsSold.toLocaleString()}
          />

          <StatCard
            icon={<Ticket className="h-5 w-5" />}
            label="Tickets remaining"
            value={stats.ticketsRemaining.toLocaleString()}
          />

          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Revenue"
            value={`₦${stats.revenue.toLocaleString("en-NG")}`}
          />
        </div>

        {/* Ticket overview */}
        <section className="mt-8 rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Ticket types
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Monitor ticket sales and availability for this event.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {tickets.map((ticket) => {
              const percentage =
                ticket.quantity > 0
                  ? Math.min(
                      (ticket.quantitySold / ticket.quantity) *
                        100,
                      100,
                    )
                  : 0;

              return (
                <div
                  key={ticket.id}
                  className="p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {ticket.name}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        ₦{ticket.price.toLocaleString("en-NG")} per ticket
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="font-semibold text-slate-900">
                        {ticket.quantitySold} /{" "}
                        {ticket.quantity}
                      </p>

                      <p className="text-xs text-slate-500">
                        {ticket.remaining} remaining
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-green-600"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                    <div className="mt-2 flex justify-between text-xs text-slate-500">
                      <span>
                        {Math.round(percentage)}% sold
                      </span>

                      <span>
                        ₦{ticket.revenue.toLocaleString("en-NG")} revenue
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick actions */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <ActionCard
            href={`/dashboard/events/${event.id}/stats`}
            title="Sales analytics"
            description="View sales and revenue performance."
            icon={<TrendingUp className="h-5 w-5" />}
          />

          <ActionCard
            href={`/dashboard/events/${event.id}/attendees`}
            title="Attendees"
            description="View people who purchased tickets."
            icon={<Users className="h-5 w-5" />}
          />

          <ActionCard
            href={`/dashboard/events/${event.id}/tickets`}
            title="Manage tickets"
            description="Create and manage ticket types."
            icon={<Ticket className="h-5 w-5" />}
          />
        </section>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2 text-slate-500">
        {icon}

        <span className="text-sm">
          {label}
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function ActionCard({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
        {icon}
      </div>

      <h3 className="mt-4 font-semibold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        {description}
      </p>
    </Link>
  );
}