import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Star } from "lucide-react";

import { auth } from "@/auth";
import { EventCard } from "@/components/EventCard";
import { getInterestedEvents } from "@/lib/interest/queries";
import { splitUpcomingAndPast } from "@/lib/interest/split-events";

export const metadata: Metadata = {
  title: "Interested | Eventify",
};

export default async function InterestedPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const events = await getInterestedEvents(session.user.id);
  const { upcoming, past } = splitUpcomingAndPast(events);

  return (
    <main className="min-h-screen bg-white">
      <header className="bg-[#29273e] px-6 py-12 text-center">
        <h1 className="text-3xl font-bold text-white">Interested</h1>
        <p className="mt-2 text-gray-300">
          Events you have starred, all in one place.
        </p>
      </header>

      <div className="mx-auto max-w-6xl space-y-12 px-6 py-10">
        {events.length === 0 ? (
          <div className="mx-auto max-w-md rounded-xl border border-slate-200 p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400 text-[#29273e]">
              <Star className="h-6 w-6" aria-hidden />
            </div>

            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              No events yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Tap the star on any event to save it here, so you can find it
              again later.
            </p>

            <Link
              href="/events"
              className="mt-6 inline-block rounded-md bg-yellow-400 px-5 py-2.5 text-sm font-semibold text-[#29273e] transition hover:bg-yellow-300"
            >
              Browse events
            </Link>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-semibold text-slate-900">
                  Upcoming ({upcoming.length})
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {upcoming.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      interest={{ initial: true }}
                    />
                  ))}
                </div>
              </section>
            )}

            {past.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-semibold text-slate-500">
                  Past events ({past.length})
                </h2>

                <div className="grid gap-4 opacity-70 sm:grid-cols-2 lg:grid-cols-3">
                  {past.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      interest={{ initial: true }}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
