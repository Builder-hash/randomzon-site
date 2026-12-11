// Builds the Randomzon website into ./docs.
// Run:  CONTACT_EMAIL=you@example.com node build.mjs
//
// The contact email is NOT stored in this repo. It comes from the CONTACT_EMAIL
// environment variable (on GitHub: Settings → Secrets and variables → Actions →
// Variables → CONTACT_EMAIL). The GitHub Actions workflow passes it in.
//
// PassFirst DMV legal pages come from src/legal.json, exported from the app's
// src/constants/legal.ts so the app and the website say the same thing.

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const EMAIL = (process.env.CONTACT_EMAIL || "").trim();
if (!EMAIL || !EMAIL.includes("@")) {
  console.error("Missing CONTACT_EMAIL. Set it, e.g.  CONTACT_EMAIL=you@example.com node build.mjs");
  process.exit(1);
}

const OUT = "docs";
const SITE = {
  domain: "www.randomzon.com",
  url: "https://www.randomzon.com",
  year: new Date().getFullYear(),
};
const legal = JSON.parse(readFileSync("src/legal.json", "utf8").split("{{CONTACT_EMAIL}}").join(EMAIL));

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const mailto = (subject, body) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

const waitlistHref = mailto(
  "PassFirst DMV waitlist",
  "Please let me know when PassFirst DMV launches.\n\nI'm a: student / parent (pick one)\nState: California\n",
);

const icons = {
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  lock: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
};

const brandMark = `<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#1d4ed8"/><rect x="15" y="34" width="9" height="15" rx="3" fill="#fff" opacity=".55"/><rect x="27.5" y="24" width="9" height="25" rx="3" fill="#fff" opacity=".8"/><rect x="40" y="15" width="9" height="34" rx="3" fill="#fff"/></svg>`;

function layout({ title, description, path, current, body }) {
  const nav = [
    ["/#company", "Company", "company", true],
    ["/#apps", "Apps", "apps", true],
    ["/passfirst/", "PassFirst DMV", "passfirst", false],
    ["/#contact", "Contact", "contact", false],
  ]
    .map(
      ([href, label, key, hideSm]) =>
        `<a href="${href}"${current === key ? ' aria-current="page"' : ""}${hideSm ? ' class="hide-sm"' : ""}>${label}</a>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE.url}${path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE.url}${path}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/styles.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="container">
    <a class="brand" href="/" aria-label="Randomzon home">${brandMark}<span>Randomzon</span></a>
    <nav class="nav" aria-label="Main">${nav}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <a class="brand" href="/">${brandMark}<span>Randomzon</span></a>
        <p style="margin-top:12px;max-width:320px">The parent company of Randomzon Apps, building focused, useful software for everyday goals.</p>
      </div>
      <div>
        <h4>Company</h4>
        <ul><li><a href="/#company">About</a></li><li><a href="/#approach">Approach</a></li><li><a href="/#contact">Contact</a></li></ul>
      </div>
      <div>
        <h4>Apps</h4>
        <ul><li><a href="/passfirst/">PassFirst DMV</a></li><li><a href="/passfirst/#pricing">Pricing</a></li></ul>
      </div>
      <div>
        <h4>Legal</h4>
        <ul><li><a href="/passfirst/privacy/">Privacy Policy</a></li><li><a href="/passfirst/terms/">Terms of Use</a></li></ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; ${SITE.year} Randomzon. All rights reserved.</span>
      <span><a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a></span>
    </div>
  </div>
</footer>
</body>
</html>
`;
}

// ─── Home ────────────────────────────────────────────────────────────────
const home = layout({
  title: "Randomzon | Apps that help people get things done",
  description:
    "Randomzon is the parent company of Randomzon Apps, an app division that builds focused mobile and web apps, starting with PassFirst DMV.",
  path: "/",
  current: "",
  body: `
<section class="hero">
  <div class="container hero-grid">
    <div>
      <span class="eyebrow">Randomzon</span>
      <h1>Focused apps that help people reach real goals.</h1>
      <p class="lead">Randomzon is the parent company of Randomzon Apps, our app division. We design, build and run mobile and web products that do one job well.</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#apps">See our apps</a>
        <a class="btn btn-ghost" href="#contact">Contact us</a>
      </div>
    </div>
    <aside class="hero-panel" aria-label="Company structure">
      <h3>Company structure</h3>
      <div class="division-row">
        <div class="icon" style="margin:0">${icons.layers}</div>
        <div><strong>Randomzon</strong><span>Parent company</span></div>
      </div>
      <div class="division-row">
        <div class="icon" style="margin:0">${icons.target}</div>
        <div style="flex:1"><strong>Randomzon Apps</strong><span>App division: product, design &amp; engineering</span></div>
      </div>
      <div class="division-row">
        <img src="/assets/passfirst-icon.svg" alt="" width="44" height="44" style="border-radius:12px">
        <div style="flex:1"><strong>PassFirst DMV</strong><span>AI permit-test study app</span></div>
        <span class="pill">Coming soon</span>
      </div>
    </aside>
  </div>
</section>

<section class="section section-soft" id="company">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">Company</span>
      <h2>A small company with a clear focus.</h2>
      <p class="lead">Randomzon owns and operates its products end to end, from the first idea to the app store listing to customer support. Each app is built around one clear outcome for the people who use it.</p>
    </div>
    <div class="grid-3" id="approach">
      <div class="card">
        <div class="icon">${icons.target}</div>
        <h3>One job, done well</h3>
        <p>Every product starts with a specific goal, such as passing a test the first time, and leaves out everything that doesn't serve it.</p>
      </div>
      <div class="card">
        <div class="icon">${icons.shield}</div>
        <h3>Privacy by default</h3>
        <p>We collect only what an app needs to work, never sell personal information, and build with younger users in mind.</p>
      </div>
      <div class="card">
        <div class="icon">${icons.layers}</div>
        <h3>Built to last</h3>
        <p>Modern cross-platform engineering lets us ship to iPhone, Android and the web from one codebase, and keep improving after launch.</p>
      </div>
    </div>
  </div>
</section>

<section class="section" id="apps">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">Randomzon Apps</span>
      <h2>Our apps</h2>
      <p class="lead">The app division's portfolio. More products are in development.</p>
    </div>
    <div class="card app-card">
      <img class="app-icon" src="/assets/passfirst-icon.svg" alt="PassFirst DMV icon">
      <div>
        <h3>PassFirst DMV <span class="pill" style="vertical-align:middle;margin-left:6px">Coming soon</span></h3>
        <p class="muted">An AI study coach for the California permit test, with adaptive practice quizzes, a road-sign scanner and an AI driving instructor. Built for teens and parents.</p>
      </div>
      <a class="btn btn-primary btn-sm" href="/passfirst/">Learn more</a>
    </div>
  </div>
</section>

<section class="section section-soft" id="contact">
  <div class="container">
    <div class="contact-box">
      <div>
        <span class="eyebrow">Contact</span>
        <h2 style="margin-bottom:8px">Get in touch</h2>
        <p class="muted" style="margin:0">Partnerships, press, support or general questions.</p>
      </div>
      <div>
        <div class="contact-email">${esc(EMAIL)}</div>
        <a class="btn btn-primary btn-sm" style="margin-top:14px" href="${esc(mailto("Hello Randomzon"))}">${icons.mail} Email us</a>
      </div>
    </div>
  </div>
</section>
`,
});

// ─── PassFirst DMV ───────────────────────────────────────────────────────
const plans = [
  {
    name: "Weekly",
    price: "$9.99",
    unit: "/ week",
    note: "Renews every week. Cancel anytime.",
    perks: ["Unlimited practice quizzes", "Unlimited road-sign scans", "AI driving instructor", "Parent progress link"],
  },
  {
    name: "60-Day Pass",
    price: "$19.99",
    unit: "one time",
    note: "60 days of full access. Never renews.",
    perks: ["Everything in Weekly", "Covers a typical study period", "No subscription to cancel"],
    featured: true,
  },
  {
    name: "Lifetime Pass",
    price: "$49.99",
    unit: "one time",
    note: "Pay once, keep access.",
    perks: ["Everything in Weekly", "Future updates included", "Handy for retakes", "No renewals"],
  },
];

const pricingCards = plans
  .map(
    (p) => `
      <div class="price-card${p.featured ? " featured" : ""}">
        ${p.featured ? '<span class="badge">MOST POPULAR</span>' : ""}
        <h3>${p.name}</h3>
        <div class="price">${p.price} <small>${p.unit}</small></div>
        <div class="price-note">${p.note}</div>
        <ul class="checklist">${p.perks.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <a class="btn ${p.featured ? "btn-primary" : "btn-ghost"}" href="#web-app">Join the waitlist</a>
      </div>`,
  )
  .join("");

const passfirst = layout({
  title: "PassFirst DMV | AI study app for the California permit test | Randomzon",
  description:
    "PassFirst DMV helps teens pass the California DMV permit test with adaptive AI quizzes, a road-sign scanner and an AI instructor. Pricing, privacy and terms.",
  path: "/passfirst/",
  current: "passfirst",
  body: `
<section class="hero">
  <div class="container hero-grid">
    <div>
      <span class="eyebrow">Randomzon Apps · PassFirst DMV</span>
      <h1>Pass your permit test the first time.</h1>
      <p class="lead">PassFirst DMV is an AI study coach for the California permit knowledge test. It finds your weak spots and drills them until you're ready.</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#web-app">Join the waitlist</a>
        <a class="btn btn-ghost" href="#pricing">See pricing</a>
      </div>
      <p class="small muted" style="margin-top:18px">Launching first in California, on iPhone, Android and the web.</p>
    </div>
    <aside class="hero-panel" aria-label="What's included">
      <h3>What's inside</h3>
      <div class="division-row"><div class="icon" style="margin:0">${icons.quiz}</div><div><strong>Adaptive practice quizzes</strong><span>Focus on the topics you miss most</span></div></div>
      <div class="division-row"><div class="icon" style="margin:0">${icons.camera}</div><div><strong>Road Scanner</strong><span>Snap a sign or curb, learn the rule</span></div></div>
      <div class="division-row"><div class="icon" style="margin:0">${icons.chat}</div><div><strong>AI driving instructor</strong><span>Plain-English answers from the handbook</span></div></div>
      <div class="division-row"><div class="icon" style="margin:0">${icons.chart}</div><div><strong>Pass Readiness Score</strong><span>Know when you're ready to book</span></div></div>
    </aside>
  </div>
</section>

<section class="section section-soft">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">How it works</span>
      <h2>Study smarter, not longer.</h2>
    </div>
    <div class="grid-3">
      <div class="card"><div class="icon">${icons.target}</div><h3>1. Set your test date</h3><p>Pick your state and when your test is. PassFirst sets a daily goal around it.</p></div>
      <div class="card"><div class="icon">${icons.quiz}</div><h3>2. Practice what you miss</h3><p>Most new questions come from your weakest categories: right-of-way, signs, speed and parking, and alcohol and drugs.</p></div>
      <div class="card"><div class="icon">${icons.users}</div><h3>3. Share progress</h3><p>Turn on a read-only link so a parent can see your readiness score and streak. It's off until you turn it on.</p></div>
    </div>
  </div>
</section>

<section class="section" id="pricing">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">Pricing</span>
      <h2>Simple pricing. Try it free first.</h2>
      <p class="lead">Every account starts with a free trial of 3 practice questions and 1 road scan. Then pick the plan that fits your timeline.</p>
    </div>
    <div class="pricing">${pricingCards}
    </div>
    <p class="small muted" style="margin-top:24px">Prices in US dollars. In the mobile app, purchases are made through the App Store or Google Play and charged to that account. The Weekly plan renews automatically unless cancelled at least 24 hours before the end of the current week; manage or cancel it in your device's subscription settings. The 60-Day Pass and Lifetime Pass are one-time purchases and never renew. See the <a href="/passfirst/terms/">Terms of Use</a>.</p>
  </div>
</section>

<section class="section section-soft" id="web-app">
  <div class="container">
    <div class="gate">
      <div>
        <div class="gate-lock">${icons.lock}</div>
        <span class="eyebrow">PassFirst DMV web app</span>
        <h2>The web app opens soon.</h2>
        <p class="lead" style="margin-bottom:0">Join the waitlist and we'll email you when PassFirst DMV is ready, with launch pricing. We'll only use your email to tell you about PassFirst DMV.</p>
      </div>
      <div>
        <a class="btn btn-primary" href="${esc(waitlistHref)}">${icons.mail} Join the waitlist</a>
        <p class="small muted" style="margin:12px 0 0;text-align:center">Opens your email app</p>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="notice">
      <strong>Independent study tool powered by AI.</strong> PassFirst DMV is not affiliated with or endorsed by the California DMV. AI can make mistakes, so always check rules against the official California Driver Handbook. Never use the app while driving.
    </div>
    <p class="small muted" style="margin-top:20px">
      <a href="/passfirst/privacy/">Privacy Policy</a> &nbsp;·&nbsp; <a href="/passfirst/terms/">Terms of Use</a> &nbsp;·&nbsp; Support: <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>
    </p>
  </div>
</section>
`,
});

// ─── Legal pages ─────────────────────────────────────────────────────────
function linkify(text) {
  return esc(text).replace(/([\w.+-]+@[\w-]+\.[\w.]+[\w])/g, '<a href="mailto:$1">$1</a>');
}
function legalPage(doc, path) {
  const sections = doc.sections
    .map(
      (s) => `
  <h2>${esc(s.heading)}</h2>
  ${s.body
    .map((b) =>
      typeof b === "string" ? `<p>${linkify(b)}</p>` : `<ul>${b.bullets.map((x) => `<li>${linkify(x)}</li>`).join("")}</ul>`,
    )
    .join("\n  ")}`,
    )
    .join("\n");
  return layout({
    title: `${doc.title} | PassFirst DMV | Randomzon`,
    description: `${doc.title} for the PassFirst DMV app by Randomzon.`,
    path,
    current: "passfirst",
    body: `
<article class="legal">
  <div class="breadcrumb"><a href="/">Randomzon</a> / <a href="/passfirst/">PassFirst DMV</a> / ${esc(doc.title)}</div>
  <h1>${esc(doc.title)}</h1>
  <p class="muted">Effective ${esc(legal.info.effectiveDate)}</p>
  <p>${linkify(doc.intro)}</p>
${sections}
</article>`,
  });
}

const notFound = layout({
  title: "Page not found | Randomzon",
  description: "Page not found.",
  path: "/404.html",
  current: "",
  body: `<section class="section"><div class="container" style="text-align:center"><span class="eyebrow">404</span><h1>Page not found</h1><p class="lead" style="margin:0 auto">The page you're looking for doesn't exist.</p><div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="/">Go to homepage</a></div></div></section>`,
});

// ─── Write ───────────────────────────────────────────────────────────────
rmSync(OUT, { recursive: true, force: true });
const write = (p, c) => {
  const f = join(OUT, p);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, c);
};
write("index.html", home);
write("passfirst/index.html", passfirst);
write("passfirst/terms/index.html", legalPage(legal.terms, "/passfirst/terms/"));
write("passfirst/privacy/index.html", legalPage(legal.privacy, "/passfirst/privacy/"));
write("404.html", notFound);
write("CNAME", `${SITE.domain}\n`);
write(".nojekyll", "");
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", "/passfirst/", "/passfirst/terms/", "/passfirst/privacy/"]
    .map((p) => `  <url><loc>${SITE.url}${p}</loc></url>`)
    .join("\n")}\n</urlset>\n`,
);
cpSync("src/assets", join(OUT, "assets"), { recursive: true });
console.log("Built site into ./docs");
