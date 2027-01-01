/**
 * Screenshots you can click through. Every page was photographed in all six themes,
 * and the places of its buttons are measured from the launcher, in pixels of a 1240 x 780 window.
 */

const [WIDTH, HEIGHT] = [1240, 780];

/** What a button opens: a page, "back", or "theme:" and the theme it picks. */
const RAIL = [["Home", "home", 115], ["Library", "library", 182], ["Mods", "mods", 248], ["Friends", "friends", 315], ["Skins", "skins", 381], ["Theme", "theme", 448], ["Settings", "settings", 514]]
  .map(([label, opens, y]) => [label, opens, 27, y, 74, 63, 12]);
const INSTANCE = [["Back to Library", "library", 149, 107, 42, 42, 21], ["Add mods", "mods", 341, 247, 127, 39, 12]];

const PAGES = {
  home: {
    alt: "The Hollow home screen: a wheel with a large Play button in the middle and petals for Library, Friends, Skins and Mods.",
    spots: [
      ["Open Library", "library", 393, 128, 231, 186, "petal"], ["Open Friends", "friends", 593, 283, 186, 231, "petal"],
      ["Open Skins", "skins", 393, 482, 231, 186, "petal"], ["Open Mods", "mods", 238, 283, 186, 231, "petal"],
      ["New instance", "create", 1124, 167, 81, 32, 16], ["Open Survival", "survival", 924, 212, 224, 64, 12],
      ["Open PvP", "pvp", 924, 286, 224, 64, 12], ["Open Skyblock", "skyblock", 924, 360, 224, 64, 12], ["Add a friend", "friends", 1127, 473, 78, 32, 16],
    ],
  },
  library: {
    alt: "The library: a card for each instance, Survival, PvP and Skyblock, and one to make a new instance.",
    spots: [
      ["New instance", "create", 1048, 54, 149, 39, 12], ["Open Survival", "survival", 150, 134, 250, 138, 16], ["Open PvP", "pvp", 416, 134, 250, 138, 16],
      ["Open Skyblock", "skyblock", 681, 134, 250, 138, 16], ["Make another instance", "create", 946, 133, 252, 206, 18],
    ],
  },
  survival: { alt: "The Survival instance and its six mods, each with its version and a switch.", spots: INSTANCE },
  pvp: { alt: "The PvP instance and its nine mods, each with its version and a switch.", spots: INSTANCE },
  skyblock: { alt: "The Skyblock instance and its six mods, each with its version and a switch.", spots: INSTANCE },
  mods: { alt: "Browsing Fabric mods from Modrinth, with Install buttons.", spots: [] },
  friends: { alt: "The friends page, with one request to answer and two friends online.", spots: [] },
  skins: { alt: "The skins page: the skin you wear, in 3D, and a collection to switch between.", spots: [] },
  theme: {
    alt: "The theme page: six landscapes to choose from, and switches for snow and the cursor light.",
    spots: [
      ["Moonveil", "theme:moonveil", 149, 133, 340, 184, 18], ["Rosewater", "theme:rosewater", 503, 133, 340, 184, 18], ["Blue Hour", "theme:bluehour", 857, 133, 340, 184, 18],
      ["Sea Glass", "theme:seaglass", 149, 331, 340, 184, 18], ["Apricot", "theme:apricot", 503, 331, 340, 184, 18], ["Graphite", "theme:graphite", 857, 331, 340, 184, 18],
    ],
  },
  settings: { alt: "The settings page, with links to the Discord and the terms at the bottom.", spots: [] },
  // A window over the page, so the menu behind it does not work.
  create: {
    alt: "Making an instance: name, picture, colour and Minecraft version, with a live preview.",
    spots: [["Cancel", "back", 799, 626, 80, 39, 12]], rail: false,
  },
};

const address = (page, theme) => `shots/${page}-${theme}.webp`;

export class Tour {
  /** `choose` changes the theme of the whole site. */
  constructor(node, choose) {
    Object.assign(this, { node, choose, page: node.dataset.page, theme: "moonveil", image: node.querySelector("img"), before: "home", turn: 0 });
    node.setAttribute("role", "group");
    node.setAttribute("aria-label", "Preview of Hollow Client");
    this.place();
    // Only visitors who reach for the buttons download more pictures.
    for (const event of ["pointerenter", "focusin"]) node.addEventListener(event, () => { this.curious = true; this.prepare(); }, { once: true });
  }

  spots() {
    const { spots, rail } = PAGES[this.page];
    return rail === false ? spots : [...RAIL.filter(([, opens]) => opens !== this.page), ...spots];
  }

  fetch(theme = this.theme, page = this.page) {
    new Image().src = address(page, theme);
  }

  prepare() {
    if (!this.curious) return;
    const pages = this.spots().map(([, opens]) => opens).filter((opens) => opens in PAGES);
    new Set(pages).forEach((page) => this.fetch(this.theme, page));
  }

  /** Lays the real buttons over the ones in the picture. */
  place() {
    const focused = this.node.contains(document.activeElement);
    this.node.querySelectorAll(".spot, .hub").forEach((old) => old.remove());
    for (const [label, opens, x, y, w, h, round] of this.spots()) {
      const button = document.createElement("button");
      button.className = `spot${round === "petal" ? " petal" : ""}`;
      button.type = "button";
      button.setAttribute("aria-label", label);
      const sizes = { x: (x / WIDTH) * 100, y: (y / HEIGHT) * 100, w: (w / WIDTH) * 100, h: (h / HEIGHT) * 100, r: Number(round) || 0, px: x, py: y };
      for (const [key, value] of Object.entries(sizes)) button.style.setProperty(`--${key}`, value);
      button.addEventListener("click", () => this.open(opens));
      this.node.append(button);
    }
    if (this.page === "home") this.node.append(Object.assign(document.createElement("i"), { className: "hub" }));
    if (focused) this.node.querySelector(".spot")?.focus({ preventScroll: true });
  }

  open(opens) {
    if (opens.startsWith("theme:")) return this.choose(opens.slice(6));
    const page = opens === "back" ? this.before : opens;
    this.before = this.page === "create" ? "home" : this.page;
    this.page = page;
    this.show();
  }

  dress(theme) {
    if (theme === this.theme) return;
    this.theme = theme;
    const box = this.node.getBoundingClientRect();
    // Out of sight, the browser may wait with the download until the picture is scrolled to.
    if (box.bottom < 0 || box.top > innerHeight) this.image.src = address(this.page, theme);
    else this.show();
  }

  async show() {
    const turn = ++this.turn;
    const next = new Image(1860, 1170);
    next.alt = PAGES[this.page].alt;
    next.src = address(this.page, this.theme);
    await next.decode().catch(() => {});
    // A newer click has replaced this one.
    if (turn !== this.turn) return;
    this.node.querySelectorAll("img").forEach((old) => { if (old !== this.image) old.remove(); });
    const old = this.image;
    this.image = next;
    old.after(next);
    this.place();
    this.prepare();
    setTimeout(() => old.remove(), 260);
  }
}