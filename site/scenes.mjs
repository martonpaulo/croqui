// The drawings with words: the opening scene and the flow. Colors are CSS tokens. Numbers here are drawing coordinates.
// The characters and the section scenes are files in site/drawings/.
const v = (name) => `var(--${name})`;
const rect = (x, y, w, h, fill, r = 8, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${v(fill)}"${extra}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(fill)}"/>`;
const path = (d, fill, stroke, width = 4) => `<path d="${d}" fill="${fill ? v(fill) : "none"}"${stroke ? ` stroke="${v(stroke)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"` : ""}/>`;
const text = (content, x, y, size = 16, fill = "ink", anchor = "middle") => `<text x="${x}" y="${y}" font-size="${size}" fill="${v(fill)}" text-anchor="${anchor}">${content}</text>`;
const move = (name, inner, delay = 0) => `<g class="${name}" style="animation-delay:-${delay}s">${inner}</g>`;
const svg = (w, h, cls, label, inner) => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`;

// A bubble with a short, curved tail that ends beside the speaker, at (tx, ty).
const bubble = (x, y, w, content, tx, ty, fill = "white", ink = "ink") => {
  const base = Math.max(x + 22, Math.min(tx, x + w - 52)), edge = y + 46;
  return `<path d="M${base} ${edge - 4}Q${base + 4} ${ty - 8} ${tx} ${ty}Q${base + 24} ${ty - 6} ${base + 30} ${edge - 4}z" fill="${v(fill)}" stroke="${v(fill)}" stroke-width="5" stroke-linejoin="round"/>` +
    rect(x, y, w, 48, fill, 24) + text(content, x + w / 2, y + 30, 17, ink);
};

function screen(x, y, data, done) {
  // The drawn phone is narrow. A longer title would touch its edge.
  if (data.title.length > 19) throw new Error(`"${data.title}" is too long for the drawn phone`);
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

// The characters come from a drawing file. Two drawings stand side by side, and stack on a phone.
export function hero(t, art) {
  const talk = `<svg viewBox="0 0 460 380" aria-hidden="true">${art("pair")}${bubble(22, 34, 204, t.person, 152, 106)}${move("appear", bubble(268, 88, 138, t.robot, 326, 156, "ink", "white"), 1)}</svg>`;
  const screens = `<svg viewBox="-10 0 478 380" aria-hidden="true">${screen(4, 56, t.before, false)}${move("nudge", path("M212 198h18M222 189l9 9l-9 9", null, "ink", 5))}${screen(244, 56, t.after, true)}</svg>`;
  return `<div class="scene" role="img" aria-label="${t.scene}">${talk}${screens}</div>`;
}

const BOX = { w: 126, h: 54 };
// Labels are [x, y, lines]. Each one sits beside its own arrow, with clear space to every box.
const LAYOUTS = {
  wide: { size: [860, 330], at: { search: [20, 126], pay: [232, 126], ok: [476, 58], no: [476, 194], done: [704, 58] },
    edges: { choose: "M146 153H228", pass: "M358 153H408V85H472", fail: "M358 153H408V221H472", send: "M602 85H700", retry: "M539 248V292H295V184" },
    labels: { choose: [186, 140], pass: [438, 72], fail: [438, 246], send: [650, 72], retry: [417, 316] } },
  tall: { size: [344, 512], at: { search: [56, 12], pay: [56, 124], ok: [10, 290], no: [166, 290], done: [10, 436] },
    edges: { choose: "M119 66V120", pass: "M119 178V234H73V286", fail: "M119 178V234H229V286", send: "M73 344V432", retry: "M292 317H322V151H186" },
    labels: { choose: [156, 98], pass: [42, 264], fail: [256, 264], send: [104, 394], retry: [252, 184, 2] } },
};
const ROUTES = {
  wide: "M83 153H295H408V221H539V292H295V153H408V85H767",
  tall: "M119 39V151V234H229V317H322V151H119V234H73V463",
};
const TONES = { ok: "leaf", no: "coral" };

function flowDrawing(kind, t) {
  const { size, at, edges, labels } = LAYOUTS[kind], title = `flow-${kind}`;
  const arrows = Object.entries(edges).map(([name, d]) => `<path d="${d}" fill="none" stroke="${v("ink")}" stroke-width="3" marker-end="url(#${title})"/>`).join("");
  const split = (words) => { const half = Math.ceil(words.length / 2); return [words.slice(0, half).join(" "), words.slice(half).join(" ")]; };
  const names = Object.entries(labels).map(([name, [x, y, rows = 1]]) => (rows === 2 ? split(t.edges[name].split(" ")) : [t.edges[name]]).map((line, i) => text(line, x, y + i * 19, 15)).join("")).join("");
  const boxes = Object.entries(at).map(([name, [x, y]]) => rect(x + 3, y + 5, BOX.w, BOX.h, "shade", 14) + rect(x, y, BOX.w, BOX.h, TONES[name] ?? "white", 14) + text(t.nodes[name], x + BOX.w / 2, y + 33, 17)).join("");
  const arrow = `<defs><marker id="${title}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1l7 4l-7 4" fill="none" stroke="${v("ink")}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;
  return svg(...size, kind, t.caption, arrow + arrows + `<circle class="travel" r="9" fill="${v("violet")}" style="offset-path:path('${ROUTES[kind]}')"/>` + boxes + names);
}

export const flow = (t) => flowDrawing("wide", t) + flowDrawing("tall", t);
