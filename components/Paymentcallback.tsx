"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { getTicketRedirectPath } from "@/lib/tickets/redirect-path";

const MAX_ATTEMPTS = 6;
const RETRY_DELAY_MS = 2000;

type CallbackState = "confirming" | "success" | "failed";

export default function PaymentCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Paystack redirects back with ?reference=...&trxref=...
  const reference =
    searchParams.get("reference") ?? searchParams.get("trxref");

  const [state, setState] = useState<CallbackState>(
    reference ? "confirming" : "failed",
  );

  useEffect(() => {
    if (!reference) return;

    let cancelled = false;

    async function confirmPayment() {
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        try {
          const response = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reference }),
          });

          const data = await response.json();

          if (cancelled) return;

          if (response.ok && data.success) {
            setState("success");
            router.replace(getTicketRedirectPath(data.purchasedTickets ?? []));
            return;
          }
        } catch {
          // Network hiccup: fall through and retry.
        }

        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));

        if (cancelled) return;
      }

      setState("failed");
    }

    confirmPayment();

    return () => {
      cancelled = true;
    };
  }, [reference, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center">
        {state === "failed" ? (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              !
            </div>

            <h1 className="mt-5 text-xl font-bold text-slate-900">
              We could not confirm your payment yet
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              If you were charged, your ticket will appear in My Tickets
              shortly.
            </p>

            <Link
              href="/my-tickets"
              className="mt-6 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Go to my tickets
            </Link>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
              {state === "success" ? "✓" : "…"}
            </div>

            <h1 className="mt-5 text-xl font-bold text-slate-900">
              {state === "success"
                ? "Payment successful! 🎉"
                : "Confirming your payment..."}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {state === "success"
                ? "Taking you to your ticket..."
                : "Please do not close this page."}
            </p>
          </>
        )}
      </div>
    </main>
  );
}
