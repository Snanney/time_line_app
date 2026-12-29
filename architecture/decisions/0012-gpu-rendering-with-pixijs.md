# 0012: Render timelines on the GPU with PixiJS

- **Status:** Accepted
- **Date:** 2026-12-28
- **Supersedes:** [0005](0005-shared-layout-engine.md), and the choice of SVG for the viewer in [0007](0007-technology-stack.md)

## Context

Zooming and scrolling must stay smooth with 1,000 or more events, and themes will add textures and artwork. The earlier plan drew the timeline as SVG, which slows down as more is on screen. Rendering on the GPU avoids this.

The library must be free, small enough to include in every standalone export, and able to run without `eval`, which the security policy blocks.

## Decision

Keep the shared layout engine from ADR 0005, and change how its scenes are drawn:

| Painter | Used by |
| --- | --- |
| GPU, using [PixiJS](https://pixijs.com/) 8 | The app, the full view of standalone exports, and video |
| HTML | The basic view of standalone exports ([ADR 0013](0013-standalone-works-without-scripts.md)), and devices without WebGL |
| PDF | PDF export |

- Use PixiJS's **WebGL** renderer. Its WebGPU renderer is still described as experimental, and has had failures on Safari 27.
- Zooming changes the spacing of time, not the size of cards and text, so text stays sharp.
- Positions are calculated at full precision and sent to the GPU relative to the screen. GPUs use less precise numbers, which would make events jitter on long timelines.
- Events are also provided as ordinary HTML for screen readers and keyboard use, because GPU drawings are invisible to them.

## Evidence

A prototype with 1,000 events was built as one HTML file under the planned security policy.

| Measure | Desktop result |
| --- | --- |
| Speed while scrolling and zooming | 60 frames per second |
| Whole file size | 529 KB, or 156 KB compressed |
| Video made directly from the GPU view | All 90 frames encoded in 0.6 seconds |

iPhone results are to be added before this is merged.

## Alternatives

| Option | Why not |
| --- | --- |
| Three.js | A 3D engine. Text and flat shapes need more work |
| deck.gl | Designed for maps and geographic data |
| Konva | A good 2D library, but it draws with Canvas 2D and not directly with the GPU |
| Writing WebGL directly | Smallest file, but text, shapes and batching would all have to be built and maintained |
| Keep SVG | Simpler and accessible by default, but slows down as detail increases |

## Consequences

- The app and video share one painter, so they match exactly.
- Themes can use textures and artwork freely in the GPU view. The HTML and PDF painters may show simpler versions.
- Each standalone export grows by roughly 0.5 MB.
- Accessibility has to be built deliberately and tested.
- PixiJS's `unsafe-eval` module must be included. Despite its name, it removes the need for `eval`.
- PixiJS's MIT licence text must be included in the app and in every standalone export.
