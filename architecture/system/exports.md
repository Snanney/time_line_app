# Exports

All exports are created on the user's device from a snapshot of one timeline. See [ADR 0006](../decisions/0006-on-device-exports.md).

## Standalone interactive timeline

A single `.html` file that opens in a browser without the app or an internet connection.

- Contains the viewer, the timeline's data, images, styles and fonts. Images make the file about a third larger than their own total size.
- Contains two views ([ADR 0013](../decisions/0013-standalone-works-without-scripts.md)). It can't be edited in either.
  - **Basic view:** scrolling and opening events, without scripts. This is what the iPhone's Files app shows.
  - **Full view:** adds zoom and GPU rendering. It takes over wherever scripts can run.
- Can be opened in the app, which gives iPhone users the full view.
- Includes the licence text of the libraries inside it.
- Makes no network requests.
- Records the app version and `schemaVersion` it was created with.
- Is never updated after download. A fix to the viewer only reaches new exports.

## PDF

Shows the entire timeline with every event opened, so nothing is hidden behind a click.

- Every image of every event is included.
- Text is real text, so it can be selected and searched.
- By default the timeline is one long page. The user can choose standard pages (A4 or Letter) for printing.
- A page over 200 inches (14,400 points) may not open correctly in some PDF readers. Longer timelines are split across pages.
- Fonts are embedded. Each theme's fonts must cover the languages the app supports.

## Video

An MP4 that moves from the start of the earliest event to the end of the latest. Events with images show their first one.

- The user chooses the pace before export, and the app shows the resulting video length.
- Long empty stretches are passed through quickly. This applies where no event would be visible for more than two seconds. It is on by default and can be turned off.
- Default: 1280x720 at 30 frames per second, with no sound.
- Each frame is drawn from its exact time in the video, not recorded from the screen. A slow device takes longer but produces the same result.
- Encoding uses the browser's built-in WebCodecs feature with H.264 video.
- The H.264 **Baseline** profile is used, because other profiles have stalled on some Safari versions.
- If encoding makes no progress for 30 seconds, it stops and reports an error.

Browser support checked December 2026:

| Browser | Video export |
| --- | --- |
| Chrome and Edge, desktop and Android | Yes |
| Safari on Mac, iPhone and iPad | Yes. Short clips tested on an iPhone with Safari 27.2 |
| Firefox on desktop | Yes |
| Firefox on Android | No. The option is disabled with an explanation |

The app checks the exact video settings on the device before enabling the option.

## Rules for all exports

- Show progress and allow cancelling.
- Never change the timeline or the library file.
- Name the file after the timeline, with unsafe characters removed.
