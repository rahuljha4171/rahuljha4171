// Live data: the contribution calendar (GitHub GraphQL) and the latest Medium posts (RSS).
// Each successful fetch is cached in scripts/cache/, so a failed fetch keeps the last good data.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CACHE = join(dirname(fileURLToPath(import.meta.url)), "cache");
mkdirSync(CACHE, { recursive: true });
const cached = (name, value) => {
  const f = join(CACHE, name);
  if (value !== undefined) { writeFileSync(f, JSON.stringify(value, null, 1) + "\n"); return value; }
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null;
};

const LOGIN = "rahuljha4171";
const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount contributionLevel}}}}}}`;

export async function calendar() {
  try {
    let data;
    if (process.env.GITHUB_TOKEN) {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json", "User-Agent": "profile-readme" },
        body: JSON.stringify({ query, variables: { login: LOGIN } }),
      });
      data = (await res.json()).data;
    } else {
      data = JSON.parse(execFileSync("gh", ["api", "graphql", "-f", `query=${query}`, "-f", `login=${LOGIN}`]).toString()).data;
    }
    const c = data.user.contributionsCollection.contributionCalendar;
    const now = new Date();
    const ist = new Date(now.getTime() + 330 * 60000), pad = (n) => String(n).padStart(2, "0");
    const updatedLabel = `${ist.getUTCDate()} ${["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"][ist.getUTCMonth()]}, ${pad(ist.getUTCHours())}:${pad(ist.getUTCMinutes())} ist`;
    return cached("calendar.json", { ...c, updated: now.toISOString(), updatedLabel });
  } catch (e) {
    console.warn("calendar fetch failed, using cache:", e.message);
    const c = cached("calendar.json");
    if (!c) throw e;
    return c;
  }
}

// Streaks and other numbers, all computed from the calendar.
export function stats(cal) {
  const days = cal.weeks.flatMap((w) => w.contributionDays);
  let longest = 0, run = 0;
  for (const d of days) { run = d.contributionCount ? run + 1 : 0; longest = Math.max(longest, run); }
  // Current streak: today counts if it has contributions; otherwise start from yesterday.
  let i = days.length - 1, current = 0;
  if (!days[i].contributionCount) i--;
  while (i >= 0 && days[i].contributionCount) { current++; i--; }
  const active = days.filter((d) => d.contributionCount).length;
  const best = days.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), days[0]);
  return { total: cal.totalContributions, longest, current, active, of: days.length, best };
}

const decode = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').trim();
export async function medium(user, n = 4) {
  try {
    const res = await fetch(`https://medium.com/feed/@${user}`, { headers: { "User-Agent": "Mozilla/5.0 (profile-readme)" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const posts = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, n).map(([, it]) => ({
      title: decode(it.match(/<title>([\s\S]*?)<\/title>/)[1]),
      url: decode(it.match(/<link>([\s\S]*?)<\/link>/)[1]).split("?")[0],
      date: new Date(it.match(/<pubDate>([\s\S]*?)<\/pubDate>/)[1]).toISOString().slice(0, 10),
    }));
    if (!posts.length) throw new Error("no posts in feed");
    return cached("medium.json", posts);
  } catch (e) {
    console.warn("medium fetch failed, using cache:", e.message);
    return cached("medium.json") || [];
  }
}
