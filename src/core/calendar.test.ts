import { describe, expect, it } from "vitest";
import {
  compareDates,
  daysInMonth,
  firstDay,
  isLeapYear,
  isValidDate,
  isValidSpan,
  lastDay,
  MAX_YEAR,
} from "./calendar";

describe("isLeapYear", () => {
  it.each([2024, 2000, 4, 0, -4, -400])("accepts %i", (year) => {
    expect(isLeapYear(year)).toBe(true);
  });
  it.each([2023, 1900, 1, -1, -100])("rejects %i", (year) => {
    expect(isLeapYear(year)).toBe(false);
  });
});

describe("daysInMonth", () => {
  it("allows for leap years", () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2023, 2)).toBe(28);
  });
  it("rejects a month that doesn't exist", () => {
    expect(() => daysInMonth(2024, 13)).toThrow(RangeError);
  });
});

describe("isValidDate", () => {
  it.each([
    { year: 1450 },
    { year: 0 },
    { year: -43, month: 3, day: 15 },
    { year: 2024, month: 2, day: 29 },
    { year: -MAX_YEAR },
  ])("accepts %o", (date) => {
    expect(isValidDate(date)).toBe(true);
  });

  it.each([
    { year: 1450.5 },
    { year: NaN },
    { year: MAX_YEAR + 1 },
    { year: 2024, month: 0 },
    { year: 2024, month: 13 },
    { year: 2024, month: 1.5 },
    { year: 2024, day: 5 },
    { year: 2023, month: 2, day: 29 },
    { year: 2024, month: 4, day: 31 },
    { year: 2024, month: 4, day: 0 },
  ])("rejects %o", (date) => {
    expect(isValidDate(date)).toBe(false);
  });
});

describe("day numbers", () => {
  it("counts from 1 January AD 1", () => {
    expect(firstDay({ year: 1 })).toBe(0);
    expect(lastDay({ year: 0 })).toBe(-1);
  });

  it("agrees with JavaScript's Date across its whole range", () => {
    const dayZero = new Date(0);
    dayZero.setUTCFullYear(1, 0, 1);
    for (let year = -271_000; year <= 275_000; year += 97) {
      const month = (Math.abs(year) % 12) + 1;
      const day = (Math.abs(year) % 28) + 1;
      const date = new Date(0);
      date.setUTCFullYear(year, month - 1, day);
      const expected = (date.getTime() - dayZero.getTime()) / 86_400_000;
      expect(firstDay({ year, month, day })).toBe(expected);
    }
  });

  it("never skips or repeats a day around the change from BC to AD", () => {
    let expected = firstDay({ year: -5 });
    for (let year = -5; year <= 5; year++) {
      for (let month = 1; month <= 12; month++) {
        for (let day = 1; day <= daysInMonth(year, month); day++) {
          expect(firstDay({ year, month, day })).toBe(expected++);
        }
      }
    }
  });

  it("stays exact at the furthest years", () => {
    for (const year of [-MAX_YEAR, MAX_YEAR]) {
      expect(Number.isSafeInteger(firstDay({ year }))).toBe(true);
      const length = isLeapYear(year) ? 366 : 365;
      expect(lastDay({ year }) - firstDay({ year }) + 1).toBe(length);
    }
  });

  it("covers everything a partial date could mean", () => {
    expect(firstDay({ year: 1914 })).toBe(firstDay({ year: 1914, month: 1, day: 1 }));
    expect(lastDay({ year: 1918 })).toBe(firstDay({ year: 1918, month: 12, day: 31 }));
    expect(lastDay({ year: 2024, month: 2 })).toBe(firstDay({ year: 2024, month: 2, day: 29 }));
  });

  it("rejects dates that don't exist", () => {
    expect(() => firstDay({ year: 2023, month: 2, day: 29 })).toThrow(RangeError);
    expect(() => lastDay({ year: 2023, month: 13 })).toThrow(RangeError);
  });
});

describe("compareDates", () => {
  it("sorts from past to future", () => {
    const dates = [{ year: 14 }, { year: -43, month: 3, day: 15 }, { year: -43 }, { year: -752 }];
    expect(dates.toSorted(compareDates)).toEqual([
      { year: -752 },
      { year: -43 },
      { year: -43, month: 3, day: 15 },
      { year: 14 },
    ]);
  });
});

describe("isValidSpan", () => {
  it("accepts an end in the same partly known year as the start", () => {
    expect(isValidSpan({ year: 1914, month: 7, day: 28 }, { year: 1914 })).toBe(true);
  });
  it("accepts a single day", () => {
    const day = { year: 1969, month: 7, day: 20 };
    expect(isValidSpan(day, day)).toBe(true);
  });
  it("rejects an end before the start", () => {
    expect(isValidSpan({ year: 1918 }, { year: 1914 })).toBe(false);
  });
  it("rejects dates that don't exist", () => {
    expect(isValidSpan({ year: 1914 }, { year: 1918, month: 13 })).toBe(false);
  });
});
