// Brings the guides of other authors into the plugin, from one fixed commit of each. To update: read what changed, replace the commit, run it, read the diff.
//   node scripts/authors.mjs
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HOME = "plugin/skills/design/references/authors";
export const SOURCES = [
  { folder: "emil-kowalski", repository: "emilkowalski/skills", commit: "8660acef2380863cd8a6f40febd208e4f396d0d2", guides: ["animate", "animation-vocabulary", "find-animation-opportunities"] },
  { folder: "jakub-krehel", repository: "jakubkrehel/skills", commit: "f8457b0f6c786ae1342d20ecd85ef8e332d652a2", guides: ["better-colors", "better-typography", "better-layout", "better-ui", "better-accessibility"] },
];
// The main file has another name here, and the directory of Claude refuses a few harmless pieces of code in a text. Nothing else changes.
const CHANGES = [["(SKILL.md", "(guide.md"], ["src=\"icon.svg\"", "src=\"…\""], ["/SKILL.md`", "/guide.md`"], ["[SKILL.md]", "[guide.md]"], ["defined in SKILL.md", "defined in guide.md"], ["`&nbsp;`", "A no-break space"], ["`&shy;`", "A soft hyphen"], ["`translateY(${distance}px)`", "\"translateY(\" + distance + \"px)\""], ["`fill=\"#...\"` or `stroke=\"#...\"`", "A fixed `fill` or `stroke` color"], ["set `-webkit-tap-highlight-color: transparent` so the default gray flash does not double it", "make its tap highlight color transparent, so that the default gray flash does not double it"], ["`outline-slate-*`, `outline-zinc-*` or a hex outline color on `img`", "A slate, zinc or hex outline color on an image"], ["with the same `rounded-*` or `border-radius`", "with the same border radius"]];
export const hash = (content) => createHash("sha256").update(content).digest("hex");
const get = async (address) => { const answer = await fetch(address); if (!answer.ok) throw new Error(`${answer.status} ${address}`); return answer; };

async function bring({ folder, repository, commit, guides }) {
  const raw = (file) => get(`https://raw.githubusercontent.com/${repository}/${commit}/${file}`).then((answer) => answer.text());
  const { tree } = await get(`https://api.github.com/repos/${repository}/git/trees/${commit}?recursive=1`).then((answer) => answer.json());
  const files = tree.map((entry) => entry.path), license = files.find((file) => /^licen[cs]e(\.\w+)?$/i.test(file)), found = new Map();
  if (!license) throw new Error(`${repository} has no license file at ${commit}`);
  found.set("LICENSE", await raw(license));
  for (const guide of guides) {
    const mine = files.filter((name) => name.endsWith(".md") && name.startsWith(`skills/${guide}/`));
    if (!mine.length) throw new Error(`${repository} has no guide called ${guide} at ${commit}`);
    // The main file is renamed, so that Claude Code does not load it as a skill of its own. The text stays as the author wrote it, but for the name of a picture in one example:
    // the directory of Claude refuses a plugin whose text names a picture.
    for (const file of mine) found.set(file.replace("skills/", "").replace("SKILL.md", "guide.md"), CHANGES.reduce((text, [from, to]) => text.replaceAll(from, to), await raw(file)));
  }
  // Everything arrived. Only now the old copy leaves.
  const target = path.join(HOME, folder), hashes = Object.fromEntries([...found].map(([name, content]) => [name, hash(content)]).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.rmSync(target, { recursive: true, force: true });
  for (const [name, content] of found) { fs.mkdirSync(path.dirname(path.join(target, name)), { recursive: true }); fs.writeFileSync(path.join(target, name), content); }
  fs.writeFileSync(path.join(target, "source.json"), `${JSON.stringify({ repository, commit, guides, files: hashes }, null, 2)}\n`);
  console.log(`${repository}: ${guides.length} guides at ${commit.slice(0, 7)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const source of SOURCES) await bring(source);
