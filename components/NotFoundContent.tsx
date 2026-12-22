import Link from "next/link";

export default function NotFoundContent() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-md text-center">
        <p className="text-6xl font-bold text-yellow-400">404</p>
        <h1 className="mt-4 text-2xl font-bold text-[#2D2D3F]">
          We could not find that page
        </h1>
        <p className="mt-3 text-sm text-gray-600">
          The link may be broken, or the event may have been removed.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/events"
            className="rounded-md bg-yellow-400 px-6 py-2.5 text-sm font-semibold text-[#29273e] transition hover:bg-yellow-300"
          >
            Browse events
          </Link>
          <Link
            href="/"
            className="rounded-md border border-gray-300 px-6 py-2.5 text-sm font-semibold text-[#2D2D3F] transition hover:bg-gray-50"
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
