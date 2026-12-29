# time_line_app

Build interactive timelines in your browser. Scroll left for the past and right for the future, define your own eras, and export a timeline as a standalone file, a PDF or a video.

The app is in early development.

## Development

You need [Node.js](https://nodejs.org/) 24 or later.

```sh
npm install
npm run dev
```

| Command              | Does                                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------------- |
| `npm run dev`        | Starts the app for development                                                                        |
| `npm run check`      | Runs the formatting, lint, type, unit test and build checks                                           |
| `npm run format`     | Fixes formatting                                                                                      |
| `npm run test:watch` | Reruns unit tests as you edit                                                                         |
| `npm run test:e2e`   | Runs the browser tests against the last build. First run `npx playwright install` and `npm run build` |

The design and working rules are in [architecture](architecture/README.md).
