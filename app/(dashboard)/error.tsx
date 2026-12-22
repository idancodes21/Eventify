"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-yellow-500">
          Something went wrong
        </p>
        <h1 className="mt-3 text-2xl font-bold text-[#2D2D3F]">
          We could not load this page
        </h1>
        <p className="mt-3 text-sm text-gray-600">
          This is on our side, not yours. Please try again, or head back to the
          home page.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-md bg-yellow-400 px-6 py-2.5 text-sm font-semibold text-[#29273e] transition hover:bg-yellow-300"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-md border border-gray-300 px-6 py-2.5 text-sm font-semibold text-[#2D2D3F] transition hover:bg-gray-50"
          >
            Go home
          </Link>
        </div>

        {error.digest && (
          <p className="mt-6 text-xs text-gray-400">Reference: {error.digest}</p>
        )}
      </div>
    </main>
  );
}
