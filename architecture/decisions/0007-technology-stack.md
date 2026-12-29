# 0007: Use TypeScript, React and Vite

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The app needs an editor interface, a small viewer that works on its own, and thorough testing. One developer maintains it with AI assistance, so common and well-documented tools are an advantage.

## Decision

| Need | Choice |
| --- | --- |
| Language | TypeScript in strict mode |
| Editor interface | React |
| Viewer | Plain TypeScript and SVG, with no framework |
| Build | Vite, with `vite-plugin-pwa` for offline support |
| File validation | Zod |
| Unit tests | Vitest |
| End-to-end tests | Playwright, with axe for accessibility |
| Code quality | ESLint and Prettier |
| Packages | npm |

Exact versions are set in `package.json` when the project is created.

## Alternatives

| Option | Why not |
| --- | --- |
| Svelte or Vue | Both would work well. React has the most examples and widest AI tool support |
| Next.js | Its main strengths are on the server, and this app has none |
| An existing timeline library | Unlikely to support custom eras and all three exports from one layout |
| Flutter | One codebase for every platform, but a larger web download and no small HTML viewer to export |

## Consequences

- The tools are widely used and work together.
- Keeping React out of the viewer keeps exports small, but the viewer handles its own updates and events.
