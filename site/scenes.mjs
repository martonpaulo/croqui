// The two illustrations. Colors are CSS tokens. Numbers here are drawing coordinates.
const v = (name) => `var(--${name})`;
const rect = (x, y, w, h, fill, r = 8, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${v(fill)}"${extra}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(fill)}"/>`;
const path = (d, fill, stroke, width = 4) => `<path d="${d}" fill="${fill ? v(fill) : "none"}"${stroke ? ` stroke="${v(stroke)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"` : ""}/>`;
const text = (content, x, y, size = 16, fill = "ink", anchor = "middle") => `<text x="${x}" y="${y}" font-size="${size}" fill="${v(fill)}" text-anchor="${anchor}">${content}</text>`;
const move = (name, inner, delay = 0) => `<g class="${name}" style="animation-delay:-${delay}s">${inner}</g>`;
const svg = (w, h, cls, label, inner) => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`;

const oval = (x, y, rx, ry, fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${v(fill)}"/>`;

// Friendly shapes: a large head, a small body, low eyes far apart, soft cheeks, and no straight edge. (x, y) is the center of the head.
const person = (x, y) =>
  rect(x - 36, y + 34, 72, 64, "coral", 32) + rect(x - 47, y - 44, 94, 92, "hair", 44) + dot(x, y + 5, 36, "skin") +
  path(`M${x - 38} ${y + 2}C${x - 40} ${y - 46} ${x + 40} ${y - 46} ${x + 38} ${y + 2}C${x + 22} ${y} ${x + 8} ${y - 8} ${x} ${y - 20}C${x - 8} ${y - 8} ${x - 22} ${y} ${x - 38} ${y + 2}z`, "hair") +
  oval(x - 22, y + 21, 7, 4.5, "blush") + oval(x + 22, y + 21, 7, 4.5, "blush") +
  move("blink", dot(x - 14, y + 11, 4.4, "ink") + dot(x + 14, y + 11, 4.4, "ink") + dot(x - 12.6, y + 9.4, 1.4, "white") + dot(x + 15.4, y + 9.4, 1.4, "white")) +
  path(`M${x - 6} ${y + 20}q6 6 12 0`, null, "ink", 2.8);

const robot = (x, y) =>
  rect(x - 52, y + 50, 22, 34, "blue-deep", 11) + rect(x + 30, y + 50, 22, 34, "blue-deep", 11) + rect(x - 36, y + 34, 72, 64, "blue", 32) + dot(x, y + 70, 10, "amber") +
  path(`M${x} ${y - 40}v-14`, null, "ink", 4) + move("beat", dot(x, y - 60, 8, "coral")) + rect(x - 60, y - 14, 18, 32, "blue-deep", 9) + rect(x + 42, y - 14, 18, 32, "blue-deep", 9) +
  rect(x - 52, y - 42, 104, 86, "blue", 40) + rect(x - 39, y - 26, 78, 54, "ink", 26) +
  move("blink", dot(x - 16, y - 1, 8, "white") + dot(x + 16, y - 1, 8, "white")) + path(`M${x - 6} ${y + 13}q6 6 12 0`, null, "white", 3);

// A bubble with a short, curved tail that ends beside the speaker, at (tx, ty).
const bubble = (x, y, w, content, tx, ty, fill = "white", ink = "ink") => {
  const base = Math.max(x + 22, Math.min(tx, x + w - 52)), edge = y + 46;
  return `<path d="M${base} ${edge - 4}Q${base + 4} ${ty - 8} ${tx} ${ty}Q${base + 24} ${ty - 6} ${base + 30} ${edge - 4}z" fill="${v(fill)}" stroke="${v(fill)}" stroke-width="5" stroke-linejoin="round"/>` +
    rect(x, y, w, 48, fill, 24) + text(content, x + w / 2, y + 30, 17, ink);
};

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
    ground(930, 334) + person(96, 230) + bubble(118, 108, 200, t.person, 138, 186) + robot(342, 230) + move("appear", bubble(318, 62, 138, t.robot, 360, 150, "ink", "white"), 1) +
    move("rise", `<path transform="translate(226 86) scale(1.1)" d="M0 9C-20-6-9-22 0-10C9-22 20-6 0 9z" fill="${v("coral")}"/>`, 1.5) +
    screen(482, 56, t.before, false) + move("nudge", path("M687 198h16M695 189l9 9l-9 9", null, "ink", 5)) + screen(718, 56, t.after, true));
  const tall = svg(360, 556, "tall", label,
    ground(360, 240) + person(86, 142) + bubble(26, 14, 206, t.person, 96, 92) + robot(266, 142) +
    `<g transform="translate(7 234) scale(.84)">` + screen(4, 56, t.before, false) + screen(212, 56, t.after, true) + `</g>`);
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

// One small scene for each section: the robot does what the text explains. Every scene is 240 by 200, with the ground at 182.
const heart = (x, y, size = 1) => `<path transform="translate(${x} ${y}) scale(${size})" d="M0 9C-20-6-9-22 0-10C9-22 20-6 0 9z" fill="${v("coral")}"/>`;
const star = (x, y, size = 1, fill = "amber") => `<path transform="translate(${x} ${y}) scale(${size})" d="M0-13Q2.5-2.5 13 0Q2.5 2.5 0 13Q-2.5 2.5-13 0Q-2.5-2.5 0-13z" fill="${v(fill)}"/>`;
const lines = (x, y, w, n, fill = "border-soft") => Array.from({ length: n }, (_, i) => move("write", rect(x, y + i * 12, w * (i % 3 === 2 ? 0.6 : 1), 6, fill, 3), i * 0.4)).join("");
const small = (x, y, size, inner) => `<g transform="translate(${x} ${y}) scale(${size})">${inner}</g>`;
const helper = (x, y, size = 0.78) => small(x, y, size, robot(0, 0));
const check = (x, y, fill = "positive") => dot(x, y, 11, fill) + path(`M${x - 5} ${y}l4 4l7-8`, null, "white", 3);
const paper = (x, y, w, h, n) => rect(x + 4, y + 5, w, h, "shade", 10) + rect(x, y, w, h, "white", 10) + lines(x + 12, y + 16, w - 24, n);
const talkBubble = (x, y, w, h, fill, inner) => `<path d="M${x + 16} ${y + h - 4}q-2 12-12 18q18 0 28-18z" fill="${v(fill)}"/>` + rect(x, y, w, h, fill, 18) + inner;

const SPOTS = {
  sample: () => helper(78, 92) + rect(150, 46, 72, 124, "ink", 16) + rect(156, 52, 60, 112, "white", 11) + move("appear", rect(163, 62, 46, 16, "leaf-soft", 5) + dot(172, 70, 4, "leaf")) + move("appear", rect(163, 84, 46, 16, "butter", 5) + dot(172, 92, 4, "amber"), 0.6) + move("beat-soft", rect(163, 136, 46, 18, "coral", 9)) + move("float", star(222, 34, 1.1)),
  ask: () => helper(84, 104) + move("float", talkBubble(138, 18, 84, 36, "sky", rect(152, 33, 42, 7, "action", 3.5))) + move("float", talkBubble(152, 70, 70, 34, "blush-soft", rect(165, 84, 34, 7, "coral", 3.5)), 1.3) + move("float", talkBubble(146, 122, 76, 34, "butter", rect(160, 136, 40, 7, "amber", 3.5)), 2.4),
  interview: () => helper(80, 96) + small(176, 104, 0.74, person(0, 0)) + move("float", talkBubble(104, 10, 46, 34, "white", text("?", 127, 34, 22))),
  options: () => helper(120, 106, 0.7) + move("tilt", path("M44 46H196", null, "ink", 5) + path("M56 46v22M184 46v22", null, "ink", 3) + rect(32, 68, 48, 30, "violet", 10) + rect(160, 68, 48, 30, "leaf", 10) + check(184, 83)) + dot(120, 46, 7, "amber"),
  prototype: () => rect(34, 20, 82, 154, "ink", 20) + rect(41, 27, 68, 140, "white", 14) + lines(52, 44, 46, 3) + rect(52, 90, 46, 22, "mist", 7) + move("beat-soft", rect(52, 126, 46, 22, "action", 11)) + helper(178, 104, 0.72) + move("tap", `<path d="M84 138l0 26l7-6l5 11l6-3l-5-10l9-1z" fill="${v("ink")}" stroke="${v("white")}" stroke-width="2.5" stroke-linejoin="round"/>`),
  review: () => paper(24, 34, 92, 124, 7) + helper(174, 104, 0.74) + move("search", path("M96 106l20 20", null, "ink", 10) + dot(82, 92, 25, "ink") + dot(82, 92, 19, "lens") + path("M72 86q3-8 11-8", null, "white", 3.5)),
  meaning: () => [["calm", 46, "q6 5 12 0"], ["playful", 120, "q6 10 12 0"], ["urgent", 194, "q6-7 12 0"]].map(([tone, x, mouth], i) => move("hop", dot(x, 108, 33, tone) + dot(x - 11, 103, 4.4, tone === "urgent" ? "white" : "ink") + dot(x + 11, 103, 4.4, tone === "urgent" ? "white" : "ink") + path(`M${x - 6} ${i === 2 ? 121 : 115}${mouth}`, null, tone === "urgent" ? "white" : "ink", 3.4), i * 0.5)).join("") + move("float", star(82, 46)) + move("float", heart(158, 44, 0.9), 1.4),
  flow: () => helper(56, 106, 0.7) + path("M108 60H168V126H206", null, "ink", 4) + rect(100, 42, 40, 34, "white", 11) + rect(148, 76, 40, 34, "butter", 11) + rect(190, 110, 40, 34, "leaf", 11) + `<circle class="travel" r="7" fill="${v("violet")}" style="offset-path:path('M108 60H168V126H206')"/>`,
  system: () => helper(74, 100) + ["action", "coral", "amber", "leaf"].map((tone, i) => move("hop", rect(138 + (i % 2) * 46, 62 + Math.floor(i / 2) * 46, 40, 40, tone, 13), i * 0.35)).join(""),
  talk: () => helper(72, 104) + move("appear", talkBubble(122, 34, 100, 46, "ink", text("OK", 172, 64, 20, "white"))) + move("float", talkBubble(136, 102, 84, 38, "white", rect(152, 118, 50, 7, "border-soft", 3.5)), 1),
  taste: () => helper(76, 100) + rect(143, 66, 80, 104, "teal", 12) + rect(157, 73, 59, 90, "paper", 7) + lines(166, 88, 40, 5, "rule-solid") + [82, 100, 118, 136, 154].map((y) => dot(150, y, 3, "white")).join("") + move("rise", heart(184, 48, 1.15)) + move("rise", heart(206, 56, 0.7), 2),
  install: () => helper(120, 78, 0.78) + rect(54, 128, 132, 46, "ink-3", 10) + rect(40, 170, 160, 10, "border", 5) + text("&gt;_", 78, 158, 18, "amber") + move("blink-slow", rect(96, 144, 10, 16, "white", 2)) + move("float", star(204, 52)),
  questions: () => helper(96, 100) + [[168, 62, "violet", 34], [204, 104, "coral", 26], [164, 136, "teal", 22]].map(([x, y, tone, size], i) => move("float", text("?", x, y, size, tone), i)).join(""),
};
export const spot = (name) => `<svg class="spot" viewBox="0 0 240 200" aria-hidden="true">${oval(120, 182, 106, 13, "spot-ground")}${SPOTS[name]()}</svg>`;
