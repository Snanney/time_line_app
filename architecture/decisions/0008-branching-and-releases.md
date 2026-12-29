# 0008: Use short-lived branches and tagged releases

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

One developer needs a process that catches mistakes without much overhead. Only one version of the app is live at a time. A bad release could affect users' files, so releasing should be deliberate.

## Decision

- Keep one permanent branch, `main`, with short-lived branches squash merged through pull requests.
- Use Conventional Commits for pull request titles, and Semantic Versioning for releases.
- Deploy only when a version tag is pushed.

Details are in [branching.md](../process/branching.md) and [versioning.md](../process/versioning.md).

## Alternatives

| Option | Why not |
| --- | --- |
| GitFlow | Its extra branches help when supporting several versions at once, which this app doesn't do |
| Committing straight to `main` | Skips the point where checks and review happen |
| Deploying on every merge | Leaves no time for checks on real phones |

## Consequences

- History is simple, with one commit per change.
- Every change needs a pull request, even small ones.
- Finished work waits on `main` until the next release.
