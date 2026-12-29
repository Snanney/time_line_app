# 0006: Generate every export on the device

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Each timeline can be downloaded as a standalone interactive timeline, a PDF or a video. There is no backend ([ADR 0002](0002-single-user-pwa-no-backend.md)), and video is demanding to produce.

## Decision

Create all three in the browser:

- **Standalone:** one HTML file containing the viewer and the data.
- **PDF:** drawn with a JavaScript PDF library, to be chosen after a short trial of long pages and embedded fonts.
- **Video:** encoded with WebCodecs and written to MP4 with [Mediabunny](https://mediabunny.dev/).

Details are in [exports.md](../system/exports.md).

## Alternatives

| Option | Why not |
| --- | --- |
| Create exports on a server | Needs a backend, costs money, and sends private timelines off the device |
| FFmpeg compiled for the browser | Large download and slower than the built-in encoder |
| Record the screen while it plays | Takes as long as the video itself, and drops frames on slow devices |
| Standalone export as a folder or ZIP | Harder to open and share, especially on phones |

## Consequences

- Exports are private, free to run and work offline.
- Video speed depends on the device, and Firefox on Android can't export video.
- Export libraries should load only when needed, but must still be cached for offline use.
- Mediabunny uses the MPL 2.0 licence. It can be used in a closed-source app, but changes to Mediabunny's own files must be published if distributed.
