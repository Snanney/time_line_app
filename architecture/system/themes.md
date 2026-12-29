# Themes

A theme sets how a timeline looks. The reasoning is in [ADR 0011](../decisions/0011-built-in-themes.md).

## Built-in themes

The directions below are starting points for design, not final artwork.

| Theme | ID | Direction |
| --- | --- | --- |
| Standard | `standard` | Clean and neutral, with plain lines and simple cards |
| Sci-fi | `sci-fi` | Dark background, glowing accent colours, thin lines, angular cards |
| Fantasy | `fantasy` | Parchment, ink and jewel colours, decorative lettering for headings |
| Steampunk | `steampunk` | Victorian brass, copper and leather, gears and rivets |
| Dieselpunk | `dieselpunk` | 1920s to 1940s steel, olive and rust, Art Deco shapes, bold poster lettering |

New timelines use Standard. IDs are saved in library files, so they never change once released.

## What a theme controls

- Colours, including a numbered set of eight event colours
- Heading and body fonts
- Timeline, tick and connector line styles
- Card and span bar shapes, borders and corners
- Background and decorative artwork
- Era label styling

## Rules

- A theme belongs to a timeline. The app's own menus and editing screens keep the standard look.
- Changing the theme never changes dates, the order of events or any content. Card sizes and rows can change, because fonts differ in size.
- An event stores a colour number, not an exact colour, so it adapts when the theme changes.
- Text has a contrast of at least 4.5:1 against its background, including over textures.
- Meaning is never shown by colour alone.
- Body text uses an easily readable font in every theme. Decorative fonts are for headings only.
- Fonts and artwork must be free, allow redistribution, and be bundled with the app. Their licences are listed in the repository.
- The basic view of a standalone file and the PDF may simplify decorative effects, but keep the theme's colours, fonts and overall character.
- Exports include only the fonts and artwork of the theme they use.
- If a file names an unknown theme, the app shows Standard and keeps the original value.

## Adding a theme

1. Add its values and artwork to `src/themes/`.
2. Check it in the app, standalone export, PDF and video using the same sample timeline.
3. Add it to the table above.
