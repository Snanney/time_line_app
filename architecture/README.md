# time_line_app architecture

This folder defines how the application is designed and how changes to it are made.

## How this folder works

There are two kinds of document:

- **Living docs** (`system/`, `process/`) describe how things work now. Edit them whenever the design or rules change.
- **Decision records** (`decisions/`) explain why a significant choice was made. Once accepted, a record is not rewritten. A new record supersedes it.

Each rule is defined in one place, and other documents link to it.

If a living doc relies on a decision that is still **Proposed**, treat that part of the doc as a draft.

## System

| Document | Defines |
| --- | --- |
| [overview.md](system/overview.md) | Purpose, scope, quality goals, open questions |
| [components.md](system/components.md) | Main parts and the dependencies allowed between them |
| [data-model.md](system/data-model.md) | Library, timelines, events, dates, eras |
| [themes.md](system/themes.md) | Built-in visual themes and what they control |
| [storage.md](system/storage.md) | The library file and how it is saved on each browser |
| [exports.md](system/exports.md) | Standalone HTML, PDF and video exports |
| [security.md](system/security.md) | Privacy, untrusted input, dependencies |

## Process

| Document | Defines |
| --- | --- |
| [branching.md](process/branching.md) | Branches, commits, merging |
| [reviews.md](process/reviews.md) | How changes are reviewed on a solo project |
| [gates.md](process/gates.md) | What must pass, and when |
| [ci-cd.md](process/ci-cd.md) | How the gates and releases are automated |
| [versioning.md](process/versioning.md) | App versions, file format versions, changelog |

## Decisions

| ADR | Status |
| --- | --- |
| [0001 Use living docs and ADRs](decisions/0001-use-living-docs-and-adrs.md) | Accepted |
| [0002 Build a single-user PWA with no backend](decisions/0002-single-user-pwa-no-backend.md) | Accepted |
| [0003 Store timelines in a user-owned library file](decisions/0003-user-owned-library-file.md) | Accepted |
| [0004 Use a custom time model with user-defined eras](decisions/0004-custom-time-model-and-eras.md) | Accepted |
| [0005 Share one layout engine across all outputs](decisions/0005-shared-layout-engine.md) | Superseded by 0012 |
| [0006 Generate every export on the device](decisions/0006-on-device-exports.md) | Accepted |
| [0007 Use TypeScript, React and Vite](decisions/0007-technology-stack.md) | Accepted |
| [0008 Use short-lived branches and tagged releases](decisions/0008-branching-and-releases.md) | Accepted |
| [0009 Host on GitHub Pages at the free address](decisions/0009-hosting.md) | Accepted |
| [0010 Package the library as a ZIP with images inside](decisions/0010-library-package-with-images.md) | Accepted |
| [0011 Offer built-in timeline themes](decisions/0011-built-in-themes.md) | Accepted |
| [0012 Render timelines on the GPU with PixiJS](decisions/0012-gpu-rendering-with-pixijs.md) | Accepted |
| [0013 Make standalone timelines work without scripts](decisions/0013-standalone-works-without-scripts.md) | Accepted |

To add a decision, copy [template.md](decisions/template.md), use the next number, and add it to this table.
