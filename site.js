import { THEMES, Snow, drawScene } from "./scene.js";
import { Live } from "./live.js";
import { Tour } from "./tour.js";

const $ = (id) => document.getElementById(id);
const root = document.documentElement.style;
const still = matchMedia("(prefers-reduced-motion: reduce)");
let theme = "moonveil";
const tours = [
  ...[...document.querySelectorAll(".live")].map((node) => new Live(node, choose)),
  ...[...document.querySelectorAll(".app")].map((node) => new Tour(node, choose)),
];

/* Themes: the same six skies as the launcher */

function drawSky() {
  for (const id of ["night", "lit"]) drawScene($(id), theme, { ratio: Math.min(devicePixelRatio, 1.5) });
}

function choose(id) {
  theme = id;
  root.setProperty("--accent", THEMES[id].accent);
  root.setProperty("--panel", THEMES[id].panel);
  tours.forEach((tour) => tour.dress(id));
  document.querySelectorAll(".skies button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.theme === id)));
  drawSky();
}

// The legal pages share this script but have no theme buttons.
document.querySelector(".skies")?.append(...Object.entries(THEMES).map(([id, { name, accent }]) => {
  const button = document.createElement("button");
  button.textContent = name;
  button.dataset.theme = id;
  button.style.setProperty("--swatch", accent);
  button.addEventListener("click", () => choose(id));
  // Fetch the picture early, so the switch is instant.
  button.addEventListener("pointerenter", () => { new Image().src = `shots/home-${id}.webp`; }, { once: true });
  return button;
}));
choose(theme);
addEventListener("resize", drawSky);

/* The lantern: it trails the cursor a little, and glass edges catch it */

const target = { x: innerWidth * 0.72, y: innerHeight * 0.34 };
const light = { ...target };
const panes = [...document.querySelectorAll(".glass")];
addEventListener("pointermove", (event) => { [target.x, target.y] = [event.clientX, event.clientY]; });

function moveLight(seconds) {
  const step = still.matches ? 1 : 1 - Math.exp(-seconds * 11);
  light.x += (target.x - light.x) * step;
  light.y += (target.y - light.y) * step;
  root.setProperty("--mx", `${light.x.toFixed(1)}px`);
  root.setProperty("--my", `${light.y.toFixed(1)}px`);
  for (const pane of panes) {
    const box = pane.getBoundingClientRect();
    pane.style.setProperty("--lx", `${light.x - box.left}px`);
    pane.style.setProperty("--ly", `${light.y - box.top}px`);
  }
}

const snow = new Snow($("snow"));
let last = performance.now();
// Browsers stop calling this while the tab is hidden.
function frame(now) {
  const seconds = Math.min(0.1, (now - last) / 1000);
  last = now;
  moveLight(seconds);
  if (!still.matches) snow.draw(seconds);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
