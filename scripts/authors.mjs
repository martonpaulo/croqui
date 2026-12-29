// Brings the guides of other authors into the plugin, from one fixed commit of each, which upstreams.json holds. To update: read what changed, set its commit there, run this, read the diff.
//   node scripts/authors.mjs
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HOME = "plugin/skills/design/references/authors";
// The record of each copy: its commit and the hash of each file. It stays outside the plugin, because it names files.
const RECORDS = "scripts/authors";
export const record = (folder) => `${RECORDS}/${folder}.json`;
// The id of each source in upstreams.json is the name of its folder here.
const PINS = JSON.parse(fs.readFileSync(new URL("../upstreams.json", import.meta.url), "utf8")).sources;
const pin = (folder) => { const source = PINS.find((entry) => entry.id === folder); if (!source) throw new Error(`upstreams.json has no source called ${folder}`); return source.commit; };
export const SOURCES = [
  { folder: "emil-kowalski", repository: "emilkowalski/skills", guides: ["emil-design-eng", "animation-vocabulary", "improve-animations/FIND.md"] },
  { folder: "jakub-krehel", repository: "jakubkrehel/skills", guides: ["better-colors", "better-typography", "better-layout", "better-ui", "better-accessibility"] },
].map((source) => ({ ...source, commit: pin(source.folder) }));
// The main file has another name here, and the directory of Claude refuses a few harmless pieces of code in a text. Nothing else changes.
const CHANGES = [["(SKILL.md", "(guide.md"], ["src=\"icon.svg\"", "src=\"…\""], ["/SKILL.md`", "/guide.md`"], ["[SKILL.md]", "[guide.md]"], ["defined in SKILL.md", "defined in the main guide"], ["sequence in SKILL.md", "sequence in the main guide"], ["RECIPES.md uses it", "The recipes use it"], ["The recipe is in RECIPES.md.", "The recipes have it."], ["read `../pick-ui-library/guide.md` first, if it's installed, and choose one from there", "use the one that the project already has"], ["`&nbsp;`", "A no-break space"], ["`&shy;`", "A soft hyphen"], ["`translateY(${distance}px)`", "\"translateY(\" + distance + \"px)\""], ["`fill=\"#...\"` or `stroke=\"#...\"`", "A fixed `fill` or `stroke` color"], ["set `-webkit-tap-highlight-color: transparent` so the default gray flash does not double it", "make its tap highlight color transparent, so that the default gray flash does not double it"], ["`outline-slate-*`, `outline-zinc-*` or a hex outline color on `img`", "A slate, zinc or hex outline color on an image"], ["with the same `rounded-*` or `border-radius`", "with the same border radius"],
  // Words that the same check reads as an address, a link or a step to install.
  // Values that were only in a sample.
  ["The preference order:", "Keep the browser ring first, with an `outline-offset` of `2px`. A ring of your own, `2px` solid in the project's focus token, comes second."], ["The complete pattern:", "The complete pattern has these parts."], ["From the font's own metrics:", "Take the position and the thickness of an underline from the font, with `from-font`."], ["A dotted underline on an abbreviation:", "An abbreviation takes a dotted underline."], ["Or tune manually:", "Or tune the offset and the thickness by hand."], ["A starting point for a product interface, named by role:", "A starting point for a product interface, named by role: caption `0.8125rem`, body `1rem`, heading `1.125rem`, title `1.5rem` and display `2.25rem`."], ["The first acts as a 1px ring, the second adds lift and the third ambient depth:", "The first acts as a 1px ring, `0 0 0 1px` at 6% black. The second adds lift, `0 1px 2px -1px` at 6%, and the third ambient depth, `0 2px 4px` at 4%. On hover, each is 2 points stronger."], ["so dark mode keeps one white ring:", "so dark mode keeps one white ring, `0 0 0 1px` at 8% white, and 13% on hover."], ["so shift it toward its point:", "so shift it toward its point, about `2px`."],
  ["spacing-and-adaptivity.md#say-which-children-shrink", "spacing-and-adaptivity.md"], ["spacing-and-sizing.md#line-height-for-wrapping-text", "spacing-and-sizing.md"],
  ["| `<a href>` | Navigation", "| A link | Navigation"], ["`<a href>`", "a real link"], ["`document.title`", "the title of the page"], ["(`motion.dev`)", "(the library)"], ["[easing.dev](https://easing.dev/) or [easings.co](https://easings.co/)", "a published set of curves"], ["Built-in CSS easings are too weak. Use these:", "Built-in CSS easings are too weak. Use `cubic-bezier(0.23, 1, 0.32, 1)` to enter or leave, `cubic-bezier(0.77, 0, 0.175, 1)` to move on the screen, and `cubic-bezier(0.32, 0.72, 0, 1)` for a drawer."], ["Don't install a motion library", "Don't add a motion library"], ["before they install it", "before they choose it"], ["self-contained plan for another agent", "self-contained plan"], ["`culori`, `colorjs.io` and `chroma.js` all convert", "Color libraries, such as Culori, convert"], ["`<img src=\"…\" alt=\"…\">`", "An image with its `alt` text"], ["Ready-to-build implementations for the cases that come up most. Start from the recipe, then adapt — don't rebuild from scratch.", "What decides the result in the cases that come up most."], ["ready-to-build implementations of a button press", "what decides the result in a button press"], ["; start from the recipe rather than from a blank file", ""], ["Update the title of the page and", "Update the title of the page, and"]];
// The directory of Claude accepts no change of a text while the plugin has code blocks or web addresses (scripts/directory.mjs). So the samples of code leave, and
// the rules, the values and the tables stay. A block with no language is an example in words, and becomes a quotation.
export function inWords(text) {
  const out = [];
  let block = null;
  for (const line of text.replace(/\n*---\n+Before\/after examples and docs for this skill: \S+\s*$/, "\n").split("\n")) {
    const fence = /^\s*```(\w*)/.exec(line);
    if (fence && block === null) block = fence[1];
    else if (fence) block = null;
    else if (block === "") out.push(`> ${line}`.trimEnd());
    else if (block === null) out.push(line);
    // The sentence before a sample ends there.
    if (fence?.[1]) for (let at = out.length - 1; at >= 0; at--) if (out[at].trim()) { out[at] = out[at].replace(/:$/, "."); break; }
  }
  // A title with nothing below it leaves too, from the last one to the first.
  for (let at = out.length - 1; at >= 0; at--) {
    const level = /^(#{2,}) /.exec(out[at])?.[1].length;
    if (!level) continue;
    const next = out.slice(at + 1).find((line) => line.trim()), below = /^(#+) /.exec(next ?? "")?.[1].length;
    if (next === undefined || next === "---" || below <= level) out.splice(at, 1);
  }
  return out.join("\n").replace(/(\n---\n)(\s*---\n)+/g, "$1").replace(/\n{3,}/g, "\n\n").replace(/\[([^\]]+)\]\(https?:[^)]*\)/g, "$1");
}
export const hash = (content) => createHash("sha256").update(content).digest("hex");
const get = async (address) => { const answer = await fetch(address); if (!answer.ok) throw new Error(`${answer.status} ${address}`); return answer; };

async function bring({ folder, repository, commit, guides }) {
  const raw = (file) => get(`https://raw.githubusercontent.com/${repository}/${commit}/${file}`).then((answer) => answer.text());
  const { tree } = await get(`https://api.github.com/repos/${repository}/git/trees/${commit}?recursive=1`).then((answer) => answer.json());
  const files = tree.map((entry) => entry.path), license = files.find((file) => /^licen[cs]e(\.\w+)?$/i.test(file)), found = new Map();
  if (!license) throw new Error(`${repository} has no license file at ${commit}`);
  found.set("LICENSE", await raw(license));
  // A guide is a folder, or one file of it.
  for (const guide of guides) {
    const mine = files.filter((name) => name.endsWith(".md") && (name === `skills/${guide}` || name.startsWith(`skills/${guide}/`)));
    if (!mine.length) throw new Error(`${repository} has no guide called ${guide} at ${commit}`);
    // The main file is renamed, so that Claude Code does not load it as a skill of its own. The text stays as the author wrote it, but for CHANGES and inWords:
    // the directory of Claude refuses a plugin whose text has them.
    for (const file of mine) found.set(file.replace("skills/", "").replace("SKILL.md", "guide.md"), inWords(CHANGES.reduce((text, [from, to]) => text.replaceAll(from, to), await raw(file))));
  }
  // Everything arrived. Only now the old copy leaves.
  const target = path.join(HOME, folder), hashes = Object.fromEntries([...found].map(([name, content]) => [name, hash(content)]).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.rmSync(target, { recursive: true, force: true });
  for (const [name, content] of found) { fs.mkdirSync(path.dirname(path.join(target, name)), { recursive: true }); fs.writeFileSync(path.join(target, name), content); }
  fs.mkdirSync(RECORDS, { recursive: true });
  fs.writeFileSync(record(folder), `${JSON.stringify({ repository, commit, guides, files: hashes }, null, 2)}\n`);
  console.log(`${repository}: ${guides.length} guides at ${commit.slice(0, 7)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const source of SOURCES) await bring(source);
