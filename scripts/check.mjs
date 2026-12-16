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

const guides = fs.readdirSync("plugin/skills/design/references").filter((name) => name.endsWith(".md")), linked = files.filter((name) => name.startsWith("plugin/skills")).map(read).join("\n");
for (const guide of guides) if (!linked.includes(`${guide}`)) problems.push(`plugin/skills/design/references/${guide}: no guide links to it`);

// The notebook starts with headings only: it never carries an opinion that the person did not give.
if (/^- /m.test(read("plugin/skills/taste/references/notebook-template.md"))) problems.push("notebook-template.md: it must start with no rules");

const css = read("docs/styles/main.css"), outside = css.slice(css.indexOf("/* 2. Base */"));
for (const [value] of outside.matchAll(/#[0-9a-f]{3,8}\b/gi)) problems.push(`main.css: ${value} is outside the tokens`);
const tokens = new Set([...css.matchAll(/(--[\w-]+):/g)].map(([, name]) => name)), set = ["--count", "--place", "--share", "--h"];
for (const source of ["docs/styles/main.css", "site/build.mjs"]) for (const [, name] of read(source).matchAll(/var\((--[\w-]+)/g)) if (!tokens.has(name) && !set.includes(name)) problems.push(`${source}: ${name} is not defined`);

// Text fills its column: no text has a width limit of its own, in the site or in the examples.
const TEXT = /(^|[\s>+~(])(p|h[1-6]|li|small|blockquote|figcaption|dd)(:[\w-]+(\([^)]*\))?)*$|\.(lead|note|intro|text|copy|caption|subtitle|description)\b[^\s]*$/;
for (const file of files.filter((name) => /^docs\/.*\.(css|html)$/.test(name))) {
  const styles = file.endsWith(".css") ? read(file) : [...read(file).matchAll(/<style>([\s\S]*?)<\/style>/g)].map(([, inner]) => inner).join("\n");
  for (const [, selectors, , value] of styles.matchAll(/([^{}]+)\{([^{}]*?)\bmax-(?:width|inline-size):\s*([^;}]+)/g)) {
    if (/^(none|100%)$/.test(value.trim())) continue;
    if (/\dch\b/.test(value) || selectors.split(",").some((selector) => TEXT.test(selector.trim()))) problems.push(`${file}: ${selectors.trim().split("\n").pop()} limits the width of a text (${value.trim()})`);
  }
}

// One family of buttons: the kinds are in section 4 of main.css, and a page cannot invent another.
const KINDS = new Set(["button", "button strong", "button strong big", "button icon", "button icon turn", "plain"]), used = new Set();
for (const file of files.filter((name) => /^docs\/(?!examples\/\w+-)(.*\/)?index\.html$/.test(name))) {
  const html = read(file);
  for (const [tag] of html.matchAll(/<button[^>]*>/g)) { const kind = /class="([^"]*)"/.exec(tag)?.[1]; if (!(kind ? KINDS.has(kind) : tag.includes("aria-pressed"))) used.add(`${file}: ${tag} is not one of the buttons`); }
  for (const [, kind] of html.matchAll(/class="(button(?: [^"]*)?)"/g)) if (!KINDS.has(kind)) used.add(`${file}: "${kind}" is not one of the buttons`);
}
problems.push(...used);

// A card on a band of the inset color would make its inner surfaces look like holes.
for (const [, tone, id] of read("site/build.mjs").matchAll(/section\("(\w+)", "(\w+)"/g)) if (tone === "mist") problems.push(`build.mjs: section ${id} uses the color of the inner surfaces`);

// The plugin folder travels alone, so it carries its own license, and the guides of other authors keep theirs.
if (read("LICENSE") !== read("plugin/LICENSE")) problems.push("plugin/LICENSE: it must equal LICENSE");
for (const author of fs.readdirSync("plugin/skills/design/references/authors")) if (!fs.existsSync(`plugin/skills/design/references/authors/${author}/LICENSE`)) problems.push(`authors/${author}: the license is missing`);
for (const file of files.filter((name) => name.startsWith("plugin/"))) if (fs.statSync(file).size > 256 * 1024) problems.push(`${file}: too large for the plugin`);

try { execFileSync("node", ["site/build.mjs", "--check"], { stdio: "pipe" }); } catch (error) { problems.push(error.stderr.toString().trim()); }

if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("All checks passed");
