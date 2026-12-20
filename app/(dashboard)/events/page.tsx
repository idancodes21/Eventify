import { Suspense } from "react";

import EventFilters from "@/components/events/EventFilters";
import EventSearchBar from "@/components/events/EventSearchBar";
import SortSelect from "@/components/events/SortSelect";
import { EventCard } from "@/components/EventCard";
import { mockEvents } from "@/constants/events";
import {
  getCategoryNames,
  getCityNames,
  getEventsForFilters,
  parseEventFilters,
} from "@/lib/events/filter-events";

interface EventsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const filters = parseEventFilters(await searchParams);

  // TODO: swap mockEvents for a database query once the mock data is retired.
  const events = getEventsForFilters(mockEvents, filters);

  return (
    <main className="min-h-screen bg-white">
      {/* Hero + search */}
      <section className="bg-slate-800 px-6 py-14 text-center">
        <h1 className="mx-auto mb-8 max-w-2xl text-2xl font-bold text-white sm:text-3xl">
          Explore a world of events. Find what excites you!
        </h1>

        <Suspense>
          <EventSearchBar cities={getCityNames(mockEvents)} />
        </Suspense>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 md:grid-cols-[220px_1fr]">
        {/* Filters */}
        <aside className="md:border-r md:border-slate-200 md:pr-6">
          <Suspense>
            <EventFilters categories={getCategoryNames(mockEvents)} />
          </Suspense>
        </aside>

        {/* Results */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-sm text-slate-500" aria-live="polite">
              {events.length} {events.length === 1 ? "event" : "events"}
            </p>

            <Suspense>
              <SortSelect />
            </Suspense>
          </div>

          {events.length === 0 ? (
            <div className="rounded-xl border border-slate-200 p-12 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                No events found
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Try a different search or clear some filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-x-6 gap-y-4 lg:grid-cols-2">
              {events.map((event) => (
                <EventCard key={event.id} event={event} variant="horizontal" />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
