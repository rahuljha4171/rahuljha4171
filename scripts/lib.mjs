// Turns text into SVG paths with real fonts, so the art looks the same for every viewer.
// Fonts (OFL, from github.com/google/fonts) are downloaded by fetch-fonts.sh into scripts/.fonts.
import * as fontkit from "fontkit";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FONT_DIR = process.env.FONT_DIR || join(dirname(fileURLToPath(import.meta.url)), ".fonts");
const F = (n) => join(FONT_DIR, n);

const files = {
  mono: F("JetBrainsMono.ttf"),
  inter: F("Inter.ttf"),
};
const cache = new Map();
function font(name, variation) {
  const key = name + JSON.stringify(variation || {});
  if (!cache.has(key)) {
    let f = fontkit.openSync(files[name]);
    if (variation && f.variationAxes && Object.keys(f.variationAxes).length) f = f.getVariation(variation);
    cache.set(key, f);
  }
  return cache.get(key);
}

const r = (n) => Math.round(n * 100) / 100;

// Width of a string in px.
function measureOne(str, { font: name, size, wght, opsz, wdth, tracking = 0 }) {
  const f = font(name, clean({ wght, opsz, wdth }));
  const run = f.layout(str);
  const s = size / f.unitsPerEm;
  let w = 0;
  for (const p of run.positions) w += p.xAdvance * s + tracking;
  return w - (run.positions.length ? tracking : 0);
}

// One <path> for a string. anchor: start | middle | end. tracking in px.
// Characters the font lacks (e.g. arrows in Instrument Serif) fall back to Inter.
function segments(str, name) {
  const f = font(name);
  const out = [];
  for (const ch of str) {
    const fb = name !== "inter" && !f.hasGlyphForCodePoint(ch.codePointAt(0));
    const n = fb ? "inter" : name;
    if (out.length && out[out.length - 1].n === n) out[out.length - 1].s += ch; else out.push({ n, s: ch });
  }
  return out;
}
export function measure(str, o) {
  let w = 0;
  const segs = segments(str, o.font);
  segs.forEach((g, i) => { w += measureOne(g.s, { ...o, font: g.n }) + (i < segs.length - 1 ? (o.tracking || 0) : 0); });
  return w;
}
export function text(str, o) {
  const { x = 0, y = 0, anchor = "start", fill = "#000", attrs = "" } = o;
  const width = measure(str, o);
  let cx = anchor === "middle" ? x - width / 2 : anchor === "end" ? x - width : x;
  let d = "";
  for (const g of segments(str, o.font)) {
    const oo = g.n === o.font ? o : { ...o, font: g.n, wght: o.wght || 400, opsz: undefined, wdth: undefined };
    const f = font(g.n, clean({ wght: oo.wght, opsz: oo.opsz, wdth: oo.wdth }));
    const run = f.layout(g.s);
    const s = oo.size / f.unitsPerEm;
    run.glyphs.forEach((gl, i) => {
      const p = run.positions[i];
      d += gl.path.scale(s, -s).translate(cx + p.xOffset * s, y - p.yOffset * s).toSVG();
      cx += p.xAdvance * s + (oo.tracking || 0);
    });
  }
  d = d.replace(/-?\d+\.\d+/g, (m) => String(Math.round(+m * 10) / 10));
  return `<path ${attrs} fill="${fill}" d="${d}"/>`;
}

// Greedy word wrap using real glyph widths.
export function wrap(str, maxWidth, opts) {
  const words = str.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (measure(t, opts) > maxWidth && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

export function svg(w, h, body, { title = "", style = "" } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>${style ? `<style>${style}</style>` : ""}
${body}
</svg>
`;
}

export function save(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function clean(o) { const out = {}; for (const k in o) if (o[k] != null) out[k] = o[k]; return Object.keys(out).length ? out : null; }
export { root };
