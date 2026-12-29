# 0005: Share one layout engine across all outputs

- **Status:** Superseded by [0012](0012-gpu-rendering-with-pixijs.md)
- **Date:** 2026-12-28

## Context

The same timeline appears in the app, a standalone file, a PDF and a video. If each one calculated its own positions, they would gradually stop matching and every visual change would be made four times.

## Decision

One layout engine produces a scene made of simple positioned shapes, text and images. Three small painters draw it:

| Painter | Used by |
| --- | --- |
| SVG | The app and the standalone export |
| PDF | PDF export |
| Canvas | Video export |

All outputs use the same bundled fonts, so text takes up the same space in each output.

## Alternatives

| Option | Why not |
| --- | --- |
| Canvas for everything | Interaction and accessibility would have to be built by hand, and PDF text wouldn't be selectable |
| Screenshots of the app for PDF and video | Slow, inconsistent between devices, and blurry when enlarged |
| The browser's print feature for PDF | Page size and results vary between browsers |

## Consequences

- A layout fix applies to every output.
- Layout can be tested without a browser.
- Visual styles are limited to what all three painters support.
- SVG may slow down with many visible events. Only events near the visible area are drawn, and the app's painter can be replaced if measurements show a problem.
