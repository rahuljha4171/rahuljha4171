// Builds README.md and every SVG in assets/. Run: npm run build (from scripts/).
// The daily workflow runs this too, so the heatmap, streaks and Medium posts stay current.
import { join, dirname } from "node:path";
import { rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { text, measure, svg, save, esc } from "./lib.mjs";
import { me, work, sysinfo, engagements, years } from "./data.mjs";
import { calendar, stats, medium } from "./live.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..");
const K = { bg: "#0B0F14", bar: "#121821", edge: "#253041", fg: "#E6EDF3", mute: "#7D8590", dim: "#4D5866", green: "#7EE787", blue: "#79C0FF", amber: "#FFA657", pink: "#FF7B72", violet: "#D2A8FF", cyan: "#56D4DD" };
const W = 1280, SZ = 18, LH = 31, PAD = 44, TOP = 44 + 34 + 18;
const CW = measure("0", { font: "mono", size: SZ, wght: 400 });
const mono = (s, x, y, fill, wght = 400, size = SZ) => text(s, { x, y, font: "mono", size, wght, fill });
const P = [["~", K.blue, 700], [" $ ", K.green, 700]];
const fit = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

function chrome(H, title) {
  let b = `<rect width="${W}" height="${H}" rx="14" fill="${K.bg}"/><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${K.edge}"/>`;
  b += `<path d="M14 .5h${W - 28}a13.5 13.5 0 0 1 13.5 13.5v30H.5V14A13.5 13.5 0 0 1 14 .5z" fill="${K.bar}"/><rect x="0" y="44" width="${W}" height="1" fill="${K.edge}"/>`;
  ["#FF5F57", "#FEBC2E", "#28C840"].forEach((c, i) => (b += `<circle cx="${26 + i * 22}" cy="22" r="6.5" fill="${c}"/>`));
  b += text(title, { x: W / 2, y: 28, font: "mono", size: 14, wght: 500, fill: K.mute, anchor: "middle" });
  return b;
}
const segs = (parts, x, y, size = SZ) => {
  const cw = measure("0", { font: "mono", size, wght: 400 });
  let o = "", cx = x;
  for (const [s, c, w] of parts) { o += mono(s, cx, y, c, w, size); cx += s.length * cw; }
  return o;
};
// Visible by default: the animation holds it at 0 until t, then fades in. Viewers without SMIL see everything.
const appear = (t, body) => {
  const T = t + 0.25;
  return `<g><animate attributeName="opacity" values="0;0;1" keyTimes="0;${(t / T).toFixed(3)};1" dur="${T.toFixed(2)}s" begin="0s" fill="freeze"/>${body}</g>`;
};
const prompt = (cmd, y) => segs([...P, [cmd, K.fg, 500]], PAD, y);

// ---------- 1. The typed session ----------
function session() {
  const script = [
    { cmd: "whoami", out: [[["Rahul Jha", K.fg, 700], ["  ·  senior full-stack engineer  ·  building since 2019", K.fg]]] },
    { cmd: "cat focus.md", out: [
      [["I design, build and run ", K.mute], ["web platforms", K.amber], [", ", K.mute], ["SaaS products", K.amber], [" and ", K.mute], ["mobile apps", K.amber]],
      [["for founders and product teams, from the first schema to the monitoring after launch.", K.mute]] ] },
    { cmd: "ls ~/shipped", out: [work.flatMap((p, i) => {
      const c = p.kind === "SaaS" || p.kind === "Web tool" ? [p.short + "/", K.blue, 700] : p.kind === "Mac app" ? [p.short + ".app", K.violet, 700] : p.kind.startsWith("Chrome") ? [p.short.replace("+", "  "), K.pink] : [p.short, K.green];
      return i ? [["  ", K.fg], c] : [c];
    })] },
    { cmd: "./open-to --verbose", out: engagements.map(([k, v]) => [["✓ ", K.green], [k.padEnd(16), K.fg, 600], [v, K.mute]]) },
  ];
  const lines = script.reduce((n, s) => n + 1 + s.out.length, 0) + 1;
  const H = TOP + (lines - 1) * LH + (script.length) * 12 + 34;
  let b = chrome(H, "rahul@rahuljha.info: ~");
  let y = TOP, t = 0.5, k = 0;
  const px = PAD + 4 * CW;
  for (const s of script) {
    const dur = s.cmd.length * 0.055, id = `c${k++}`;
    b += appear(t, segs(P, PAD, y));
    // Typing: width steps one character at a time from time t; the rect's static width shows the full command.
    const T = t + dur, n = s.cmd.length;
    const vals = ["0", ...Array.from({ length: n + 1 }, (_, i) => (i * CW).toFixed(1))].join(";");
    const kts = ["0", ...Array.from({ length: n + 1 }, (_, i) => ((t + (i * dur) / (n + 1)) / T).toFixed(4))].join(";");
    b += `<clipPath id="${id}"><rect x="${px}" y="${y - 22}" height="30" width="${(n * CW + 2).toFixed(1)}"><animate attributeName="width" values="${vals}" keyTimes="${kts}" calcMode="discrete" begin="0s" dur="${T.toFixed(2)}s" fill="freeze"/></rect></clipPath>`;
    b += `<g clip-path="url(#${id})">${mono(s.cmd, px, y, K.fg, 500)}</g>`;
    const xs = Array.from({ length: s.cmd.length + 1 }, (_, i) => (px + i * CW).toFixed(1)).join(";");
    b += `<rect y="${y - 17}" width="${CW.toFixed(1)}" height="21" fill="${K.fg}" opacity="0" x="${px}"><set attributeName="opacity" to=".85" begin="${t.toFixed(2)}s"/><animate attributeName="x" values="${xs}" calcMode="discrete" begin="${t.toFixed(2)}s" dur="${dur.toFixed(2)}s" fill="freeze"/><set attributeName="opacity" to="0" begin="${(t + dur + 0.3).toFixed(2)}s"/></rect>`;
    t += dur + 0.35;
    for (const o of s.out) { y += LH; b += appear(t, segs(o, PAD, y)); t += 0.1; }
    y += LH + 12; t += 0.45;
  }
  b += appear(t, segs(P, PAD, y) + `<rect x="${px}" y="${y - 17}" width="${CW.toFixed(1)}" height="21" fill="${K.fg}"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.1s" repeatCount="indefinite"/></rect>`);
  save(`${OUT}/assets/terminal.svg`, svg(W, H, b, { title: `${me.name}, ${me.role}. ${me.line} Open to: ${me.openTo}` }));
}

// ---------- 2. neofetch ----------
function neofetch() {
  const art = [
    "██████╗      ██╗",
    "██╔══██╗     ██║",
    "██████╔╝     ██║",
    "██╔══██╗██   ██║",
    "██║  ██║╚█████╔╝",
    "╚═╝  ╚═╝ ╚════╝ ",
  ];
  const grad = ["#56D4DD", "#6FC3F0", "#8FB3FB", "#AFA3FD", "#C99BF8", "#D2A8FF"];
  const rows = sysinfo.length + 4;
  const H = TOP + rows * 29 + 36;
  let b = chrome(H, "neofetch");
  b += prompt("neofetch", TOP);
  const ay = TOP + 70, AS = 30, ACW = measure("0", { font: "mono", size: AS, wght: 400 });
  art.forEach((l, i) => (b += appear(0.2 + i * 0.08, text(l, { x: PAD + 6, y: ay + i * AS * 1.32, font: "mono", size: AS, wght: 700, fill: grad[i] }))));
  b += appear(0.8, mono(`${years}+ yrs shipping`, PAD + 6 + (16 * ACW) / 2 - 8 * CW, ay + 6 * AS * 1.32 + 26, K.mute, 500));
  const x = PAD + 6 + 16 * ACW + 70, kx = 12 * CW;
  let y = TOP + 48;
  b += appear(0.3, segs([["rahul", K.cyan, 700], ["@", K.fg], ["rahuljha.info", K.cyan, 700]], x, y));
  y += 29; b += appear(0.35, mono("─".repeat(19), x, y, K.dim));
  sysinfo.forEach(([k, v], i) => { y += 29; b += appear(0.4 + i * 0.06, mono(k, x, y, K.cyan, 700) + mono(v, x + kx, y, K.fg)); });
  y += 24;
  ["#0B0F14", "#FF7B72", "#7EE787", "#FFA657", "#79C0FF", "#D2A8FF", "#56D4DD", "#E6EDF3"].forEach((c, i) => (b += appear(1.3, `<rect x="${x + i * 34}" y="${y}" width="34" height="20" fill="${c}" ${i === 0 ? `stroke="${K.edge}"` : ""}/>`)));
  save(`${OUT}/assets/neofetch.svg`, svg(W, H, b, { title: sysinfo.map(([k, v]) => `${k}: ${v}`).join(". ") }));
}

// ---------- 3. Product process table ----------
function products() {
  const cols = [["ID", 0], ["NAME", 4], ["KIND", 23], ["PLATFORMS", 42], ["BUILT WITH", 62], ["STATUS", 100]];
  const H = TOP + (work.length + 2) * LH + 40;
  let b = chrome(H, "ps --products");
  let y = TOP;
  b += prompt("ps --products --sort=launch", y);
  y += LH + 8;
  b += `<rect x="${PAD - 10}" y="${y - 22}" width="${W - 2 * PAD + 20}" height="30" rx="4" fill="#1A2330"/>`;
  cols.forEach(([h, c]) => (b += mono(h, PAD + c * CW, y, K.mute, 700)));
  work.forEach((p, i) => {
    y += LH;
    let g = mono(String(i + 1).padStart(2, "0"), PAD, y, K.mute) + mono(p.short, PAD + 4 * CW, y, K.fg, 700) + mono(p.kind.toLowerCase(), PAD + 23 * CW, y, K.amber)
      + mono(p.platforms.toLowerCase(), PAD + 42 * CW, y, K.blue) + mono(p.stack.join(", ").toLowerCase(), PAD + 62 * CW, y, K.mute);
    g += `<circle cx="${PAD + 100 * CW + 6}" cy="${y - 6}" r="5" fill="${K.green}"><animate attributeName="opacity" values="1;.35;1" dur="2.4s" begin="${i * 0.3}s" repeatCount="indefinite"/></circle>` + mono("live", PAD + 102 * CW, y, K.green, 600);
    b += appear(0.25 + i * 0.12, g);
  });
  save(`${OUT}/assets/products.svg`, svg(W, H, b, { title: "Products: " + work.map((p) => `${p.name} (${p.kind}, ${p.platforms})`).join("; ") }));
}

// ---------- 4. tree ~/shipped: case-study highlights ----------
function tree() {
  const S = 16.5, L = 27, cw = measure("0", { font: "mono", size: S, wght: 400 });
  const half = Math.ceil(work.length / 2), colX = [PAD, PAD + 600];
  const linesPerCol = half * 4;
  const H = TOP + LH + 6 + linesPerCol * L + 36;
  let b = chrome(H, "tree ~/shipped -L 2");
  b += prompt("tree ~/shipped -L 2  # engineering notes from each case study", TOP);
  work.forEach((p, i) => {
    const col = Math.floor(i / half), j = i % half, last = j === half - 1 || i === work.length - 1;
    let y = TOP + LH + 6 + j * 4 * L;
    const x = colX[col];
    let g = segs([[last ? "└── " : "├── ", K.dim], [p.short + "/", K.blue, 700], ["  " + p.what, K.mute]], x, y, S);
    p.highlights.forEach((h, k) => {
      y += L;
      g += segs([[last ? "    " : "│   ", K.dim], [k === p.highlights.length - 1 ? "└── " : "├── ", K.dim], [h, K.fg]], x, y, S);
    });
    b += appear(0.3 + i * 0.15, g);
  });
  b += `<rect x="${PAD + 584}" y="${TOP + 20}" width="1" height="${linesPerCol * L}" fill="${K.edge}"/>`;
  save(`${OUT}/assets/tree.svg`, svg(W, H, b, { title: "Highlights: " + work.map((p) => `${p.name}: ${p.highlights.join(", ")}`).join("; ") }));
  void cw;
}

// ---------- 5. Contribution heatmap + streaks ----------
// Built as three pieces that line up into one terminal window: a top SVG (title bar, prompt, months),
// one row of thin week-column images, and a bottom SVG (totals, streaks). Each week is its own <img>
// so it can carry a hover tooltip (GitHub keeps title= but strips <map>) and link to that week's
// activity on GitHub, which lists commits per repo and shows private work only as counts.
const LOGIN = "rahuljha4171";
const LV = { NONE: "#161B22", FIRST_QUARTILE: "#0E4429", SECOND_QUARTILE: "#006D32", THIRD_QUARTILE: "#26A641", FOURTH_QUARTILE: "#39D353" };
function activity(cal) {
  const s = stats(cal);
  const SLOT = 21, CELL = 17, LEFT = PAD + 34, ROW = 7 * SLOT + 4;
  const weeks = cal.weeks, RIGHT = W - LEFT - weeks.length * SLOT;
  const pct = (w) => ((w / W) * 100).toFixed(4) + "%";
  // Fixed names so output never depends on the runner's locale data ("Sept" vs "Sep").
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const day = (d, o) => {
    const x = new Date(d + "T00:00:00Z"), parts = [];
    if (o.weekday) parts.push(WD[x.getUTCDay()]);
    if (o.day) parts.push(x.getUTCDate());
    if (o.month) parts.push(MON[x.getUTCMonth()]);
    if (o.year) parts.push(x.getUTCFullYear());
    return parts.join(" ");
  };
  const dir = `${OUT}/assets/heatmap`;
  rmSync(dir, { recursive: true, force: true });

  // top: title bar, prompt, month labels; open at the bottom so it joins the row below
  const HT = TOP + LH + 18;
  let t = `<path d="M0 ${HT}V14A14 14 0 0 1 14 0H${W - 14}A14 14 0 0 1 ${W} 14V${HT}z" fill="${K.bg}"/>`;
  t += `<path d="M.5 ${HT}V14A13.5 13.5 0 0 1 14 .5H${W - 14}A13.5 13.5 0 0 1 ${W - 0.5} 14V${HT}" fill="none" stroke="${K.edge}"/>`;
  t += `<path d="M14 .5h${W - 28}a13.5 13.5 0 0 1 13.5 13.5v30H.5V14A13.5 13.5 0 0 1 14 .5z" fill="${K.bar}"/><rect x="0" y="44" width="${W}" height="1" fill="${K.edge}"/>`;
  ["#FF5F57", "#FEBC2E", "#28C840"].forEach((c, i) => (t += `<circle cx="${26 + i * 22}" cy="22" r="6.5" fill="${c}"/>`));
  t += text("git log --since=1.year", { x: W / 2, y: 28, font: "mono", size: 14, wght: 500, fill: K.mute, anchor: "middle" });
  t += prompt("git log --since=1.year --all-repos | heatmap", TOP);
  t += text("hover a week for daily counts · click it for the commits", { x: W - PAD, y: TOP, font: "mono", size: 13, fill: K.dim, anchor: "end" });
  let lastMonth = -1, lastLabel = -9;
  weeks.forEach((w, wi) => {
    const first = w.contributionDays[0].date, m = new Date(first).getUTCMonth();
    if (m !== lastMonth && wi - lastLabel >= 3 && wi < weeks.length - 2) {
      t += text(day(first, { month: "short" }).toLowerCase(), { x: LEFT + wi * SLOT, y: HT - 6, font: "mono", size: 12, fill: K.mute });
      lastMonth = m; lastLabel = wi;
    }
  });
  save(`${dir}/top.svg`, svg(W, HT, t, { title: "Contribution heatmap" }));

  // row: left gutter with day labels, one image per week, right gutter
  let l = `<rect width="${LEFT}" height="${ROW}" fill="${K.bg}"/><rect width="1" height="${ROW}" fill="${K.edge}"/>`;
  ["mon", "wed", "fri"].forEach((d, i) => (l += text(d, { x: PAD, y: 2 + (1 + i * 2) * SLOT + 13, font: "mono", size: 12, fill: K.mute })));
  save(`${dir}/left.svg`, svg(LEFT, ROW, l, { title: "" }));
  save(`${dir}/right.svg`, svg(RIGHT, ROW, `<rect width="${RIGHT}" height="${ROW}" fill="${K.bg}"/><rect x="${RIGHT - 1}" width="1" height="${ROW}" fill="${K.edge}"/>`, { title: "" }));
  const cells = weeks.map((w, wi) => {
    let g = "";
    for (const d of w.contributionDays) g += `<rect x="2" y="${2 + d.weekday * SLOT}" width="${CELL}" height="${CELL}" rx="3.5" fill="${LV[d.contributionLevel] || LV.NONE}"/>`;
    const days = w.contributionDays, from = days[0].date, to = days[days.length - 1].date;
    const total = days.reduce((n, d) => n + d.contributionCount, 0);
    const range = `${day(from, { day: "numeric", month: "short" })} to ${day(to, { day: "numeric", month: "short", year: "numeric" })}`;
    const tip = [`${range}: ${total.toLocaleString("en-US")} contribution${total === 1 ? "" : "s"}`,
      ...days.map((d) => `${day(d.date, { weekday: "short", day: "numeric", month: "short" })}   ${d.contributionCount}`),
      "Click to see this week's commits on GitHub"].join("&#10;");
    const f = `w${String(wi).padStart(2, "0")}.svg`;
    save(`${dir}/${f}`, svg(SLOT, ROW, `<rect width="${SLOT}" height="${ROW}" fill="${K.bg}"/>` + appear(0.2 + wi * 0.02, g), { title: `${range}: ${total} contributions` }));
    return `<a href="https://github.com/${LOGIN}?tab=overview&amp;from=${from}&amp;to=${to}" title="${tip}"><img src="./assets/heatmap/${f}" width="${pct(SLOT)}" align="top" alt="${range}: ${total} contributions" title="${tip}"></a>`;
  });

  // bottom: totals and streaks, rounded bottom corners
  const HB = 112;
  let b = `<path d="M0 0H${W}V${HB - 14}A14 14 0 0 1 ${W - 14} ${HB}H14A14 14 0 0 1 0 ${HB - 14}z" fill="${K.bg}"/>`;
  b += `<path d="M${W - 0.5} 0V${HB - 14}A13.5 13.5 0 0 1 ${W - 14} ${HB - 0.5}H14A13.5 13.5 0 0 1 .5 ${HB - 14}V0" fill="none" stroke="${K.edge}"/>`;
  let y = 36;
  b += segs([[s.total.toLocaleString("en-US"), K.green, 700], [" contributions in the last year, public and private", K.mute]], PAD, y);
  b += text(`updated ${cal.updatedLabel || cal.updated.slice(0, 10)}`, { x: W - PAD, y, font: "mono", size: 14, fill: K.mute, anchor: "end" });
  y += 38;
  const fmt = (d) => day(d, { day: "numeric", month: "short" }).toLowerCase();
  const chip = [["current streak ", K.mute], [`${s.current}d`, K.amber, 700], ["   ·   longest streak ", K.mute], [`${s.longest}d`, K.amber, 700],
    ["   ·   active days ", K.mute], [`${s.active}/${s.of}`, K.amber, 700], ["   ·   busiest day ", K.mute], [`${fmt(s.best.date)} (${s.best.contributionCount})`, K.amber, 700]];
  b += segs(chip, PAD, y, 16.5);
  save(`${dir}/bottom.svg`, svg(W, HB, b, { title: `${s.total} contributions in the last year. Current streak ${s.current} days, longest ${s.longest} days.` }));

  const profile = `https://github.com/${LOGIN}`;
  return `<p align="center"><a href="${profile}"><img src="./assets/heatmap/top.svg" width="100%" align="top" alt="git log heatmap"></a><br>` +
    `<img src="./assets/heatmap/left.svg" width="${pct(LEFT)}" align="top" alt="">` + cells.join("") +
    `<img src="./assets/heatmap/right.svg" width="${pct(RIGHT)}" align="top" alt=""><br>` +
    `<a href="${profile}"><img src="./assets/heatmap/bottom.svg" width="100%" align="top" alt="${s.total} contributions in the last year, current streak ${s.current} days, longest ${s.longest} days"></a></p>`;
}

// ---------- 6. Writing ----------
function writing(posts) {
  if (!posts.length) return false;
  const H = TOP + (posts.length + 1) * LH + 36;
  let b = chrome(H, "tail ~/writing/medium.log");
  b += prompt(`tail -n ${posts.length} ~/writing/medium.log`, TOP);
  const max = Math.floor((W - 2 * PAD) / CW) - 13;
  posts.forEach((p, i) => b += appear(0.3 + i * 0.15, segs([[p.date, K.mute], ["  ", K.fg], [fit(p.title, max), K.fg]], PAD, TOP + (i + 1) * LH + 6)));
  save(`${OUT}/assets/writing.svg`, svg(W, H, b, { title: "Latest writing: " + posts.map((p) => p.title).join("; ") }));
  return true;
}

// ---------- 7. Link keys ----------
function keys() {
  return me.links.map((l) => {
    const label = l.label.toLowerCase();
    const w = Math.ceil(measure(label, { font: "mono", size: 15, wght: 600 })) + 56;
    const k = `<rect x=".5" y=".5" width="${w - 1}" height="43" rx="8" fill="${K.bg}" stroke="${K.edge}"/>` +
      text("❯", { x: 18, y: 28, font: "mono", size: 15, wght: 700, fill: K.green }) + text(label, { x: 36, y: 28, font: "mono", size: 15, wght: 600, fill: K.fg });
    const f = `key-${label.replace(/[^a-z]/g, "")}`;
    save(`${OUT}/assets/${f}.svg`, svg(w, 44, k, { title: l.label }));
    return `<a href="${l.url}"><img src="./assets/${f}.svg" height="44" alt="${l.label}"></a>`;
  });
}

// ---------- README ----------
session(); neofetch(); products(); tree();
const cal = await calendar();
const heatmap = activity(cal);
const hidden = (p) => me.hidePosts.some((h) => p.title.toLowerCase().includes(h.toLowerCase()));
const posts = (await medium(me.medium, 10)).filter((p) => !hidden(p)).slice(0, 4);
const hasWriting = writing(posts);

const md = `<!-- Generated by scripts/build.mjs. Edit scripts/data.mjs, not this file. -->
<a href="${me.site}"><img src="./assets/terminal.svg" width="100%" alt="${esc(`${me.name}, ${me.role}. ${me.line} Open to: ${me.openTo}`)}"></a>

<img src="./assets/neofetch.svg" width="100%" alt="${esc(sysinfo.map(([k, v]) => `${k}: ${v}`).join(". "))}">

<img src="./assets/products.svg" width="100%" alt="${esc("Products: " + work.map((p) => `${p.name}, ${p.kind}`).join("; "))}">

<img src="./assets/tree.svg" width="100%" alt="${esc("Highlights: " + work.map((p) => `${p.name}: ${p.highlights.join(", ")}`).join("; "))}">

<p align="center"><sub>case studies &nbsp;${work.map((p) => `<a href="${p.url}"><code>${p.short}</code></a>`).join(" ")}</sub></p>

${heatmap}
${hasWriting ? `
<img src="./assets/writing.svg" width="100%" alt="Latest writing on Medium">

<p align="center"><sub>read &nbsp;${posts.map((p) => `<a href="${p.url}">${esc(p.title)}</a>`).join(" &nbsp;·&nbsp; ")}</sub></p>
` : ""}
<p align="center">
${keys().join("\n")}
</p>
`;
save(`${OUT}/README.md`, md);
console.log("built README.md and assets/");
