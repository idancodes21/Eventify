import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { getPaystackBanks } from "@/lib/payments/paystack";
import PaystackSetupForm from "@/components/settings/PaystackSetupForm";

export default async function PaystackSetupPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const banks = await getPaystackBanks();

  return (
    <div className="max-w-2xl px-10 py-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Set up Paystack
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Connect your bank account to receive payments from
          ticket sales.
        </p>
      </div>

      <div className="mt-8">
        <PaystackSetupForm banks={banks} />
      </div>
    </div>
  );
}