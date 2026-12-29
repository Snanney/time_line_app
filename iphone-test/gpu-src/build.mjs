// Builds gpu.html as one self-contained file. Needs esbuild and pixi.js on NODE_PATH.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const { build } = createRequire(import.meta.url)("esbuild");
const here = (path) => fileURLToPath(new URL(path, import.meta.url));

const { outputFiles } = await build({
  entryPoints: [here("main.js")],
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  legalComments: "inline",
  nodePaths: [process.env.NODE_PATH],
  write: false,
});
const licence = readFileSync(join(process.env.NODE_PATH, "pixi.js/LICENSE"), "utf8").trim().replace(/--/g, "- -");
const script = outputFiles[0].text.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<title>GPU timeline test</title>
<!-- Includes PixiJS, https://pixijs.com

${licence}
-->
<style>
  body { margin: 0; font: 16px/1.4 system-ui, sans-serif; color: #1c2430; background: #f6f7f9; }
  header, footer { padding: 12px 16px; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  #status { margin: 0; min-height: 2.8em; }
  #stage { height: 60vh; min-height: 320px; border-block: 1px solid #a9b4c2; }
  canvas { display: block; width: 100%; height: 100%; touch-action: none; -webkit-user-select: none; user-select: none; }
  button { display: block; width: 100%; margin: 0 0 10px; padding: 14px; font: inherit; font-weight: 600; color: #fff;
    background: #28518a; border: 0; border-radius: 10px; }
  button:disabled { opacity: .5; }
  [hidden] { display: none; }
  #result { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: 13px/1.4 ui-monospace, monospace; }
</style>
</head>
<body>
<header><h1>GPU timeline: 1,000 events</h1><p id="status" role="status">Starting...</p></header>
<div id="stage"><canvas id="canvas"></canvas></div>
<footer><button id="run">Run comparison test (about 50 seconds)</button><button id="copy" hidden>Copy results</button><p id="result"></p></footer>
<script>
addEventListener("error", function (e) { document.getElementById("status").textContent = "Error: " + e.message; });
addEventListener("unhandledrejection", function (e) { document.getElementById("status").textContent = "Error: " + (e.reason && e.reason.message || e.reason); });
</script>
<script type="module">${script}</script>
</body>
</html>
`;
writeFileSync(here("../gpu.html"), html);
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log(`gpu.html: ${kb(Buffer.byteLength(html))}, ${kb(gzipSync(html).length)} compressed`);
