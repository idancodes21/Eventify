"use client";

import { SORT_OPTIONS } from "@/lib/events/filter-events";

import { useUpdateSearchParams } from "./use-update-search-params";

export default function SortSelect() {
  const { searchParams, update } = useUpdateSearchParams();

  return (
    <label className="flex items-center gap-2 text-xs text-slate-500">
      Sort by:
      <select
        value={searchParams.get("sort") ?? "relevance"}
        onChange={(event) =>
          update({
            sort: event.target.value === "relevance" ? null : event.target.value,
          })
        }
        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
