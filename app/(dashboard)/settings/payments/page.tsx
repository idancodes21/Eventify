import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function PaymentSettingsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Payment Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Connect a payment provider to receive payments from attendees
          for your ticketed events.
        </p>
      </div>

      <div className="space-y-4">
        {/* Paystack */}
        <div className="flex items-center justify-between rounded-lg border border-slate-200 p-5">
          <div>
            <h2 className="font-medium text-slate-900">
              Paystack
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Accept card, bank transfer, and other Paystack payments.
            </p>
          </div>

          <button
            type="button"
            className="rounded-md bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Connect
          </button>
        </div>

        {/* Flutterwave */}
        <div className="flex items-center justify-between rounded-lg border border-slate-200 p-5">
          <div>
            <h2 className="font-medium text-slate-900">
              Flutterwave
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Accept payments through Flutterwave.
            </p>
          </div>

          <button
            type="button"
            className="rounded-md border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Connect
          </button>
        </div>
      </div>
    </div>
  );
}