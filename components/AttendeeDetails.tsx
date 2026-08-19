"use client";

import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface AttendeeDetailsProps {
  event: {
    id: string;
    slug: string;
    title: string;
    session: {
      startDate: Date;
    } | null;
  };

  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
}

export default function AttendeeDetails({
  event,
  user,
}: AttendeeDetailsProps) {
  const router = useRouter();

  const [fullName, setFullName] = useState(
    `${user.firstName} ${user.lastName}`.trim(),
  );

  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");

  const date = event.session
    ? new Date(event.session.startDate).toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date to be announced";

  function handleBack() {
    router.push(`/events/${event.slug}/tickets`);
  }

  function handleContinue() {
    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the Terms of Service to continue.");
      return;
    }

    const existingCheckout = sessionStorage.getItem(
      "eventify-checkout",
    );

    if (!existingCheckout) {
      setError(
        "Your ticket selection has expired. Please select your tickets again.",
      );
      return;
    }

    const checkoutData = JSON.parse(existingCheckout);

    const updatedCheckout = {
      ...checkoutData,
      attendee: {
        fullName,
        email,
        phone,
      },
    };

    sessionStorage.setItem(
      "eventify-checkout",
      JSON.stringify(updatedCheckout),
    );

    router.push(`/events/${event.slug}/tickets/summary`);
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
          Select tickets
        </button>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h1 className="text-xl font-bold text-slate-900">
            {event.title}
          </h1>

          <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
            <CalendarDays className="h-4 w-4" />
            {date}
          </div>
        </div>

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Attendee Details
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter the details of the person attending this event.
            </p>
          </div>

          <div className="mt-6 max-w-2xl space-y-5">
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                Full Name
              </label>

              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                Phone Number
              </label>

              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
              />
            </div>

            <label className="flex items-start gap-3 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) =>
                  setAcceptedTerms(e.target.checked)
                }
                className="mt-1"
              />

              <span>
                I agree to the{" "}
                <button
                  type="button"
                  className="text-indigo-600 hover:underline"
                >
                  Terms of Service
                </button>{" "}
                and{" "}
                <button
                  type="button"
                  className="text-indigo-600 hover:underline"
                >
                  Privacy Policy
                </button>
                .
              </span>
            </label>

            {error && (
              <p className="text-sm text-red-500">
                {error}
              </p>
            )}
          </div>
        </section>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleContinue}
            className="flex items-center gap-2 rounded-md bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-slate-800"
          >
            Continue to Checkout
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </main>
  );
}