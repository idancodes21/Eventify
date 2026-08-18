import { getLatestEvents } from "@/lib/events/latest-events";
import { EventCard } from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories } from "@/constants/categories";
import { mockEvents } from "@/constants/events";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  MapPin,
  Search,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const page = async () => {
  const latestEvents = await getLatestEvents();

  function handleSave(eventId: string) {
    console.log("Saved event:", eventId);
    // later: call an API route that writes a SavedEvent row
  }
  return (
    <main>
      <header className="relative w-full min-h-[420] flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="/header-bg.jpg"
            alt="Concert Background"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            Don’t miss out! <br />
            Explore the <span className="text-yellow-400">
              vibrant events
            </span>{" "}
            happening locally and globally.
          </h1>
          <div className="pt-4 max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-2xl flex flex-col sm:flex-row items-center p-1.5 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
              <div className="flex items-center gap-3 px-3 py-2 w-full sm:flex-1 text-gray-700">
                <Search className="h-5 w-5 text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search Events, Categories, Location..."
                  className="w-full bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2 px-4 py-2 w-full sm:w-auto text-gray-700 cursor-pointer min-w-[150]">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-gray-500 shrink-0" />
                  <span className="text-sm font-medium text-gray-800">
                    Mumbai
                  </span>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </header>
      <section className="w-full px-20">
        <h2>Explore Categories</h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-6 justify-items-center">
          {categories.map((category, index) => (
            <div
              key={index}
              className="flex flex-col items-center text-center cursor-pointer group max-w-[120]"
            >
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden mb-3 shadow-sm transition-transform duration-200 group-hover:scale-105">
                <Image
                  src={category.cover}
                  alt={category.name}
                  fill
                  className="object-cover"
                />
              </div>
              <p className="text-sm font-semibold text-[#2D2D3F] leading-snug">
                {category.name}
              </p>
            </div>
          ))}
        </div>

        {/* Lattest Events */}
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-6">Latest Events</h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {latestEvents.length > 0 ? (
              latestEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))
            ) : (
              <p className="col-span-full py-10 text-center text-sm text-slate-500">
                No events have been published yet.
              </p>
            )}
          </div>
          <div className="flex justify-center w-ful mt-10">
            <Button variant="outline" className="w-sm">
              See More
            </Button>
          </div>
        </div>

        {/* Popular Events */}
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-6">Popular Events</h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          <div className="flex justify-center w-ful mt-10">
            <Button variant="outline" className="w-sm">
              See More
            </Button>
          </div>
        </div>

        {/* Best of online events */}
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-6">
            Discover Best of Online Events
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          <div className="flex justify-center w-ful mt-10">
            <Button variant="outline" className="w-sm">
              See More
            </Button>
          </div>
        </div>

        <div className="w-full bg-yellow-400 min-h-[200] flex flex-col justify-center items-center text-center px-6 py-8 gap-2">
          <h2 className="text-xl sm:text-2xl font-semibold">
            Events Specially Curated for You
          </h2>
          <p className="text-sm sm:text-base max-w-md sm:max-w-lg">
            Get event suggestions tailored to your interests! Don't let your
            favorite events slip away.
          </p>
          <Button className="bg-gray-800 text-yellow-400 hover:bg-gray-700 mt-2">
            Get Started
            <ArrowRight />
          </Button>
        </div>

        {/* Trending around the world */}
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-6">
            Trending Events around The World
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          <div className="flex justify-center w-ful mt-10">
            <Button variant="outline" className="w-sm">
              See More
            </Button>
          </div>
        </div>
      </section>

      {/* Create Event CTA banner */}
      <div className="flex flex-col sm:flex-row bg-gray-800 min-h-[150] justify-center items-center gap-6 sm:gap-10 w-full px-6 py-8 text-center sm:text-left">
        <div className="flex flex-col gap-1 max-w-md sm:max-w-lg">
          <p className="text-yellow-400 text-xl sm:text-2xl font-semibold">
            Create an event with Eventify
          </p>
          <p className="text-yellow-400 text-sm sm:text-base">
            Got a show, event, activity or a great experience? Partner with us &
            get listed on Eventify
          </p>
        </div>
        <Button className="bg-yellow-400 text-gray-800 hover:bg-yellow-500 shrink-0">
          <Calendar />
          Create Event
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row bg-yellow-400 min-h-[150] justify-center items-center gap-6 sm:gap-10 w-full mt-10 px-6 py-8 text-center sm:text-left">
        <div className="max-w-md sm:max-w-lg">
          <p className="text-xl sm:text-2xl font-semibold">Stay in the loop</p>
          <p className="text-sm sm:text-base">
            Get the latest events, offers, and updates from Eventify sent
            straight to your inbox
          </p>
        </div>
        <form action="" className="flex w-full sm:w-auto max-w-sm">
          <Input className="rounded-none border-gray-900 rounded-l-sm flex-1" />
          <Button className="rounded-none border-gray-900 rounded-r-sm shrink-0">
            Subscribe
          </Button>
        </form>
      </div>
    </main>
  );
};

export default page;
