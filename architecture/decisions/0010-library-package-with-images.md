# 0010: Package the library as a ZIP with images inside

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Events can have images. All timelines must stay in one file on the user's device ([ADR 0003](0003-user-owned-library-file.md)), so the images have to be inside it. A web app can't reliably keep links to photos elsewhere on the device.

## Decision

Make the library file a ZIP package containing `library.json` and an `images` folder, with the extension `.timelines`. Reduce images when they are added. Use the `fflate` library to read and write the package. Details are in [storage.md](../system/storage.md).

## Alternatives

| Option | Why not |
| --- | --- |
| Images as text inside a JSON file | Simplest, but makes images about a third larger, and all of them must be read as text to open or save anything |
| A folder of files | Saves faster, but isn't a single file, and iPhone and Firefox can't save to a folder |
| An SQLite database file | Efficient, but adds a large dependency and is harder to inspect or recover |
| Keep original full-size photos | A few dozen phone photos could make the library slow to save |

## Consequences

- One file holds everything and is easy to back up.
- The user can rename a copy to `.zip` to get their images and data out without the app.
- The whole package is rewritten on each save, so large libraries save more slowly. Images are stored without further compression to limit this.
- Users should keep their original photos, since the library holds reduced copies.
- One damaged file affects every timeline, which makes backups more important.
- **To test early:** saving and reopening a `.timelines` file on a real iPhone.
