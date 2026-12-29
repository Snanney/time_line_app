# Data model

The reasoning is in [ADR 0004](../decisions/0004-custom-time-model-and-eras.md).

## Structure

```mermaid
erDiagram
    LIBRARY ||--o{ TIMELINE : contains
    TIMELINE ||--o{ EVENT : has
    TIMELINE ||--o{ ERA : defines
    EVENT ||--o{ IMAGE : "may have"
```

| Item | Fields |
| --- | --- |
| Library | `schemaVersion`, `timelines` |
| Timeline | `id`, `title`, `description?`, `theme`, `scale`, `center?`, `eras`, `events`, `createdAt`, `updatedAt` |
| Event | `id`, `title`, `description?`, `start`, `end?`, `color?`, `images` |
| Image | `id`, `file`, `width`, `height`, `alt?` |
| Era | `id`, `label`, `labelPlacement`, `direction`, `start?`, `end?`, `firstNumber` |

`?` marks an optional field. IDs are UUIDs. `images` can be empty. `theme` is a theme ID, and `color` is one of the numbered event colours in that theme. Both are defined in [themes.md](themes.md).

## Positions on the timeline

A timeline uses one of two scales:

- **Calendar:** a position has a `year`, and optionally a `month` and `day`. Leaving out the month or day means the date is only known to that precision. There is no time of day.
- **Numeric:** a position is a number in a unit the user names, such as "cycles" or "million years".

Calendar years are stored as plain integers that include zero, using the Gregorian calendar extended backwards. Year `1` is AD 1, year `0` is 1 BC and year `-1` is 2 BC. Users only see the era label, never the stored number. Years can go up to 100 billion in either direction, which keeps day calculations exact.

JavaScript's `Date` is not used for positions. It covers only about 271,800 years either side of 1970 and can't represent "sometime in 1450".

## Points and spans

- An event with only a `start` is a **point**. It doesn't mean the event is ongoing.
- An event with a `start` and `end` is a **span**, drawn as a bar.
- A calendar span includes the whole of its end date. A span from 1914 to 1918 runs from 1 January 1914 to 31 December 1918.
- A point known only to the month or year is drawn at the beginning of that period and labelled with only what is known.
- `end` can't be before `start`.
- A span can cross eras. Each end is labelled using its own era, such as "27 BC to AD 14".
- Events that would overlap on screen are placed in separate rows.

## Images

- An event can have any number of images, in an order the user chooses. The first is shown on the timeline, and the rest appear when the event is opened.
- `file` is the image's name inside the library file. See [storage.md](storage.md).
- `alt` is a description for screen readers. The app asks for it but doesn't require it.

## Eras

An era gives a stretch of the timeline its own label and numbering. It changes how a position is displayed, never where it is.

| Field | Meaning |
| --- | --- |
| `label` | Text such as `BC` |
| `labelPlacement` | `before` or `after` the number |
| `direction` | `forward` counts up over time, `backward` counts down |
| `start`, `end` | First and last year (or unit) included. Leave out for no limit |
| `firstNumber` | The number at the edge where counting begins, usually `1` |

How the displayed number is calculated:

- Forward: `firstNumber + (year - start)`, so `start` is required
- Backward: `firstNumber + (end - year)`, so `end` is required

| Era | Direction | Start | End | Stored year | Displayed |
| --- | --- | --- | --- | --- | --- |
| AD | forward | 1 | none | 1 | AD 1 |
| BC | backward | none | 0 | 0 | 1 BC |
| BC | backward | none | 0 | -43 | 44 BC |

## Rules

- Eras in one timeline can't overlap. Gaps are allowed, and positions in a gap show the plain number.
- New calendar timelines start with BC and AD, which the user can edit or remove.
- Era boundaries fall on whole years or whole units.
- Tick marks on the timeline follow each era's displayed numbers, giving "500 BC" and "AD 500". Spacing them by stored year would give "501 BC", because there is no year zero.
- Editing an era relabels events but never moves them.
- If `center` is not set, a timeline opens showing all its events. If it has no events, it opens at today's date (calendar) or zero (numeric).
- Events with the same start keep the order they have in the file.
