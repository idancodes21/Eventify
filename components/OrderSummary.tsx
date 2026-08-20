"use client";

import { ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface OrderSummaryProps {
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

    sessions: {
      startDate: Date;
      endDate: Date;
    }[];
  };
}

interface CheckoutData {
  eventId: string;

  tickets: {
    ticketId: string;
    quantity: number;
  }[];

  attendee: {
    fullName: string;
    email: string;
    phone: string;
  };
}

interface TicketSummary {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export default function OrderSummary({ event }: OrderSummaryProps) {
  const router = useRouter();

  const [checkout, setCheckout] = useState<CheckoutData | null>(null);

  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedCheckout = sessionStorage.getItem("eventify-checkout");

    if (!storedCheckout) {
      setError(
        "Your checkout session has expired. Please select your tickets again.",
      );

      return;
    }

    try {
      const parsed: CheckoutData = JSON.parse(storedCheckout);

      setCheckout(parsed);
    } catch {
      setError("Unable to load your checkout information.");
    }
  }, []);

  async function loadTickets() {
    if (!checkout) return;

    try {
      const response = await fetch(`/api/events/${checkout.eventId}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tickets: checkout.tickets }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error ?? "Failed to load ticket information.");
      }

      setTickets(
        data.tickets.map(
          (ticket: {
            id: string;
            name: string;
            price: number;
            quantity: number;
          }) => ({
            id: ticket.id,
            name: ticket.name,
            price: ticket.price,
            quantity: ticket.quantity,
          }),
        ),
      );
    } catch (err) {
      console.error("loadTickets error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load ticket information.",
      );
    }
  }

  useEffect(() => {
    loadTickets();
  }, [checkout]);

  function handleBack() {
    router.push(`/events/${event.slug}/tickets/attendee`);
  }

  async function handlePayment() {
  if (!checkout || tickets.length === 0) {
    return;
  }

  setError("");

  try {
    // --------------------------------
    // 1. Create the order
    // --------------------------------

    const orderResponse = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        eventId: checkout.eventId,
        items: checkout.tickets,
      }),
    });

    const orderData = await orderResponse.json();

    if (!orderResponse.ok || !orderData.success) {
      throw new Error(
        orderData.error ?? "Failed to create order.",
      );
    }

    const order = orderData.order;

    console.log("Order created:", order);

    // --------------------------------
    // 2. Initialize Paystack
    // --------------------------------

    const paymentResponse = await fetch(
      `/api/orders/${order.id}/payment`,
      {
        method: "POST",
      },
    );

    const paymentData = await paymentResponse.json();

    if (!paymentResponse.ok || !paymentData.success) {
      throw new Error(
        paymentData.error ??
          "Failed to initialize payment.",
      );
    }

    console.log(
      "Payment initialized:",
      paymentData,
    );

    // --------------------------------
    // 3. Redirect to Paystack
    // --------------------------------

    window.location.href =
      paymentData.authorizationUrl;
  } catch (error) {
    console.error("Payment error:", error);

    setError(
      error instanceof Error
        ? error.message
        : "Unable to start payment.",
    );
  }
}

  const subtotal = tickets.reduce(
    (total, ticket) => total + ticket.price * ticket.quantity,
    0,
  );

  const totalQuantity = tickets.reduce(
    (total, ticket) => total + ticket.quantity,
    0,
  );

  const session = event.sessions[0];

  const eventDate = session
    ? new Date(session.startDate).toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date to be announced";

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-lg font-semibold text-slate-900">
            Checkout unavailable
          </h1>

          <p className="mt-2 text-sm text-slate-500">{error}</p>

          <button
            type="button"
            onClick={() => router.push(`/events/${event.slug}/tickets`)}
            className="mt-6 rounded-md bg-slate-900 px-5 py-2 text-sm text-white"
          >
            Select Tickets
          </button>
        </div>
      </main>
    );
  }

  if (!checkout) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">Loading checkout...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={handleBack}
          className="mb-6 flex items-center gap-2 text-sm text-slate-600 hover:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Attendee Details
        </button>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {event.bannerUrl && (
            <div className="relative h-48 w-full">
              <Image
                src={event.bannerUrl}
                alt={event.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          <div className="p-5">
            <h1 className="text-xl font-bold text-slate-900">{event.title}</h1>

            <div className="mt-3 space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                {eventDate}
              </div>

              {event.venue && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {event.venue.name}, {event.venue.city}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-[1fr_350px]">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Order Summary
            </h2>

            <div className="mt-5 divide-y divide-slate-100">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {ticket.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      ₦{ticket.price.toLocaleString()} × {ticket.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">
                    ₦{(ticket.price * ticket.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Attendee</h2>

            <div className="mt-4 space-y-2 text-sm">
              <p className="font-medium text-slate-900">
                {checkout.attendee.fullName}
              </p>

              <p className="text-slate-500">{checkout.attendee.email}</p>

              <p className="text-slate-500">{checkout.attendee.phone}</p>
            </div>

            <div className="my-6 border-t border-slate-200" />

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Tickets</span>

              <span className="font-medium">{totalQuantity}</span>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-slate-500">Total</span>

              <span className="text-xl font-bold text-slate-900">
                ₦{subtotal.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={handlePayment}
              disabled={tickets.length === 0}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-green-600 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Pay Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
