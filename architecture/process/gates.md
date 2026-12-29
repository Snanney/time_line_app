# Gates

A gate is a point where work stops until its conditions are met. This document defines **what** must pass. [ci-cd.md](ci-cd.md) defines how it is automated.

```mermaid
flowchart LR
    A[Design] -->|Gate 1| B[Build]
    B -->|Gate 2| C[main]
    C -->|Gate 3| D[Release]
    D -->|Gate 4| E[Done]
```

## Gate 1: Ready to build

Applies to new features and to changes in the file format. Small fixes skip it.

- The expected behaviour is written down, including what is out of scope.
- Any ADR it depends on is Accepted.

## Gate 2: Ready to merge

| Check | Automated |
| --- | --- |
| Formatting, linting and component dependency rules | Yes |
| Type checking | Yes |
| Unit tests | Yes |
| Production build | Yes |
| End-to-end tests in Chromium, Firefox and WebKit | Yes |
| Accessibility scan of the main screens | Yes |
| Text contrast in every [theme](../system/themes.md) | Yes |
| Every past library file version still opens | Yes |
| Pull request title format | Yes |
| Changes to existing tests approved by the owner | Detected automatically, approved by hand |
| [Review](reviews.md) complete | No |

`core` must keep at least 90% line coverage, because date, era and migration errors can silently damage a user's data. Other components have no coverage target.

### Changing existing tests

Existing tests describe behaviour that was already agreed, so changing one needs the owner's explicit approval on GitHub. AI agents must also ask before making the change, as set out in [AGENTS.md](../../AGENTS.md).

| Change | Approval |
| --- | --- |
| New test files, or lines only added to an existing one | Not needed |
| Test lines changed or removed, or test files moved or deleted | Needed |
| Added lines that skip tests, such as `.skip` or `.only` | Needed |
| Anything that decides how checks run: workflows and their scripts, tool config files, the scripts in `package.json`, `AGENTS.md` | Needed |

Each new push to the pull request needs approval again. If the check can't tell what changed, it asks for approval.

It can't recognise every way of weakening a test, such as added lines that end a test early, so test changes still need reading in the self-review.

## Gate 3: Ready to release

- Gate 2 checks pass on the exact commit being released.
- The version number and changelog are updated.
- No known bug can lose or corrupt data.
- These are checked by hand on a computer and on real iPhone and Android devices:
  - create, save, close and reopen a library
  - open a library saved by the previous release
  - export and open all three formats, using a different theme for each release and every theme that changed
  - use the installed app offline

## Gate 4: Release confirmed

- The live site shows the new version.
- An existing installation updates and opens its library.
- If either fails, roll back as described in [ci-cd.md](ci-cd.md).

## Exceptions

Gates can only be skipped to fix a live problem that is harming users. Record the reason in the pull request and complete the skipped checks afterwards.

Gates apply once the thing they check exists. Before the first release, add each check along with the feature it covers.
