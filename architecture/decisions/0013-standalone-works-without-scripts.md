# 0013: Make standalone timelines work without scripts

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

A standalone timeline is one HTML file that anyone can open. Testing on an iPhone (Safari 27.2) showed that the Files app opens HTML files in a preview that never runs scripts. A timeline drawn by a script would appear empty there.

A second test showed that the same preview does allow sideways scrolling, opening events and embedded images when they use only HTML and CSS.

## Decision

Every standalone file contains two views of the timeline:

- **Basic view:** plain HTML and CSS. It scrolls sideways and events open when tapped.
- **Full view:** the GPU view with zoom ([ADR 0012](0012-gpu-rendering-with-pixijs.md)). It replaces the basic view wherever scripts can run.

The app can also open standalone files, so an iPhone user can get the full view by choosing the file on the app's website. The app reads only the timeline data and never runs the file's own scripts.

## Alternatives

| Option | Why not |
| --- | --- |
| Full view only | Empty when opened from the iPhone's Files app |
| Basic view only | No zoom, even on devices that support it |
| Require the app to open files on iPhone | The file would no longer stand on its own |
| Host exported timelines online | Needs a backend, and sends private timelines off the device |

## Consequences

- Standalone files work on iPhones, and in other places that block scripts.
- The timeline appears twice in the file. Images are stored once in the basic view and reused by the full view.
- The basic view has a fixed zoom level, so the exporter must choose a sensible one.
- Both views need testing with every theme.
