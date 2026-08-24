import PaymentCallback from "@/components/Paymentcallback";
import { Suspense } from "react";


export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
              ✓
            </div>

            <h1 className="mt-5 text-xl font-bold text-slate-900">
              Processing payment...
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Please wait...
            </p>
          </div>
        </main>
      }
    >
      <PaymentCallback />
    </Suspense>
  );
}