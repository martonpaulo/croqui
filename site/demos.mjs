// Small live examples, drawn with HTML. Each one returns two versions: before and after. Words come from the text files.
const bars = (heights, cls) => `<div class="d-bars">${heights.map((height, i) => `<i class="${cls(i)}" style="--h:${height}%"></i>`).join("")}</div>`;
const rows = (people, chip) => `<ul class="d-rows">${people.map(([name, state], i) => `<li><span>${name}</span>${chip(state, i)}</li>`).join("")}</ul>`;
const warn = '<svg viewBox="0 0 24 24" class="d-icon" aria-hidden="true"><path d="M12 4l9 16H3zM12 10v4M12 17v.1"/></svg>';
const spark = '<svg viewBox="0 0 24 24" class="d-spark" aria-hidden="true"><path d="M12 2q2 8 10 10q-8 2-10 10q-2-8-10-10q8-2 10-10z"/></svg>';

export const SIGNS = {
  side: (d) => [`<div class="d-box d-side"><b>${d.title}</b><p>${d.text}</p></div>`, `<div class="d-box d-tint">${warn}<div><b>${d.title}</b><p>${d.text}</p></div></div>`],
  gradient: (d) => [`<div class="d-hero d-purple"><b>${d.bad}</b><span>${d.button}</span></div>`, `<div class="d-hero d-coffee"><b>${d.good}</b><span>${d.order}</span></div>`],
  shadow: (d) => [`<div class="d-grid d-float">${d.items.map((item) => `<div><small>${item[0]}</small><b>${item[1]}</b></div>`).join("")}</div>`, `<div class="d-grid d-flat">${d.items.map((item) => `<div><small>${item[0]}</small><b>${item[1]}</b></div>`).join("")}</div>`],
  eyebrow: (d) => [d.items.map(([tag, title]) => `<small class="d-eyebrow">${tag}</small><b class="d-title">${title}</b>`).join(""), d.items.map(([, title]) => `<b class="d-title">${title}</b>`).join("")],
  emoji: (d) => [`<ul class="d-list">${d.items.map(([emoji, text]) => `<li>${emoji} ${text}</li>`).join("")}</ul>`, `<ul class="d-list">${d.items.map(([, text]) => `<li>${text}</li>`).join("")}</ul>`],
  chips: (d) => [rows(d.people, (state, i) => `<em class="d-chip c${i}">${state}</em>`), rows(d.people, (state, i) => i === d.alert ? `<em class="d-chip d-alert">${state}</em>` : `<span class="d-quiet">${state}</span>`)],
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
  typography: (d) => [`<div class="d-type-bad"><b>${d.title}</b><p>${d.text}</p><span>1.111,10</span><span>8.888,80</span></div>`, `<div class="d-type-good"><b>${d.title}</b><p>${d.text}</p><span>1.111,10</span><span>8.888,80</span></div>`],
  layout: (d) => [`<div class="d-form d-same">${d.fields.map((name) => `<b>${name}</b><u></u>`).join("")}</div>`, `<div class="d-form d-grouped">${d.fields.map((name) => `<div><b>${name}</b><u></u></div>`).join("")}</div>`],
  ui: () => [`<div class="d-nest d-sharp"><i></i></div>`, `<div class="d-nest d-round"><i></i></div>`],
  accessibility: (d) => [`<div class="d-focus d-none"><span>${d.no}</span><span>${d.yes}</span></div>`, `<div class="d-focus d-seen"><span>${d.no}</span><span>${d.yes}</span></div>`],
};
// The vocabulary skill gives names to movements, so it shows four of them instead of a comparison.
export const MOVES = ["pop", "slide", "stagger", "shake"];
export const move = (kind) => `<span class="m m-${kind}">${kind === "stagger" ? "<i></i><i></i><i></i>" : "<i></i>"}</span>`;
