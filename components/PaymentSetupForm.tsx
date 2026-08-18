"use client";

import { ArrowLeft, Check, CreditCard, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

import { Stepper } from "@/components/EventStepper";
import { Button } from "@/components/ui/button";

interface PaymentSetupFormProps {
  eventId: string;
  title: string;
  location: string;
  date: string;
  eventType: "FREE" | "TICKETED";
  paystackConnected: boolean;
}

export default function PaymentSetupForm({
  eventId,
  title,
  location,
  date,
  eventType,
  paystackConnected,
}: PaymentSetupFormProps) {
  const router = useRouter();

  function handleBack() {
    router.push(`/create-event/${eventId}/ticketing`);
  }

  function handleContinue() {
    if (eventType === "TICKETED" && !paystackConnected) {
      const returnTo = `/create-event/${eventId}/payment`;

      router.push(
        `/settings/payments/paystack?returnTo=${encodeURIComponent(returnTo)}`
      );

      return;
    }

    router.push(`/create-event/${eventId}/review`);
  }

  return (
    <div className="min-h-screen bg-white px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Event Header */}
        <div className="mb-5 flex items-start gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="mt-1 text-slate-700 hover:text-slate-950"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {title}
            </h1>

            <p className="text-sm text-slate-800">{location}</p>

            <p className="text-sm text-slate-800">{date}</p>
          </div>
        </div>

        {/* Stepper */}
        <div className="mb-14 overflow-x-auto">
          <Stepper
            steps={["Edit", "Banner", "Ticketing", "Payment", "Review"]}
            currentStep={3}
          />
        </div>

        {/* Payment Content */}
        <div className="max-w-[800px]">
          <h2 className="mb-2 text-base font-medium text-slate-900">
            Payment Setup
          </h2>

          {eventType === "FREE" ? (
            <FreeEventMessage />
          ) : (
            <PaidEventPaymentSetup
              paystackConnected={paystackConnected}
            />
          )}
        </div>

        {/* Bottom Actions */}
        <div className="mt-16 flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="text-xs font-medium text-slate-900 hover:underline"
          >
            Go back to Ticketing
          </button>

          <Button
            type="button"
            onClick={handleContinue}
            className="rounded-sm bg-slate-900 px-7 text-xs hover:bg-slate-800"
          >
            {eventType === "TICKETED" && !paystackConnected
              ? "Set Up Paystack"
              : "Save & Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function FreeEventMessage() {
  return (
    <div className="rounded-sm border border-slate-200 bg-slate-50 p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white">
          <CreditCard className="h-4 w-4 text-slate-600" />
        </div>

        <div>
          <h3 className="text-sm font-medium text-slate-900">
            No payment setup required
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            This is a free event, so you don't need to connect a
            payment provider.
          </p>
        </div>
      </div>
    </div>
  );
}

function PaidEventPaymentSetup({
  paystackConnected,
}: {
  paystackConnected: boolean;
}) {
  return (
    <div>
      <p className="mb-6 text-xs leading-5 text-slate-500">
        Your event has paid tickets. Select the payment provider
        you want to use to receive ticket payments.
      </p>

      <PaymentProviderCard
        name="Paystack"
        description="Receive ticket payments directly through your connected Paystack account."
        connected={paystackConnected}
      />

      {!paystackConnected && (
        <div className="mt-4 flex items-start gap-3 rounded-sm border border-amber-200 bg-amber-50 p-4">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />

          <div>
            <p className="text-xs font-medium text-amber-800">
              Paystack setup required
            </p>

            <p className="mt-1 text-xs leading-5 text-amber-700">
              You need to connect a Paystack account before you can
              publish a ticketed event.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

interface PaymentProviderCardProps {
  name: string;
  description: string;
  connected: boolean;
}

function PaymentProviderCard({
  name,
  description,
  connected,
}: PaymentProviderCardProps) {
  return (
    <div
      className={`rounded-sm border p-5 ${
        connected
          ? "border-slate-900 bg-slate-50"
          : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-slate-100">
          <CreditCard className="h-5 w-5 text-slate-700" />
        </div>

        {connected ? (
          <div className="flex items-center gap-1.5 text-green-600">
            <Check className="h-4 w-4" />

            <span className="text-xs font-medium">
              Connected
            </span>
          </div>
        ) : (
          <span className="text-xs font-medium text-slate-400">
            Not connected
          </span>
        )}
      </div>

      <h3 className="mt-4 text-sm font-medium text-slate-900">
        {name}
      </h3>

      <p className="mt-1 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}