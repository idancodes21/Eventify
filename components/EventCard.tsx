import Image from "next/image";
import { Star } from "lucide-react";
import {
  formatDay,
  formatMonth,
  formatShortDate,
  formatTime,
} from "@/lib/formatDate";
import { EventStatus } from "@/lib/generated/prisma/enums";
import Link from "next/link";
import InterestButton from "./interest/InterestButton";

interface EventCardData {
  id: string;
  slug: string;
  title: string;
  description: string;
  bannerUrl: string;
  capacity: number;
  status: EventStatus;
  category: {
    name: string;
    icon: string | null;
  };
  venue: {
    name: string;
    city: string;
  };
  nextSession: {
    startDate: string;
    endDate: string;
  } | null;
  startingPrice: number | null;
  interestedCount: number;
}

interface EventCardProps {
  event: EventCardData;
  onSave?: (eventId: string) => void;
  /** Pass this for real (database) events to show the working interest star. */
  interest?: { initial: boolean };
  variant?: "default" | "compact" | "horizontal";
  className?: string;
}

export function EventCard({
  event,
  onSave,
  interest,
  variant = "default",
  className = "",
}: EventCardProps) {
  const {
    id,
    title,
    bannerUrl,
    category,
    venue,
    nextSession,
    startingPrice,
    interestedCount,
  } = event;

  if (variant === "horizontal") {
    return (
      <Link
        href={`/events/${event.slug}`}
        className={`flex gap-4 rounded-lg p-2 transition hover:bg-slate-50 ${className}`}
      >
        <div className="relative h-28 w-32 shrink-0 overflow-hidden rounded-md sm:h-32 sm:w-40">
          <Image src={bannerUrl} alt={title} fill className="object-cover" />

          {interest && (
            <InterestButton
              eventId={id}
              initialInterested={interest.initial}
              className="absolute top-1.5 right-1.5 h-7 w-7"
            />
          )}

          {onSave && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSave(id);
              }}
              className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90"
              aria-label="Save event"
            >
              <Star size={14} />
            </button>
          )}

          <span className="absolute bottom-0 left-0 bg-yellow-400 px-2 py-0.5 text-[10px] font-medium">
            {category.name}
          </span>
        </div>

        <div className="min-w-0 flex-1 py-1">
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">
            {title}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {nextSession && `${formatShortDate(nextSession.startDate)} | `}
            {venue.city}
          </p>

          {nextSession && (
            <p className="text-xs text-slate-500">
              {formatTime(nextSession.startDate)} -{" "}
              {formatTime(nextSession.endDate)}
            </p>
          )}

          <div className="mt-1 flex items-center gap-3 text-xs">
            {startingPrice !== null && (
              <span className="font-semibold text-green-700">
                {startingPrice === 0
                  ? "FREE"
                  : `NGN ${startingPrice.toLocaleString()}`}
              </span>
            )}
            {interestedCount > 0 && (
              <span className="flex items-center gap-1 text-slate-500">
                <Star size={12} /> {interestedCount}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/events/${event.slug}`}
      className={`block rounded-lg border overflow-hidden bg-white transition hover:-translate-y-1 hover:shadow-md ${className}`}
    >
      <div
        className={`rounded-lg border overflow-hidden bg-white ${className}`}
      >
        {/* Banner */}
        <div className="relative h-40 w-full">
          <Image src={bannerUrl} alt={title} fill className="object-cover" />

          {/* Save button */}
          {interest && (
            <InterestButton
              eventId={id}
              initialInterested={interest.initial}
              className="absolute top-2 right-2 h-8 w-8"
            />
          )}

          {onSave && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSave(id);
              }}
              className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 flex items-center justify-center"
              aria-label="Save event"
            >
              <Star size={16} />
            </button>
          )}

          {/* Category badge */}
          <span className="absolute bottom-0 left-0 bg-yellow-400 text-xs font-medium px-2 py-1">
            {category.name}
          </span>
        </div>

        {/* Body */}
        <div className="p-3 flex gap-3">
          {/* Date block */}
          {nextSession && (
            <div className="text-center shrink-0">
              <div className="text-xs font-semibold text-orange-500 uppercase">
                {formatMonth(nextSession.startDate)}
              </div>
              <div className="text-sm font-bold">
                {formatDay(nextSession.startDate)}
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{title}</h3>
            <p className="text-xs text-gray-500 truncate">{venue.name}</p>

            {nextSession && (
              <p className="text-xs text-gray-500">
                {formatTime(nextSession.startDate)} -{" "}
                {formatTime(nextSession.endDate)}
              </p>
            )}

            <div className="flex items-center gap-2 text-xs mt-1">
              {startingPrice !== null && (
                <span>
                  {startingPrice === 0
                    ? "FREE"
                    : `NGN ${startingPrice.toLocaleString()}`}
                </span>
              )}
              {interestedCount > 0 && (
                <span className="flex items-center gap-1">
                  <Star size={12} /> {interestedCount} interested
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
