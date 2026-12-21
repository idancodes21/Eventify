import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarPlus,
  CreditCard,
  Search,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About | Eventify",
  description:
    "Eventify helps people discover events they love and gives organizers the tools to host them.",
};

const values = [
  {
    icon: Search,
    title: "Discover",
    text: "Search by name, category or location, then filter by price and date to find events that fit your plans.",
  },
  {
    icon: ShieldCheck,
    title: "Pay with confidence",
    text: "Payments are processed securely, and your ticket is only issued once your payment is confirmed.",
  },
  {
    icon: Users,
    title: "Built for organizers",
    text: "Create an event, set up your ticket types and manage everything from one place.",
  },
];

const steps = [
  {
    icon: Search,
    title: "Find an event",
    text: "Browse upcoming events or search for something specific.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    text: "Choose your tickets and complete your payment in a few steps.",
  },
  {
    icon: Ticket,
    title: "Get your ticket",
    text: "Your ticket appears in My Tickets with a unique code to show at the entrance.",
  },
];

export default function AboutPage() {
  return (
    <main>
      {/* Hero */}
      <header className="relative flex min-h-[340] w-full flex-col items-center justify-center px-4 py-16 text-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="/header-bg.jpg"
            alt=""
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/60" />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl space-y-4">
          <p className="text-sm font-semibold uppercase tracking-widest text-yellow-400">
            About Eventify
          </p>
          <h1 className="text-3xl font-bold leading-tight text-white sm:text-5xl">
            Bringing people to the{" "}
            <span className="text-yellow-400">events they love</span>
          </h1>
        </div>
      </header>

      {/* Story */}
      <section className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h2 className="text-2xl font-bold text-[#2D2D3F]">Who we are</h2>
        <p className="mt-4 leading-relaxed text-gray-600">
          Eventify is an event platform that connects people with things worth
          showing up for, from conferences and workshops to festivals and
          meetups. We make it simple to find an event, buy a ticket and walk in
          with confidence, and just as simple for organizers to create an event
          and welcome their guests.
        </p>
      </section>

      {/* What we stand for */}
      <section className="bg-gray-50 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl font-bold text-[#2D2D3F]">
            What we care about
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-lg border border-gray-200 bg-white p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-yellow-400 text-[#29273e]">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#2D2D3F]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-center text-2xl font-bold text-[#2D2D3F]">
          How it works
        </h2>

        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#29273e] text-yellow-400">
                <Icon className="h-6 w-6" aria-hidden />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Step {index + 1}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-[#2D2D3F]">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Call to action */}
      <section className="bg-[#29273e] px-6 py-16 text-center text-white">
        <div className="mx-auto max-w-2xl">
          <CalendarPlus
            className="mx-auto h-8 w-8 text-yellow-400"
            aria-hidden
          />
          <h2 className="mt-4 text-2xl font-bold">
            Ready to find your next event?
          </h2>
          <p className="mt-3 text-gray-300">
            Explore what is happening, or bring your own event to life.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/events"
              className="rounded-md bg-yellow-400 px-6 py-3 text-sm font-semibold text-[#29273e] transition hover:bg-yellow-300"
            >
              Browse events
            </Link>
            <Link
              href="/create-event"
              className="rounded-md border border-gray-500 px-6 py-3 text-sm font-semibold text-white transition hover:border-yellow-400 hover:text-yellow-400"
            >
              Create an event
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
