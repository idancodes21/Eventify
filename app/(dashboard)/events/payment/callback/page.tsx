"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function PaymentCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [error, setError] = useState("");
  const [status, setStatus] = useState("Verifying your payment...");

  useEffect(() => {
    const reference = searchParams.get("reference");

    if (!reference) {
      setError("Payment reference was not found.");
      return;
    }

    const paymentReference = reference;

    async function verifyPayment() {
      try {
        const response = await fetch("/api/payments/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reference: paymentReference,
          }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error ?? "Payment verification failed.");
        }

        setStatus("Payment successful!");

        // Give the user a moment to see the success state.
        setTimeout(() => {
          router.push(
            `/events/payment/success?reference=${encodeURIComponent(
              paymentReference,
            )}`,
          );
        }, 800);
      } catch (error) {
        console.error("Payment verification error:", error);

        setError(
          error instanceof Error ? error.message : "Unable to verify payment.",
        );
      }
    }

    verifyPayment();
  }, [router, searchParams]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-red-600">
            Payment Verification Failed
          </h1>

          <p className="mt-3 text-sm text-slate-500">{error}</p>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-6 rounded-md bg-slate-900 px-5 py-3 text-sm font-medium text-white"
          >
            Back to Eventify
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
          ✓
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">{status}</h1>

        {!error && (
          <p className="mt-2 text-sm text-slate-500">
            Please wait while we confirm your order.
          </p>
        )}
      </div>
    </main>
  );
}
