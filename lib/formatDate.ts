/**
 * Returns the abbreviated, uppercase month from an ISO date string.
 * e.g. "2026-09-16T00:00:00.000Z" -> "SEP"
 */
export function formatMonth(isoDate: string): string {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  })
    .format(date)
    .toUpperCase();
}

/**
 * Returns the day of month from an ISO date string.
 * e.g. "2026-09-16T00:00:00.000Z" -> "16"
 */
export function formatDay(isoDate: string): string {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/**
 * Returns a 12-hour clock time with AM/PM from an ISO date string.
 * e.g. "2026-09-16T00:00:00.000Z" -> "12:00 AM"
 */
export function formatTime(isoDate: string): string {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(date);
}

/**
 * Returns a short month and day from an ISO date string.
 * e.g. "2026-12-16T10:30:00.000Z" -> "Dec 16"
 */
export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
