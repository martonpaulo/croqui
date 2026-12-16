// Brings the guides of other authors into the plugin, from one fixed commit of each. To update: read what changed, replace the commit, run it, read the diff.
//   node scripts/authors.mjs
import fs from "node:fs";
import path from "node:path";

const HOME = "plugin/skills/design/references/authors";
const SOURCES = [
  { folder: "emil-kowalski", repository: "emilkowalski/skills", commit: "8660acef2380863cd8a6f40febd208e4f396d0d2", guides: ["animate", "animation-vocabulary", "find-animation-opportunities"] },
  { folder: "jakub-krehel", repository: "jakubkrehel/skills", commit: "f8457b0f6c786ae1342d20ecd85ef8e332d652a2", guides: ["better-colors", "better-typography", "better-layout", "better-ui", "better-accessibility"] },
];
const get = async (address) => { const answer = await fetch(address); if (!answer.ok) throw new Error(`${answer.status} ${address}`); return answer; };

for (const { folder, repository, commit, guides } of SOURCES) {
  const raw = (file) => get(`https://raw.githubusercontent.com/${repository}/${commit}/${file}`).then((answer) => answer.text());
  const { tree } = await get(`https://api.github.com/repos/${repository}/git/trees/${commit}?recursive=1`).then((answer) => answer.json());
  const files = tree.map((entry) => entry.path), target = path.join(HOME, folder);
  fs.rmSync(target, { recursive: true, force: true });
  const license = files.find((file) => /^licen[cs]e(\.\w+)?$/i.test(file));
  if (!license) throw new Error(`${repository} has no license file at ${commit}`);
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(path.join(target, "LICENSE"), await raw(license));
  for (const file of files.filter((name) => name.endsWith(".md") && guides.some((guide) => name.startsWith(`skills/${guide}/`)))) {
    // The main file is renamed, so that Claude Code does not load it as a skill of its own. The text stays as the author wrote it.
    const out = path.join(target, file.replace("skills/", "").replace("SKILL.md", "guide.md"));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, (await raw(file)).replaceAll("(SKILL.md", "(guide.md"));
  }
  fs.writeFileSync(path.join(target, "source.json"), `${JSON.stringify({ repository, commit, guides }, null, 2)}\n`);
  console.log(`${repository}: ${guides.length} guides at ${commit.slice(0, 7)}`);
}
