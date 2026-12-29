# 0004: Use a custom time model with user-defined eras

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Users can define eras that work like BC and AD. Some eras count backwards, there is no year zero between BC and AD, and an invented timeline may not use real dates at all. JavaScript's `Date` handles none of this and has a limited range.

## Decision

Store each position as a plain number or a partial calendar date on a continuous scale. The smallest calendar unit is a day. An event has a start and, if it covers a span of time, an end. Treat eras purely as labels applied when a position is displayed. Details are in [data-model.md](../system/data-model.md).

## Alternatives

| Option | Why not |
| --- | --- |
| JavaScript `Date` or a date library | Limited range, no partial dates, no custom eras |
| Store the era and its number, such as "44 BC" | Changing an era could move or break events, and sorting needs era lookups |
| Fully custom calendars with their own months | Much more complex, and not requested |

## Consequences

- Sorting, scrolling and layout work on simple numbers.
- Eras can be edited without moving any event.
- The app needs its own date calculations, which must be thoroughly tested.
- Dates before 1582 follow the extended Gregorian calendar, so they can differ by some days from dates in historical sources.
- Custom month names and lengths would need a new ADR.
