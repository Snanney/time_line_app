# 0003: Store timelines in a user-owned library file

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

All timelines must be stored in a file on the user's device that is separate from browser data.

As of December 2026, only Chromium-based browsers let a web app keep saving to a file the user has chosen. This includes Chrome on Android. Safari and Firefox don't support it, so on an iPhone a web app can only open a file and download a new copy. ([Browser support](https://caniuse.com/mdn-api_window_showsavefilepicker))

## Decision

Use one library file, in the format set by [ADR 0010](0010-library-package-with-images.md). Save to it automatically where the browser allows, and use manual open and save elsewhere, with a temporary recovery copy in browser storage. Details are in [storage.md](../system/storage.md).

## Alternatives

| Option | Why not |
| --- | --- |
| Browser storage only | Doesn't meet the requirement, as clearing site data would delete everything |
| Support Chromium browsers only | Excludes iPhones |
| Wrap the app for iOS using a tool such as Capacitor | Allows automatic saving on iPhone, but adds native builds, and App Store release needs a paid Apple developer membership, which breaks the no-cost constraint. It can be added later without changing the file format |
| One file per timeline | Safer if a file is damaged, but the requirement is for all timelines to be stored together |

## Consequences

- Users own their data and can back it up or move it like any other file.
- iPhone, iPad and Firefox users must remember to save, and unsaved changes there do depend on browser storage.
- Two saving modes need to be built and tested.
- The whole file is rewritten on each save.
