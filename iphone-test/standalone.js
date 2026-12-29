/** Builds a self-contained HTML timeline, like the planned standalone export. */
export function buildStandalone(imageDataUrl) {
  const events = [
    { title: "Rome founded", date: "753 BC", x: 80 },
    { title: "Caesar assassinated", date: "44 BC", x: 480, image: imageDataUrl },
    { title: "Augustus dies", date: "AD 14", x: 880 },
    { title: "Fall of the Western Empire", date: "AD 476", x: 1280 },
  ];
  const data = JSON.stringify(events).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<title>Standalone timeline test</title>
<style>
  body { margin: 0; font: 16px/1.4 system-ui, sans-serif; color: #1c2430; background: #f6f7f9; }
  header { padding: 16px; }
  h1 { font-size: 20px; margin: 0 0 8px; }
  #status { padding: 10px; border-radius: 8px; background: #b3261e; color: #fff; font-weight: 600; }
  #status.ok { background: #1b6e3c; }
  #scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
  #line { position: relative; width: 1700px; height: 340px; }
  #line::before { content: ""; position: absolute; left: 0; right: 0; top: 40px; height: 4px; background: #33527a; }
  button { position: absolute; top: 60px; width: 220px; padding: 12px; text-align: left; font: inherit;
    color: inherit; background: #fff; border: 1px solid #a9b4c2; border-radius: 8px; }
  button span { display: block; color: #4a5666; }
  button img { display: block; width: 100%; margin-top: 8px; }
</style>
</head>
<body>
<header>
  <h1>Standalone timeline test</h1>
  <div id="status">Scripts are NOT running in this view</div>
  <p>Swipe the timeline sideways, then tap an event.</p>
</header>
<div id="scroll"><div id="line"></div></div>
<script type="application/json" id="data">${data}</script>
<script>
(function () {
  var status = document.getElementById("status");
  var line = document.getElementById("line");
  JSON.parse(document.getElementById("data").textContent).forEach(function (event) {
    var card = document.createElement("button");
    card.style.left = event.x + "px";
    card.textContent = event.title;
    var date = document.createElement("span");
    date.textContent = event.date;
    card.appendChild(date);
    if (event.image) {
      var image = document.createElement("img");
      image.src = event.image;
      image.alt = "Test pattern";
      card.appendChild(image);
    }
    card.onclick = function () { status.textContent = "Tapped: " + event.title; };
    line.appendChild(card);
  });
  status.textContent = "Scripts are running";
  status.className = "ok";
})();
</script>
</body>
</html>
`;
}
