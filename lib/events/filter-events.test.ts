import { describe, expect, it } from "vitest";

import {
  getCategoryNames,
  getCityNames,
  getEventsForFilters,
  parseEventFilters,
  type FilterableEvent,
} from "./filter-events";

const NOW = new Date("2026-12-20T10:00:00.000Z");

function makeEvent(
  title: string,
  overrides: Partial<FilterableEvent> = {},
): FilterableEvent {
  return {
    title,
    description: "",
    category: { name: "Technology" },
    venue: { name: "Hall", city: "Mumbai" },
    nextSession: { startDate: "2026-12-25T10:00:00.000Z" },
    startingPrice: 1000,
    interestedCount: 0,
    ...overrides,
  };
}

const titles = (events: FilterableEvent[]) => events.map((e) => e.title);
const filters = (params: Record<string, string | string[]>) =>
  parseEventFilters(params);

describe("parseEventFilters", () => {
  it("returns safe defaults for empty params", () => {
    expect(parseEventFilters({})).toEqual({
      q: "",
      city: "",
      price: [],
      date: [],
      on: "",
      category: [],
      sort: "relevance",
    });
  });

  it("accepts one value or several for multi-value params", () => {
    expect(filters({ category: "Gaming" }).category).toEqual(["Gaming"]);
    expect(filters({ category: ["Gaming", "Technology"] }).category).toEqual([
      "Gaming",
      "Technology",
    ]);
  });

  it("ignores an unknown sort and a malformed date", () => {
    const parsed = filters({ sort: "hacked", on: "tomorrow-ish" });
    expect(parsed.sort).toBe("relevance");
    expect(parsed.on).toBe("");
  });
});

describe("price filter", () => {
  const events = [
    makeEvent("Free", { startingPrice: 0 }),
    makeEvent("Paid", { startingPrice: 500 }),
    makeEvent("Unknown", { startingPrice: null }),
  ];

  it("shows only free events", () => {
    expect(titles(getEventsForFilters(events, filters({ price: "free" }), NOW))).toEqual(["Free"]);
  });

  it("shows only paid events (unknown price is not paid)", () => {
    expect(titles(getEventsForFilters(events, filters({ price: "paid" }), NOW))).toEqual(["Paid"]);
  });

  it("shows both when both boxes are ticked", () => {
    expect(
      titles(getEventsForFilters(events, filters({ price: ["free", "paid"] }), NOW)),
    ).toEqual(["Free", "Paid"]);
  });
});

describe("date filter", () => {
  const events = [
    makeEvent("Today", { nextSession: { startDate: "2026-12-20T18:00:00.000Z" } }),
    makeEvent("Tomorrow", { nextSession: { startDate: "2026-12-21T09:00:00.000Z" } }),
    makeEvent("In 5 days", { nextSession: { startDate: "2026-12-25T09:00:00.000Z" } }),
    makeEvent("Next month", { nextSession: { startDate: "2027-01-20T09:00:00.000Z" } }),
    makeEvent("No session", { nextSession: null }),
  ];

  it("today", () => {
    expect(titles(getEventsForFilters(events, filters({ date: "today" }), NOW))).toEqual(["Today"]);
  });

  it("tomorrow", () => {
    expect(titles(getEventsForFilters(events, filters({ date: "tomorrow" }), NOW))).toEqual(["Tomorrow"]);
  });

  it("this week covers the next 7 days", () => {
    expect(titles(getEventsForFilters(events, filters({ date: "week" }), NOW))).toEqual([
      "Today",
      "Tomorrow",
      "In 5 days",
    ]);
  });

  it("this weekend, when today is Sunday, is Saturday + Sunday just gone/now", () => {
    const sat = makeEvent("Saturday", { nextSession: { startDate: "2026-12-19T12:00:00.000Z" } });
    const result = getEventsForFilters([sat, ...events], filters({ date: "weekend" }), NOW);
    expect(titles(result)).toEqual(["Saturday", "Today"]);
  });

  it("a picked day matches only that day", () => {
    expect(titles(getEventsForFilters(events, filters({ on: "2026-12-25" }), NOW))).toEqual(["In 5 days"]);
  });

  it("hides events without a session when a date filter is on", () => {
    expect(titles(getEventsForFilters(events, filters({ date: "week" }), NOW))).not.toContain("No session");
  });

  it("shows events without a session when no date filter is on", () => {
    expect(titles(getEventsForFilters(events, filters({}), NOW))).toContain("No session");
  });
});

describe("search, location and category", () => {
  const events = [
    makeEvent("Tech Summit", { category: { name: "Technology" } }),
    makeEvent("Yoga Day", {
      category: { name: "Health" },
      venue: { name: "Studio", city: "Online" },
      description: "Mindfulness session",
    }),
    makeEvent("Game Expo", {
      category: { name: "Gaming" },
      venue: { name: "Expo Centre", city: "Malad, Mumbai" },
    }),
  ];

  it("searches title, description, category and venue case-insensitively", () => {
    expect(titles(getEventsForFilters(events, filters({ q: "SUMMIT" }), NOW))).toEqual(["Tech Summit"]);
    expect(titles(getEventsForFilters(events, filters({ q: "mindful" }), NOW))).toEqual(["Yoga Day"]);
    expect(titles(getEventsForFilters(events, filters({ q: "gaming" }), NOW))).toEqual(["Game Expo"]);
    expect(titles(getEventsForFilters(events, filters({ q: "expo centre" }), NOW))).toEqual(["Game Expo"]);
  });

  it("filters by location, matching 'Malad, Mumbai' for Mumbai", () => {
    expect(titles(getEventsForFilters(events, filters({ city: "Mumbai" }), NOW))).toEqual([
      "Tech Summit",
      "Game Expo",
    ]);
  });

  it("filters by one or more categories", () => {
    expect(
      titles(getEventsForFilters(events, filters({ category: ["Gaming", "Health"] }), NOW)),
    ).toEqual(["Yoga Day", "Game Expo"]);
  });

  it("combines filters (AND between groups)", () => {
    expect(
      titles(getEventsForFilters(events, filters({ city: "Mumbai", category: "Gaming" }), NOW)),
    ).toEqual(["Game Expo"]);
  });

  it("returns nothing when nothing matches", () => {
    expect(getEventsForFilters(events, filters({ q: "zzz" }), NOW)).toEqual([]);
  });
});

describe("sorting", () => {
  const events = [
    makeEvent("B", { startingPrice: 500, interestedCount: 5, nextSession: { startDate: "2026-12-30T00:00:00.000Z" } }),
    makeEvent("A", { startingPrice: 100, interestedCount: 50, nextSession: { startDate: "2026-12-22T00:00:00.000Z" } }),
    makeEvent("C", { startingPrice: null, interestedCount: 20, nextSession: null }),
  ];

  it("keeps the original order for relevance without a search", () => {
    expect(titles(getEventsForFilters(events, filters({}), NOW))).toEqual(["B", "A", "C"]);
  });

  it("puts title matches first for relevance with a search", () => {
    const list = [
      makeEvent("Other", { description: "yoga inside" }),
      makeEvent("Yoga Day"),
    ];
    expect(titles(getEventsForFilters(list, filters({ q: "yoga" }), NOW))).toEqual(["Yoga Day", "Other"]);
  });

  it("sorts by soonest date, no session last", () => {
    expect(titles(getEventsForFilters(events, filters({ sort: "date" }), NOW))).toEqual(["A", "B", "C"]);
  });

  it("sorts by price, unknown price last", () => {
    expect(titles(getEventsForFilters(events, filters({ sort: "price-asc" }), NOW))).toEqual(["A", "B", "C"]);
    expect(titles(getEventsForFilters(events, filters({ sort: "price-desc" }), NOW))).toEqual(["B", "A", "C"]);
  });

  it("sorts by most interested", () => {
    expect(titles(getEventsForFilters(events, filters({ sort: "popular" }), NOW))).toEqual(["A", "C", "B"]);
  });

  it("does not change the original array", () => {
    const copy = [...events];
    getEventsForFilters(events, filters({ sort: "popular" }), NOW);
    expect(events).toEqual(copy);
  });
});

describe("option lists", () => {
  const events = [
    makeEvent("1", { category: { name: "Gaming" }, venue: { name: "x", city: "Malad, Mumbai" } }),
    makeEvent("2", { category: { name: "Gaming" }, venue: { name: "x", city: "Mumbai" } }),
    makeEvent("3", { category: { name: "Art" }, venue: { name: "x", city: "Online" } }),
  ];

  it("lists each category once, sorted", () => {
    expect(getCategoryNames(events)).toEqual(["Art", "Gaming"]);
  });

  it("lists each city once, merging 'Malad, Mumbai' into Mumbai", () => {
    expect(getCityNames(events)).toEqual(["Mumbai", "Online"]);
  });
});
