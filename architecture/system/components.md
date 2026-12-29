# Components

The central idea is that positions are calculated once and drawn in several ways. See [ADR 0012](../decisions/0012-gpu-rendering-with-pixijs.md).

```mermaid
flowchart TD
    App[app: editor UI] --> Storage[storage]
    App --> Viewer[viewer]
    App --> Exporters[exporters]
    App --> Themes[themes]
    Exporters --> Viewer
    Exporters --> Layout[layout]
    Viewer --> Layout
    Layout --> Themes
    Storage --> Core[core]
    Themes --> Core
```

## Responsibilities

| Component | Responsible for | Must not |
| --- | --- | --- |
| `core` | Data types, date and era calculations, validation, file format migrations | Use browser APIs or any UI library |
| `themes` | The values, fonts and artwork of each [theme](themes.md) | Contain drawing or layout code |
| `layout` | Turning a timeline, its theme and a zoom level into a **scene**: a list of positioned and styled lines, shapes, text and images; arranging overlapping events in rows | Draw anything, or load images |
| `viewer` | Drawing a scene on the GPU with PixiJS, or as plain HTML for the basic view; scrolling, zooming, opening events; HTML versions of events for screen readers and keyboards; loading images only when they are near the visible area | Use React, or depend on the editor or storage |
| `storage` | Opening and saving the library file, preparing added images, recovery copies | Know about the UI |
| `exporters` | Producing the HTML, PDF and video files | Change the timeline |
| `app` | Editing screens, settings, PWA install and updates | Contain date or layout calculations |

Dependencies only go in the direction of the arrows, except that every component may use `core` directly. A lint rule enforces this in CI.

The viewer is separate from React because it is copied into every standalone export, so it needs to stay small and self-contained.

## Planned source layout

```text
src/
  core/
  themes/
  layout/
  viewer/
  storage/
  exporters/
    html/
    pdf/
    video/
  app/
tests/
  e2e/
  fixtures/       Sample library files, including one per past format version
```

This is a single package. Splitting it into several packages is only worthwhile if the viewer is published separately.

## Main flows

**Editing:** the user changes an event, `app` updates the timeline through `core`, `layout` recalculates the scene, `viewer` redraws it, and `storage` schedules a save.

**Exporting:** the user picks a format and options, and the exporter works from a snapshot of the timeline. It reports progress, can be cancelled, and hands the finished file to the browser to save.
