"use client";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Share2,
  Star,
  Ticket,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { formatDay, formatMonth, formatTime } from "@/lib/formatDate";
import { useState } from "react";

const EventMap = dynamic(() => import("@/components/EventMap"), {
  ssr: false,
  loading: () => (
    <div className="mt-4 flex h-44 items-center justify-center rounded-md bg-slate-200 text-xs text-slate-500">
      Loading map...
    </div>
  ),
});

interface EventDetailsData {
  id: string;
  slug: string;
  title: string;
  description: string;
  bannerUrl: string | null;
  type: "FREE" | "TICKETED";

  venue: {
    name: string;
    address: string;
    city: string;
    state: string;
    country: string;
    latitude: number | null;
    longitude: number | null;
    googleMapsUrl: string | null;
  } | null;

  organizer: {
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  };

  category: {
    name: string;
    icon: string | null;
  };

  session: {
    startDate: string;
    endDate: string;
  } | null;

  tickets: {
    id: string;
    name: string;
    description: string | null;
    price: number;
    quantity: number;
    quantitySold: number;
    salesStart: string | null;
    salesEnd: string | null;
  }[];

  tags: string[];
}

interface EventDetailsProps {
  event: EventDetailsData;
}

export default function EventDetails({ event }: EventDetailsProps) {
  const router = useRouter();

  const session = event.session;

  const date = session
    ? new Date(session.startDate).toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date to be announced";

  const time = session
    ? `${formatTime(session.startDate)} - ${formatTime(session.endDate)}`
    : "Time to be announced";

  function handleBack() {
    router.back();
  }

  function handleBuyTickets() {
    router.push(`/events/${event.slug}/tickets`);
  }

  async function handleShare() {
    const url = window.location.href;

    if (navigator.share) {
      await navigator.share({
        title: event.title,
        text: event.description,
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
    }
  }

  const [isFollowing, setIsFollowing] = useState(false);

  function handleFollowToggle() {
    // TODO: wire up to a server action that creates/removes a Follow record
    setIsFollowing((prev) => !prev);
  }

  function handleContact() {
    // TODO: open a contact modal or mailto link once organizer email is available
  }

  return (
    <main className="min-h-screen bg-white px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Back */}
        <button
          type="button"
          onClick={handleBack}
          className="mb-5 flex items-center gap-2 text-sm text-slate-700 hover:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* Main content */}
        <div className="mx-auto max-w-[900px]">
          {/* Banner */}
          <div className="relative overflow-hidden rounded-xl bg-slate-200">
            {event.bannerUrl ? (
              <Image
                src={event.bannerUrl}
                alt={event.title}
                width={1200}
                height={525}
                priority
                className="aspect-[16/7] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/7] items-center justify-center text-sm text-slate-500">
                No event banner
              </div>
            )}
          </div>

          {/* Title + Actions */}
          <div className="mt-5 flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-medium text-yellow-600">
                {event.category.name}
              </span>

              <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                {event.title}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 hover:bg-slate-50"
                aria-label="Save event"
              >
                <Star className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 hover:bg-slate-50"
                aria-label="Share event"
              >
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Event information */}
          <div className="mt-8 grid gap-10 sm:grid-cols-2">
            {/* Date */}
            <section>
              <h2 className="mb-4 text-sm font-semibold text-slate-900">
                Date and Time
              </h2>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-slate-500" />
                  <span>{date}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-500" />
                  <span>{time}</span>
                </div>
              </div>

              <button
                type="button"
                className="mt-3 text-[11px] text-indigo-600 hover:underline"
              >
                + Add to Calendar
              </button>
            </section>

            {/* Tickets */}
            <section>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-sm font-semibold text-slate-900">
                  Ticket Information
                </h2>

                {event.type === "TICKETED" && (
                  <Button
                    type="button"
                    onClick={handleBuyTickets}
                    className="rounded-sm bg-yellow-400 text-xs text-slate-900 hover:bg-yellow-500"
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    Buy Tickets
                  </Button>
                )}
              </div>

              {event.type === "FREE" ? (
                <p className="mt-4 text-xs text-slate-700">Free Event</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {event.tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between gap-4 text-xs"
                    >
                      <span className="text-slate-700">{ticket.name}</span>

                      <span className="font-medium text-slate-900">
                        ₦{ticket.price.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Location */}
          <section className="mt-10">
            <h2 className="mb-4 text-sm font-semibold text-slate-900">
              Location
            </h2>

            {event.venue ? (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-2 text-xs text-slate-700">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />

                    <div>
                      <p className="font-medium text-slate-900">
                        {event.venue.name}
                      </p>

                      <p>{event.venue.address}</p>

                      <p>
                        {event.venue.city}
                        {event.venue.state ? `, ${event.venue.state}` : ""},{" "}
                        {event.venue.country}
                      </p>
                    </div>
                  </div>

                  <a
                    href={
                      event.venue.googleMapsUrl ??
                      (event.venue.latitude && event.venue.longitude
                        ? `https://www.google.com/maps/search/?api=1&query=${event.venue.latitude},${event.venue.longitude}`
                        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${event.venue.name}, ${event.venue.address}, ${event.venue.city}`,
                          )}`)
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex shrink-0 items-center gap-1 text-xs text-indigo-600 hover:underline"
                  >
                    Directions
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {event.venue.latitude !== null &&
                event.venue.longitude !== null ? (
                  <EventMap
                    latitude={event.venue.latitude}
                    longitude={event.venue.longitude}
                    venueName={event.venue.name}
                    address={event.venue.address}
                  />
                ) : (
                  <div className="mt-4 flex h-44 items-center justify-center rounded-md bg-slate-100 text-xs text-slate-400">
                    No map coordinates available
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-500">Location not specified.</p>
            )}
          </section>

          {/* Organizer */}
          <section className="mt-10">
            <h2 className="mb-4 text-sm font-semibold text-slate-900">
              Hosted by
            </h2>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 overflow-hidden rounded-md bg-slate-200">
                  {event.organizer.avatarUrl ? (
                    <Image
                      src={event.organizer.avatarUrl}
                      alt={`${event.organizer.firstName} ${event.organizer.lastName}`}
                      width={44}
                      height={44}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-slate-500">
                      {event.organizer.firstName.charAt(0)}
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {event.organizer.firstName} {event.organizer.lastName}
                  </p>

                  <p className="text-xs text-slate-500">Event Organizer</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  onClick={handleContact}
                  variant="outline"
                  className="h-8 rounded-sm border-slate-200 text-xs text-slate-700 hover:bg-slate-50"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Contact
                </Button>

                <Button
                  type="button"
                  onClick={handleFollowToggle}
                  className={
                    isFollowing
                      ? "h-8 rounded-sm bg-slate-100 text-xs text-slate-900 hover:bg-slate-200"
                      : "h-8 rounded-sm bg-yellow-400 text-xs text-slate-900 hover:bg-yellow-500"
                  }
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="h-3.5 w-3.5" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3.5 w-3.5" />
                      Follow
                    </>
                  )}
                </Button>
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="mt-10">
            <h2 className="mb-4 text-sm font-semibold text-slate-900">
              Event Description
            </h2>

            <div className="whitespace-pre-line text-xs leading-6 text-slate-600">
              {event.description}
            </div>
          </section>

          {/* Tags */}
          {event.tags.length > 0 && (
            <section className="mt-10 pb-10">
              <h2 className="mb-4 text-sm font-semibold text-slate-900">
                Tags
              </h2>

              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-100 px-3 py-1 text-[10px] text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
