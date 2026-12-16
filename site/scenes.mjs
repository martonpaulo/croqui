// The two illustrations. Colors are CSS tokens. Numbers here are drawing coordinates.
const v = (name) => `var(--${name})`;
const rect = (x, y, w, h, fill, r = 8, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${v(fill)}"${extra}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(fill)}"/>`;
const path = (d, fill, stroke, width = 4) => `<path d="${d}" fill="${fill ? v(fill) : "none"}"${stroke ? ` stroke="${v(stroke)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"` : ""}/>`;
const text = (content, x, y, size = 16, fill = "ink", anchor = "middle") => `<text x="${x}" y="${y}" font-size="${size}" fill="${v(fill)}" text-anchor="${anchor}">${content}</text>`;
const move = (name, inner, delay = 0) => `<g class="${name}" style="animation-delay:-${delay}s">${inner}</g>`;
const svg = (w, h, cls, label, inner) => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`;

const person = (x, y) =>
  path(`M${x - 46} ${y + 106}v-22a46 46 0 0 1 92 0v22z`, "coral") + rect(x - 10, y + 18, 20, 26, "skin", 6) +
  path(`M${x - 35} ${y + 34}v-34a35 35 0 0 1 70 0v34z`, "hair") + dot(x, y, 28, "skin") +
  path(`M${x - 29} ${y - 2}a29 29 0 0 1 58 0c-16-3-27-10-33-17c-5 9-14 15-25 17z`, "hair") +
  move("blink", dot(x - 10, y + 5, 3.4, "ink") + dot(x + 10, y + 5, 3.4, "ink")) + path(`M${x - 8} ${y + 14}q8 7 16 0`, null, "ink", 2.8);

const robot = (x, y) =>
  path(`M${x} ${y - 36}v-14`, null, "ink") + move("beat", dot(x, y - 56, 7, "coral")) + rect(x - 11, y + 18, 22, 30, "ink-2", 4) +
  path(`M${x - 40} ${y + 106}v-46a20 20 0 0 1 20-20h40a20 20 0 0 1 20 20v46z`, "blue") + rect(x - 44, y - 38, 88, 66, "blue", 20) +
  rect(x - 32, y - 25, 64, 36, "ink", 13) + move("blink", dot(x - 13, y - 7, 6, "white") + dot(x + 13, y - 7, 6, "white")) + dot(x, y + 72, 10, "amber");

// A bubble whose tail ends at (tx, ty), the side of the speaker's mouth.
const bubble = (x, y, w, content, tx, ty, fill = "white", ink = "ink") =>
  path(`M${x + 18} ${y + 36}L${tx} ${ty}L${x + 46} ${y + 40}z`, fill) + rect(x, y, w, 46, fill, 20) + text(content, x + w / 2, y + 29, 17, ink);

const heart = (x, y) => move("beat", `<path transform="translate(${x} ${y}) scale(1.5)" d="M0 8C-18-6-8-20 0-9C8-20 18-6 0 8z" fill="${v("coral")}"/>`);

function screen(x, y, data, done) {
  const w = 196, h = 284, field = done ? 46 : 36;
  let out = text(data.name, x + w / 2, y - 14, 16) + rect(x + 5, y + 7, w, h, "shade", 24) + rect(x, y, w, h, "ink", 24) + rect(x + 8, y + 8, w - 16, h - 16, "white", 17);
  out += text(data.title, x + 22, y + 40, 16, "ink", "start");
  let top = y + 56;
  if (done) {
    out += rect(x + 22, top, w - 44, 66, "leaf-soft", 12) + path(`M${x + 98} ${top + 54}v-30`, null, "positive", 4) +
      path(`M${x + 98} ${top + 34}c-18 0-26-8-28-20c16 0 26 6 28 20z`, "leaf") + path(`M${x + 98} ${top + 28}c2-12 10-18 26-18c-1 12-10 19-26 18z`, "leaf");
    top += 78;
  }
  for (const name of data.fields) {
    out += `<rect x="${x + 22}" y="${top}" width="${w - 44}" height="${field - 8}" rx="7" fill="${v("white")}" stroke="${v("border")}" stroke-width="1.5"/>` + text(name, x + 31, top + field / 2 + 1, 13, "soft", "start");
    top += field;
  }
  const button = rect(x + 22, top + 4, w - 44, 38, done ? "action" : "border-soft", 10) + text(data.button, x + w / 2, top + 28, 15, done ? "white" : "ink");
  out += done ? move("beat-soft", button) : button;
  if (data.link) out += text(data.link, x + w / 2, top + 62, 13, "action");
  return out;
}

export function hero(t) {
  const label = t.scene;
  const ground = (w, y) => `<ellipse cx="${w / 2}" cy="${y}" rx="${w * 0.46}" ry="18" fill="${v("glass")}"/>`;
  const wide = svg(930, 380, "wide", label,
    ground(930, 342) + person(88, 236) + bubble(104, 124, 206, t.person, 122, 246) + robot(322, 236) + move("appear", bubble(290, 52, 152, t.robot, 330, 160, "ink", "white"), 1) +
    screen(462, 56, t.before, false) + move("nudge", path("M672 198h20M684 189l9 9l-9 9", null, "ink", 5)) + screen(712, 56, t.after, true));
  // On a phone the bubble is above the person, so its tail stops over the head and never crosses the face.
  const tall = svg(360, 560, "tall", label,
    ground(360, 238) + person(84, 136) + bubble(30, 16, 214, t.person, 84, 90) + robot(272, 136) +
    `<g transform="translate(7 232) scale(.84)">` + screen(4, 56, t.before, false) + screen(212, 56, t.after, true) + `</g>`);
  return wide + tall;
}

const BOX = { w: 118, h: 54 };
const LAYOUTS = {
  wide: { size: [680, 330], at: { search: [16, 126], pay: [184, 126], ok: [372, 58], no: [372, 194], done: [546, 58] },
    edges: { choose: "M134 153H180", pass: "M302 153H336V85H368", fail: "M302 153H336V221H368", send: "M490 85H542", retry: "M431 248V292H243V184" },
    labels: { choose: [159, 112], pass: [306, 78], fail: [308, 246], send: [516, 46], retry: [337, 316] } },
  tall: { size: [340, 500], at: { search: [111, 12], pay: [111, 122], ok: [12, 264], no: [210, 264], done: [12, 412] },
    edges: { choose: "M170 66V118", pass: "M170 176V214H71V260", fail: "M170 176V214H269V260", send: "M71 318V408", retry: "M300 264V149H233" },
    labels: { choose: [128, 98], pass: [44, 206], fail: [232, 240], send: [112, 368], retry: [258, 104] } },
};
const ROUTES = {
  wide: "M75 153H243H336V221H431V292H243V153H336V85H605",
  tall: "M170 39V149V214H269V291H300V149H170V214H71V439",
};
const TONES = { ok: "leaf", no: "coral" };

function flowDrawing(kind, t) {
  const { size, at, edges, labels } = LAYOUTS[kind], title = `flow-${kind}`;
  const arrows = Object.entries(edges).map(([name, d]) => `<path d="${d}" fill="none" stroke="${v("ink")}" stroke-width="3" marker-end="url(#${title})"/>`).join("");
  const names = Object.entries(labels).map(([name, [x, y]]) => text(t.edges[name], x, y, 15)).join("");
  const boxes = Object.entries(at).map(([name, [x, y]]) => rect(x + 3, y + 5, BOX.w, BOX.h, "shade", 14) + rect(x, y, BOX.w, BOX.h, TONES[name] ?? "white", 14) + text(t.nodes[name], x + BOX.w / 2, y + 33, 17)).join("");
  const arrow = `<defs><marker id="${title}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1l7 4l-7 4" fill="none" stroke="${v("ink")}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;
  return svg(...size, kind, t.caption, arrow + arrows + `<circle class="travel" r="9" fill="${v("violet")}" style="offset-path:path('${ROUTES[kind]}')"/>` + boxes + names);
}

export const flow = (t) => flowDrawing("wide", t) + flowDrawing("tall", t);
