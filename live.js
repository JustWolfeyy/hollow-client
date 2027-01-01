/** The launcher itself, running in the page with sample data. A picture of it holds the place until it is scrolled to. */

/** Narrower than this, the launcher is drawn at this width and scaled down. */
const NARROWEST = 1060;

export class Live {
  /** `choose` changes the theme of the whole site. */
  constructor(node, choose) {
    Object.assign(this, { node, theme: "moonveil", image: node.querySelector("img"), frame: null });
    addEventListener("message", (event) => {
      if (event.origin !== location.origin || event.source !== this.frame?.contentWindow) return;
      if (typeof event.data?.hollowTheme !== "string") return;
      this.theme = event.data.hollowTheme;
      choose(this.theme);
    });
    new ResizeObserver(() => this.fit()).observe(node);
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      this.start();
    }, { threshold: 0.2 });
    watch.observe(node);
  }

  start() {
    this.frame = Object.assign(document.createElement("iframe"), { title: "Hollow Client, a preview you can use", allow: "fullscreen; clipboard-write", src: `demo/?theme=${this.theme}` });
    this.frame.addEventListener("load", () => this.node.classList.add("on"), { once: true });
    this.node.append(this.frame);
    this.fit();
  }

  fit() {
    if (!this.frame) return;
    const { clientWidth, clientHeight } = this.node;
    const scale = Math.min(1, clientWidth / NARROWEST);
    Object.assign(this.frame.style, { width: `${clientWidth / scale}px`, height: `${clientHeight / scale}px`, transform: `scale(${scale})` });
  }

  dress(theme) {
    if (theme === this.theme) return;
    this.theme = theme;
    this.image.src = `shots/home-${theme}.webp`;
    if (!this.frame) return;
    // Until it has loaded it cannot listen yet.
    const send = () => this.frame.contentWindow.postMessage({ hollowTheme: this.theme }, location.origin);
    if (this.node.classList.contains("on")) send();
    else this.frame.addEventListener("load", send, { once: true });
  }
}
