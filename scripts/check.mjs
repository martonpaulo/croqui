// Repository rules: links and files resolve, names are current, the pages are built, values live in tokens.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { HOME, SOURCES, hash, record } from "./authors.mjs";
import { LINK_FIELDS, flagged, needsPerson, refused } from "./directory.mjs";
import { unscoped } from "./hosts.mjs";
import { WORKFLOW, steps } from "./gate.mjs";

const problems = [];
const walk = (folder) => fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
  [".git", ".scratch", ".cache", "node_modules"].includes(entry.name) ? [] : entry.isDirectory() ? walk(path.join(folder, entry.name)) : [path.join(folder, entry.name)]);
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

// The pages of the site: every address, file and anchor exists.
const pages = files.filter((name) => /^docs\/.*\.html$/.test(name)), site = "https://croqui.martonpaulo.com/";
for (const file of pages) {
  const html = read(file).replace(/<script>[\s\S]*?<\/script>/g, "");
  for (const [, , address] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:|\$)/.test(address) && !address.startsWith(site)) continue;
    const [target, anchor] = address.replace(site, "/").split("#"), clean = target.split("?")[0];
    let found = clean ? (clean.startsWith("/") ? path.join("docs", clean) : path.join(path.dirname(file), clean)) : file;
    if (fs.existsSync(found) && fs.statSync(found).isDirectory()) found = path.join(found, "index.html");
    if (!fs.existsSync(found)) problems.push(`${file}: ${address} does not exist`);
    else if (anchor && found.endsWith(".html") && !read(found).includes(`id="${anchor}"`)) problems.push(`${file}: #${anchor} is not in ${found}`);
  }
  if (/^docs\/examples\/.+-/.test(file) && !/name="robots" content="noindex"/.test(html)) problems.push(`${file}: an example is not a page for search engines, add noindex`);
}

// The shared web page standard: every content picture opens at full size, in a link to its file or to an overlay of the page.
for (const file of pages.filter((name) => /(^|\/)(index|404)\.html$/.test(name))) {
  const html = read(file).replace(/<script>[\s\S]*?<\/script>/g, "");
  for (const { 0: tag, index } of html.matchAll(/<img\b[^>]*>/g)) {
    if (/\salt=""|aria-hidden="true"|role="(presentation|none)"/.test(tag)) continue;
    const before = html.slice(0, index), open = before.lastIndexOf("<a "), href = open > before.lastIndexOf("</a>") ? /href="([^"]*)"/.exec(before.slice(open))?.[1] ?? "" : "";
    if (!/^#.|\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(href)) problems.push(`${file}: ${/src="([^"]*)"/.exec(tag)?.[1]} does not open at full size`);
  }
}
// The same standard: a security contact that has not expired, and the deployed commit at /build.txt.
const security = fs.existsSync("docs/.well-known/security.txt") ? read("docs/.well-known/security.txt") : "";
for (const field of ["Contact", "Expires", "Policy"]) if (!new RegExp(`^${field}: \\S`, "m").test(security)) problems.push(`docs/.well-known/security.txt: ${field} is missing`);
if (security && !(Date.parse(/^Expires: (\S+)/m.exec(security)?.[1]) > Date.now())) problems.push("docs/.well-known/security.txt: Expires has passed, give it a new date");
const deploy = read(".github/workflows/deploy.yml");
if (!/GITHUB_SHA.*docs\/build\.txt/.test(deploy) || !/include-hidden-files: true/.test(deploy)) problems.push("deploy.yml: the deploy must write docs/build.txt and keep the folder .well-known");

// Every guide has a link to it, from a file of Croqui.
const GUIDES = "plugin/skills/design/references", guides = fs.readdirSync(GUIDES).filter((name) => name.endsWith(".md"));
const linked = new Set(files.filter((name) => name.startsWith("plugin/skills") && name.endsWith(".md") && !name.startsWith(HOME)).flatMap((file) => [...read(file).matchAll(/\]\((?!https?:)([^)#\s]+)/g)].map(([, target]) => path.join(path.dirname(file), target))));
for (const guide of guides) if (!linked.has(path.join(GUIDES, guide))) problems.push(`${GUIDES}/${guide}: no guide links to it`);
// The site lists the guides by name. One file is not a guide: the list of tools.
for (const language of fs.readdirSync("site/strings")) {
  const listed = JSON.parse(read(`site/strings/${language}`)).inside.groups.flatMap((group) => group.guides).length, real = guides.filter((name) => name !== "tools.md").length;
  if (listed !== real) problems.push(`site/strings/${language}: lists ${listed} guides, and there are ${real}`);
}

// What Claude Code reads to load the plugin.
for (const entry of JSON.parse(read(".claude-plugin/marketplace.json")).plugins) {
  const plugin = JSON.parse(read(`${entry.source}/.claude-plugin/plugin.json`));
  if (plugin.name !== entry.name) problems.push(`marketplace.json: ${entry.name} is not the name in its plugin.json`);
  if (!/^\d+\.\d+\.\d+$/.test(plugin.version)) problems.push(`${entry.source}: ${plugin.version} is not a version`);
  if (plugin.description !== entry.description) problems.push(`marketplace.json: the description of ${entry.name} differs from its plugin.json`);
  if (!read(`${entry.source}/LICENSE`).startsWith(read("LICENSE"))) problems.push(`${entry.source}/LICENSE: it must start with LICENSE`);
}
for (const file of files.filter((name) => /\/skills\/[^/]+\/SKILL\.md$/.test(name))) {
  const skill = path.basename(path.dirname(file)), [, head = ""] = /^---\n([\s\S]*?)\n---\n/.exec(read(file)) ?? [];
  if (!new RegExp(`^name: ${skill}$`, "m").test(head) || !/^description: "[^"]+"$/m.test(head)) problems.push(`${file}: the name must equal the folder, and the description needs quotation marks`);
  // With this field, Claude asks for a permission before it uses the skill, and Croqui stops working by itself.
  if (/^allowed-tools:/m.test(head)) problems.push(`${file}: remove allowed-tools`);
}

// The same skills run in Claude, Codex and Antigravity. The guides of other authors stay as they wrote them.
for (const file of files.filter((name) => name.startsWith("plugin/skills/") && name.endsWith(".md") && !name.startsWith(HOME)))
  for (const sentence of unscoped(read(file))) problems.push(`${file}: "${sentence}" names one host. Use words for any host, or start with "In Claude,"`);

// The notebook starts with headings only: it never carries an opinion that the person did not give.
if (/^- /m.test(read("plugin/skills/taste/references/notebook-template.md"))) problems.push("notebook-template.md: it must start with no rules");
// A reference is read as trade-offs, and only what the person chooses reaches the notebook (#24).
const reference = /^## Read a reference$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(read(`${GUIDES}/discover.md`))?.[1] ?? "";
for (const [part, rule] of [["the rejected choice", /choice it rejected/], ["a restraint", /restraint/], ["the person's choice", /Nothing they did not choose reaches the notebook/]])
  if (!rule.test(reference)) problems.push(`discover.md: "Read a reference" lost ${part}`);
// A likeness has a method: its order, its two lists and its usual failures (#25).
const likeness = /^### When it must look like a real person$([\s\S]*?)(?=^## )/m.exec(read(`${GUIDES}/illustration.md`))?.[1] ?? "";
for (const [part, rule] of [["the better answer", /illustrator[\s\S]*\(extras\.md\)/], ["the pictures that stay on the computer", /send them nowhere/], ["the head before the features", /shape of the head first[\s\S]*Place the features/],
  ["the three traits", /three traits[\s\S]*Invent none/], ["the two lists", /what never changes, and what is never added/], ["the sheet of faces", /each face changes one thing/], ["the usual failures", /default oval[\s\S]*stocky body/], ["its source", /Tom Richmond/]])
  if (!rule.test(likeness)) problems.push(`illustration.md: "When it must look like a real person" lost ${part}`);

// The signs of generated work: every row names a sign and what to use instead, once each, and the ten that hallmark named stay (#23).
const signs = [...read(`${GUIDES}/generic.md`).matchAll(/^\| (?!Sign |---)(.+?) \| (.*?) \|$/gm)];
for (const [row, sign, instead] of signs) if (!instead.trim() || signs.filter(([, other]) => other === sign).length > 1) problems.push(`generic.md: ${row} needs one sign and what to use instead`);
for (const sign of [/default palette/, /glows/, /card inside a card/, /title set apart/, /window frame/, /middle dots/, /mailing list/, /nothing was sent/, /quotes from customers/, /^Monospace/])
  if (!signs.some(([, name]) => sign.test(name))) problems.push(`generic.md: the sign ${sign.source} is missing`);

// The gate before a push runs what CI runs: AGENTS.md names it, and it reads each step of the workflow, on one line.
if (!/^- Gate: `node scripts\/gate\.mjs`/m.test(read("AGENTS.md"))) problems.push("AGENTS.md: the line - Gate: `node scripts/gate.mjs` is missing");
const commands = steps(read(WORKFLOW));
if (!commands.includes("node scripts/check.mjs")) problems.push(`${WORKFLOW}: the gate finds no step that runs scripts/check.mjs`);
for (const command of commands) if (/^[|>]/.test(command)) problems.push(`${WORKFLOW}: a step of many lines, "${command}", that the gate cannot run. Write it on one line`);

const css = read("docs/styles/main.css"), mark = css.indexOf("/* 2. Base */"), outside = css.slice(mark);
// A switcher never moves the page: every panel keeps its place in the one cell of its stack, and the ones not chosen are only invisible.
for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
  if (/\.panel(?![\w-])/.test(selectors) && /\b(display:\s*none|position:\s*(absolute|fixed))/.test(body)) problems.push(`main.css: ${selectors.trim()} takes a panel out of its place, so a switcher changes the height of the page`);
if (mark < 0) problems.push("main.css: the mark /* 2. Base */ is missing, so the tokens cannot be checked");
for (const [value] of outside.matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\([^)]*\)/gi)) problems.push(`main.css: ${value} is outside the tokens`);
// A size or a time used three times or more is a decision, so it has a name.
const literals = outside.replace(/@keyframes[^\n]*/g, "").match(/(?<![\w.-])\d*\.?\d+(?:rem|ms|s)\b/g) ?? [];
for (const value of new Set(literals)) if (literals.filter((other) => other === value).length > 2) problems.push(`main.css: ${value} is repeated, give it a token`);
const defined = new Set([...css.matchAll(/(--[\w-]+):/g)].map(([, name]) => name)), set = new Set(["--count", "--place", "--share", "--h", "--c"]);
const sources = ["docs/styles/main.css", "site/card.css", ...files.filter((name) => /^site\/.*\.(mjs|svg)$/.test(name)), ...pages.filter((name) => name.endsWith("index.html"))], used = new Set();
for (const file of files.filter((name) => name.startsWith("site/") && name.endsWith("card.css"))) for (const [, name] of read(file).matchAll(/(--[\w-]+):/g)) set.add(name);
for (const source of sources) {
  for (const [, name] of read(source).matchAll(/var\((--[\w-]+)/g)) { used.add(name); if (!defined.has(name) && !set.has(name)) problems.push(`${source}: ${name} is not defined`); }
}
for (const name of defined) if (!used.has(name)) problems.push(`main.css: ${name} is never used`);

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
const KINDS = new Set(["button", "button strong", "button strong big", "button icon turn", "plain"]), strange = new Set();
for (const file of files.filter((name) => /^docs\/(?!examples\/\w+-)(.*\/)?index\.html$/.test(name))) {
  const html = read(file);
  for (const [tag] of html.matchAll(/<button[^>]*>/g)) { const kind = /class="([^"]*)"/.exec(tag)?.[1]; if (!(kind ? KINDS.has(kind) : tag.includes("aria-pressed"))) strange.add(`${file}: ${tag} is not one of the buttons`); }
  // The main button installs from the first screen: it opens the directory, and never jumps to the section that links to it (martonpaulo/workbench#3535).
  if (/<a class="button strong[^>]*href="[^"]*#install"/.test(html)) strange.add(`${file}: the main button jumps to the Install section. Link it to the directory`);
  for (const [, kind] of html.matchAll(/class="(button(?: [^"]*)?)"/g)) if (!KINDS.has(kind)) strange.add(`${file}: "${kind}" is not one of the buttons`);
}
problems.push(...strange);

// A card on a band of the inset color would make its inner surfaces look like holes.
for (const file of pages.filter((name) => name.endsWith("index.html"))) if (/<section class="band mist"/.test(read(file))) problems.push(`${file}: a section uses the color of the inner surfaces`);

// The plugin folder travels alone, so it carries its own license, and the guides of other authors keep theirs.
for (const { folder, commit } of SOURCES) {
  const source = JSON.parse(read(record(folder))), here = files.filter((name) => name.startsWith(`${HOME}/${folder}/`));
  if (source.commit !== commit) problems.push(`${folder}: ${record(folder)} and upstreams.json name different commits`);
  if (!source.files.LICENSE) problems.push(`${folder}: the license is missing`);
  for (const name of new Set([...Object.keys(source.files), ...here.map((file) => path.relative(`${HOME}/${folder}`, file))])) {
    const file = `${HOME}/${folder}/${name}`;
    if (!fs.existsSync(file) || hash(read(file)) !== source.files[name]) problems.push(`${file}: differs from what its author wrote. Run scripts/authors.mjs`);
  }
}
// The addresses of plugin.json stay only in the fields of the listing that the directory reads.
for (const [key, value] of Object.entries(JSON.parse(read("plugin/.claude-plugin/plugin.json")))) if (!LINK_FIELDS.includes(key) && /:\/\//.test(JSON.stringify(value))) problems.push(`plugin.json: ${key} holds a web address, and it is not a link field`);
// The directory of Claude refuses a plugin with a picture or a font other than the icon, or with a text that names one.
for (const file of files.filter((name) => /^(plugin|code)\//.test(name) && !name.endsWith(".claude-plugin/icon.png"))) {
  if (/\.(png|jpe?g|gif|webp|svg|ico|avif|woff2?|ttf|otf)$/i.test(file)) problems.push(`${file}: the directory refuses pictures and fonts in a plugin`);
  if (file.endsWith(".md")) for (const word of refused(file, read(file))) problems.push(`${file}: the directory refuses "${word}" in a text`);
  if (/^plugin\/.*(\.md|LICENSE)$/.test(file)) for (const [name, piece] of flagged(read(file), file === "plugin/LICENSE")) problems.push(`${file}: ${name}, "${piece}". The directory accepts no change of a text while the plugin has one`);
  if (file.startsWith("plugin/") && file.endsWith(".md") && !file.startsWith(HOME)) for (const found of needsPerson(read(file))) problems.push(`${file}: "${found}" is a behavior that the directory holds for a person's approval`);
  if (/\.(md|json)$/.test(file)) for (const [name] of read(file).matchAll(/[\w-]+\.(?:png|jpe?g|gif|webp|svg|ico|avif)\b/gi)) problems.push(`${file}: the directory refuses a text that names a picture (${name})`);
}
for (const file of files.filter((name) => /^(plugin|code)\//.test(name))) if (fs.statSync(file).size > 256 * 1024) problems.push(`${file}: too large for the plugin`);

try { execFileSync("node", ["site/build.mjs", "--check"], { stdio: "pipe" }); } catch (error) { problems.push(error.stderr.toString().trim()); }

if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("All checks passed");
