/**
 * Eras label and number a stretch of the timeline, the way BC and AD do.
 * They change how a year is displayed, never where it is.
 * See architecture/system/data-model.md.
 */

export interface Era {
  readonly id: string;
  readonly label: string;
  /** Where the label goes: "AD 14" is before, "44 BC" is after. */
  readonly labelPlacement: "before" | "after";
  /** Whether numbers count up or down as time passes. */
  readonly direction: "forward" | "backward";
  /** The first year included. Required when counting forward. */
  readonly start?: number;
  /** The last year included. Required when counting backward. */
  readonly end?: number;
  /** The number at the edge where counting begins. */
  readonly firstNumber: number;
}

export type EraProblem =
  | { readonly kind: "not-whole"; readonly eraId: string }
  | { readonly kind: "missing-start"; readonly eraId: string }
  | { readonly kind: "missing-end"; readonly eraId: string }
  | { readonly kind: "ends-before-start"; readonly eraId: string }
  | { readonly kind: "overlap"; readonly eraId: string; readonly otherEraId: string };

const startOf = (era: Era) => era.start ?? -Infinity;
const endOf = (era: Era) => era.end ?? Infinity;

/** The eras a new calendar timeline begins with. */
export function createDefaultEras(createId: () => string): Era[] {
  return [
    {
      id: createId(),
      label: "BC",
      labelPlacement: "after",
      direction: "backward",
      end: 0,
      firstNumber: 1,
    },
    {
      id: createId(),
      label: "AD",
      labelPlacement: "before",
      direction: "forward",
      start: 1,
      firstNumber: 1,
    },
  ];
}

/** Lists everything wrong with a set of eras. An empty list means they can be used. */
export function findEraProblems(eras: readonly Era[]): EraProblem[] {
  const problems: EraProblem[] = [];

  for (const era of eras) {
    const numbers = [era.start, era.end, era.firstNumber].filter((n) => n !== undefined);
    if (!numbers.every(Number.isSafeInteger)) problems.push({ kind: "not-whole", eraId: era.id });
    if (era.direction === "forward" && era.start === undefined) {
      problems.push({ kind: "missing-start", eraId: era.id });
    }
    if (era.direction === "backward" && era.end === undefined) {
      problems.push({ kind: "missing-end", eraId: era.id });
    }
    if (endOf(era) < startOf(era)) problems.push({ kind: "ends-before-start", eraId: era.id });
  }

  eras.forEach((era, index) => {
    for (const other of eras.slice(index + 1)) {
      if (startOf(era) <= endOf(other) && startOf(other) <= endOf(era)) {
        problems.push({ kind: "overlap", eraId: era.id, otherEraId: other.id });
      }
    }
  });

  return problems;
}

export function findEra(eras: readonly Era[], year: number): Era | undefined {
  return eras.find((era) => year >= startOf(era) && year <= endOf(era));
}

/** The year counting begins from, and the direction it goes. */
function origin(era: Era): { year: number; sign: 1 | -1 } {
  const forward = era.direction === "forward";
  const year = forward ? era.start : era.end;
  if (year === undefined) throw new RangeError(`Era "${era.label}" has no year to count from`);
  return { year, sign: forward ? 1 : -1 };
}

/** The number an era shows for a year. BC shows 44 for the year -43. */
export function toEraNumber(era: Era, year: number): number {
  const { year: from, sign } = origin(era);
  return era.firstNumber + sign * (year - from);
}

/** The year an era's number stands for, or undefined if the era doesn't reach it. */
export function fromEraNumber(era: Era, number: number): number | undefined {
  const { year: from, sign } = origin(era);
  const year = from + sign * (number - era.firstNumber);
  return Number.isSafeInteger(year) && year >= startOf(era) && year <= endOf(era)
    ? year
    : undefined;
}

/** Writes a year as a reader would see it, such as "44 BC". Years in no era are plain numbers. */
export function formatYear(eras: readonly Era[], year: number): string {
  const era = findEra(eras, year);
  if (!era) return String(year);
  const number = toEraNumber(era, year);
  return era.labelPlacement === "before" ? `${era.label} ${number}` : `${number} ${era.label}`;
}

/**
 * Chooses the years to mark between `from` and `to`, so that the displayed numbers are
 * multiples of `step`. With a step of 500 this gives 500 BC and AD 500, not 501 BC.
 */
export function findTickYears(
  eras: readonly Era[],
  from: number,
  to: number,
  step: number,
): number[] {
  if (![from, to, step].every(Number.isSafeInteger) || step < 1) {
    throw new RangeError("Ticks need whole years and a step of at least 1");
  }

  const years: number[] = [];
  let year = from;
  while (year <= to) {
    // Work through one era, or one gap between eras, at a time
    const era = findEra(eras, year);
    const sectionStart = year;
    const nextStart = Math.min(...eras.map(startOf).filter((start) => start > sectionStart));
    const sectionEnd = Math.min(to, era ? endOf(era) : nextStart - 1);

    const number = era ? toEraNumber(era, year) : year;
    const sign = era ? origin(era).sign : 1;
    const remainder = ((number % step) + step) % step;
    const untilFirst = sign === 1 ? (step - remainder) % step : remainder;
    for (year += untilFirst; year <= sectionEnd; year += step) years.push(year);

    year = sectionEnd + 1;
  }
  return years;
}
