// Writes docs/index.html and docs/<language>/index.html from one template and one text file per language.
//   node site/build.mjs           write the pages
//   node site/build.mjs --check   fail when a page is stale or a language lacks a text
//   node site/build.mjs --cards   write the share images as pages of 1200 by 630 px in .scratch/cards/, to capture as social-card.jpg
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { flow, hero } from "./scenes.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://croqui.martonpaulo.com/";
const FONTS = "https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Outfit:wght@600;700&display=swap";
const REPOSITORY = "https://github.com/martonpaulo/croqui";
const LANGUAGES = fs.readdirSync(path.join(ROOT, "site/strings")).sort().map((file) => JSON.parse(fs.readFileSync(path.join(ROOT, "site/strings", file), "utf8")));

const art = (name) => fs.readFileSync(path.join(ROOT, "site/drawings", `${name}.svg`), "utf8").trim();
const spot = (name) => `<div class="spot" aria-hidden="true">${art(name)}</div>`;

const list = (items, draw) => items.map(draw).join("");
const escape = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const ICON = '<svg class="out" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4M14 4h6v6M20 4l-9 9"/></svg>';
// The last word and the symbol are one piece, so the symbol never starts a line alone.
const ending = (label) => { const cut = label.lastIndexOf(" ") + 1; return `${cut ? `<span class="label">${label.slice(0, cut)}</span>` : ""}<span class="keep"><span class="label">${label.slice(cut)}</span>${ICON}</span>`; };
const external = (href, label, t, cls = "") => `<a${cls && ` class="${cls}"`} href="${href}" target="_blank" rel="noopener">${cls.startsWith("button") ? `<span>${ending(label)}</span>` : ending(label)}<span class="hidden">, ${t.newTab}</span></a>`;
// Links written inside the text files get the same symbol and the same attributes.
const links = (html, t) => html.replace(/<a href="([^"]+)">(.*?)<\/a>/g, (_, href, label) => external(href, label, t));
const pressed = (on) => `aria-pressed="${on}"`;

let groups = 0;
/**
 * Choices, with a visible instruction, and what they change, in two separate regions.
 * Every panel is in the page, in one cell, so a change never moves what follows.
 */
function switcher({ label, names, panels, start = 0, look = "pair" }) {
  const id = `choice-${++groups}`;
  return `<div class="switcher"><div class="picker"><p class="picker-label" id="${id}">${label}</p><div class="choices ${look}" role="group" aria-labelledby="${id}">${list(names, (name, i) => `<button type="button" aria-controls="${id}-${i}" ${pressed(i === start)}>${name}</button>`)}</div></div>
<div class="stack">${list(panels, (panel, i) => `<div class="panel${i === start ? " on" : ""}" id="${id}-${i}"><p class="panel-name">${names[i]}</p>${panel}</div>`)}</div></div>`;
}
const section = (tone, id, t, inner) => `<section class="band ${tone}" id="${id}" aria-labelledby="${id}-title"><div class="in"><div class="intro"><div><h2 id="${id}-title">${t.title}</h2><p>${t.text}</p></div>${spot(id)}</div>${inner}</div></section>`;

const order = ([name, status, tone]) => `<li class="order"><span>${name}</span><b class="${tone}">${status}</b></li>`;
const phone = (t, state) => `<div class="phone"><div class="screen"><h3>${t.heading}</h3>${
  state.orders ? `<ul${state.orders.length > 4 ? ` class="scrolls" tabindex="0" aria-label="${t.heading}"` : ""}>${list(state.orders, order)}</ul>`
  : state.loading ? `<p class="hidden">${state.status}</p>${'<div class="bone"></div>'.repeat(state.loading)}`
  : `<div class="middle"><p>${state.message}</p><span class="fake">${state.button}</span></div>`}</div></div>`;

const reviewed = (t, fixed) => `<div class="mock"><h3>${t.screen.title}</h3>
<div class="row"><i class="pin">1</i><div>${fixed ? `<b>${t.screen.label}</b>` : ""}<span class="field">${t.screen.value}</span></div></div>
<div class="row"><i class="pin">2</i><span class="error">${t.screen.errors[+fixed]}</span></div>
<div class="row"><i class="pin">3</i><div class="buttons"><span class="act">${t.screen.main}</span><span class="act${fixed ? " quiet" : ""}">${t.screen.second}</span></div></div></div>
<ol class="findings">${list(t.items, (item) => `<li><b>${item.problem}</b><span>${fixed ? t.fix : t.effect}: ${fixed ? item.fixed : item.effect}</span></li>`)}</ol>`;

const signal = (item) => `<div class="notice ${item.style}"><b>${item.title}</b><p>${item.body}</p><span class="act">${item.button}</span></div>
<dl class="signs">${list(item.signs, ([sign, meaning]) => `<div><dt>${sign}</dt><dd>${meaning}</dd></div>`)}</dl><p class="strong">${item.use}</p>`;

const command = (value, t) => `<div class="command"><code>${value}</code><button type="button" data-copy="${value}" data-done="${t.copied}">${t.copy}</button></div>`;

function structured(t) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [{ "@type": "WebSite", name: "Croqui", url: SITE + t.path, inLanguage: t.lang }, { "@type": "SoftwareApplication", name: "Croqui", description: t.description, url: SITE + t.path, inLanguage: t.lang,
    applicationCategory: "DesignApplication", operatingSystem: "macOS, Windows", license: "https://opensource.org/license/mit", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" } }] });
}

function page(t) {
  groups = 0;
  const up = "../".repeat(t.path.split("/").length - 1), image = `${SITE}${t.path}social-card.jpg`;
  const { hero: h, sample, ask, interview, options, prototype, review, meaning, flow: f, system, talk, taste, install, faq } = t;
  return `<!doctype html>
<!-- Written by site/build.mjs. Edit site/, then build. -->
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${t.title}</title>
<meta name="description" content="${t.description}">
<link rel="canonical" href="${SITE}${t.path}">
${list(LANGUAGES, (other) => `<link rel="alternate" hreflang="${other.lang}" href="${SITE}${other.path}">\n`)}<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Croqui"><meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${t.title}"><meta property="og:description" content="${t.description}"><meta property="og:url" content="${SITE}${t.path}">
<meta property="og:image" content="${image}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${t.imageAlt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">
<meta name="theme-color" content="#cfe6ff">
<link rel="icon" href="${up}favicon.ico" sizes="48x48"><link rel="icon" href="${up}icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="${up}styles/main.css">
<script>document.documentElement.className = "js"</script>
<script type="application/ld+json">${structured(t)}</script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="band sky" id="top"><div class="in">
<nav class="bar" aria-label="${t.languages}"><b class="brand">Croqui</b><span class="languages">${list(LANGUAGES, (other) => other === t ? `<b aria-current="page">${t.name}</b>` : `<a href="${up}${other.path || (up ? "" : "./")}" lang="${other.lang}" hreflang="${other.lang}">${other.name}</a>`)}</span></nav>
<h1>${h.title}</h1><p>${h.text}</p>
<div class="actions"><a class="button strong" href="#install">${h.install}</a>${external(`${up}examples/bakery-${t.lang}.html`, h.proof, t, "button")}<button type="button" class="button quiet" id="motion" data-off="${t.play}" data-on="${t.pause}">${t.pause}</button></div>
<p class="soft">${h.need}</p>
<div class="stage">${hero(h, art)}</div></div></header>
<main id="main">
<noscript><p class="band paper"><span class="in">${t.noscript}</span></p></noscript>
${section("water", "sample", sample, `<div class="card"><p class="say">${sample.request}</p><a href="${up}images/bakery-${t.lang}.jpg"><img src="${up}images/bakery-${t.lang}.jpg" width="2400" height="1560" alt="${sample.alt}"></a><p>${external(`${up}examples/bakery-${t.lang}.html`, sample.open, t, "button strong")}</p></div>`)}
${section("paper", "ask", ask, `<div class="card mist">${switcher({ label: ask.label, look: "many", names: ask.items.map((item) => `“${item.say}”`), panels: ask.items.map((item) => `<ol class="steps">${list(item.steps, (step) => `<li class="enter">${step}</li>`)}</ol><p>${item.why}</p>`) })}</div>`)}
${section("sun", "interview", interview, `<div class="card">${switcher({ label: interview.label, start: 1, names: interview.items.map((item) => item.name), panels: interview.items.map((item) => `${list(item.talk, ([question, answer]) => `<p class="say">${question}</p><p class="say me">${answer}</p>`)}<p class="strong">${item.learn}</p>`) })}<p class="soft">${interview.sample}</p></div><p>${interview.after}</p>`)}
${section("mint", "options", options, `<div class="card" id="weights"><h3>${options.weights}</h3>${list(options.pains, (pain, i) => `<div class="weight"><p id="pain-${i}">${pain.name}</p><div class="choices pair" role="group" aria-labelledby="pain-${i}">${list(options.levels, (level, value) => `<button type="button" data-level="${value}" ${pressed(value === pain.start)}>${level}</button>`)}</div></div>`)}</div>
<div class="card ranking"><h3>${options.result}</h3><ol class="rank" id="rank" style="--count:${options.structures.length}" data-best="${options.best}" data-tied="${options.tied}">${list(options.structures, (item, i) => `<li data-scores="${item.scores}" style="--place:${i}"><b class="name">${item.name}</b><em></em><output></output><i class="meter"></i></li>`)}</ol><p id="winner" role="status"></p></div><p class="soft">${options.sample}</p><p>${options.after}</p>`)}
${section("paper", "prototype", prototype, `<div class="card tone">${switcher({ label: prototype.label, look: "many", names: prototype.states.map((state) => state.name), panels: prototype.states.map((state) => phone(prototype, state)) })}</div>`)}
${section("peach", "review", review, `<div class="card">${switcher({ label: review.label, names: review.versions, panels: [reviewed(review, false), reviewed(review, true)] })}</div><p>${review.after}</p>`)}
${section("lilac", "meaning", meaning, `<div class="card">${switcher({ label: meaning.label, names: meaning.items.map((item) => item.name), panels: meaning.items.map(signal) })}</div>`)}
${section("mint", "flow", f, `<figure><div class="stage">${flow(f)}</div><figcaption class="soft">${f.caption}</figcaption></figure>`)}
${section("sky", "system", system, `<div class="card">${switcher({ label: system.label, names: system.versions, panels: system.notes.map((note, after) => `<ul class="blues">${list(system.colors, ([name, color]) => `<li style="--c:${after ? "var(--action)" : color}"><b>${name}</b>${after ? system.token : color}</li>`)}</ul><p>${note}</p>`) })}</div><p>${system.after}</p>`)}
${section("peach", "talk", talk, `<div class="card">${switcher({ label: talk.label, start: 1, names: talk.items.map((item) => item.name), panels: talk.items.map((item) => `<div class="say pile">${item.html}</div>`) })}</div><p>${talk.after}</p>`)}
${section("sun", "taste", taste, `<div class="card">${switcher({ label: taste.label, look: "many", names: taste.items.map((item) => `“${item.say}”`), panels: taste.items.map((item) => `<div class="cause"><div><h3>${taste.kept}</h3><div class="notebook"><p>${item.kept}</p></div></div><div><h3>${taste.next}</h3><p>${item.next}</p></div></div>`) })}</div>${list(taste.after, (line) => `<p>${line}</p>`)}`)}
<section class="band night" id="install" aria-labelledby="install-title"><div class="in"><div class="intro"><div><h2 id="install-title">${install.title}</h2><p>${install.phone}</p></div>${spot("install")}</div>
<div class="card"><h3>${install.needTitle}</h3><ul class="ticks">${list(install.need, (item) => `<li>${links(item, t)}</li>`)}</ul></div>
<div class="card"><h3>${install.stepsTitle}</h3><ol class="numbers">${list(install.steps, (step) => `<li><p>${step.text}</p>${step.command ? command(step.command, t) : ""}</li>`)}</ol></div><p>${install.app}</p></div></section>
<section class="band paper" id="questions" aria-labelledby="questions-title"><div class="in"><div class="intro"><div><h2 id="questions-title">${faq.title}</h2></div>${spot("questions")}</div><div class="questions">${list(faq.items, (item) => `<details><summary>${item.q}</summary><p>${links(item.a, t)}</p></details>`)}</div></div></section>
</main>
<footer class="band mist"><div class="in"><span>${t.footer.license}</span><span class="pack">${external(REPOSITORY, t.footer.code, t)}${external(`${REPOSITORY}/issues`, t.footer.issue, t)}</span></div></footer>
<script type="application/json" id="texts">${JSON.stringify({ none: options.none })}</script>
<script src="${up}scripts/main.js" defer></script>
</body>
</html>
`;
}

const keys = (value, at = "") => value && typeof value === "object" ? Object.entries(value).flatMap(([key, inner]) => keys(inner, `${at}.${key}`)) : [at];
const [base, ...others] = LANGUAGES;
const problems = others.flatMap((t) => {
  const mine = new Set(keys(t)), theirs = new Set(keys(base));
  return [...theirs].filter((key) => !mine.has(key)).map((key) => `${t.lang} lacks ${key}`).concat([...mine].filter((key) => !theirs.has(key)).map((key) => `${base.lang} lacks ${key}`));
});
const lost = `<!doctype html>\n<html lang="${base.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Croqui</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="${FONTS}"><link rel="stylesheet" href="/styles/main.css"></head>
<body>${list(LANGUAGES, (t, i) => `<main class="band ${i ? "paper" : "sky"}" lang="${t.lang}"><div class="in"><${i ? "h2" : "h1"}>${t.lost.title}</${i ? "h2" : "h1"}><p>${t.lost.text}</p><p><a class="button strong" href="/${t.path}">${t.lost.link}</a></p></div></main>`.replace(/main/g, i ? "section" : "main"))}</body></html>\n`;
if (process.argv.includes("--cards")) {
  const folder = path.join(ROOT, ".scratch/cards"), styles = fs.readFileSync(path.join(ROOT, "site/card.css"), "utf8");
  // The robot of the opening scene, alone.
  const robot = art("pair").replace(/viewBox="[^"]+"/, 'viewBox="246 150 200 212" class="robot"');
  const option = (kind, mark) => `<div class="option ${kind}">${mark ? `<em>${mark}</em>` : ""}<i></i><i></i><i></i><i></i><b></b></div>`;
  fs.mkdirSync(folder, { recursive: true });
  for (const t of LANGUAGES) fs.writeFileSync(path.join(folder, `${t.lang}.html`), `<!doctype html><html lang="${t.lang}"><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}"><style>${styles}</style>
<div class="copy"><p class="pill">${t.card.offer}</p><h1>Croqui</h1><p class="promise">${t.hero.title}</p><p class="domain">croqui.martonpaulo.com</p></div>
<div class="window"><p class="ask">${t.card.ask}</p><div class="options">${option("long")}${option("short", t.card.best)}${option("steps")}</div></div>${robot}</html>`);
}
const outputs = LANGUAGES.map((t) => [`docs/${t.path}index.html`, page(t)]);
outputs.push(["docs/404.html", lost]);
outputs.push(["docs/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${list(LANGUAGES, (t) => `<url><loc>${SITE}${t.path}</loc></url>`)}</urlset>\n`]);
for (const [file, content] of outputs) {
  const target = path.join(ROOT, file);
  if (process.argv.includes("--check")) { if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== content) problems.push(`${file} is stale: run node site/build.mjs`); continue; }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`${outputs.length} files ${process.argv.includes("--check") ? "are current" : "written"}`);
