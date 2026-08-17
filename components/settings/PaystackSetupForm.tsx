"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { connectPaystack } from "@/lib/settings/payment-action";

interface Bank {
  id: number;
  name: string;
  code: string;
  longcode: string;
  active: boolean;
}

interface PaystackSetupFormProps {
  banks: Bank[];
}

export default function PaystackSetupForm({
  banks,
}: PaystackSetupFormProps) {
  const router = useRouter();

  const [businessName, setBusinessName] = useState("");
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    const result = await connectPaystack({
      businessName,
      bankCode,
      accountNumber,
    });

    if (!result.success) {
      setError(
        result.error ?? "Failed to connect Paystack.",
      );
      setIsSubmitting(false);
      return;
    }

    router.push("/settings/payments");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Business name */}
      <div>
        <label
          htmlFor="businessName"
          className="mb-2 block text-xs font-medium text-slate-700"
        >
          Business / Organizer Name
        </label>

        <input
          id="businessName"
          value={businessName}
          onChange={(event) =>
            setBusinessName(event.target.value)
          }
          placeholder="e.g. Eventify Events"
          className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
          required
        />
      </div>

      {/* Bank */}
      <div>
        <label
          htmlFor="bank"
          className="mb-2 block text-xs font-medium text-slate-700"
        >
          Bank
        </label>

        <select
          id="bank"
          value={bankCode}
          onChange={(event) =>
            setBankCode(event.target.value)
          }
          className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-900"
          required
        >
          <option value="">
            Select your bank
          </option>

          {banks
            .filter((bank) => bank.active)
            .map((bank) => (
              <option
                key={bank.id}
                value={bank.code}
              >
                {bank.name}
              </option>
            ))}
        </select>
      </div>

      {/* Account number */}
      <div>
        <label
          htmlFor="accountNumber"
          className="mb-2 block text-xs font-medium text-slate-700"
        >
          Account Number
        </label>

        <input
          id="accountNumber"
          value={accountNumber}
          onChange={(event) =>
            setAccountNumber(
              event.target.value.replace(/\D/g, ""),
            )
          }
          maxLength={10}
          inputMode="numeric"
          placeholder="10-digit account number"
          className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
          required
        />

        <p className="mt-2 text-xs text-slate-500">
          This is the bank account where your event
          payments will be settled.
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() =>
            router.push("/settings/payments")
          }
          className="rounded-md px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-slate-900 px-5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Connecting..."
            : "Connect Paystack"}
        </button>
      </div>
    </form>
  );
}