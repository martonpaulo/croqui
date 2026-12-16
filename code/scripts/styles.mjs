#!/usr/bin/env node
// Reads the styles and the markup of a project, and prints one line for each design rule that they break. It changes nothing and sends nothing.
//   node styles.mjs [--all] [folder or file ...]      exit 0: nothing found, 1: something found, 2: wrong use
// Settings are optional, in croqui.json: { "rules": { "text-width": "off" }, "tokens": ["src/tokens.css"], "ignore": ["legacy/"] }
// One line can be left out with a comment in it or above it: /* croqui: ignore text-width */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const RULES = {
  "text-width": "text has a width limit of its own. Let it fill its column, and give the limit to the column",
  "side-border": "a thick border on one side only. Use a soft surface, an icon with a word, or space",
  "loose-color": "a color outside the tokens. Use one of the tokens that the project already has",
};
const STYLES = /\.(css|scss|less)$/i, PAGES = /\.(html?|astro|vue|svelte|jsx|tsx)$/i, SKIP = /(^|\/)(node_modules|vendor|dist|build|coverage|\.git|\.next|\.output)(\/|$)/;
const TEXT_TAGS = new Set("p h1 h2 h3 h4 h5 h6 li dt dd blockquote figcaption caption small".split(" "));
const TEXT_WORDS = new Set("lead lede subtitle tagline intro prose text copy description desc blurb note caption paragraph excerpt title heading headline subhead measure".split(" "));
const CONTROL_WORDS = new Set("button btn icon img image logo avatar badge chip toggle input field thumb swatch bar spinner media card panel modal dialog tooltip popover menu container wrapper".split(" "));
const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl|oklch|oklab|lab|lch)a?\([^()]*\)/gi;

const blank = (text) => text.replace(/[^\n]/g, " ");
const lineOf = (text, at) => text.slice(0, at).split("\n").length;

/** Every declaration with its selector and line. A reader of braces, not a full parser: a brace inside a string can confuse it. */
export function declarations(source) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[\s;{}])\/\/.*$/gm, blank), found = [], stack = [];
  let from = 0;
  const take = (to) => {
    let at = from;
    for (const piece of css.slice(from, to).split(";")) {
      const colon = piece.indexOf(":");
      if (colon > 0 && stack.length) found.push({ line: lineOf(css, at + piece.search(/\S/)), selector: stack.filter((name) => !name.startsWith("@")).join(" "), property: piece.slice(0, colon).trim().toLowerCase(), value: piece.slice(colon + 1).replace(/\s+/g, " ").trim() });
      at += piece.length + 1;
    }
  };
  for (let at = 0; at < css.length; at++) {
    if (css[at] === "{") { const head = css.slice(from, at), cut = head.lastIndexOf(";") + 1; if (cut) take(from + cut); stack.push(head.slice(cut).trim()); from = at + 1; }
    else if (css[at] === "}") { take(at); stack.pop(); from = at + 1; }
  }
  return found;
}

/** Is it the selector of a text? Its last part is a text element, or a class with the name of one. */
export function isText(selector) {
  return selector.split(",").some((one) => {
    if (/::?(before|after|marker|placeholder|backdrop)/.test(one)) return false;
    const last = /[^\s>+~]+$/.exec(one.replace(/:[\w-]+(\([^()]*\))?/g, "").trim())?.[0] ?? "";
    const words = [...last.matchAll(/\.([\w-]+)/g)].flatMap(([, name]) => name.toLowerCase().split(/[-_]+/)).flatMap((word) => [word, word.replace(/s$/, "")]);
    if (words.some((word) => CONTROL_WORDS.has(word))) return false;
    return TEXT_TAGS.has(/^[a-z][\w-]*/i.exec(last)?.[0].toLowerCase()) || words.some((word) => TEXT_WORDS.has(word));
  });
}

const CAPS = new Set(["max-width", "max-inline-size"]), FREE = /^(none|100%|auto|(fit|min|max)-content|inherit|initial|unset|revert|revert-layer)$/;
const SIDES = /^border-(left|right|top|bottom|inline-start|inline-end|block-start|block-end)(-width)?$/;

export function check({ line, selector, property, value }, { tokens = false } = {}) {
  const clean = value.replace(/!important/, "").trim(), out = [];
  if (CAPS.has(property) && !FREE.test(clean) && (isText(selector) || /(^|[^\w-])\d*\.?\d+ch\b/.test(clean))) out.push("text-width");
  const side = SIDES.exec(property);
  if (side && !/^(top|bottom|block)/.test(side[1]) && Number(/(^|\s)(\d*\.?\d+)px/.exec(clean)?.[2] ?? (/\bthick\b/.test(clean) ? 5 : 0)) >= 3 && !/\btransparent\b/.test(clean)) out.push("side-border");
  if (!tokens && !property.startsWith("--") && !property.startsWith("$") && !property.startsWith("@")) if (clean.replace(/url\([^)]*\)/g, "").match(COLOR)) out.push("loose-color");
  return out.map((rule) => ({ line, rule, shown: `${selector.replace(/\s+/g, " ").slice(0, 80)} { ${property}: ${value} }` }));
}

/** The problems of one file. */
export function inspect(file, source, settings = {}) {
  const isToken = (settings.tokens ?? []).some((name) => file.endsWith(name)) || /(^|\/)(tokens?|variables|theme)\.[^/]+$/.test(file), found = [];
  const blocks = STYLES.test(file) ? [[0, source]] : [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((match) => [lineOf(source, match.index + match[0].indexOf(">") + 1) - 1, match[1]]);
  for (const [offset, css] of blocks) for (const one of declarations(css)) found.push(...check(one, { tokens: isToken }).map((item) => ({ ...item, line: item.line + offset })));
  if (!STYLES.test(file)) for (const [whole, tag, rest] of source.matchAll(/<([a-z][\w-]*)\b([^<>]*)>/gi)) {
    const line = lineOf(source, source.indexOf(whole)), style = /\sstyle="([^"]*)"/.exec(rest)?.[1] ?? "", classes = /\sclass(?:Name)?="([^"]*)"/.exec(rest)?.[1].split(/\s+/) ?? [], name = tag + classes.filter((one) => /^[\w-]+$/.test(one)).map((one) => `.${one}`).join("");
    for (const piece of style.split(";")) if (piece.includes(":")) found.push(...check({ line, selector: name, property: piece.split(":")[0].trim().toLowerCase(), value: piece.slice(piece.indexOf(":") + 1).trim() }));
    const last = classes.map((one) => one.replace(/^(?:[\w-]+:)*/, ""));
    for (const one of last) if (/^max-w-(?!none$|full$|screen)/.test(one) && (isText(name) || /prose|ch\]/.test(one))) found.push({ line, rule: "text-width", shown: `<${tag} class="${one}">` });
    for (const one of last) if (/^border-[lrse]-(4|8|\[(?:[3-9]|\d\d)px\])$/.test(one)) found.push({ line, rule: "side-border", shown: `<${tag} class="${one}">` });
  }
  const lines = source.split("\n"), off = (rule, line) => [lines[line - 1], lines[line - 2]].some((text) => text?.includes(`croqui: ignore ${rule}`));
  return found.filter(({ rule, line }) => settings.rules?.[rule] !== "off" && !off(rule, line));
}

function list(target) {
  if (fs.statSync(target).isFile()) return [target];
  try { const names = execFileSync("git", ["-C", target, "ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\0").filter(Boolean); if (names.length) return names.map((name) => path.join(target, name)).filter((name) => fs.existsSync(name)); } catch { /* not a Git folder: read it whole */ }
  return fs.readdirSync(target, { withFileTypes: true, recursive: true }).filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const given = process.argv.slice(2).filter((name) => name !== "--all"), all = process.argv.includes("--all"), targets = given.length ? given : ["."], missing = targets.filter((name) => !fs.existsSync(name));
  if (missing.length) { console.error(`No such file or folder: ${missing.join(", ")}`); process.exit(2); }
  let settings = {};
  if (fs.existsSync("croqui.json")) try { settings = JSON.parse(fs.readFileSync("croqui.json", "utf8")); } catch (error) { console.error(`croqui.json is not valid: ${error.message}`); process.exit(2); }
  const files = targets.flatMap(list).filter((name) => (STYLES.test(name) || PAGES.test(name)) && !SKIP.test(name) && !(settings.ignore ?? []).some((part) => name.includes(part)));
  const sources = files.map((file) => [file, fs.readFileSync(file, "utf8")]);
  // A project with no color token has nothing to compare with, so that rule waits.
  const hasTokens = sources.some(([, text]) => /(--|\$)[\w-]+\s*:\s*(#[0-9a-f]{3,8}\b|rgb|hsl|oklch)/i.test(text));
  const found = sources.flatMap(([file, text]) => inspect(file, text, settings).map((item) => ({ file, ...item }))).filter((item) => hasTokens || item.rule !== "loose-color");
  for (const rule of Object.keys(RULES)) {
    const mine = found.filter((item) => item.rule === rule);
    if (!mine.length) continue;
    console.log(`\n${rule} (${mine.length}): ${RULES[rule]}.`);
    const shown = all ? mine : mine.slice(0, 20);
    for (const { file, line, shown: text } of shown) console.log(`  ${file}:${line}  ${text}`);
    if (mine.length > shown.length) console.log(`  and ${mine.length - shown.length} more. Use --all to see them.`);
  }
  console.log(`\n${files.length} files read, ${found.length} problems.`);
  process.exit(found.length ? 1 : 0);
}
