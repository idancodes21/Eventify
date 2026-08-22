"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  MapPin,
  Plus,
  Ticket,
  TrendingUp,
} from "lucide-react";

interface OrganizerEvent {
  id: string;
  title: string;
  slug: string;
  bannerUrl: string | null;
  status: string;
  isPublic: boolean;

  venue: {
    name: string;
    city: string;
    state: string;
  } | null;

  session: {
    startDate: string;
    endDate: string;
  } | null;

  totalTickets: number;
  ticketsSold: number;
  ticketsRemaining: number;
  revenue: number;
}

export default function OrganizerEventsPage() {
  const [events, setEvents] = useState<OrganizerEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadEvents() {
      try {
        const response = await fetch("/api/organizer/events", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error ?? "Unable to load your events.",
          );
        }

        setEvents(data.events);
      } catch (error) {
        console.error("Organizer events error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load your events.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, []);

  function formatDate(date: string | null) {
    if (!date) {
      return "Date not set";
    }

    return new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatRevenue(amount: number) {
    return `₦${amount.toLocaleString("en-NG")}`;
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="h-48 animate-pulse bg-slate-200" />

                <div className="space-y-4 p-6">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
                  <div className="h-10 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
            <h1 className="text-lg font-semibold text-red-600">
              Unable to load events
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white"
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              My Events
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your events and monitor ticket sales.
            </p>
          </div>

          <Link
            href="/events/create"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Create Event
          </Link>
        </div>

        {/* Empty state */}
        {events.length === 0 ? (
          <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
              <CalendarDays className="h-6 w-6 text-slate-500" />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-slate-900">
              You haven't published any events yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Create your first event and start selling tickets
              through Eventify.
            </p>

            <Link
              href="/events/create"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700"
            >
              <Plus className="h-4 w-4" />
              Create Your First Event
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {events.map((event) => {
              const salesPercentage =
                event.totalTickets > 0
                  ? Math.min(
                      (event.ticketsSold / event.totalTickets) * 100,
                      100,
                    )
                  : 0;

              return (
                <article
                  key={event.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  {/* Banner */}
                  <div className="relative h-48 bg-slate-100">
                    {event.bannerUrl ? (
                      <Image
                        src={event.bannerUrl}
                        alt={event.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <CalendarDays className="h-10 w-10 text-slate-300" />
                      </div>
                    )}

                    <div className="absolute left-4 top-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          event.status === "PUBLISHED"
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {event.status}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                          {event.title}
                        </h2>

                        <div className="mt-3 space-y-2 text-sm text-slate-500">
                          <div className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4 shrink-0" />
                            {formatDate(
                              event.session?.startDate ?? null,
                            )}
                          </div>

                          {event.venue && (
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 shrink-0" />
                              <span>
                                {event.venue.name},{" "}
                                {event.venue.city}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="mt-6 grid grid-cols-3 gap-3">
                      <div className="rounded-lg bg-slate-50 p-3">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Ticket className="h-3.5 w-3.5" />
                          <span className="text-xs">
                            Sold
                          </span>
                        </div>

                        <p className="mt-1 text-lg font-bold text-slate-900">
                          {event.ticketsSold}
                        </p>
                      </div>

                      <div className="rounded-lg bg-slate-50 p-3">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Ticket className="h-3.5 w-3.5" />
                          <span className="text-xs">
                            Remaining
                          </span>
                        </div>

                        <p className="mt-1 text-lg font-bold text-slate-900">
                          {event.ticketsRemaining}
                        </p>
                      </div>

                      <div className="rounded-lg bg-slate-50 p-3">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <TrendingUp className="h-3.5 w-3.5" />
                          <span className="text-xs">
                            Revenue
                          </span>
                        </div>

                        <p className="mt-1 truncate text-lg font-bold text-slate-900">
                          {formatRevenue(event.revenue)}
                        </p>
                      </div>
                    </div>

                    {/* Sales progress */}
                    <div className="mt-5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          Ticket sales
                        </span>

                        <span className="font-medium text-slate-700">
                          {Math.round(salesPercentage)}%
                        </span>
                      </div>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-green-600 transition-all"
                          style={{
                            width: `${salesPercentage}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-6 flex gap-3">
                      <Link
                      href={`/my-events/${event.id}`}
                        className="flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                      >
                        Manage
                        <ChevronRight className="h-4 w-4" />
                      </Link>

                      <Link
                        href={`/my-events/${event.id}/stats`}
                        className="flex flex-1 items-center justify-center gap-2 rounded-md border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <TrendingUp className="h-4 w-4" />
                        Stats
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}