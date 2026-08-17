import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function PaymentSettingsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const paystackAccount = await prisma.paymentAccount.findUnique({
    where: {
      userId_provider: {
        userId: session.user.id,
        provider: "PAYSTACK",
      },
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Payment Settings
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-slate-500">
          Connect a payment provider to receive payments from attendees
          for your ticketed events.
        </p>
      </div>

      {/* Paystack */}
      <div className="flex items-center justify-between rounded-lg border border-slate-200 p-5">
        <div>
          <h2 className="font-medium text-slate-900">
            Paystack
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Accept card, bank transfer, and other Paystack payments.
          </p>

          {paystackAccount?.status === "CONNECTED" && (
            <p className="mt-2 text-xs text-green-600">
              Your Paystack account is connected.
            </p>
          )}
        </div>

        {paystackAccount?.status === "CONNECTED" ? (
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-green-600">
              Connected
            </span>

            <Link
              href="/settings/payments/paystack"
              className="rounded-md border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Manage
            </Link>
          </div>
        ) : (
          <Link
            href="/settings/payments/paystack"
            className="rounded-md bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Set up Paystack
          </Link>
        )}
      </div>

      {/* Information */}
      <div className="mt-8 rounded-lg bg-slate-50 p-5">
        <h3 className="text-sm font-medium text-slate-900">
          About payments
        </h3>

        <p className="mt-2 text-xs leading-5 text-slate-500">
          Connect your Paystack account once and use it for your
          ticketed events. Once connected, you can select Paystack
          when creating a paid event.
        </p>
      </div>
    </div>
  );
}