"use client";

import Image from "next/image";
import Link from "next/link";

interface PurchasedTicketCardProps {
  ticket: {
    id: string;
    ticketCode: string;
    checkedIn: boolean;
    purchasedAt: string;
    ticket: {
      name: string;
      description: string | null;
      price: number;
    };
    event: {
      id: string;
      title: string;
      slug: string;
      bannerUrl: string | null;
    };
  };
}

export default function PurchasedTicketCard({
  ticket,
}: PurchasedTicketCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="relative h-48 w-full bg-slate-100">
        {ticket.event.bannerUrl ? (
          <Image
            src={ticket.event.bannerUrl}
            alt={ticket.event.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No event image
          </div>
        )}
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {ticket.ticket.name}
            </p>

            <h2 className="mt-1 text-xl font-semibold text-slate-900">
              {ticket.event.title}
            </h2>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              ticket.checkedIn
                ? "bg-slate-100 text-slate-500"
                : "bg-green-50 text-green-600"
            }`}
          >
            {ticket.checkedIn ? "Checked in" : "Valid"}
          </span>
        </div>

        {ticket.ticket.description && (
          <p className="mt-3 text-sm leading-6 text-slate-500">
            {ticket.ticket.description}
          </p>
        )}
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <p className="text-xs font-medium text-slate-400">
            Ticket code
          </p>

          <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
            {ticket.ticketCode}
          </p>
        </div>
        <div className="mt-6 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">
              Purchased
            </p>

            <p className="mt-1 text-sm text-slate-700">
              {new Date(ticket.purchasedAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href={`/my-tickets/${ticket.id}`}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              View ticket
            </Link>
            <Link
              href={`/events/${ticket.event.slug}`}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              View event
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}