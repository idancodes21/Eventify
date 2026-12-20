"use client";

import { DATE_OPTIONS, PRICE_OPTIONS } from "@/lib/events/filter-events";

import { useUpdateSearchParams } from "./use-update-search-params"; 

interface EventFiltersProps {
  categories: string[];
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="border-b border-slate-200 py-5 first:pt-0">
      <legend className="mb-3 text-sm font-semibold text-slate-900">
        {title}
      </legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-slate-300 accent-slate-900"
      />
      {label}
    </label>
  );
}

export default function EventFilters({ categories }: EventFiltersProps) {
  const { searchParams, update } = useUpdateSearchParams();

  const selected = (key: string) => searchParams.getAll(key);

  /** Adds the value if it is not selected yet, removes it if it is. */
  function toggle(key: string, value: string) {
    const current = selected(key);

    update({
      [key]: current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    });
  }

  const hasFilters = ["price", "date", "on", "category"].some(
    (key) => searchParams.getAll(key).length > 0,
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Filters</h2>

        {hasFilters && (
          <button
            type="button"
            onClick={() =>
              update({ price: null, date: null, on: null, category: null })
            }
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <FilterGroup title="Price">
        {PRICE_OPTIONS.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            checked={selected("price").includes(option.value)}
            onChange={() => toggle("price", option.value)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Date">
        {DATE_OPTIONS.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            checked={selected("date").includes(option.value)}
            onChange={() => toggle("date", option.value)}
          />
        ))}

        <label className="block text-sm text-slate-600">
          <span className="mb-1 block">Pick a date</span>
          <input
            type="date"
            value={searchParams.get("on") ?? ""}
            onChange={(event) => update({ on: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-700"
          />
        </label>
      </FilterGroup>

      <FilterGroup title="Category">
        {categories.map((name) => (
          <Checkbox
            key={name}
            label={name}
            checked={selected("category").includes(name)}
            onChange={() => toggle("category", name)}
          />
        ))}
      </FilterGroup>
    </div>
  );
}
