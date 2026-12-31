// Writes the four pages of the site, in each language, from one template and one text file per language.
//   node site/build.mjs           write the pages
//   node site/build.mjs --check   fail when a page is stale or a language lacks a text
//   node site/build.mjs --cards   write the share images as pages of 1200 by 630 px in .cache/cards/, to capture as social-card.jpg
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MOVES, OPTICAL, SIGNS, SKILLS, move } from "./demos.mjs";
import { flow, hero } from "./scenes.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://croqui.martonpaulo.com/";
// The page of Croqui in the directory of Claude. Everything else links to /install/, so a new address changes only here.
const DIRECTORY = "https://claude.ai/customize/plugins/id/e9202b33-b2e3-4704-ab63-61d04791df60%40anthropic-plugin-directory?via=directory";
const AUTHOR = { name: "Marton Paulo", url: "https://martonpaulo.com/" };
const REPOSITORY = "https://github.com/martonpaulo/croqui";
const LANGUAGES = fs.readdirSync(path.join(ROOT, "site/strings")).sort().map((file) => JSON.parse(fs.readFileSync(path.join(ROOT, "site/strings", file), "utf8")));

// The drawing of the sketch style is also the pair of characters of the opening. The directory of Claude refuses pictures inside a plugin, so the samples live here.
const SAMPLES = "docs/images/styles";
const art = (name) => fs.readFileSync(path.join(ROOT, name === "pair" ? `${SAMPLES}/sketch.svg` : `site/drawings/${name}.svg`), "utf8").trim();
const CSS = fs.readFileSync(path.join(ROOT, "docs/styles/main.css"), "utf8");
const token = (name) => new RegExp(`--${name}:([^;]+);`).exec(CSS)[1];
// The version in the address changes with the file, so a new page never runs with an old style or script.
const versioned = (file) => `${file}?v=${createHash("sha256").update(fs.readFileSync(path.join(ROOT, "docs", file))).digest("hex").slice(0, 8)}`;
// The size of a JPEG, written on the page, so that nothing moves when the picture arrives.
const size = (file) => {
  const data = fs.readFileSync(path.join(ROOT, "docs", file));
  for (let at = 2; at < data.length; at += 2 + data.readUInt16BE(at + 2)) if (data[at + 1] >= 0xc0 && data[at + 1] <= 0xc2) return `width="${data.readUInt16BE(at + 7)}" height="${data.readUInt16BE(at + 5)}"`;
  throw new Error(`${file} has no size`);
};
// Two sections share a drawing of another one.
const SAME = { code: "review", optical: "review" };
const spot = (id, name = SAME[id] ?? id) => `<div class="spot" aria-hidden="true">${art(name)}</div>`;

const list = (items, draw) => items.map(draw).join("");
const escape = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const ICON = '<svg class="out" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4M14 4h6v6M20 4l-9 9"/></svg>';
// The last word and the symbol are one piece, so the symbol never starts a line alone.
const ending = (label) => { const cut = label.lastIndexOf(" ") + 1; return `${cut ? `<span class="label">${label.slice(0, cut)}</span>` : ""}<span class="keep"><span class="label">${label.slice(cut)}</span>${ICON}</span>`; };
const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3q5 4 5 9t-5 9q-5-4-5-9t5-9z"/></svg>';
// What the directory of Claude gives: the symbol of symbol("plugin") in Workbench's readme_pieces.py, which the README's button also draws.
const PLUGIN = '<svg viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true"><path d="M5 8h4.2a2.6 2.6 0 1 1 4.6 0H18v4.2a2.6 2.6 0 1 1 0 4.6V21H5v-4.2a2.6 2.6 0 1 0 0-4.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6l6-6"/></svg>';
const external = (href, label, t, cls = "") => `<a${cls && ` class="${cls}"`} href="${href}" target="_blank" rel="noopener">${cls.startsWith("button") ? `<span>${ending(label)}</span>` : ending(label)}<span class="hidden">, ${t.newTab}</span></a>`;
// The first screen and the end of every page open the page of Croqui in the directory, never the section below: a jump to it asks for a second click (martonpaulo/workbench#3535).
const installButton = (t, size = "") => external(`${SITE}install/`, t.hero.install, t, `button strong${size}`);
// Links written inside the text files get the same symbol and the same attributes. A page of this site and an email address are plain links.
const links = (html, t) => html.replace(/<a href="([^"]+)">(.*?)<\/a>/g, (_, href, label) => /^https?:/.test(href) ? external(href, label, t) : `<a href="${href}"><span class="label">${label}</span></a>`);
const pressed = (on) => `aria-pressed="${on}"`;

let groups = 0;
/**
 * Choices, with a visible instruction, and what they change, in two separate regions.
 * Every panel is in the page, in one cell, so the box has the height of the tallest one and a change never moves what follows.
 */
function switcher({ label, names, panels, start = 0 }) {
  const id = `choice-${++groups}`;
  return `<div class="switcher"><div class="picker"><p class="picker-label" id="${id}">${label}</p><div class="choices${names.every((name) => name.length < 20) ? " short" : ""}" role="group" aria-labelledby="${id}">${list(names, (name, i) => `<button type="button" aria-controls="${id}-${i}" ${pressed(i === start)}>${name}</button>`)}</div></div>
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

const command = (value, t) => `<div class="command"><code>${value}</code><button type="button" class="button" data-copy="${value}" data-done="${t.copied}" data-failed="${t.copyFailed}">${t.copy}</button></div>`;

const steps = (items, t) => `<ol class="numbers">${list(items, (step) => `<li><p>${links(step.text, t)}</p>${step.command ? command(step.command, t) : ""}</li>`)}</ol>`;

function structured(t) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [{ "@type": "WebSite", name: "Croqui", url: SITE + t.path, inLanguage: t.lang }, { "@type": "SoftwareApplication", name: "Croqui", description: t.pages.home.description, author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url }, url: SITE + t.path, inLanguage: t.lang,
    applicationCategory: "DesignApplication", operatingSystem: "macOS, Windows", license: "https://opensource.org/license/mit", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" } }] });
}

// Opens over the page: a picture, or a live prototype. Without the script, both are normal links.
const view = (group, src, alt, caption = alt) => `<a class="shot" data-view="${group}" data-caption="${escape(caption)}" href="${src}"><img src="${src}" alt="${escape(alt)}" loading="lazy"></a>`;
const live = (href, label, cls = "button strong", title = label) => `<a class="${cls}" data-live data-caption="${escape(title)}" href="${href}">${label}</a>`;
// The picture opens at full size, as the shared web page standard asks, and the button opens the live prototype.
const tryIt = (shot, t, up, title) => { const image = `images/cases/${shot.image}-${t.lang}.jpg`; return `<div class="try"><a class="shot" data-view="cases" data-caption="${escape(title)}" href="${up}${image}"><img src="${up}${image}" ${size(image)} alt="${escape(shot.alt)}" loading="lazy"></a><span class="try-name">${shot.name}</span>${live(`${up}examples/${shot.file}-${t.lang}.html${shot.part ? `#${shot.part}` : ""}`, shot.action, `button${shot.old ? "" : " strong"}`, title)}</div>`; };
const versus = (names, [before, after]) => `<div class="versus"><div class="bad"><p class="tag">${names[0]}</p><div class="demo">${before}</div></div><div class="good"><p class="tag">${names[1]}</p><div class="demo">${after}</div></div></div>`;

// The pages, in the order of the menu. The slug is the same in every language.
const PAGES = { home: "", examples: "examples/", signs: "ai-signs/", inside: "inside/", privacy: "privacy/", terms: "terms/" };
// The last two are linked from the footer, the questions and the directory of Claude.
const MENU = Object.keys(PAGES).slice(0, 4);
const address = (t, id) => `${t.path}${PAGES[id]}`;

const BODY = {
  home(t, up) {
    const { hero: h, teaser, optical, ask, taste, install, faq } = t;
    return [`<h1>${h.title}</h1><p>${h.text}</p>
<div class="actions">${installButton(t, " big")}</div>
<p class="soft">${h.need}</p>
<div class="stage">${hero(h, art)}</div>`,
    `${section("water", "sample", teaser, `<div class="shots">${list(teaser.items, (item) => tryIt(item, t, up, item.name))}</div><p class="more"><a class="button" href="${up}${address(t, "examples")}">${teaser.more}</a></p>`)}
${section("lilac", "optical", optical, `<div class="card mist optical">${versus(optical.names, OPTICAL(optical.card))}${switcher({ label: optical.label, names: optical.lines.map((line) => line.name), panels: optical.lines.map((line) => `<p data-lines="${line.id}">${line.text}</p>`) })}</div><p class="soft">${optical.sample}</p>`)}
${section("paper", "ask", ask, `<div class="card mist">${switcher({ label: ask.label, names: ask.items.map((item) => `“${item.say}”`), panels: ask.items.map((item) => `<ol class="steps">${list(item.steps, (step) => `<li class="enter">${step}</li>`)}</ol><p>${item.why}</p>`) })}</div>`)}
${section("sun", "taste", taste, `<div class="card">${switcher({ label: taste.label, names: taste.items.map((item) => `“${item.say}”`), panels: taste.items.map((item) => `<div class="cause"><div><h3>${taste.kept}</h3><div class="notebook"><p>${item.kept}</p></div></div><div><h3>${taste.next}</h3><p>${item.next}</p></div></div>`) })}</div>${list(taste.after, (line) => `<p>${line}</p>`)}`)}
<section class="band night" id="install" aria-labelledby="install-title"><div class="in"><div class="intro"><div><h2 id="install-title">${install.title}</h2><p>${install.phone}</p></div>${spot("install")}</div>
<div class="card"><h3>${install.needTitle}</h3><ul class="ticks">${list(install.need, (item) => `<li>${links(item, t)}</li>`)}</ul></div>
<div class="card">${switcher({ label: install.label, names: install.ways, panels: [steps(install.app, t), `<p>${links(install.terminalNeed, t)}</p>${steps(install.terminal, t)}`] })}</div></div></section>
<section class="band paper" id="questions" aria-labelledby="questions-title"><div class="in"><div class="intro"><div><h2 id="questions-title">${faq.title}</h2></div>${spot("questions")}</div><div class="questions">${list(faq.items, (item) => `<article${item.id ? ` id="${item.id}"` : ""}><h3>${item.q}</h3><p>${links(item.a, t)}</p></article>`)}</div></div></section>`];
  },
  examples(t, up) {
    const tones = ["water", "paper", "peach", "mint", "lilac", "sun"], { examples: e } = t;
    return [opening(e, "sample", t, up), list(e.items, (item, i) => `<section class="band ${tones[i]}" id="${item.id}" aria-labelledby="${item.id}-title"><div class="in"><h2 id="${item.id}-title">${item.title}</h2>
<p class="say">${item.request}</p><div class="shots${["", " one", " two"][item.shots.length] ?? ""}">${list(item.shots, (shot) => `<div class="case">${shot.notebook ? `<div class="notebook small"><ul>${list(shot.notebook, (line) => `<li>${line}</li>`)}</ul></div>` : ""}${tryIt(shot, t, up, `${item.title}: ${shot.name}`)}</div>`)}</div>
<div class="card${tones[i] === "paper" ? " mist" : ""}"><h3>${item.notesTitle}</h3><ul class="ticks">${list(item.notes, (note) => `<li>${note}</li>`)}</ul></div></div></section>`) + closing(t, up)];
  },
  signs(t, up) {
    const { signs: s, review, talk } = t;
    return [opening(s, "questions", t, up), `<section class="band paper" id="signs"><div class="in"><h2 class="hidden">${s.list}</h2><div class="signs-list">${list(s.items, (item, i) => `<article>${versus(s.names, SIGNS[item.id](item.demo))}<div class="sign"><h3>${i + 1}. ${item.name}</h3><p>${item.why}</p><p><b>${s.instead}</b> ${item.instead}</p></div></article>`)}</div><p>${links(s.credit, t)}</p></div></section>
${section("peach", "review", review, `<div class="card">${switcher({ label: review.label, names: review.versions, panels: [reviewed(review, false), reviewed(review, true)] })}</div><p>${review.after}</p>`)}
${section("lilac", "talk", talk, `<div class="card">${switcher({ label: talk.label, start: 1, names: talk.items.map((item) => item.name), panels: talk.items.map((item) => `<div class="say pile">${item.html}</div>`) })}</div><p>${talk.after}</p>`)}` + closing(t, up)];
  },
  inside(t, up) {
    const { inside: n, interview, options, prototype, meaning, flow: f, system } = t;
    const all = n.groups.flatMap((group) => group.guides);
    return [opening(n, "ask", t, up), `<section class="band paper" id="route" aria-labelledby="route-title"><div class="in"><h2 id="route-title">${n.route.title}</h2><p>${n.route.text}</p><div class="card mist">${switcher({ label: n.route.label, names: n.route.items.map((item) => `“${item.say}”`), panels: n.route.items.map((item) => `<p class="strong">${item.open.length ? n.route.opens.replace("{n}", item.open.length).replace("{all}", all.length) : n.route.none}</p><div class="guides">${list(n.groups, (group) => `<div><b>${group.name}</b>${list(group.guides, (guide) => `<span${item.open.includes(guide) ? ' class="open"' : ""}>${guide}</span>`)}</div>`)}</div>`) })}</div></div></section>
${section("sun", "interview", interview, `<div class="card">${switcher({ label: interview.label, start: 1, names: interview.items.map((item) => item.name), panels: interview.items.map((item) => `${list(item.talk, ([question, answer]) => `<p class="say">${question}</p><p class="say me">${answer}</p>`)}<p class="strong">${item.learn}</p>`) })}<p class="soft">${interview.sample}</p></div><p>${interview.after}</p>`)}
${section("mint", "options", options, `<div class="card" id="weights"><h3>${options.weights}</h3>${list(options.pains, (pain, i) => `<div class="weight"><p id="pain-${i}">${pain.name}</p><div class="choices" role="group" aria-labelledby="pain-${i}">${list(options.levels, (level, value) => `<button type="button" data-level="${value}" ${pressed(value === pain.start)}>${level}</button>`)}</div></div>`)}</div>
<div class="card ranking"><h3>${options.result}</h3><ol class="rank" id="rank" style="--count:${options.structures.length}" data-best="${options.best}" data-tied="${options.tied}">${list(options.structures, (item, i) => `<li data-scores="${item.scores}" style="--place:${i}"><b class="name">${item.name}</b><em></em><output></output><i class="meter"></i></li>`)}</ol><p id="winner" role="status"></p></div><p class="soft">${options.sample}</p><p>${options.after}</p>`)}
${section("paper", "prototype", prototype, `<div class="card tone">${switcher({ label: prototype.label, names: prototype.states.map((state) => state.name), panels: prototype.states.map((state) => phone(prototype, state)) })}</div>`)}
${section("lilac", "meaning", meaning, `<div class="card">${switcher({ label: meaning.label, names: meaning.items.map((item) => item.name), panels: meaning.items.map(signal) })}</div>`)}
${section("mint", "flow", f, `<figure><div class="stage">${flow(f)}</div><figcaption class="soft">${f.caption}</figcaption></figure>`)}
${section("water", "system", system, `<div class="card">${switcher({ label: system.label, names: system.versions, panels: system.notes.map((note, after) => `<ul class="blues">${list(system.colors, ([name, color]) => `<li style="--c:${after ? "var(--action)" : color}"><b>${name}</b>${after ? system.token : color}</li>`)}</ul><p>${note}</p>`) })}</div><p>${system.after}</p>`)}
${section("lilac", "code", n.code, `<div class="card">${switcher({ label: n.code.label, names: n.code.names, panels: [n.code.out, n.code.pages].map((found) => `<ul class="found">${list(found, ([rule, name, where]) => `<li><b>${name}</b><span>${where}</span><code>${rule}</code></li>`)}</ul>`) })}<p class="soft">${n.code.sample}</p></div><p>${n.code.after}</p>${command("claude plugin marketplace add martonpaulo/croqui", t)}${command("claude plugin install croqui-code@croqui", t)}<p class="soft">${n.code.need}</p>`)}
<section class="band paper" id="skills" aria-labelledby="skills-title"><div class="in"><div class="intro"><div><h2 id="skills-title">${n.skills.title}</h2><p>${links(n.skills.text, t)}</p></div>${spot("review")}</div><div class="pairs">${list(n.skills.items, (item) => `<article class="card mist"><h3>${item.name}</h3><p class="soft">${item.skill}, ${n.skills.by} ${item.by}</p><p>${item.text}</p>${item.moves ? `<div class="moves">${list(MOVES, (kind, i) => `<div>${move(kind)}<b>${item.moves[i]}</b></div>`)}</div>` : versus(n.skills.names, SKILLS[item.id](item.demo ?? {}))}</article>`)}</div></div></section>
<section class="band sun" id="styles" aria-labelledby="styles-title"><div class="in"><div class="intro"><div><h2 id="styles-title">${n.styles.title}</h2><p>${n.styles.text}</p></div>${spot("taste")}</div><div class="shots">${list(n.styles.items, (item) => `<figure>${view("styles", `${up}images/styles/${item.image}.svg`, item.alt, item.name)}<figcaption>${item.name}</figcaption></figure>`)}</div>
<h3>${n.borrow.title}</h3><p>${n.borrow.text}</p><div class="shots">${list(n.borrow.items, (item) => `<figure>${view("borrow", `${up}images/extras/${item.image}.jpg`, item.alt, `${item.name}. ${item.text}`)}<figcaption>${external(item.url, item.name, t)}<br>${item.text}</figcaption></figure>`)}</div></div></section>` + closing(t, up)];
  },
  privacy: (t) => legal(t, "privacy"),
  terms: (t) => legal(t, "terms"),
};
const legal = (t, id) => [`<div class="intro"><div><h1>${t.legal[id].title}</h1><p>${t.legal[id].text}</p><p class="soft">${t.legal[id].updated}</p></div>${spot(id === "privacy" ? "interview" : "talk")}</div>`, `<section class="band paper"><div class="in legal">${list(t.legal[id].parts, (part) => `<article><h2>${part.title}</h2><p>${links(part.text, t)}</p></article>`)}</div></section>`];
const opening = (part, drawing, t, up) => `<div class="intro"><div><h1>${part.title}</h1><p>${part.text}</p><p>${installButton(t)}</p></div>${spot(drawing)}</div>`;
const closing = (t, up) => `<section class="band night"><div class="in closing"><div><h2>${t.closing.title}</h2><p>${t.closing.text}</p></div>${installButton(t, " big")}</div></section>`;

function page(t, id) {
  groups = 0;
  const here = address(t, id), up = "../".repeat(here.split("/").length - 1) || "./", image = `${SITE}${t.path}social-card.jpg`, meta = t.pages[id], url = SITE + here;
  const [top, main] = BODY[id](t, up);
  return `<!doctype html>
<!-- Written by site/build.mjs. Edit site/, then build. -->
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
<link rel="canonical" href="${url}">
${list(LANGUAGES, (other) => `<link rel="alternate" hreflang="${other.lang}" href="${SITE}${address(other, id)}">\n`)}<link rel="alternate" hreflang="x-default" href="${SITE}${PAGES[id]}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Croqui"><meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${meta.title}"><meta property="og:description" content="${meta.description}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${image}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${t.imageAlt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">
<meta name="theme-color" content="${token("sky")}">
<link rel="icon" href="${up}favicon.ico" sizes="48x48"><link rel="icon" href="${up}icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}icon.png">
${list(["figtree", "outfit"], (font) => `<link rel="preload" href="${up}fonts/${font}.woff2" as="font" type="font/woff2" crossorigin>`)}
<link rel="stylesheet" href="${up}${versioned("styles/main.css")}">
<script>document.documentElement.className = "js"</script>
${id === "home" ? `<script type="application/ld+json">${structured(t)}</script>\n` : ""}</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="band sky" id="top"><div class="in">
<div class="bar"><a class="brand" href="${up}${t.path}">Croqui</a>
<details class="languages"><summary aria-label="${t.languages}: ${t.name}">${GLOBE}<span>${t.name}</span>${CHEVRON}</summary><ul>${list(LANGUAGES, (other) => `<li><a href="${up}${address(other, id)}" lang="${other.lang}" hreflang="${other.lang}"${other === t ? ' aria-current="true"' : ""}>${other.name}</a></li>`)}</ul></details>
<nav class="menu" aria-label="${t.menu}">${list(MENU, (other) => `<a href="${up}${address(t, other)}"${other === id ? ' aria-current="page"' : ""}>${t.pages[other].name}</a>`)}</nav></div>
${top}</div></header>
<main id="main">
<noscript><p class="band paper"><span class="in">${t.noscript}</span></p></noscript>
${main}
</main>
<footer class="band mist"><div class="in"><p>${t.footer.license} ${t.footer.made} <a href="${AUTHOR.url}"><span class="label">${AUTHOR.name}</span></a>.</p><span class="pack">${list(["privacy", "terms"], (other) => `<a href="${up}${address(t, other)}"><span class="label">${t.pages[other].name}</span></a>`)}${external(REPOSITORY, t.footer.code, t)}${external(`${REPOSITORY}/issues`, t.footer.issue, t)}</span></div></footer>
<dialog id="viewer" aria-label="${t.viewer.name}"><div class="viewer-bar"><p aria-live="polite"></p><a class="plain" target="_blank" rel="noopener"><span>${ending(t.viewer.tab)}</span></a><button type="button" class="button" data-close autofocus>${t.viewer.close}</button></div><div class="viewer-body"><button type="button" class="button icon turn" data-turn="-1" aria-label="${t.viewer.previous}">‹</button><div class="viewer-slot"></div><button type="button" class="button icon turn" data-turn="1" aria-label="${t.viewer.next}">›</button></div></dialog>
<script type="application/json" id="texts">${JSON.stringify({ none: t.options.none })}</script>
<script src="${up}${versioned("scripts/main.js")}" defer></script>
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
// A missing text stops here, before any page is written with a hole in it.
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
const lost = `<!doctype html>\n<html lang="${base.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Croqui</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/${versioned("styles/main.css")}"></head>
<body class="sky lost"><main class="band"><div class="in"><div class="spot" aria-hidden="true">${art("questions")}</div><div class="pairs">${list(LANGUAGES, (t, i) => `<section lang="${t.lang}"><${i ? "h2" : "h1"}>${t.lost.title}</${i ? "h2" : "h1"}><p>${t.lost.text}</p><p><a class="button strong" href="/${t.path}">${t.lost.link}</a></p></section>`)}</div></div></main></body></html>\n`;
if (process.argv.includes("--cards")) {
  const folder = path.join(ROOT, ".cache/cards"), styles = fs.readFileSync(path.join(ROOT, "site/card.css"), "utf8");
  // The robot of the opening scene, alone.
  const robot = art("pair").replace(/viewBox="[^"]+"/, 'viewBox="246 150 200 212" class="robot"');
  const icon = fs.readFileSync(path.join(ROOT, "docs/icon.svg"), "utf8").trim();
  const option = (kind, mark) => `<div class="option ${kind}">${mark ? `<em>${mark}</em>` : ""}<i></i><i></i><i></i><i></i><b></b></div>`;
  fs.mkdirSync(folder, { recursive: true });
  for (const t of LANGUAGES) fs.writeFileSync(path.join(folder, `${t.lang}.html`), `<!doctype html><html lang="${t.lang}"><meta charset="utf-8"><style>${CSS.slice(CSS.indexOf("/* 1. Tokens */"), CSS.indexOf("/* 2. Base */")).replaceAll("../fonts/", "../../docs/fonts/")}${styles}</style>
<div class="copy"><p class="name">${icon}Croqui</p><h1>${t.hero.title}</h1>
<!-- The stores whose page for Croqui is public, and nothing else. -->
<p class="stores">${PLUGIN}${t.card.stores}</p></div>
<div class="window"><p class="ask">${t.card.ask}</p><div class="options">${option("long")}${option("short", t.card.best)}${option("steps")}</div></div>${robot}</html>`);
}
const outputs = LANGUAGES.flatMap((t) => Object.keys(PAGES).map((id) => [`docs/${address(t, id)}index.html`, page(t, id)]));
outputs.push(["docs/404.html", lost]);
outputs.push(["docs/install/index.html", `<!doctype html>\n<html lang="${base.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${DIRECTORY}"><title>Croqui</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/${versioned("styles/main.css")}"></head>\n<body class="sky lost"><main class="band"><div class="in"><h1 class="hidden">Croqui</h1><p><a class="button strong big" href="${DIRECTORY}">${base.install.open}</a></p></div></main></body></html>\n`]);
outputs.push(["docs/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${list(LANGUAGES, (t) => list(Object.keys(PAGES), (id) => `<url><loc>${SITE}${address(t, id)}</loc></url>`))}</urlset>\n`]);
for (const [file, content] of outputs) {
  const target = path.join(ROOT, file);
  if (process.argv.includes("--check")) { if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== content) problems.push(`${file} is stale: run node site/build.mjs`); continue; }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`${outputs.length} files ${process.argv.includes("--check") ? "are current" : "written"}`);
