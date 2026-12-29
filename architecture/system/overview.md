# System overview

## Purpose

time_line_app lets a person build interactive timelines. Scrolling left moves into the past and scrolling right moves into the future.

## What a user can do

- Create, edit and delete timelines, and events on them.
- Place an event on a single date or across a span of time. Whole days are the smallest unit.
- Add images to events, optionally.
- Choose a [theme](themes.md) for each timeline: standard, sci-fi, fantasy, steampunk or dieselpunk.
- Set a central date for a timeline, or leave it unset.
- Define their own eras, which work the way BC and AD do on real-world timelines.
- Keep all their timelines in one file on their own device, separate from browser data.
- Export any timeline as:
  - a standalone interactive timeline
  - a PDF with the whole timeline opened up
  - a video that moves through the timeline at a pace chosen before export

## Platforms

The app is a web app that can be installed as a PWA. It must be usable on desktop and mobile. Feature differences between browsers are listed in [storage.md](storage.md) and [exports.md](exports.md).

## Constraints

- **No cost.** Building, hosting and running the app must be free. Anything that needs payment requires a new ADR.
- **Public code.** The repository is public.

## Out of scope for now

- User accounts, sync, sharing and collaboration
- Any server that stores or processes user data
- App store releases

## Quality goals

Listed in priority order, for use when goals conflict:

1. **No lost work.** A failed save never damages the existing file, and the user can always see whether their changes are saved.
2. **Consistent output.** The app and all three exports place the same events at the same dates in the same order.
3. **Works offline.** After the first load, everything works without a network connection.
4. **Smooth on phones.** Scrolling stays smooth on a mid-range phone with 1,000 events in a timeline. This is a starting target, to be confirmed by measurement.
5. **Accessible.** Every action works by keyboard, and events can be read by a screen reader.

## Open questions

| Question | Affects |
| --- | --- |
| Does GPU rendering reach 60 frames per second on an iPhone with Low Power Mode off? | [ADR 0012](../decisions/0012-gpu-rendering-with-pixijs.md) |
| Does saving twice on iPhone replace the first file or add a second? | [storage.md](storage.md) |
