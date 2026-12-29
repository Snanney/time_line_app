# 0002: Build a single-user PWA with no backend

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The app must run in a browser, be installable, and work on mobile as well as desktop. It is for a single user for now, and timelines are to be kept on that user's device.

## Decision

Build one responsive web app, installable as a PWA and served as static files. There is no backend and there are no accounts.

## Alternatives

| Option | Why not |
| --- | --- |
| Native mobile and desktop apps | Several codebases and app stores for one developer to maintain |
| Web app with a backend | Adds cost, security duties and accounts that a single user doesn't need |

## Consequences

- Hosting is simple, the app can work offline, and user data stays private.
- Features are limited to what each browser allows. This mainly affects saving files ([ADR 0003](0003-user-owned-library-file.md)) and exporting video ([ADR 0006](0006-on-device-exports.md)).
- Users move their own file between devices.
- Reconsider if sync, sharing or collaboration is needed.
