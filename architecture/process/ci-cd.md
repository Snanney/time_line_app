# CI/CD

Pipelines run on GitHub Actions. The conditions they enforce are defined in [gates.md](gates.md).

## Pipelines

| Workflow | Runs on | Does |
| --- | --- | --- |
| `ci.yml` | Pull requests, pushes to `main` | All automated Gate 2 checks |
| `test-guard.yml` | Pull requests | Waits for the owner's approval if existing tests or check settings change |
| `release.yml` | Pushing a `v*` tag | Repeats the checks, builds, deploys, creates a GitHub Release |

```mermaid
flowchart LR
    PR[Pull request] --> CI[ci.yml]
    CI --> Main[main]
    Main --> Tag[Version tag]
    Tag --> Rel[release.yml]
    Rel --> Live[Live site]
```

## CI

1. **Fast checks:** formatting, lint, types, pull request title.
2. **In parallel, once those pass:**
   - unit tests with coverage
   - the production build, followed by end-to-end tests against it in all three browser engines and at iPhone size

A new push to a pull request cancels the run in progress. Failed end-to-end runs keep their traces and screenshots.

Test browsers on CI are not the same as real phones, and they can't fully test file pickers or video encoding. That is why Gate 3 includes checks on real devices.

## Test guard

The rules are in [gates.md](gates.md#changing-existing-tests). It depends on two GitHub settings:

- An environment named `test-changes`, with the owner as required reviewer. Without the reviewer, the check passes without asking.
- `Test changes approved` as a required check in the `main` ruleset.

It always runs the version of the workflow on `main`, so a pull request can't switch off its own guard. It never runs code from the pull request. AI agents' GitHub tokens must not have the **Deployments** permission, because that would let them approve.

## Releasing

1. Merge a pull request that updates the version and changelog.
2. Complete the manual checks in Gate 3 using a local production build.
3. Tag that commit on `main`, for example `v1.2.0`, and push the tag.
4. `release.yml` checks that the tag matches the app version, then builds and deploys.
5. Complete Gate 4.

Merging to `main` doesn't deploy. Releasing is always deliberate.

## Environments

| Environment | Purpose |
| --- | --- |
| Local | Development, and manual checks of the production build |
| Production | The live site on GitHub Pages, deployed only from version tags |

The live site runs from the `/time_line_app/` subfolder ([ADR 0009](../decisions/0009-hosting.md)). End-to-end tests and local production builds use the same path, so mistakes in it are caught before release.

Installing the PWA and opening file pickers need HTTPS or `localhost`, so testing an unreleased build on a phone needs a secure tunnel. If that becomes a nuisance, add a preview environment.

## Rollback

Re-run the release workflow for the last good tag, then fix the problem in a new version.

- **Installed apps update late.** The PWA keeps a cached copy, so users get the rollback when the app next checks for updates.
- **File format changes can't simply be rolled back.** An older app refuses to save over files from a newer format. If a release changed `schemaVersion`, publish a fix instead.

## App updates

A new version downloads in the background and the app offers to reload. It never reloads by itself while there are unsaved changes.
