/**
 * Builds a self-contained HTML timeline that works without scripts.
 * Scrolling and opening events use only HTML and CSS. Scripts add extras.
 */
export function buildStandalone(imageDataUrl) {
  const events = [
    { title: "Rome founded", date: "753 BC", x: 40, text: "The traditional founding date." },
    { title: "Caesar assassinated", date: "44 BC", x: 340, text: "The Ides of March.", image: imageDataUrl },
    { title: "Augustus dies", date: "AD 14", x: 640, text: "Tiberius succeeds him." },
    { title: "Fall of the Western Empire", date: "AD 476", x: 940, text: "The last event. You scrolled all the way." },
  ];
  const data = JSON.stringify(events).replace(/</g, "\\u003c");
  const cards = events
    .map(
      (event) => `<details style="left:${event.x}px">
<summary>${event.title}<span>${event.date}</span></summary>
<p>${event.text}</p>${event.image ? `<img src="${event.image}" alt="Test pattern">` : ""}
</details>`,
    )
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<title>Standalone timeline test 2</title>
<style>
  body { margin: 0; font: 16px/1.4 system-ui, sans-serif; color: #1c2430; background: #f6f7f9; }
  header { padding: 16px; }
  h1 { font-size: 20px; margin: 0 0 8px; }
  #status { padding: 10px; border-radius: 8px; background: #28518a; color: #fff; font-weight: 600; }
  #status.full { background: #1b6e3c; }
  #scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
  #line { position: relative; width: 1240px; height: 420px; }
  #line::before { content: ""; position: absolute; left: 0; right: 0; top: 40px; height: 4px; background: #33527a; }
  details { position: absolute; top: 60px; box-sizing: border-box; width: 260px; padding: 12px; background: #fff;
    border: 1px solid #a9b4c2; border-radius: 8px; }
  summary { font-weight: 600; cursor: pointer; }
  summary span { display: block; font-weight: 400; color: #4a5666; }
  details p { margin: 8px 0 0; }
  details img { display: block; width: 100%; margin-top: 8px; }
</style>
</head>
<body>
<header>
  <h1>Standalone timeline test 2</h1>
  <div id="status">Basic view: scripts are off</div>
  <p>Swipe the timeline sideways to the last event, then tap events to open them.</p>
</header>
<div id="scroll"><div id="line">
${cards}
</div></div>
<script type="application/json" id="data">${data}</script>
<script>
(function () {
  var status = document.getElementById("status");
  status.textContent = "Full view: scripts are running";
  status.className = "full";
})();
</script>
</body>
</html>
`;
}

/** Reads the events out of a standalone file without running anything in it. */
export function readStandalone(html) {
  const data = new DOMParser().parseFromString(html, "text/html").getElementById("data");
  if (!data) throw new Error("This is not a standalone timeline");
  return JSON.parse(data.textContent);
}
