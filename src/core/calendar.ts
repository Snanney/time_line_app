/**
 * Calendar dates on the Gregorian calendar, extended backwards without limit.
 * Years include zero: 1 is AD 1, 0 is 1 BC and -1 is 2 BC.
 * See architecture/system/data-model.md.
 */

/** A date known to the year, the month or the day. */
export interface CalendarDate {
  readonly year: number;
  /** 1 to 12 */
  readonly month?: number;
  /** 1 to 31. Needs a month. */
  readonly day?: number;
}

/** The furthest year from zero, in either direction. Day numbers stay exact within it. */
export const MAX_YEAR = 100_000_000_000;

const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number): number {
  const length = MONTH_LENGTHS[month - 1];
  if (length === undefined) throw new RangeError(`There is no month ${month}`);
  return month === 2 && isLeapYear(year) ? 29 : length;
}

export function isValidDate({ year, month, day }: CalendarDate): boolean {
  if (!Number.isInteger(year) || Math.abs(year) > MAX_YEAR) return false;
  if (month === undefined) return day === undefined;
  if (!Number.isInteger(month) || month < 1 || month > 12) return false;
  if (day === undefined) return true;
  return Number.isInteger(day) && day >= 1 && day <= daysInMonth(year, month);
}

/** Counts days from 1 January AD 1, which is day 0. */
function dayNumber(year: number, month: number, day: number): number {
  // Years are counted from March, so a leap day is always the last day of its year
  const marchYear = month > 2 ? year : year - 1;
  const monthsSinceMarch = (month + 9) % 12;
  const dayOfYear = Math.floor((153 * monthsSinceMarch + 2) / 5) + day - 1;
  const leapDays =
    Math.floor(marchYear / 4) - Math.floor(marchYear / 100) + Math.floor(marchYear / 400);
  return marchYear * 365 + leapDays + dayOfYear - 306;
}

function assertValid(date: CalendarDate): void {
  if (!isValidDate(date)) throw new RangeError(`Not a valid date: ${JSON.stringify(date)}`);
}

/** The first day a date could mean. For "1914", this is 1 January 1914. */
export function firstDay(date: CalendarDate): number {
  assertValid(date);
  return dayNumber(date.year, date.month ?? 1, date.day ?? 1);
}

/** The last day a date could mean. For "1918", this is 31 December 1918. */
export function lastDay(date: CalendarDate): number {
  assertValid(date);
  const month = date.month ?? 12;
  return dayNumber(date.year, month, date.day ?? daysInMonth(date.year, month));
}

/** Sorts dates by when they begin. */
export function compareDates(a: CalendarDate, b: CalendarDate): number {
  return firstDay(a) - firstDay(b);
}

/** Whether an event could run from `start` to the end of `end`. */
export function isValidSpan(start: CalendarDate, end: CalendarDate): boolean {
  return isValidDate(start) && isValidDate(end) && lastDay(end) >= firstDay(start);
}
