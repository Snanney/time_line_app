# 0001: Use living docs and ADRs

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The architecture folder has to define both the application and the way it is built. A solo developer working with AI assistance also needs somewhere to record reasoning that would otherwise be lost between sessions.

## Decision

Describe the current state in living docs, and record significant choices as numbered ADRs. The [README](../README.md) explains how they fit together.

## Alternatives

| Option | Why not |
| --- | --- |
| ADRs only | The current rules would have to be pieced together from many records |
| Living docs only | The reasons and rejected options disappear as documents are edited |
| A wiki | Changes wouldn't be reviewed or versioned with the code |

## Consequences

- The reasons behind the design stay available.
- A significant change means updating a living doc and adding an ADR in the same pull request.
