"use client";

import { useState } from "react";
import { MapPin, Search } from "lucide-react";

import { useUpdateSearchParams } from "./use-update-search-params";

interface EventSearchBarProps {
  cities: string[];
}

export default function EventSearchBar({ cities }: EventSearchBarProps) {
  const { searchParams, update } = useUpdateSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        update({ q: query.trim() });
      }}
      className="mx-auto flex w-full max-w-2xl overflow-hidden rounded-md bg-white shadow-lg"
    >
      <label className="flex flex-1 items-center gap-2 px-4">
        <Search className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
        <span className="sr-only">Search events</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search events, categories, location..."
          className="h-12 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
      </label>

      <label className="hidden items-center gap-2 border-l border-slate-200 px-3 sm:flex">
        <MapPin className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
        <span className="sr-only">Location</span>
        <select
          value={searchParams.get("city") ?? ""}
          onChange={(event) => update({ city: event.target.value })}
          className="h-12 bg-transparent text-sm text-slate-900 outline-none"
        >
          <option value="">All locations</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </label>

      <button
        type="submit"
        className="bg-yellow-400 px-5 text-sm font-semibold text-slate-900 transition hover:bg-yellow-300"
      >
        Search
      </button>
    </form>
  );
}
