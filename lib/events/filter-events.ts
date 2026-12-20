export type SortOption = "relevance" | "date" | "price-asc" | "price-desc" | "popular";

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "date", label: "Date (soonest)" },
  { value: "price-asc", label: "Price (low to high)" },
  { value: "price-desc", label: "Price (high to low)" },
  { value: "popular", label: "Most interested" },
];

export const PRICE_OPTIONS = [
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
] as const;

export const DATE_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "week", label: "This week" },
  { value: "weekend", label: "This weekend" },
] as const;

export interface EventFilters {
  q: string;
  city: string;
  price: string[];
  date: string[];
  /** A specific day, formatted YYYY-MM-DD. */
  on: string;
  category: string[];
  sort: SortOption;
}

/** The fields the filters need. Real events and mock events both satisfy this. */
export interface FilterableEvent {
  title: string;
  description: string;
  category: { name: string };
  venue: { name: string; city: string };
  nextSession: { startDate: string } | null;
  startingPrice: number | null;
  interestedCount: number;
}

type RawParams = Record<string, string | string[] | undefined>;

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return (Array.isArray(value) ? value : [value]).filter(Boolean);
}

function toString(value: string | string[] | undefined): string {
  return toArray(value)[0] ?? "";
}

/** Turns the URL's search params into a safe, fully-populated filter object. */
export function parseEventFilters(params: RawParams): EventFilters {
  const sort = toString(params.sort);

  return {
    q: toString(params.q).trim(),
    city: toString(params.city).trim(),
    price: toArray(params.price),
    date: toArray(params.date),
    on: /^\d{4}-\d{2}-\d{2}$/.test(toString(params.on)) ? toString(params.on) : "",
    category: toArray(params.category),
    sort: SORT_OPTIONS.some((option) => option.value === sort)
      ? (sort as SortOption)
      : "relevance",
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfUtcDay(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** [start, end) of a named date range, using UTC like the rest of the app. */
function getDateRange(name: string, now: Date): [number, number] | null {
  const today = startOfUtcDay(now);

  switch (name) {
    case "today":
      return [today, today + DAY_MS];
    case "tomorrow":
      return [today + DAY_MS, today + 2 * DAY_MS];
    case "week":
      return [today, today + 7 * DAY_MS];
    case "weekend": {
      const day = now.getUTCDay(); // 0 = Sunday ... 6 = Saturday
      const saturday =
        day === 0 ? today - DAY_MS : day === 6 ? today : today + (6 - day) * DAY_MS;
      return [saturday, saturday + 2 * DAY_MS];
    }
    default:
      return null;
  }
}

function matchesDate(event: FilterableEvent, filters: EventFilters, now: Date) {
  const hasDateFilter = filters.date.length > 0 || filters.on !== "";

  if (!hasDateFilter) return true;
  if (!event.nextSession) return false;

  const start = new Date(event.nextSession.startDate).getTime();

  const inNamedRange = filters.date.some((name) => {
    const range = getDateRange(name, now);
    return range !== null && start >= range[0] && start < range[1];
  });

  const onPickedDay =
    filters.on !== "" &&
    startOfUtcDay(new Date(event.nextSession.startDate)) ===
      Date.parse(`${filters.on}T00:00:00.000Z`);

  return inNamedRange || onPickedDay;
}

function matchesPrice(event: FilterableEvent, filters: EventFilters) {
  if (filters.price.length === 0) return true;

  const price = event.startingPrice;

  return filters.price.some((option) => {
    if (option === "free") return price === 0;
    if (option === "paid") return price !== null && price > 0;
    return false;
  });
}

function searchText(event: FilterableEvent) {
  return [
    event.title,
    event.description,
    event.category.name,
    event.venue.name,
    event.venue.city,
  ]
    .join(" ")
    .toLowerCase();
}

export function filterEvents<T extends FilterableEvent>(
  events: T[],
  filters: EventFilters,
  now: Date = new Date(),
): T[] {
  const query = filters.q.toLowerCase();
  const city = filters.city.toLowerCase();

  return events.filter((event) => {
    if (query && !searchText(event).includes(query)) return false;
    if (city && !event.venue.city.toLowerCase().includes(city)) return false;
    if (
      filters.category.length > 0 &&
      !filters.category.includes(event.category.name)
    ) {
      return false;
    }
    if (!matchesPrice(event, filters)) return false;
    if (!matchesDate(event, filters, now)) return false;

    return true;
  });
}

function startTime(event: FilterableEvent) {
  return event.nextSession
    ? new Date(event.nextSession.startDate).getTime()
    : Number.POSITIVE_INFINITY;
}

export function sortEvents<T extends FilterableEvent>(
  events: T[],
  filters: EventFilters,
): T[] {
  const sorted = [...events];

  switch (filters.sort) {
    case "date":
      return sorted.sort((a, b) => startTime(a) - startTime(b));
    case "price-asc":
      return sorted.sort(
        (a, b) =>
          (a.startingPrice ?? Number.POSITIVE_INFINITY) -
          (b.startingPrice ?? Number.POSITIVE_INFINITY),
      );
    case "price-desc":
      return sorted.sort(
        (a, b) => (b.startingPrice ?? -1) - (a.startingPrice ?? -1),
      );
    case "popular":
      return sorted.sort((a, b) => b.interestedCount - a.interestedCount);
    default: {
      // Relevance: with a search term, title matches come first. Otherwise keep the original order.
      const query = filters.q.toLowerCase();
      if (!query) return sorted;

      const rank = (event: T) => (event.title.toLowerCase().includes(query) ? 0 : 1);
      return sorted.sort((a, b) => rank(a) - rank(b));
    }
  }
}

export function getEventsForFilters<T extends FilterableEvent>(
  events: T[],
  filters: EventFilters,
  now: Date = new Date(),
): T[] {
  return sortEvents(filterEvents(events, filters, now), filters);
}

/** Distinct values for the sidebar and location dropdown, built from the data itself. */
export function getCategoryNames(events: FilterableEvent[]): string[] {
  return [...new Set(events.map((event) => event.category.name))].sort();
}

export function getCityNames(events: FilterableEvent[]): string[] {
  // "Malad, Mumbai" -> "Mumbai", so related venues share one location option.
  const cities = events.map((event) => event.venue.city.split(",").pop()!.trim());
  return [...new Set(cities)].sort();
}
