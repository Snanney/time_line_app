import { describe, expect, it } from "vitest";
import {
  createDefaultEras,
  findEra,
  findEraProblems,
  findTickYears,
  formatYear,
  fromEraNumber,
  toEraNumber,
  type Era,
} from "./eras";

let nextId = 1;
const defaults = createDefaultEras(() => `era-${nextId++}`);
const [bc, ad] = defaults as [Era, Era];

/** An invented world with a gap between its two eras. */
const invented: Era[] = [
  {
    id: "dawn",
    label: "Dawn",
    labelPlacement: "before",
    direction: "forward",
    start: 100,
    end: 199,
    firstNumber: 1,
  },
  {
    id: "ember",
    label: "Ember",
    labelPlacement: "after",
    direction: "forward",
    start: 300,
    firstNumber: 0,
  },
];

describe("default eras", () => {
  it("are valid and have different ids", () => {
    expect(findEraProblems(defaults)).toEqual([]);
    expect(bc.id).not.toBe(ad.id);
  });

  it.each([
    [2026, "AD 2026"],
    [1, "AD 1"],
    [0, "1 BC"],
    [-1, "2 BC"],
    [-43, "44 BC"],
    [-752, "753 BC"],
  ])("show the year %i as %s", (year, text) => {
    expect(formatYear(defaults, year)).toBe(text);
  });
});

describe("custom eras", () => {
  it.each([
    [100, "Dawn 1"],
    [199, "Dawn 100"],
    [300, "0 Ember"],
    [305, "5 Ember"],
  ])("show the year %i as %s", (year, text) => {
    expect(formatYear(invented, year)).toBe(text);
  });

  it("show plain numbers in gaps and with no eras", () => {
    expect(formatYear(invented, 250)).toBe("250");
    expect(formatYear([], -43)).toBe("-43");
    expect(findEra(invented, 99)).toBeUndefined();
  });
});

describe("converting era numbers", () => {
  it("reads back every number it writes", () => {
    for (const era of [bc, ad, ...invented]) {
      for (let year = -500; year <= 500; year++) {
        if (findEra([era], year)) expect(fromEraNumber(era, toEraNumber(era, year))).toBe(year);
      }
    }
  });

  it("rejects numbers the era doesn't have", () => {
    expect(fromEraNumber(bc, 0)).toBeUndefined();
    expect(fromEraNumber(ad, 0)).toBeUndefined();
    expect(fromEraNumber(ad, 1.5)).toBeUndefined();
    const endsAt100 = { ...ad, end: 100 };
    expect(fromEraNumber(endsAt100, 100)).toBe(100);
    expect(fromEraNumber(endsAt100, 101)).toBeUndefined();
  });

  it("refuses an era with nothing to count from", () => {
    const { start: _start, ...broken } = ad;
    expect(() => toEraNumber(broken, 5)).toThrow(RangeError);
  });
});

describe("findEraProblems", () => {
  const { start: _start, ...noStart } = ad;
  const { end: _end, ...noEnd } = bc;

  it.each([
    ["not-whole", { ...ad, start: 1.5 }],
    ["not-whole", { ...ad, firstNumber: NaN }],
    ["missing-start", noStart],
    ["missing-end", noEnd],
    ["ends-before-start", { ...ad, end: 0 }],
  ])("finds %s", (kind, era) => {
    expect(findEraProblems([era])).toEqual([{ kind, eraId: era.id }]);
  });

  it("finds eras that share even one year", () => {
    expect(findEraProblems([bc, { ...ad, start: 0 }])).toEqual([
      { kind: "overlap", eraId: bc.id, otherEraId: ad.id },
    ]);
  });

  it("allows gaps", () => {
    expect(findEraProblems(invented)).toEqual([]);
  });
});

describe("findTickYears", () => {
  const labels = (eras: Era[], from: number, to: number, step: number) =>
    findTickYears(eras, from, to, step).map((year) => formatYear(eras, year));

  it("uses round numbers on both sides of the change from BC to AD", () => {
    expect(labels(defaults, -1100, 1100, 500)).toEqual(["1000 BC", "500 BC", "AD 500", "AD 1000"]);
  });

  it("includes both edges of the range", () => {
    expect(labels(defaults, -9, 10, 10)).toEqual(["10 BC", "AD 10"]);
  });

  it("marks every year with a step of 1", () => {
    expect(labels(defaults, -1, 2, 1)).toEqual(["2 BC", "1 BC", "AD 1", "AD 2"]);
  });

  it("restarts the numbering in each era and gap", () => {
    expect(labels(invented, 0, 350, 50)).toEqual([
      "0",
      "50",
      "Dawn 50",
      "Dawn 100",
      "200",
      "250",
      "0 Ember",
      "50 Ember",
    ]);
  });

  it("returns nothing for an empty range", () => {
    expect(findTickYears(defaults, 10, 5, 1)).toEqual([]);
  });

  it("rejects a step that would never finish", () => {
    expect(() => findTickYears(defaults, 0, 10, 0)).toThrow(RangeError);
    expect(() => findTickYears(defaults, 0, 10, 0.5)).toThrow(RangeError);
  });
});
