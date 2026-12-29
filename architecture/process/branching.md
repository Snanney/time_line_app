# Branching

The reasoning is in [ADR 0008](../decisions/0008-branching-and-releases.md).

## Branches

`main` is the only permanent branch and should always be releasable. All other work happens on short-lived branches, ideally merged within a few days.

| Prefix | Use | Example |
| --- | --- | --- |
| `feat/` | New behaviour | `feat/custom-eras` |
| `fix/` | Bug fixes | `fix/bc-year-label` |
| `docs/` | Documentation and architecture | `docs/adr-storage` |
| `chore/` | Tooling, dependencies, refactoring | `chore/update-vite` |

## Making a change

1. Branch from the latest `main`.
2. Commit as often as is useful. These commits don't need to be tidy.
3. Open a pull request. Its title becomes the commit message on `main`.
4. Pass the [gates](gates.md) and complete the [review](reviews.md).
5. Squash merge, then delete the branch.

Unfinished features can be merged if users can't reach them.

## Pull request titles

Titles follow [Conventional Commits](https://www.conventionalcommits.org/):

```text
feat: add custom eras
fix: show year 0 as 1 BC
feat!: change how the library file stores dates
```

`!` marks a breaking change, as defined in [versioning.md](versioning.md).

## Rules for `main`

- No direct pushes, force pushes or deletion.
- Pull requests must pass all required checks.
- History is linear.

The very first commit is the exception, since `main` doesn't exist until then.

These rules are enforced by a GitHub ruleset, which is free because the repository is public.

## Urgent fixes

Branch from `main`, fix, and release as normal. If `main` contains work that can't be released yet, branch from the latest release tag, release from there, and bring the fix back to `main` straight away.
