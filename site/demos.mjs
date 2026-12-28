// Small live examples, drawn with HTML. Each one returns two versions: before and after. Words come from the text files.
const bars = (heights, cls) => `<div class="d-bars">${heights.map((height, i) => `<i class="${cls(i)}" style="--h:${height}%"></i>`).join("")}</div>`;
const rows = (people, chip) => `<ul class="d-rows">${people.map(([name, state], i) => `<li><span>${name}</span>${chip(state, i)}</li>`).join("")}</ul>`;
const warn = '<svg viewBox="0 0 24 24" class="d-icon" aria-hidden="true"><path d="M12 4l9 16H3zM12 10v4M12 17v.1"/></svg>';
const spark = '<svg viewBox="0 0 24 24" class="d-spark" aria-hidden="true"><path d="M12 2q2 8 10 10q-8 2-10 10q-2-8-10-10q8-2 10-10z"/></svg>';

// One family: the same line, the same box, the same weight. In the order of the texts: growth, goals, ideas, reports.
const LINE_ICONS = [
  "M3 17l6-6 4 4 8-9M15 6h6v6",
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1h6c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3z",
  "M4 20h16M7 16v-5M12 16V5M17 16V9",
];
export const SIGNS = {
  side: (d) => [`<div class="d-box d-side" data-croqui-ignore="side-border"><b>${d.title}</b><p>${d.text}</p></div>`, `<div class="d-box d-tint">${warn}<div><b>${d.title}</b><p>${d.text}</p></div></div>`],
  gradient: (d) => [`<div class="d-hero d-purple"><b>${d.bad}</b><span>${d.button}</span></div>`, `<div class="d-hero d-coffee"><b>${d.good}</b><span>${d.order}</span></div>`],
  shadow: (d) => [`<div class="d-grid d-float">${d.items.map((item) => `<div><small>${item[0]}</small><b>${item[1]}</b></div>`).join("")}</div>`, `<div class="d-grid d-flat">${d.items.map((item) => `<div><small>${item[0]}</small><b>${item[1]}</b></div>`).join("")}</div>`],
  eyebrow: (d) => [d.items.map(([tag, title]) => `<small class="d-eyebrow">${tag}</small><b class="d-title">${title}</b>`).join(""), d.items.map(([, title]) => `<b class="d-title">${title}</b>`).join("")],
  emoji: (d) => [`<ul class="d-list">${d.items.map(([emoji, text]) => `<li>${emoji} ${text}</li>`).join("")}</ul>`, `<ul class="d-list">${d.items.map(([, text], i) => `<li><svg class="d-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${LINE_ICONS[i]}"/></svg>${text}</li>`).join("")}</ul>`],
  chips: (d) => [rows(d.people, (state, i) => `<em class="d-chip c${i}">${state}</em>`), rows(d.people, (state, i) => i === d.alert ? `<b class="d-late">${state}</b>` : `<span class="d-quiet">${state}</span>`)],
  rainbow: (d) => [`<b class="d-title">${d.bad}</b>${bars([62, 70, 66, 88, 48, 40], (i) => `c${i}`)}`, `<b class="d-title">${d.good}</b>${bars([62, 70, 66, 88, 48, 40], (i) => i > 3 ? "d-strong" : "d-soft")}`],
  donut: (d) => [`<div class="d-donut"><b>${d.total}</b></div>`, `<ul class="d-meter">${d.items.map(([name, value]) => `<li style="--h:${value}%"><span>${name}</span><b>${value}%</b><i></i></li>`).join("")}</ul>`],
  pill: (d) => [`<small>${d.name}</small><b class="d-number">212</b><em class="d-chip d-green">↗ +41%</em>`, `<small>${d.name}</small><b class="d-number">212</b><p class="d-bad">${d.good}</p>`],
  welcome: (d) => [`<b class="d-title">${d.bad} 👋</b><p>${d.more}</p>`, `<b class="d-title">${d.good}</b><span class="act">${d.button}</span>`],
  insight: (d) => [`<div class="d-box d-ai">${spark}<div><b>${d.label}</b><p>${d.bad}</p></div></div>`, `<p class="d-title">${d.good}</p>`],
  three: (d) => [`<div class="d-three">${d.items.map((item) => `<div><i></i><b>${item}</b><u></u><u></u></div>`).join("")}</div>`, `<div class="d-lead"><div><b>${d.items[0]}</b><u></u><u></u></div><p>${d.items[1]}</p><p>${d.items[2]}</p></div>`],
};

export const SKILLS = {
  animate: (d) => [`<span class="d-drop d-slow">${d.menu}</span><small>${d.slow}</small>`, `<span class="d-drop d-fast">${d.menu}</span><small>${d.fast}</small>`],
  opportunities: (d) => [`<ul class="d-list d-all">${d.items.map((item) => `<li>${item}<small>${d.marks[0]}</small></li>`).join("")}</ul>`, `<ul class="d-list d-one">${d.items.map((item, i) => `<li>${item}<small>${d.marks[i === d.items.length - 1 ? 0 : 1]}</small></li>`).join("")}</ul>`],
  colors: () => [`<div class="d-ramp d-uneven">${"<i></i>".repeat(6)}</div>`, `<div class="d-ramp d-even">${"<i></i>".repeat(6)}</div>`],
  typography: (d) => [`<div class="d-type-bad"><b>${d.title}</b><p>${d.text}</p>${d.numbers.map((n) => `<span>${n}</span>`).join("")}</div>`, `<div class="d-type-good"><b>${d.title}</b><p>${d.text}</p>${d.numbers.map((n) => `<span>${n}</span>`).join("")}</div>`],
  layout: (d) => [`<div class="d-form d-same">${d.fields.map((name) => `<b>${name}</b><u></u>`).join("")}</div>`, `<div class="d-form d-grouped">${d.fields.map((name) => `<div><b>${name}</b><u></u></div>`).join("")}</div>`],
  ui: () => [`<div class="d-nest d-sharp"><i></i></div>`, `<div class="d-nest d-round"><i></i></div>`],
  accessibility: (d) => [`<div class="d-focus d-none"><span>${d.no}</span><span>${d.yes}</span></div>`, `<div class="d-focus d-seen"><span>${d.no}</span><span>${d.yes}</span></div>`],
};
// The vocabulary skill gives names to movements, so it shows four of them instead of a comparison.
export const MOVES = ["pop", "slide", "stagger", "shake"];
export const move = (kind) => `<span class="m m-${kind}">${kind === "stagger" ? "<i></i><i></i><i></i>" : "<i></i>"}</span>`;

// Optical adjustment: one card twice. Before, every measure is equal. After, each one changed until it looked even. The guide lines show the measures.
const SHAPES = [
  ["circle", "0 0 40 40", '<circle cx="20" cy="20" r="20"/><path class="o-cut" d="M20 10v10l7 4"/>'],
  ["square", "0 0 40 40", '<rect width="40" height="40" rx="8"/><path class="o-cut" d="M9 14h22"/>'],
  ["play", "0 0 35 40", '<path d="M0 0L35 20L0 40z"/>'],
  ["mail", "0 0 54 40", '<rect width="54" height="40" rx="6"/><path class="o-cut" d="M7 8l20 15l20-15"/>'],
];
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6l-6 6"/></svg>';
const card = (d, after) => `<div class="o-card${after ? " o-after" : ""}" role="img" aria-label="${d.alt[+after]}">
<div class="o-icons"><i class="o-g o-mid"></i>${SHAPES.map(([name, box, shape]) => `<svg class="o-${name}" viewBox="${box}">${shape}</svg>`).join("")}</div>
<i class="o-gap"></i><b class="o-title"><span>${d.title}</span></b><i class="o-gap o-below"></i><p>${d.text}</p><span class="o-button"><span>${d.button}</span>${ARROW}</span></div>`;
export const OPTICAL = (d) => [card(d, false), card(d, true)];
