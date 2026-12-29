import type { CalendarDate } from "./calendar";
import { formatYear, type Era } from "./eras";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Writes only what is known about a date: "44 BC", "March 44 BC" or "15 March 44 BC". */
export function formatDate(date: CalendarDate, eras: readonly Era[]): string {
  const month = date.month === undefined ? undefined : MONTHS[date.month - 1];
  return [date.day, month, formatYear(eras, date.year)]
    .filter((part) => part !== undefined)
    .join(" ");
}

/** Writes a span with each end in its own era, such as "27 BC to AD 14". */
export function formatSpan(start: CalendarDate, end: CalendarDate, eras: readonly Era[]): string {
  return `${formatDate(start, eras)} to ${formatDate(end, eras)}`;
}
