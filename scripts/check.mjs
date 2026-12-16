// Repository rules: links resolve, names are current, the page is built, values live in tokens.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const problems = [];
const walk = (folder) => fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
  [".git", ".scratch", "node_modules"].includes(entry.name) ? [] : entry.isDirectory() ? walk(path.join(folder, entry.name)) : [path.join(folder, entry.name)]);
const files = walk("."), read = (file) => fs.readFileSync(file, "utf8");
const slug = (heading) => heading.toLowerCase().replace(/[^\p{L}\p{N}\- ]/gu, "").trim().replaceAll(" ", "-");

for (const file of files.filter((name) => name.endsWith(".md"))) {
  const body = read(file).replace(/```[\s\S]*?```/g, "");
  for (const [, target, anchor] of body.matchAll(/\]\((?!https?:)([^)#\s]*)(?:#([^)]*))?\)/g)) {
    const linked = target ? path.join(path.dirname(file), target) : file;
    if (!fs.existsSync(linked)) problems.push(`${file}: ${target} does not exist`);
    else if (anchor && ![...read(linked).matchAll(/^#+ (.+)$/gm)].some(([, heading]) => slug(heading) === anchor)) problems.push(`${file}: #${anchor} is not in ${linked}`);
  }
}

const guides = fs.readdirSync("skills/design/references").filter((name) => name.endsWith(".md")), linked = files.filter((name) => name.startsWith("skills")).map(read).join("\n");
for (const guide of guides) if (!linked.includes(`${guide}`)) problems.push(`skills/design/references/${guide}: no guide links to it`);

// The notebook starts with headings only: it never carries an opinion that the person did not give.
if (/^- /m.test(read("skills/taste/references/notebook-template.md"))) problems.push("notebook-template.md: it must start with no rules");

const css = read("docs/styles/main.css"), outside = css.slice(css.indexOf("/* 2. Base */"));
for (const [value] of outside.matchAll(/#[0-9a-f]{3,8}\b/gi)) problems.push(`main.css: ${value} is outside the tokens`);
const tokens = new Set([...css.matchAll(/(--[\w-]+):/g)].map(([, name]) => name)), set = ["--count", "--place", "--share", "--h"];
for (const source of ["docs/styles/main.css", "site/build.mjs"]) for (const [, name] of read(source).matchAll(/var\((--[\w-]+)/g)) if (!tokens.has(name) && !set.includes(name)) problems.push(`${source}: ${name} is not defined`);

// A card on a band of the inset color would make its inner surfaces look like holes.
for (const [, tone, id] of read("site/build.mjs").matchAll(/section\("(\w+)", "(\w+)"/g)) if (tone === "mist") problems.push(`build.mjs: section ${id} uses the color of the inner surfaces`);

const plugin = JSON.parse(read(".claude-plugin/plugin.json")), market = JSON.parse(read(".claude-plugin/marketplace.json"));
for (const name of plugin.dependencies) if (!market.plugins.some((entry) => entry.name === name)) problems.push(`plugin.json: ${name} is not in the marketplace`);
for (const entry of market.plugins.slice(1)) if (!/^[0-9a-f]{40}$/.test(entry.source.sha)) problems.push(`marketplace.json: ${entry.name} needs a full commit`);

try { execFileSync("node", ["site/build.mjs", "--check"], { stdio: "pipe" }); } catch (error) { problems.push(error.stderr.toString().trim()); }

if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("All checks passed");
