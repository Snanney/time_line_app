# Storage

All of a user's timelines live in one **library file** on their device. Clearing browser history or site data doesn't affect it. The reasoning is in [ADR 0003](../decisions/0003-user-owned-library-file.md).

## File format

The library is a ZIP package with its own extension, named `my-library.timelines` by default. The user can rename or move it. The reasoning is in [ADR 0010](../decisions/0010-library-package-with-images.md).

```text
my-library.timelines
  library.json        All timelines, events and eras
  images/
    <image id>.jpg
```

- The contents of `library.json` are defined in [data-model.md](data-model.md), and its `schemaVersion` in [versioning.md](../process/versioning.md).
- `.zip` is not used as the extension, because some devices unpack ZIP files automatically.
- Phone file pickers may not recognise the extension, so the open dialog in manual mode shows all files and the app checks the contents.

## Images

When the user adds an image, the app prepares its own copy:

- JPEG, PNG, WebP and GIF are accepted, plus any other photo format the browser can read. An unreadable image gives a clear message. SVG is not accepted.
- It is reduced to at most 1,600 pixels on its longest side.
- It is saved as JPEG, or as PNG if it has transparency. Animations keep only their first frame.
- Hidden details such as the photo's location are removed.

The original photo is never changed. Images no longer used by any event are left out at the next save.

The app shows the library's size and warns above 200 MB. This is a starting limit, to be adjusted after testing on phones.

## Saving on each browser

Browser support checked December 2026.

| Browser | Mode | What the user experiences |
| --- | --- | --- |
| Chrome and Edge on desktop, Chrome on Android | **Linked file** | Chooses the file once. Changes then save to it automatically. The browser may ask for permission again on later visits |
| Safari on Mac, all iPhone and iPad browsers using Safari's engine, Firefox | **Manual file** | Opens the file to start and presses Save to download an updated copy |

The app detects the feature (`showSaveFilePicker`), not the browser name.

## Linked file mode

1. The user creates or opens a library file, and the app remembers the link to it.
2. Changes save about one second after the last edit.
3. Before saving, the app checks whether the file was changed elsewhere. If so, it asks the user which version to keep.
4. The browser writes to a temporary file and swaps it in when finished, so a failed save leaves the previous file intact.

If the user clears browser data, the app forgets the link but the file is untouched. They open it again to continue.

## Manual file mode

The browser can't write back to a file, so unsaved changes are held in a recovery copy in browser storage.

- The app always shows whether there are changes not yet in the file.
- It warns before closing or opening another library while changes are unsaved.
- It explains on first use that the downloaded file is the real copy.
- The recovery copy is a safety net only. Clearing site data removes it, and Safari can delete it after seven days of browser use without a visit to the app.
- A download can create a second file such as `my-library (1).timelines`, so the app shows when the open library was last saved.

Tested on an iPhone with Safari 27.2 in December 2026: a downloaded `.timelines` file kept its name and reopened undamaged, including its image.

## Rules for both modes

- Every file is validated before it replaces what is on screen. An invalid file is reported and never overwritten.
- A file from a newer version of the app is not saved over.
- Only one tab can edit a library at a time. Other tabs are read-only.
- The recovery copy is cleared once a linked save succeeds. A manual download can't be confirmed by the browser, so that recovery copy is kept until the next library is opened.
