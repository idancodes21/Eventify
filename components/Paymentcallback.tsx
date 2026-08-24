"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function PaymentCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [status, setStatus] = useState("Payment successful! 🎉");

  useEffect(() => {
    const ticketName = searchParams.get("ticketName");
    const quantity = searchParams.get("quantity");

    if (ticketName && quantity) {
      setStatus(
        `You bought ${quantity} ${ticketName} Ticket${
          Number(quantity) === 1 ? "" : "s"
        } 🎉`
      );
    } else if (ticketName) {
      setStatus(`You bought "${ticketName}" 🎉`);
    }

    const timer = setTimeout(() => {
      router.push("/");
    }, 3000);

    return () => clearTimeout(timer);
  }, [router, searchParams]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
          ✓
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">
          {status}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Taking you back to Eventify...
        </p>
      </div>
    </main>
  );
}