# Versioning

Two things are versioned separately: the app, and the library file format.

## App version

The app uses [Semantic Versioning](https://semver.org/). What counts as a change is judged from the user's side:

| Part | Increase when | Example |
| --- | --- | --- |
| Major | Users lose something or must act, such as a dropped browser or a removed feature | `1.4.2` to `2.0.0` |
| Minor | Something new is added, including a file format change that migrates automatically | `1.4.2` to `1.5.0` |
| Patch | Only fixes | `1.4.2` to `1.4.3` |

- Versions start at `0.1.0`. Until `1.0.0`, a minor version may contain breaking changes.
- `1.0.0` is the first version where users can rely on their files opening in every later version.
- The version is stored in `package.json` and shown in the app.
- Release tags use the form `v1.2.3` and are never moved or reused.

## File format version

`schemaVersion` is a whole number starting at `1`, stored in every library file and standalone export. It increases whenever an older version of the app could misread or lose data from the new format.

| File compared with the app | What the app does |
| --- | --- |
| Same version | Opens it |
| Older | Migrates it in memory, and offers a backup copy before the first save |
| Newer | Doesn't open it for editing, and asks the user to update |

Every format change needs:

1. A migration from the previous version only. Older files go through each migration in turn.
2. A sample file in the old format, kept permanently in `tests/fixtures/`.
3. An update to [data-model.md](../system/data-model.md).

Migrations are never deleted after `1.0.0`.

## Changelog

`CHANGELOG.md` in the repository root lists changes by version in plain language for users. Each release copies its section into the GitHub Release.
