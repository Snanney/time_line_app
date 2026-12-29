# 0011: Offer built-in timeline themes

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Users should be able to give a timeline a visual style: standard, sci-fi, fantasy, steampunk or dieselpunk. Every timeline is drawn in four places (the app, standalone export, PDF and video), and a theme has to look right in all of them.

## Decision

Ship five built-in themes. Each timeline stores which one it uses, so different timelines can look different and exports match the app.

A theme is a set of values, such as colours, fonts, line styles, card shapes and backgrounds. The layout engine applies them when it builds the scene ([ADR 0005](0005-shared-layout-engine.md)), so the painters need no code for individual themes. Details are in [themes.md](../system/themes.md).

## Alternatives

| Option | Why not |
| --- | --- |
| Themes written as CSS | Would work in the app and standalone export, but not in the PDF or video |
| Separate drawing code for each theme | Five themes across three painters would be too much to maintain |
| One theme for the whole app | A fantasy timeline and a work timeline couldn't each have a fitting style |
| Themes made by users | Not requested. Storing themes as values keeps this possible later |

## Consequences

- Adding a theme mostly means adding values and artwork, not code.
- Theme effects are limited to what all three painters can draw, which rules out animated decoration.
- Fonts and artwork must be free to use and share inside exported files.
- Every theme has to be checked in every output.
