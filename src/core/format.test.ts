import { expect, it } from "vitest";
import { createDefaultEras } from "./eras";
import { formatDate, formatSpan } from "./format";

let nextId = 1;
const eras = createDefaultEras(() => `era-${nextId++}`);

it.each([
  [{ year: -43 }, "44 BC"],
  [{ year: -43, month: 3 }, "March 44 BC"],
  [{ year: -43, month: 3, day: 15 }, "15 March 44 BC"],
  [{ year: 1969, month: 7, day: 20 }, "20 July AD 1969"],
])("writes %o as %s", (date, text) => {
  expect(formatDate(date, eras)).toBe(text);
});

it("labels each end of a span with its own era (trial)", () => {
  expect(formatSpan({ year: -26 }, { year: 14 }, eras)).toBe("27 BC to AD 14");
});
