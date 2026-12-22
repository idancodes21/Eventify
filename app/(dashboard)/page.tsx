import { getLatestEvents } from "@/lib/events/latest-events";
import { EventCard } from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories } from "@/constants/categories";
import { mockEvents } from "@/constants/events";
import { ArrowRight, Calendar, ChevronDown, MapPin, Search } from "lucide-react";
import Image from "next/image";

// One horizontal gutter and max width, shared by every section
const container = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";

type EventSectionProps = {
  title: string;
  events: React.ComponentProps<typeof EventCard>["event"][];
  emptyMessage?: string;
};

const EventSection = ({ title, events, emptyMessage }: EventSectionProps) => (
  <section className={`${container} py-8 sm:py-10`}>
    <h2 className="mb-4 text-xl font-bold sm:mb-6 sm:text-2xl">{title}</h2>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {events.length > 0 ? (
        events.map((event) => <EventCard key={event.id} event={event} />)
      ) : (
        <p className="col-span-full py-10 text-center text-sm text-slate-500">
          {emptyMessage}
        </p>
      )}
    </div>

    <div className="mt-8 flex justify-center sm:mt-10">
      <Button variant="outline" className="w-full sm:w-96">
        See More
      </Button>
    </div>
  </section>
);

const Page = async () => {
  const latestEvents = await getLatestEvents();

  return (
    <main className="overflow-x-clip">
      <header className="relative flex min-h-[360] w-full flex-col items-center justify-center px-4 py-12 text-center sm:min-h-[420] sm:py-16">
        <div className="absolute inset-0 z-0">
          <Image
            src="/header-bg.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-4xl space-y-6">
          <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
            Don’t miss out! <br />
            Explore the <span className="text-yellow-400">vibrant events</span>{" "}
            happening locally and globally.
          </h1>

          <div className="mx-auto max-w-2xl pt-2 sm:pt-4">
            <div className="flex flex-col items-center divide-y divide-gray-200 rounded-lg bg-white p-1.5 shadow-2xl sm:flex-row sm:divide-x sm:divide-y-0">
              <div className="flex w-full min-w-0 items-center gap-3 px-3 py-3 text-gray-700 sm:flex-1 sm:py-2">
                <Search className="h-5 w-5 shrink-0 text-gray-400" />
                <input
                  type="search"
                  aria-label="Search events"
                  placeholder="Search events..."
                  className="w-full min-w-0 bg-transparent text-base text-gray-900 placeholder-gray-400 focus:outline-none sm:text-sm"
                />
              </div>

              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 px-3 py-3 sm:w-auto sm:min-w-[150] sm:px-4 sm:py-2"
              >
                <span className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 shrink-0 text-gray-500" />
                  <span className="text-sm font-medium text-gray-800">
                    Nigeria
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Categories */}
      <section className={`${container} py-8 sm:py-10`}>
        <h2 className="mb-4 text-xl font-bold sm:mb-6 sm:text-2xl">
          Explore Categories
        </h2>
        <div className="grid grid-cols-3 justify-items-center gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-6 md:grid-cols-6">
          {categories.map((category) => (
            <div
              key={category.name}
              className="group flex w-full max-w-[120] cursor-pointer flex-col items-center text-center"
            >
              <div className="relative mb-3 h-20 w-20 overflow-hidden rounded-full shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-24 sm:w-24">
                <Image
                  src={category.cover}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 96px, 80px"
                  className="object-cover"
                />
              </div>
              <p className="text-xs font-semibold leading-snug text-[#2D2D3F] sm:text-sm">
                {category.name}
              </p>
            </div>
          ))}
        </div>
      </section>

      <EventSection
        title="Latest Events"
        events={latestEvents}
        emptyMessage="No events have been published yet."
      />
      <EventSection title="Popular Events" events={mockEvents} />
      <EventSection title="Discover Best of Online Events" events={mockEvents} />

      {/* Curated banner */}
      <div className="flex min-h-[200] w-full flex-col items-center justify-center gap-2 bg-yellow-400 px-4 py-8 text-center sm:px-6">
        <h2 className="text-balance text-xl font-semibold sm:text-2xl">
          Events Specially Curated for You
        </h2>
        <p className="max-w-md text-sm sm:max-w-lg sm:text-base">
          Get event suggestions tailored to your interests! Don’t let your
          favorite events slip away.
        </p>
        <Button className="mt-2 w-full bg-gray-800 text-yellow-400 hover:bg-gray-700 sm:w-auto">
          Get Started
          <ArrowRight />
        </Button>
      </div>

      <EventSection title="Trending Events around the World" events={mockEvents} />

      {/* Create Event CTA banner */}
      <div className="flex min-h-[150] w-full flex-col items-center justify-center gap-6 bg-gray-800 px-4 py-8 text-center sm:px-6 md:flex-row md:gap-10 md:text-left">
        <div className="flex max-w-md flex-col gap-1 sm:max-w-lg">
          <p className="text-xl font-semibold text-yellow-400 sm:text-2xl">
            Create an event with Eventify
          </p>
          <p className="text-sm text-yellow-400 sm:text-base">
            Got a show, event, activity or a great experience? Partner with us &
            get listed on Eventify
          </p>
        </div>
        <Button className="w-full shrink-0 bg-yellow-400 text-gray-800 hover:bg-yellow-500 sm:w-auto">
          <Calendar />
          Create Event
        </Button>
      </div>

      {/* Newsletter */}
      <div className="mt-10 flex min-h-[150] w-full flex-col items-center justify-center gap-6 bg-yellow-400 px-4 py-8 text-center sm:px-6 md:flex-row md:gap-10 md:text-left">
        <div className="max-w-md sm:max-w-lg">
          <p className="text-xl font-semibold sm:text-2xl">Stay in the loop</p>
          <p className="text-sm sm:text-base">
            Get the latest events, offers, and updates from Eventify sent
            straight to your inbox
          </p>
        </div>
        <form action="" className="flex w-full max-w-sm">
          <Input
            type="email"
            name="email"
            aria-label="Email address"
            placeholder="you@example.com"
            className="min-w-0 flex-1 rounded-none rounded-l-sm border-gray-900"
          />
          <Button className="shrink-0 rounded-none rounded-r-sm border-gray-900">
            Subscribe
          </Button>
        </form>
      </div>
    </main>
  );
};

export default Page;