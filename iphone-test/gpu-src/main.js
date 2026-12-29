// GPU timeline prototype. Throwaway test code.
import "pixi.js/unsafe-eval"; // Needed because our security policy blocks eval
import "pixi.js/graphics";
import "pixi.js/text";
import "pixi.js/text-bitmap";
import { BitmapText, Container, Graphics, GraphicsContext, Sprite, Texture, WebGLRenderer } from "pixi.js";

const CARD_W = 170;
const CARD_H = 52;
const ROW_H = 60;
const AXIS_Y = 40;
const FIRST = -3000;
const LAST = 2026;
const COLORS = [0x28518a, 0x1b6e3c, 0xa8480f, 0x7a2f8f, 0x9c2743, 0x0f6b75, 0x6b5a12, 0x4a5666];

const $ = (id) => document.getElementById(id);
const label = (year) => (year <= 0 ? `${1 - year} BC` : `AD ${year}`);

// Repeatable random numbers, so every run draws the same timeline
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const events = Array.from({ length: 1000 }, () => {
  const start = Math.round(FIRST + random() * (LAST - FIRST));
  const end = random() < 0.25 ? Math.min(LAST, start + Math.ceil(random() * 80)) : null;
  return { start, end, color: Math.floor(random() * 8) };
}).sort((a, b) => a.start - b.start);
events.forEach((event, i) => (event.title = `Event ${i + 1}`));

// Each comparison setting reloads the page, so it starts from a clean state
const NATIVE = Math.min(window.devicePixelRatio, 3);
const SETTINGS = [
  { name: "No drawing (screen limit)", idle: true },
  { name: `${NATIVE}x, smoothing on`, res: NATIVE, aa: true },
  { name: `${NATIVE}x, smoothing off`, res: NATIVE, aa: false },
  { name: "2x, smoothing on", res: 2, aa: true },
  { name: "2x, smoothing off", res: 2, aa: false },
  { name: "1x, smoothing off", res: 1, aa: false },
  { name: `${NATIVE}x, smoothing on, moving only`, res: NATIVE, aa: true, noZoom: true },
  { name: `${NATIVE}x, smoothing on, zooming only`, res: NATIVE, aa: true, noMove: true },
  { name: "No drawing, repeated", idle: true },
];
const RESULTS = "time_line_app-test-gpu";
const settingIndex = Number(new URLSearchParams(location.search).get("setting") ?? -1);
const setting = SETTINGS[settingIndex];

const stage = new Container();
const canvas = $("canvas");
const renderer = new WebGLRenderer();
await renderer.init({
  canvas,
  width: canvas.clientWidth,
  height: canvas.clientHeight,
  resolution: setting?.res ?? NATIVE,
  autoDensity: true,
  antialias: setting?.aa ?? true,
  background: 0xf6f7f9,
  skipExtensionImports: true,
});

let width = canvas.clientWidth;
let height = canvas.clientHeight;

function box(color, h) {
  const sprite = new Sprite(Texture.WHITE);
  sprite.tint = color;
  sprite.height = h;
  return sprite;
}
const text = (value, size, color) =>
  new BitmapText({ text: value, style: { fontFamily: "Arial", fontSize: size, fill: color } });

const axis = box(0x33527a, 3);
axis.y = AXIS_Y;
const ticks = Array.from({ length: 24 }, () => {
  const line = box(0x33527a, 10);
  line.width = 1;
  line.y = AXIS_Y - 8;
  const caption = text("", 12, 0x33527a);
  caption.y = 10;
  stage.addChild(line, caption);
  return { line, caption };
});
stage.addChild(axis);

const cardShapes = COLORS.map((color) =>
  new GraphicsContext()
    .roundRect(0, 0, CARD_W, CARD_H, 8).fill(0xffffff).stroke({ width: 1, color: 0xa9b4c2 })
    .rect(0, 8, 4, CARD_H - 16).fill(color));

for (const event of events) {
  const card = new Container();
  const title = text(event.title, 15, 0x1c2430);
  title.position.set(14, 8);
  const date = text(event.end === null ? label(event.start) : `${label(event.start)} to ${label(event.end)}`, 12, 0x4a5666);
  date.position.set(14, 29);
  card.addChild(new Graphics(cardShapes[event.color]), title, date);
  event.card = card;
  event.mark = box(COLORS[event.color], 6);
  event.mark.y = AXIS_Y + 6;
  stage.addChild(event.mark, card);
}

// The camera uses full-precision numbers. The GPU only receives screen positions.
const camera = { year: (FIRST + LAST) / 2, scale: 1 };
let rowsForScale = null;
let shown = 0;

function assignRows() {
  const rowEnds = new Array(Math.max(1, Math.floor((height - AXIS_Y - 24) / ROW_H))).fill(-Infinity);
  for (const event of events) {
    const x = event.start * camera.scale;
    event.row = rowEnds.findIndex((end) => end <= x);
    if (event.row >= 0) rowEnds[event.row] = x + CARD_W + 8;
  }
  rowsForScale = camera.scale;
}

function draw() {
  camera.scale = Math.min(400, Math.max(width / 7000, camera.scale));
  camera.year = Math.min(LAST, Math.max(FIRST, camera.year));
  if (rowsForScale !== camera.scale) assignRows();
  const toX = (year) => (year - camera.year) * camera.scale + width / 2;

  shown = 0;
  for (const event of events) {
    const x = toX(event.start);
    const right = event.end === null ? x + 3 : toX(event.end + 1);
    const onScreen = right >= 0 && x <= width;
    event.mark.visible = onScreen;
    if (onScreen) {
      event.mark.x = Math.max(-5, x);
      event.mark.width = Math.max(3, Math.min(width + 5, right) - event.mark.x);
    }
    event.card.visible = event.row >= 0 && x > -CARD_W && x < width;
    if (event.card.visible) {
      event.card.position.set(Math.round(x), AXIS_Y + 20 + event.row * ROW_H);
      shown++;
    }
  }

  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].find((s) => s * camera.scale >= 80) ?? 5000;
  let year = Math.ceil((camera.year - width / 2 / camera.scale) / step) * step;
  for (const tick of ticks) {
    const x = toX(year);
    tick.line.visible = tick.caption.visible = x <= width;
    if (x <= width) {
      tick.line.x = x;
      tick.caption.x = x + 4;
      if (tick.year !== year) tick.caption.text = label(year);
      tick.year = year;
    }
    year += step;
  }
  axis.width = width;
  renderer.render(stage);
}

function zoomAt(x, factor) {
  const year = camera.year + (x - width / 2) / camera.scale;
  camera.scale = Math.min(400, Math.max(width / 7000, camera.scale * factor));
  camera.year = year - (x - width / 2) / camera.scale;
}

// Touch and mouse: drag to move, pinch or wheel to zoom, tap to select
const pointers = new Map();
let speed = 0;
let moved = 0;
let testing = false;

canvas.addEventListener("pointerdown", (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, e.offsetX);
  speed = 0;
  if (pointers.size === 1) moved = 0;
  else moved = 99;
});
canvas.addEventListener("pointermove", (e) => {
  if (!pointers.has(e.pointerId) || testing) return;
  const before = [...pointers.values()];
  pointers.set(e.pointerId, e.offsetX);
  const after = [...pointers.values()];
  if (after.length === 1) {
    speed = after[0] - before[0];
    moved += Math.abs(speed);
    camera.year -= speed / camera.scale;
  } else {
    const gap = (p) => Math.max(20, Math.abs(p[0] - p[1]));
    const middle = (p) => (p[0] + p[1]) / 2;
    camera.year -= (middle(after) - middle(before)) / camera.scale;
    zoomAt(middle(after), gap(after) / gap(before));
  }
});
const release = (e) => {
  if (!pointers.delete(e.pointerId)) return;
  if (e.type === "pointerup" && moved < 8) {
    const hit = events.find((event) => event.card.visible &&
      e.offsetX >= event.card.x && e.offsetX <= event.card.x + CARD_W &&
      e.offsetY >= event.card.y && e.offsetY <= event.card.y + CARD_H);
    if (hit) $("status").textContent = `Tapped ${hit.title}, ${label(hit.start)}`;
  }
};
canvas.addEventListener("pointerup", release);
canvas.addEventListener("pointercancel", release);
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  zoomAt(e.offsetX, Math.exp(-e.deltaY * 0.0015));
}, { passive: false });

new ResizeObserver(() => {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  renderer.resize(width, height);
  rowsForScale = null;
}).observe(canvas.parentElement);

const nextFrame = () => new Promise((done) => requestAnimationFrame(done));

(async () => {
  for (;;) {
    await nextFrame();
    if (testing) continue;
    if (!pointers.size && Math.abs(speed) > 0.1) {
      camera.year -= speed / camera.scale;
      speed *= 0.95;
    }
    draw();
  }
})();

/** Moves and zooms along a fixed path. `t` runs from 0 to 1. */
function scriptedView(t) {
  camera.year = setting?.noMove ? -500 : -500 + 2000 * Math.sin(t * Math.PI * 2);
  camera.scale = setting?.noZoom ? 1 : Math.exp(Math.log(0.15) + (Math.log(150) - Math.log(0.15)) * (0.5 - 0.5 * Math.cos(t * Math.PI * 4)));
}

async function speedTest() {
  const warmUp = 700;
  const length = 4000;
  const gaps = [];
  const work = [];
  await nextFrame();
  const start = performance.now();
  let last = start;
  while (last - start < warmUp + length) {
    await nextFrame();
    const now = performance.now();
    if (now - start > warmUp) gaps.push(now - last);
    last = now;
    if (!setting.idle) {
      scriptedView(Math.min(1, Math.max(0, now - start - warmUp) / length));
      draw();
    }
    if (now - start > warmUp) work.push(performance.now() - now);
  }
  const total = gaps.reduce((sum, gap) => sum + gap, 0);
  const at = (list, part) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * part)].toFixed(0);
  return `${((gaps.length * 1000) / total).toFixed(0)} fps | frame ${at(gaps, 0.5)} ms typical, ${at(gaps, 0.95)} ms slow | script ${at(work, 0.5)} ms`;
}

async function videoTest() {
  if (!("VideoEncoder" in window)) return "no video encoder in this browser";
  const config = { codec: "avc1.42001f", width: 1280, height: 720, bitrate: 4000000, framerate: 30 };
  if (!(await VideoEncoder.isConfigSupported(config)).supported) return "video format not supported";
  let frames = 0;
  let failure = null;
  const encoder = new VideoEncoder({ output: () => frames++, error: (e) => (failure = e) });
  const before = [width, height, renderer.resolution];
  renderer.resize(1280, 720, 1);
  [width, height] = [1280, 720];
  rowsForScale = null;
  const start = performance.now();
  try {
    encoder.configure(config);
    for (let i = 0; i < 90 && !failure; i++) {
      scriptedView(i / 90);
      draw();
      const frame = new VideoFrame(canvas, { timestamp: (i * 1e6) / 30 });
      encoder.encode(frame, { keyFrame: i === 0 });
      frame.close();
      while (encoder.encodeQueueSize > 4 && !failure && performance.now() - start < 20000) {
        await new Promise((done) => setTimeout(done, 2));
      }
    }
    await Promise.race([encoder.flush(), new Promise((done) => setTimeout(done, 20000))]);
  } catch (error) {
    failure = error;
  } finally {
    if (encoder.state !== "closed") encoder.close();
    [width, height] = before;
    renderer.resize(...before);
    rowsForScale = null;
  }
  if (failure) return `failed: ${failure.message}`;
  return `${frames} of 90 frames in ${Math.round(performance.now() - start)} ms`;
}

const openSetting = (index) => {
  const url = new URL(location.href);
  if (index < SETTINGS.length) url.searchParams.set("setting", index);
  else url.searchParams.delete("setting");
  location.replace(url);
};

$("run").onclick = () => {
  sessionStorage.setItem(RESULTS, "[]");
  openSetting(0);
};

async function runSetting() {
  testing = true;
  $("run").disabled = true;
  $("status").textContent = `Test ${settingIndex + 1} of ${SETTINGS.length}: ${setting.name}. Don't touch the screen.`;
  let result;
  try {
    result = await speedTest();
  } catch (error) {
    result = `failed: ${error.message}`;
  }
  const results = JSON.parse(sessionStorage.getItem(RESULTS) ?? "[]");
  sessionStorage.setItem(RESULTS, JSON.stringify([...results, `${setting.name}: ${result}`]));
  openSetting(settingIndex + 1);
}

function showResults() {
  const results = JSON.parse(sessionStorage.getItem(RESULTS) ?? "[]");
  if (!results.length) return;
  $("result").textContent = [navigator.userAgent, `Canvas ${width}x${height}`, ...results].join("\n");
  $("copy").hidden = false;
}
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("result").textContent);
    $("copy").textContent = "Copied";
  } catch {
    $("copy").textContent = "Couldn't copy, take a screenshot instead";
  }
};

document.body.dataset.ready = "true";
if (setting) {
  runSetting();
} else {
  showResults();
  $("status").textContent = $("copy").hidden
    ? "Ready. Drag to move, pinch to zoom, tap a card."
    : "Finished. Results are below the timeline.";
}
