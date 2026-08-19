"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  Minus,
  Plus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface Ticket {
  id: string;
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  quantitySold: number;
}

interface TicketSelectionProps {
  event: {
    id: string;
    slug: string;
    title: string;
    bannerUrl: string | null;
    venue: {
      name: string;
      city: string;
      address: string;
    } | null;
    session: {
      startDate: string;
      endDate: string;
    } | null;
  };
  tickets: Ticket[];
}

export default function TicketSelection({
  event,
  tickets,
}: TicketSelectionProps) {
  const router = useRouter();

  const [quantities, setQuantities] = useState<Record<string, number>>({});

  function handleBack() {
    router.push(`/events/${event.slug}`);
  }

  function getAvailableQuantity(ticket: Ticket) {
    return Math.max(ticket.quantity - ticket.quantitySold, 0);
  }

  function updateQuantity(ticketId: string, amount: number) {
    const ticket = tickets.find((ticket) => ticket.id === ticketId);

    if (!ticket) return;

    const available = getAvailableQuantity(ticket);

    setQuantities((current) => {
      const currentQuantity = current[ticketId] ?? 0;

      const newQuantity = Math.max(
        0,
        Math.min(currentQuantity + amount, available),
      );

      return {
        ...current,
        [ticketId]: newQuantity,
      };
    });
  }

  const selectedTickets = tickets.filter(
    (ticket) => (quantities[ticket.id] ?? 0) > 0,
  );

  const total = selectedTickets.reduce((sum, ticket) => {
    const quantity = quantities[ticket.id] ?? 0;

    return sum + ticket.price * quantity;
  }, 0);

  const selectedCount = Object.values(quantities).reduce(
    (sum, quantity) => sum + quantity,
    0,
  );

  function handleContinue() {
    if (selectedCount === 0) {
      return;
    }

    const checkoutData = {
      eventId: event.id,
      tickets: selectedTickets.map((ticket) => ({
        ticketId: ticket.id,
        quantity: quantities[ticket.id],
      })),
      total,
    };

    sessionStorage.setItem("eventify-checkout", JSON.stringify(checkoutData));

    router.push(`/events/${event.slug}/tickets/attendee`);
  }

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
    ? `${new Date(session.startDate).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })} - ${new Date(session.endDate).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })}`
    : "Time to be announced";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={handleBack}
          className="mb-6 flex items-center gap-2 text-sm text-slate-600 hover:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to event
        </button>

        {/* Event header */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h1 className="text-2xl font-bold text-slate-900">{event.title}</h1>

          <div className="mt-4 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              {date}
            </div>

            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {time}
            </div>

            {event.venue && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {event.venue.name}, {event.venue.city}
              </div>
            )}
          </div>
        </div>

        {/* Tickets */}
        <section className="mt-8">
          <h2 className="text-xl font-semibold text-slate-900">
            Select your tickets
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Choose the tickets and quantities you want to purchase.
          </p>

          <div className="mt-5 space-y-4">
            {tickets.map((ticket) => {
              const available = getAvailableQuantity(ticket);
              const quantity = quantities[ticket.id] ?? 0;

              return (
                <div
                  key={ticket.id}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {ticket.name}
                      </h3>

                      {ticket.description && (
                        <p className="mt-1 max-w-xl text-sm text-slate-500">
                          {ticket.description}
                        </p>
                      )}

                      <p className="mt-3 font-medium text-slate-900">
                        ₦{ticket.price.toLocaleString()}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {available > 0
                          ? `${available} tickets available`
                          : "Sold out"}
                      </p>
                    </div>

                    {/* Quantity */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => updateQuantity(ticket.id, -1)}
                        disabled={quantity === 0}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <span className="w-6 text-center text-sm font-medium">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateQuantity(ticket.id, 1)}
                        disabled={quantity >= available}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Summary */}
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Tickets selected</p>

              <p className="mt-1 font-medium text-slate-900">{selectedCount}</p>
            </div>

            <div className="text-right">
              <p className="text-sm text-slate-500">Total</p>

              <p className="mt-1 text-xl font-bold text-slate-900">
                ₦{total.toLocaleString()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={selectedCount === 0}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Proceed
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </main>
  );
}
