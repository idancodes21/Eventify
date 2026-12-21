interface HasSession {
  nextSession: { startDate: string } | null;
}

/**
 * Splits events into upcoming and past. Events without a session date have
 * no date to compare, so they stay in "upcoming" rather than disappearing.
 * Order inside each group is kept as given.
 */
export function splitUpcomingAndPast<T extends HasSession>(
  events: T[],
  now: Date = new Date(),
) {
  const upcoming: T[] = [];
  const past: T[] = [];

  for (const event of events) {
    const isPast =
      event.nextSession !== null &&
      new Date(event.nextSession.startDate).getTime() < now.getTime();

    (isPast ? past : upcoming).push(event);
  }

  return { upcoming, past };
}
