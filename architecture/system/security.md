# Security and privacy

There are no accounts and no server that holds user data. The main risks are harmful files, compromised dependencies and lost data.

## Privacy

- Timelines never leave the device unless the user shares a file themselves.
- There are no analytics or third-party scripts. Adding any requires an ADR.
- The hosting provider can see ordinary web request data, such as IP addresses.
- The library file and exports are not encrypted. Anyone with the file can read it.

## Untrusted input

A library file may come from someone else, so its contents are never trusted.

| Risk | Rule |
| --- | --- |
| Script hidden in event text | Text is always inserted as text, never as HTML |
| Event text breaking out of the data block in a standalone export | `<` is escaped as `\u003c` in embedded JSON |
| Harmful links, if links are added | Only `http`, `https` and `mailto` are allowed |
| Oversized or malformed files | Full validation before loading, with limits on both the packed and unpacked size |
| Unexpected files inside a library | Only `library.json` and the images it lists are read |
| Scripts inside a standalone file opened in the app | Only its timeline data is read, and it is validated like a library file |
| Harmful images | SVG is refused, and added images are redrawn as JPEG or PNG |

The app and standalone exports both use a Content Security Policy. The policy in standalone exports blocks all network access.

## Dependencies and secrets

- Prefer few dependencies. Explain each new runtime dependency in its pull request.
- The lockfile is committed, and CI installs exactly what it specifies.
- Dependabot reports vulnerable and outdated packages.
- The app itself needs no secrets. Any deployment credentials stay in GitHub and are never committed.
- The repository is public, including its history. Don't commit personal timelines as test data, and replace any secret that is ever committed, even if it is deleted afterwards.
- GitHub Actions workflows get the minimum permissions they need, and third-party actions are pinned to a full commit hash.
