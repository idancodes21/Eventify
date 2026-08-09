"use client";
import { EventCard } from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories } from "@/constants/categories";
import { mockEvents } from "@/constants/events";
import { ArrowRight, Calendar, ChevronDown, MapPin, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const page = () => {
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

              <div className="flex items-center justify-between gap-2 px-4 py-2 w-full sm:w-auto text-gray-700 cursor-pointer min-w-[150px]">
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

        {/* Popular Events */}
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-6">Popular Events</h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockEvents.map((event) => (
              <EventCard key={event.id} event={event} onSave={handleSave} />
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
              <EventCard key={event.id} event={event} onSave={handleSave} />
            ))}
          </div>
          <div className="flex justify-center w-ful mt-10">
            <Button variant="outline" className="w-sm">
              See More
            </Button>
          </div>
        </div>

        <div className="w-full bg-yellow-400 h-[200] flex flex-col justify-center items-center"> 
          <h2 className="mb-2">Events specially Currated for you</h2>
          <p className="mb-2">Get event suggestions tailored to your interests! Don't let your favorite events slip away.</p>
          <Button className="text-yellow-400">Get Started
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
              <EventCard key={event.id} event={event} onSave={handleSave} />
            ))}
          </div>
          <div className="flex justify-center w-ful mt-10">
            <Button variant="outline" className="w-sm">
              See More
            </Button>
          </div>
        </div>
      </section>

       <div className="flex bg-gray-800 h-[150] justify-center items-center gap-10 w-full">
          <div className="flex flex-col">
            <p className="text-yellow-400 text-2xl">Create an event with Eventify</p>
            <p className="text-yellow-400">Got a show, event, activity or a great experience? Partner with us & get listed on Eventify</p>
          </div>
          <Button className="bg-yellow-400 text-gray-800 hover:bg-yellow-500">
            <Calendar />
            Create Event
          </Button>
        </div>

        <div className="flex bg-yellow-400 h-[150] justify-center items-center gap-10 w-full mt-10">
          <div className="max-w-[50%]">
            <p className="text-2xl">Create an event with Eventify</p>
            <p>Got a show, event, activity or a great experience? Partner with us & get listed on Eventify</p>
          </div>
          <form action="" className="flex">
            <Input className="rounded-none border-gray-900 rounded-l-sm" />
            <Button className="rounded-none border-gray-900 rounded-r-sm">Subscribe</Button>
          </form>
        </div>
    </main>
  );
};

export default page;
