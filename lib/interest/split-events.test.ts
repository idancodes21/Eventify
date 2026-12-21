import { describe, expect, it } from "vitest";

import { splitUpcomingAndPast } from "./split-events";

const NOW = new Date("2026-12-21T12:00:00.000Z");

const event = (name: string, startDate: string | null) => ({
  name,
  nextSession: startDate ? { startDate } : null,
});

describe("splitUpcomingAndPast", () => {
  it("separates future events from past ones", () => {
    const { upcoming, past } = splitUpcomingAndPast(
      [
        event("future", "2026-12-25T10:00:00.000Z"),
        event("old", "2026-12-01T10:00:00.000Z"),
      ],
      NOW,
    );

    expect(upcoming.map((e) => e.name)).toEqual(["future"]);
    expect(past.map((e) => e.name)).toEqual(["old"]);
  });

  it("treats an event starting later today as upcoming", () => {
    const { upcoming } = splitUpcomingAndPast(
      [event("tonight", "2026-12-21T18:00:00.000Z")],
      NOW,
    );

    expect(upcoming).toHaveLength(1);
  });

  it("keeps events without a date in upcoming instead of hiding them", () => {
    const { upcoming, past } = splitUpcomingAndPast([event("tba", null)], NOW);

    expect(upcoming).toHaveLength(1);
    expect(past).toHaveLength(0);
  });

  it("keeps the original order inside each group", () => {
    const { upcoming } = splitUpcomingAndPast(
      [
        event("b", "2026-12-30T00:00:00.000Z"),
        event("a", "2026-12-24T00:00:00.000Z"),
      ],
      NOW,
    );

    expect(upcoming.map((e) => e.name)).toEqual(["b", "a"]);
  });

  it("handles an empty list", () => {
    expect(splitUpcomingAndPast([], NOW)).toEqual({ upcoming: [], past: [] });
  });
});
