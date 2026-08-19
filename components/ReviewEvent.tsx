"use client";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  ExternalLink,
  MapPin,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { publishEvent, saveEventForLater } from "@/lib/events/review-actions";

import { Stepper } from "@/components/EventStepper";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";

const EventMap = dynamic(() => import("@/components/EventMap"), {
  ssr: false,
  loading: () => (
    <div className="mt-4 flex h-44 items-center justify-center rounded-md bg-slate-200 text-xs text-slate-500">
      Loading map...
    </div>
  ),
});

interface Venue {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
}

interface Organizer {
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
}

interface Ticket {
  id: string;
  name: string;
  price: string;
}

interface ReviewEventProps {
  eventId: string;
  title: string;
  description: string;
  bannerUrl: string | null;
  date: string;
  time: string;
  venue: Venue | null;
  organizer: Organizer;
  eventType: "FREE" | "TICKETED";
  tickets: Ticket[];
  status: string;
}

export default function ReviewEvent({
  eventId,
  title,
  description,
  bannerUrl,
  date,
  time,
  venue,
  organizer,
  eventType,
  tickets,
}: ReviewEventProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState("");

  function handleBack() {
    router.push(`/create-event/${eventId}/payment`);
  }

  async function handleSaveForLater() {
    setError("");
    setIsSaving(true);

    const result = await saveEventForLater(eventId);

    if (!result.success) {
      setError(result.error ?? "Failed to save event.");
      setIsSaving(false);
      return;
    }

    toast.success("Event saved. You can finish it later from your draft.");
    router.push("/dashboard");
  }

  async function handlePublish() {
    setError("");
    setIsPublishing(true);

    const result = await publishEvent(eventId);

    if (!result.success) {
    const message = result.error ?? "Failed to publish event.";
    setError(message);
    toast.error(message);
    return;
  }

     toast.success("Event published successfully!");
     router.push("/");
  }

  return (
    <div className="min-h-screen bg-white px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-5 flex items-start gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="mt-1 text-slate-700 hover:text-slate-950"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-xl font-bold text-slate-900">Review Event</h1>

            <p className="text-sm text-slate-500">
              Nearly there! Check everything's correct.
            </p>
          </div>
        </div>

        {/* Stepper */}
        <div className="mb-10 overflow-x-auto">
          <Stepper
            steps={["Edit", "Banner", "Ticketing", "Payment", "Review"]}
            currentStep={4}
          />
        </div>

        {/* Review Card */}
        <div className="mx-auto max-w-[600px] rounded-2xl border border-slate-800 p-5 sm:p-6">
          {/* Banner */}
          <div className="overflow-hidden rounded-xl bg-slate-200">
            {bannerUrl ? (
              <img
                src={bannerUrl}
                alt={title}
                className="aspect-[16/7] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/7] items-center justify-center text-sm text-slate-400">
                No banner uploaded
              </div>
            )}
          </div>

          {/* Title */}
          <h2 className="mt-5 text-2xl font-bold text-slate-900">{title}</h2>

          {/* Event Info */}
          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            {/* Date and Time */}
            <section>
              <h3 className="mb-4 text-sm font-semibold text-slate-900">
                Date and Time
              </h3>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  <span>{date}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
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
              <h3 className="mb-4 text-sm font-semibold text-slate-900">
                Ticket Information
              </h3>

              {eventType === "FREE" ? (
                <p className="text-xs text-slate-700">Free Event</p>
              ) : (
                <div className="space-y-2">
                  {tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-700">{ticket.name}</span>

                      <span className="font-medium text-slate-900">
                        ₦{Number(ticket.price).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Location */}
          <section className="mt-10">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">
              Location
            </h3>

            {venue ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 text-xs text-slate-700">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    <div>
                      <p className="font-medium text-slate-900">{venue.name}</p>
                      <p>{venue.address}</p>
                      <p>
                        {venue.city}
                        {venue.state ? `, ${venue.state}` : ""}, {venue.country}
                      </p>
                    </div>
                  </div>

                  {/* Google Maps External Directions Link */}
                  <a
                    href={
                      venue.latitude && venue.longitude
                        ? `https://www.google.com/maps/search/?api=1&query=${venue.latitude},${venue.longitude}`
                        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${venue.name}, ${venue.address}, ${venue.city}`,
                          )}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-indigo-600 hover:underline shrink-0"
                  >
                    <span>Directions</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {/* Render interactive map if coordinates exist */}
                {venue.latitude && venue.longitude ? (
                  <EventMap
                    latitude={venue.latitude}
                    longitude={venue.longitude}
                    venueName={venue.name}
                    address={venue.address}
                  />
                ) : (
                  <div className="mt-4 flex h-44 items-center justify-center rounded-md bg-slate-100 text-xs text-slate-400">
                    No GPS coordinates available for map view
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-500">
                Online event or venue not specified.
              </p>
            )}
          </section>

          {/* Hosted By */}
          <section className="mt-10">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">
              Hosted by
            </h3>

            <div className="flex items-center gap-3">
              <div className="h-11 w-11 overflow-hidden rounded-md bg-slate-200">
                {organizer.avatarUrl ? (
                  <img
                    src={organizer.avatarUrl}
                    alt={`${organizer.firstName} ${organizer.lastName}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-slate-500">
                    {organizer.firstName.charAt(0)}
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm font-medium text-slate-900">
                  {organizer.firstName} {organizer.lastName}
                </p>

                <p className="text-xs text-slate-500">Event Organizer</p>
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="mt-10">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">
              Event Description
            </h3>

            <p className="whitespace-pre-line text-xs leading-5 text-slate-600">
              {description}
            </p>
          </section>
        </div>

        {/* Actions */}
        <div className="mx-auto mt-10 max-w-[600px] pb-10">
          {error && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              onClick={handleSaveForLater}
              disabled={isSaving || isPublishing}
              className="rounded-sm bg-yellow-400 px-7 text-xs text-slate-900 hover:bg-yellow-500 disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save for Later"}
            </Button>

            <Button
              type="button"
              onClick={handlePublish}
              disabled={isSaving || isPublishing}
              className="rounded-sm bg-slate-900 px-7 text-xs hover:bg-slate-800 disabled:opacity-50"
            >
              {isPublishing ? "Publishing..." : "Publish Event"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
