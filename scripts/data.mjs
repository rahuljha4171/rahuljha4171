// Profile content. Everything here matches rahuljha.info; edit here, then run `npm run build`.
// House rules from the site: no prices, no employer names, no "N apps" counts.
export const me = {
  name: "Rahul Jha",
  role: "Senior full-stack engineer",
  line: "I design, build and run web platforms, SaaS products and mobile apps for founders and product teams.",
  since: 2019,
  place: "Darbhanga, India",
  tz: "IST, UTC+5:30",
  education: "B.Tech, Computer Science Engineering (2015-2019)",
  openTo: "Advisory and product engagements, fractional and contract work, and senior full-time roles.",
  site: "https://rahuljha.info",
  email: "hello@rahuljha.info",
  medium: "itsrahuljha",
  // Medium posts whose title contains any of these (case-insensitive) never appear on the profile.
  hidePosts: ["full-time dev job"],
  links: [
    { label: "rahuljha.info", url: "https://rahuljha.info" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/Rahuljha4171/" },
    { label: "X", url: "https://twitter.com/kumardotexe" },
    { label: "Medium", url: "https://medium.com/@itsrahuljha" },
    { label: "Email", url: "mailto:hello@rahuljha.info" },
  ],
};

// Same rounding as the site: whole years since mid-2019, never rounded up.
export const years = Math.floor((Date.now() - Date.UTC(me.since, 6, 1)) / (365.25 * 24 * 3600 * 1000));

// neofetch panel
export const sysinfo = [
  ["Role", me.role],
  ["Uptime", `${years} years, building since ${me.since}`],
  ["Host", `${me.place} · ${me.tz}`],
  ["Education", me.education],
  ["Languages", "TypeScript, Swift, Go, Kotlin, SQL"],
  ["Frontend", "React, Next.js, Astro, Tailwind CSS, three.js"],
  ["Mobile", "React Native, Expo, Swift, SwiftUI"],
  ["Backend", "Node.js, Express, NestJS, Fastify, Hono"],
  ["AI", "Claude, OpenAI and Gemini APIs, MCP servers"],
  ["Data", "PostgreSQL, TimescaleDB, MySQL, MongoDB, Redis"],
  ["Cloud", "AWS, Cloudflare, Docker, Fly.io, GitHub Actions"],
  ["Payments", "Stripe, Razorpay, RevenueCat, StoreKit 2"],
  ["Ships to", "Web, App Store, Mac App Store, Google Play, Chrome"],
];

export const engagements = [
  ["audits", "an independent senior review of code, architecture and infra"],
  ["product builds", "first scoping session to launch, in milestones you can use"],
  ["fractional", "reserved senior hours each week for your product"],
  ["care retainer", "updates, backups, monitoring and patches, every month"],
  ["contract", "embedded in your team; contract-to-hire welcome"],
  ["full-time", "senior full-stack, backend or mobile roles"],
];

// Highlights are the section titles of each case study on rahuljha.info/work/.
export const work = [
  { slug: "sutramx", name: "SutramX", kind: "SaaS", platforms: "Web, CLI, API", stack: ["TypeScript", "TimescaleDB", "BullMQ", "Go"],
    what: "multi-region uptime monitoring",
    highlights: ["confirm before you alert", "a probe fleet driven by data", "marketing that cannot over-promise"] },
  { slug: "easyconvert", name: "EasyConvert", kind: "Web tool", platforms: "Web, PWA", stack: ["React", "WebAssembly", "Transformers.js"],
    what: "390 in-browser file tools",
    highlights: ["static-first SEO at scale", "80 MB of engines, loaded on demand", "ready for AI agents"] },
  { slug: "revive", name: "Revive", kind: "Mac app", platforms: "macOS", stack: ["Swift 6", "SwiftUI", "AppKit"],
    what: "file recovery for Mac",
    highlights: ["structure-aware file carving", "its own .dmg reader", "passing App Review"] },
  { slug: "peekaslide", name: "Peekaslide", kind: "Mobile game", platforms: "iOS, Android", stack: ["React Native", "three.js", "expo-gl"],
    what: "3D sliding-disc puzzle",
    highlights: ["every level proven solvable", "fair ads, written in code", "twelve languages, incl. Arabic"] },
  { slug: "nomvy", name: "Nomvy", kind: "Mobile app", platforms: "Android", stack: ["Expo", "Claude API", "Gemini"],
    what: "AI calorie tracker",
    highlights: ["AI that degrades gracefully", "cost control built in", "structured answers, tested"] },
  { slug: "darezo", name: "Darezo", kind: "Mobile game", platforms: "Android", stack: ["Expo", "Fastify", "WebSockets"],
    what: "party games with online rooms",
    highlights: ["real-time rooms on a small budget", "written, not translated", "safe for family mode"] },
  { slug: "wherecam", name: "Wherecam", kind: "Mobile app", platforms: "Android", stack: ["VisionCamera", "AVFoundation", "Media3"],
    what: "GPS map camera",
    highlights: ["crash-safe capture", "video that survives a crash", "native overlays on both platforms"] },
  { slug: "browser-extensions", name: "Loudcrest + Tabmoss", short: "loudcrest+tabmoss", kind: "Chrome extensions", platforms: "Chrome, Edge, Brave", stack: ["TypeScript", "WXT", "Chrome built-in AI"],
    what: "volume booster, tab manager",
    highlights: ["crash-safe sessions", "tab groups that stay on device", "audio that works in fullscreen"] },
];
work.forEach((w) => { w.url = `https://rahuljha.info/work/${w.slug}/`; w.short ||= w.name.toLowerCase(); });
