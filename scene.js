/**
 * The Hollow landscapes: sky, moon and ridges for each theme, plus snow.
 * The launcher and the website share this file; keep the two copies the same.
 */

/** Panel and accent colours match the Hollow mod's own themes. */
export const THEMES = {
  moonveil: { name: "Moonveil", accent: "#b4afe1", panel: "#191929", sky: "#68669c", moon: [0.86, 0.16, 0.075, true] },
  rosewater: { name: "Rosewater", accent: "#ffb8d5", panel: "#402337", sky: "#ce658e", moon: [0.83, 0.18, 0.09, false] },
  bluehour: { name: "Blue Hour", accent: "#9fdbff", panel: "#1b304b", sky: "#3273b3", moon: [0.87, 0.15, 0.07, false] },
  seaglass: { name: "Sea Glass", accent: "#8ee4ce", panel: "#143537", sky: "#208679", moon: [0.84, 0.17, 0.065, false] },
  apricot: { name: "Apricot", accent: "#ffc796", panel: "#3d2930", sky: "#c56747", moon: [0.85, 0.19, 0.1, false] },
  graphite: { name: "Graphite", accent: "#dbe1f7", panel: "#242735", sky: "#69718e", moon: [0.85, 0.15, 0.07, true] },
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Blends two hex colours; `t` is how much of `b` to use. */
export function mix(a, b, t) {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

/** A repeatable random sequence, so the same landscape is drawn every time. */
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Ridge height at `x` (0 to 1), built from waves that get smaller and rougher. */
function ridge(x, seed) {
  let y = 0;
  for (let i = 0; i < 6; i++) {
    y += Math.sin(x * (3.1 + i * 1.7) * (1 << i) * 0.62 + seed * (i * 1.9 + 1)) / (1.7 ** i);
  }
  return y / 2.4;
}

/** Draws a theme's landscape, filling the canvas. `shift` (-1 to 1) moves the layers for depth. */
export function drawScene(canvas, themeId, { ratio = 1, shift = 0, stars = 110 } = {}) {
  const theme = THEMES[themeId] ?? THEMES.moonveil;
  const w = canvas.clientWidth || canvas.width;
  const h = canvas.clientHeight || canvas.height;
  if (!w || !h) return;
  const [cw, ch] = [Math.round(w * ratio), Math.round(h * ratio)];
  // Setting the size also clears the canvas, so only do it when it changed.
  if (canvas.width !== cw || canvas.height !== ch) [canvas.width, canvas.height] = [cw, ch];
  const c = canvas.getContext("2d");
  c.setTransform(ratio, 0, 0, ratio, 0, 0);

  const night = mix(theme.panel, "#05050c", 0.45);
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, night);
  sky.addColorStop(0.42, mix(theme.panel, theme.sky, 0.55));
  sky.addColorStop(0.74, mix(theme.sky, theme.accent, 0.35));
  sky.addColorStop(1, theme.sky);
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  const random = seeded(77);
  c.fillStyle = "#fff";
  for (let i = 0; i < stars; i++) {
    const [x, y, size] = [random() * w, random() ** 1.6 * h * 0.55, random()];
    c.globalAlpha = (0.2 + size * 0.6) * (1 - y / (h * 0.6));
    c.beginPath();
    c.arc(x - shift * 3, y, Math.max(0.4, size * h * 0.0018), 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;

  const [mx, my, mr, crescent] = theme.moon;
  // On a tall, narrow screen the moon follows the width instead.
  const [x, y, r] = [mx * w - shift * 6, my * h, mr * Math.min(h, w * 0.8)];
  const pale = mix(theme.accent, "#ffffff", 0.72);
  const halo = c.createRadialGradient(x, y, r * 0.6, x, y, r * 5);
  halo.addColorStop(0, `${pale}77`);
  halo.addColorStop(0.35, `${theme.accent}33`);
  halo.addColorStop(1, `${theme.accent}00`);
  c.fillStyle = halo;
  c.fillRect(0, 0, w, h);
  c.fillStyle = pale;
  c.beginPath();
  if (crescent) {
    // A disc with a smaller disc cut from its upper left; the angles are where their edges meet.
    const cut = -2.4;
    c.arc(x, y, r, cut + 0.927, cut - 0.927 + Math.PI * 2);
    c.arc(x + Math.cos(cut) * r * 0.42, y + Math.sin(cut) * r * 0.42, r * 0.82, cut - 1.349, cut + 1.349, true);
  } else {
    c.arc(x, y, r, 0, 7);
  }
  c.fill();

  // Far ridges take on the sky's colour; near ones fall into shadow.
  const layers = [
    [0.6, 0.075, 0.55, 11.3],
    [0.69, 0.085, 0.76, 4.2],
    [0.79, 0.08, 0.93, 23.7],
    [0.9, 0.06, 1, 8.8],
  ];
  layers.forEach(([base, height, depth, seed], i) => {
    const move = shift * (8 + i * 9);
    const top = mix(mix(theme.sky, theme.accent, 0.2), theme.panel, depth);
    const fill = c.createLinearGradient(0, (base - height) * h, 0, Math.min(1, base + 0.22) * h);
    fill.addColorStop(0, i === 3 ? mix(theme.panel, "#05050c", 0.35) : top);
    fill.addColorStop(1, i === 3 ? night : mix(top, theme.accent, 0.1));
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(-50, h);
    for (let px = -50; px <= w + 50; px += Math.max(1, w / 420)) {
      c.lineTo(px, (base + ridge((px + move) / w, seed) * height) * h);
    }
    c.lineTo(w + 50, h);
    c.fill();
  });
}

/** Falling snow. Call `draw(seconds)` each frame; it does nothing between calls. */
export class Snow {
  constructor(canvas, count = 70) {
    this.canvas = canvas;
    const random = seeded(5);
    this.flakes = Array.from({ length: count }, () => {
      const near = random();
      return { x: random(), y: random(), z: 0.25 + 0.75 * near * near, phase: random() * 6.28 };
    });
    this.time = 0;
  }

  draw(delta) {
    const { canvas } = this;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    const c = canvas.getContext("2d");
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#fff";
    this.time += delta;
    for (const f of this.flakes) {
      f.y += ((10 + 30 * f.z) * delta) / h;
      f.x += ((Math.sin(this.time * (0.5 + f.z * 0.5) + f.phase) * 9 + 6) * f.z * delta) / w;
      if (f.y > 1.02) [f.y, f.x] = [-0.02, (f.x + 0.37) % 1];
      if (f.x > 1.02) f.x -= 1.04;
      c.globalAlpha = 0.12 + 0.45 * f.z;
      c.beginPath();
      c.arc(f.x * w, f.y * h, 0.7 + 1.7 * f.z, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  clear() {
    this.canvas.getContext("2d").clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
