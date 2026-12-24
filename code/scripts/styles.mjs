#!/usr/bin/env node
// Reads the styles and the markup of a project, and prints one line for each design rule that they break. It changes nothing and sends nothing.
//   node styles.mjs [--all] [folder or file ...]      exit 0: nothing found, 1: something found, 2: the check did not run
// Settings are optional, in croqui.json: { "rules": { "text-width": "off", "scrollbar-gutter": "on" }, "tokens": ["src/tokens.css"], "ignore": ["legacy/"] }
// One place can be left out with a comment in its line or in the line above: /* croqui: ignore text-width */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const RULES = {
  "text-width": "text has a width limit of its own. Let it fill its column, and give the limit to the column",
  "side-border": "a thick border on one side only. Use a soft surface, an icon with a word, or space",
  "loose-color": "a color outside the tokens. Use one of the tokens that the project already has",
  "mask-frame": "a flat color behind a masked symbol in the line of the text. Safari paints a frame around the symbol. Color only its place: background: linear-gradient(currentColor, currentColor) right center / 0.85em 0.85em no-repeat",
  // Only for a project that asks for it, with "on".
  "scrollbar-gutter": "a short page and a long page start at different places, because only one has a scrollbar. Give html { scrollbar-gutter: stable }",
};
const set = (words) => new Set(words.split(" "));
const STYLES = /\.(css|scss|less)$/i, PAGES = /\.(html?|astro|vue|svelte|jsx|tsx)$/i;
const SKIP = /(^|\/)(node_modules|vendor|dist|build|coverage|testdata|fixtures|__fixtures__|\.git|\.next|\.nuxt|\.output|\.astro|\.svelte-kit)(\/|$)|\.min\.\w+$/;
const TOKEN_FILE = /(^|[/_.-])(tokens?|variables|vars|theme|palette|colou?rs)\.[^/]+$|(^|\/)tokens\//i;
const TEXT_TAGS = set("p h1 h2 h3 h4 h5 h6 li dt dd blockquote figcaption caption summary small");
const TEXT_WORDS = set("lead lede subtitle tagline intro prose text copy description desc blurb note caption paragraph para excerpt title heading headline subhead kicker eyebrow summary measure notice");
const CONTROL_WORDS = set("button btn icon img image logo avatar badge chip toggle input field thumb swatch bar spinner media card panel modal dialog tooltip popover menu container wrapper");
const COLUMN_TAGS = set("main body form input select textarea button table td th img svg video dialog aside nav pre code"), COLUMN_WORDS = set("container wrapper column col page layout shell sidebar drawer code terminal console editor");
const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl|oklch|oklab|lab|lch)a?\([^()$@]*\)/i;
const NAMED = /(?<![\w$@.#-])(?:white|black|red|green|blue|gr[ae]y|orange|yellow|purple|pink)(?![\w(-])/i, PAINTS = /color|background|border|shadow|fill|stroke|outline/;
const COMMA = /,(?![^(]*\))/;

const blank = (text) => text.replace(/[^\n]/g, " ");
/** Gives the line of a position, without counting again from the start each time. */
function liner(text) {
  const starts = [0];
  for (let at = text.indexOf("\n"); at >= 0; at = text.indexOf("\n", at + 1)) starts.push(at + 1);
  return (at) => { let low = 0, high = starts.length; while (high - low > 1) { const middle = (low + high) >> 1; if (starts[middle] <= at) low = middle; else high = middle; } return low + 1; };
}

/** Comments and addresses become spaces, and strings lose their signs, so a brace, a colon or a color inside them is not read. Nothing moves to another line. */
function readable(source, slashes) {
  const string = String.raw`"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'`, comment = String.raw`\/\*[\s\S]*?(?:\*\/|$)${slashes ? String.raw`|(?<=^|[\s;{}])\/\/[^\n]*` : ""}`;
  return source.replace(new RegExp(String.raw`${comment}|url\(\s*(?:${string}|[^)"']*)\s*\)|${string}`, "gi"), (found) => /^url/i.test(found) ? `url(${blank(found.slice(4, -1))})` : /^["']/.test(found) ? found[0] + found.slice(1, -1).replace(/[^\w\s-]/g, " ") + found[0] : blank(found))
    .replace(/[#$@]\{([^{}]*)\}/g, "#($1)").replace(/`/g, " ");
}

/** Every declaration with its selector, its line and its neighbors. A reader of braces, not a full parser. */
export function declarations(source, { slashes = true } = {}) {
  const css = readable(source, slashes), lineOf = liner(css), found = [], stack = [];
  let from = 0;
  const take = (to) => {
    let at = from;
    const own = stack.at(-1), selectors = stack.findLast((one) => one.selectors)?.selectors ?? [];
    if (own && !/^@property\b/.test(own.head)) for (const piece of css.slice(from, to).split(";")) {
      const apply = /^\s*@apply\s+([\s\S]+)/.exec(piece), colon = apply ? piece.indexOf("@apply") + 6 : piece.indexOf(":");
      if (colon > 0) { const one = { line: lineOf(at + piece.search(/\S/)), selector: selectors.join(", "), property: apply ? "@apply" : piece.slice(0, colon).trim().toLowerCase(), value: piece.slice(colon + (apply ? 0 : 1)).replace(/\s+/g, " ").trim(), block: own.block }; own.block.push(one); found.push(one); }
      at += piece.length + 1;
    }
  };
  for (let at = 0; at < css.length; at++) {
    if (css[at] === "{") {
      const cut = css.slice(from, at).lastIndexOf(";") + 1, head = css.slice(from + cut, at).replace(/\s+/g, " ").trim();
      if (cut) take(from + cut);
      const parents = stack.findLast((one) => one.selectors)?.selectors ?? [""];
      stack.push({ head, block: [], selectors: !head || head.startsWith("@") ? null : parents.flatMap((parent) => head.split(COMMA).map((part) => part.includes("&") ? part.trim().replaceAll("&", parent) : `${parent} ${part.trim()}`.trim())).slice(0, 500) });
      from = at + 1;
    } else if (css[at] === "}") { take(at); stack.pop(); from = at + 1; }
  }
  return found;
}

/** The last part of a selector: its element, and the last word of its classes that names something. "card-title" is a title, "title-icon" is an icon. */
function lastPart(selector) {
  let plain = selector;
  for (let before = ""; before !== plain;) { before = plain; plain = plain.replace(/:[\w-]+(\([^()]*\))?/g, ""); }
  const last = /[^\s>+~]+$/.exec(plain.trim())?.[0] ?? "";
  const words = [...last.matchAll(/\.([\w-]+)/g)].flatMap(([, name]) => name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase().split(/[-_]+/)).flatMap((word) => [word, word.replace(/s$/, "")]);
  return { tag: /^[a-z][\w-]*/i.exec(last)?.[0].toLowerCase() ?? "", word: words.findLast((word) => TEXT_WORDS.has(word) || CONTROL_WORDS.has(word) || COLUMN_WORDS.has(word)) };
}
/** h1 and h2 from ":is(h1, h2)", and p from ":deep(p)". */
function each(selector) {
  const inside = /^([\s\S]*?)::?(?:is|where|deep|global|slotted)\(([^()]*)\)([\s\S]*)$/.exec(selector);
  return inside ? inside[2].split(",").flatMap((one) => each(inside[1] + one.trim() + inside[3])) : selector.split(COMMA).map((one) => one.trim()).filter(Boolean);
}

/** Is it the selector of a text? Its last part is a text element, or a class with the name of one. */
export const isText = (selector) => each(selector).some((one) => {
  if (/::?(before|after|marker|placeholder|backdrop)/.test(one)) return false;
  const { tag, word } = lastPart(one);
  return word ? TEXT_WORDS.has(word) : TEXT_TAGS.has(tag);
});
const isColumn = (selector) => each(selector).every((one) => { const { tag, word } = lastPart(one); return CONTROL_WORDS.has(word) || COLUMN_WORDS.has(word) || (!word && COLUMN_TAGS.has(tag)); });

const CAPS = set("max-width max-inline-size"), WIDTHS = set("width inline-size");
// Not a limit: the whole width, the whole width less a margin, zero, or the width of the page's own column.
const FREE = /^(none|auto|(fit|min|max)-content|stretch|-webkit-fill-available|inherit|initial|unset|revert|revert-layer|0(px|%)?|100(%|[dsl]?vw|vi|cqw|cqi)|calc\(100(%|[dsl]?vw) - [^*/]*\)|var\(--[\w-]*(page|container|column|layout|site|wrapper|shell)[\w-]*\))$/;
const SIDE = /^border-(left|right|inline-start|inline-end)(-width)?$/, ANY_BORDER = /^border(-(left|right|top|bottom|inline|block)(-start|-end)?)?(-width)?$/;
const sizes = (value) => (value.match(/(?<![\w.#(-])\d*\.?\d+(px|r?em)?(?![\w%.])|\bthick\b/g) ?? []).map((one) => one === "thick" ? 5 : parseFloat(one) * (one.endsWith("em") ? 16 : 1));

/** A thick line on one side. A triangle, a check mark, a spinner or a pair of equal sides is a drawing, and a line between the cells of a table separates them. */
function sideBorder(selector, property, value, block) {
  if (each(selector).every((one) => /^(table|tr|td|th)$/.test(lastPart(one).tag))) return false;
  if (["width", "height"].every((size) => block.some((one) => one.property === size && /^0(px)?$/.test(one.value)))) return false;
  if (property === "box-shadow") return value.split(COMMA).some((one) => /\binset\b/.test(one) && (([x, ...rest]) => x >= 3 && rest.length && rest.every((size) => !size))(sizes(one.replace(/(^|\s)-(?=[\d.])/g, "$1"))));
  if (/\btransparent\b/.test(value)) return false;
  if (property === "border-width") { const [top, right = top, bottom = top, left = right] = sizes(value); return (left >= 3) !== (right >= 3) && top < 3 && bottom < 3; }
  if (!SIDE.test(property) || !(sizes(value)[0] >= 3)) return false;
  const others = block.filter((one) => ANY_BORDER.test(one.property) && one.property.replace("-width", "") !== property.replace("-width", ""));
  return !others.some((one) => /\btransparent\b/.test(one.value) || sizes(one.value)[0] >= 3);
}

const MASK = /^(-webkit-)?mask$/, FLAT = /^background(-color)?$/, BOX = /^(width|height|(min-|max-)?inline-size|block-size|aspect-ratio|float)$/;
/** A symbol that a mask cuts in a flat color, in a box with no size of its own. Such a box stays in the line of the text, and there Safari paints the color outside the one place of the mask. */
function maskFrame(property, value, block) {
  if (!FLAT.test(property) || /gradient\(|url\(|\b(none|transparent)\b/.test(value)) return false;
  if (!block.some((one) => MASK.test(one.property) && /\bno-repeat\b/.test(one.value))) return false;
  return !block.some((one) => BOX.test(one.property) || (one.property === "display" && !/^(inline|contents)$/.test(one.value)) || (one.property === "position" && /^(absolute|fixed)$/.test(one.value)));
}

export function check({ line, selector, property, value, block = [] }, { tokens = false } = {}) {
  const clean = value.replace(/\s*!\s*important/i, "").trim(), out = [], ch = Number(/(?:^|[^\w.-])(\d*\.?\d+)ch\b/.exec(clean)?.[1] ?? 0);
  // One line that ends in "..." needs a limit to work, and a centered text leaves no hole on one side.
  const centered = block.some((one) => { const [top, right = top, , left = right] = one.value.replace(/\([^()]*\)/g, "").split(" "); return /^margin(-inline)?$/.test(one.property) && right === "auto" && left === "auto"; });
  const oneLine = block.some((one) => (one.property === "text-overflow" && /ellipsis/.test(one.value)) || (one.property === "white-space" && /nowrap/.test(one.value)));
  // What floats over the page has no column to fill.
  const floats = block.some((one) => one.property === "position" && /^(fixed|absolute)$/.test(one.value));
  if (CAPS.has(property) && !FREE.test(clean) && !oneLine && !centered && !floats && (isText(selector) || ((ch || /var\(--[\w-]*(measure|prose)/.test(clean)) && !isColumn(selector)))) out.push("text-width");
  if (WIDTHS.has(property) && ch >= 20 && !floats && (isText(selector) || !isColumn(selector))) out.push("text-width");
  // A token with the name of a reading measure is there to limit a text.
  if (/^--([\w-]+-)?(measure|line-length|prose|reading)(-|$)/.test(property) && (ch >= 20 || (/measure|line-length/.test(property) && /^\d*\.?\d+(px|r?em)$/.test(clean)))) out.push("text-width");
  if (sideBorder(selector, property, clean, block)) out.push("side-border");
  if (maskFrame(property, clean, block)) out.push("mask-frame");
  // A color after the comma of var() is only a reserve, a token mixed with white or black is a shade of the token, and a mask uses a color as its transparency.
  const paint = clean.replace(/var\(\s*--[\w-]+\s*,(?:[^()]|\([^()]*\))*\)/g, "var()").replace(/color-mix\((?:[^()]|\([^()]*\))*\)/g, (mix) => mix.includes("var(") ? mix.replace(/\b(white|black)\b|#(fff|000)([0f]{3})?\b/gi, "") : mix).replace(/\b(rgb|hsl)a?\([^()]*[,/]\s*0\)/gi, "transparent");
  if (!tokens && !/^(--|[$@])|mask/.test(property) && (COLOR.test(paint) || (PAINTS.test(property) && NAMED.test(paint)))) out.push("loose-color");
  return out.map((rule) => ({ line, rule, shown: `${selector.slice(0, 80)} { ${property}: ${value.replace(/url\(\s*\)/g, "url()").slice(0, 120)} }` }));
}

/** The same rules for Tailwind classes. "md:border-l-4" counts as "border-l-4". */
function checkClasses(classes, selector, { tokens = false, typography = false } = {}) {
  const last = classes.map((one) => one.split(/:(?![^[(]*[\])])/).at(-1).replace(/^!|!$/g, "")), out = [], add = (rule, one) => out.push({ rule, one });
  const free = last.some((one) => /^(truncate|text-ellipsis|whitespace-nowrap|mx-auto|m-auto)$/.test(one));
  for (const one of last) {
    if (!free && /^max-w-(?!none$|full$|screen|fit$|min$|max$|0$|\[100%\]$)/.test(one) && (isText(selector) || (/-prose$|\dch\]$/.test(one) && !isColumn(selector)))) add("text-width", one);
    if (/^border-[lrse]-(4|8|\[(?:[3-9]|\d\d)px\])$/.test(one)) add("side-border", one);
    if (!tokens && /-\[(?:color:)?(?:#[0-9a-f]{3,8}|(?:rgb|hsl|oklch)a?\([^\]]*)\]/i.test(one)) add("loose-color", one);
  }
  // The typography plugin gives "prose" a limit of 65ch.
  if (typography && last.includes("prose") && !last.some((one) => one.startsWith("max-w-"))) add("text-width", "prose");
  return out;
}

const quoted = { '"': 1, "'": 1, "`": 1 };
/** The end of a { } in code. A quote that does not close in its line is an apostrophe. */
function closing(source, from) {
  for (let at = from, depth = 0; at < source.length && at < from + 20000; at++) {
    const sign = source[at];
    if (quoted[sign]) { const end = source.indexOf(sign, at + 1); if (end > 0 && (sign === "`" || !source.slice(at, end).includes("\n"))) at = end; } else if (sign === "{") depth++; else if (sign === "}" && --depth === 0) return at + 1;
  }
  return from + 1;
}
/** Every tag with its attributes, also when an attribute has code with ">" in it. */
function* tags(source) {
  const attribute = /\s*(?:([^\s"'<>/={}]+)(?:\s*=\s*("[^"]*"|'[^']*'|(?=\{)|[^\s"'<>{}]+))?|(?=\{)|\/(?!>))/y;
  for (const { index, 0: whole, 1: name } of source.matchAll(/<([a-z][\w.-]*)(?=[\s/>])/gi)) {
    const attributes = [];
    for (let at = index + whole.length; ;) {
      attribute.lastIndex = at;
      const match = attribute.exec(source);
      if (!match) break;
      let end = attribute.lastIndex, value = match[2];
      if (source[end] === "{" && !value) { const start = end; end = closing(source, start); value = source.slice(start, end); }
      if (end === at) break;
      if (match[1] && value) attributes.push({ name: match[1], value, at: end - value.length });
      at = end;
    }
    yield { name, at: index, attributes };
  }
}

/** The problems of one file. */
export function inspect(file, source, settings = {}) {
  const tokens = (settings.tokens ?? []).some((name) => file.endsWith(name)) || TOKEN_FILE.test(file), options = { tokens, typography: settings.typography }, found = [], lineOf = liner(source);
  const readCss = (css, offset, slashes) => { for (const one of declarations(css, { slashes })) found.push(...(one.property === "@apply" ? checkClasses(one.value.split(" "), one.selector, options).map(({ rule, one: name }) => ({ rule, line: one.line, shown: `${one.selector.slice(0, 80)} { @apply ${name} }` })) : check(one, options)).map((item) => ({ ...item, line: item.line + offset }))); };
  if (STYLES.test(file)) readCss(source, 0, !/\.css$/i.test(file));
  else {
    const visible = source.replace(/<!--[\s\S]*?-->|\{\/\*[\s\S]*?\*\/\}|^[ \t]*\/\/.*$/gm, blank);
    const markup = visible.replace(/(<style\b[^>]*>)([\s\S]*?)(?=<\/style>)/gi, (whole, open, css, at) => { readCss(css, lineOf(at + open.length) - 1, !/\.html?$/i.test(file)); return open + blank(css); });
    for (const tag of tags(markup)) {
      const classes = tag.attributes.filter((one) => /^(:|v-bind:)?class(Name|:list)?$/.test(one.name)), words = (one) => one.value.split(/[\s"'`{}$]+/).filter(Boolean), from = lineOf(tag.at);
      const selector = tag.name.split(".").at(-1) + classes.flatMap(words).filter((one) => /^[\w-]+$/.test(one) && !/^(text|bg|border|ring|fill|stroke)-/.test(one)).map((one) => `.${one}`).join("");
      for (const one of classes) for (const { rule, one: name } of checkClasses(words(one), selector, options)) found.push({ rule, from, line: lineOf(Math.max(one.at, markup.indexOf(name, one.at))), shown: `<${tag.name} class="${name}">` });
      // The style of a component is not CSS in every project, so only the elements of the page count.
      for (const { name, value, at } of tag.attributes) if (/^(:|v-bind:)?style$/.test(name) && /^[a-z]/.test(tag.name)) {
        const block = [];
        if (!/^["']?\s*\{/.test(value)) for (const one of declarations(`x{${value.replace(/^["']|["']$/g, " ").replace(/\{[^{}]*\}/g, (code) => code.replace(/[{};:#]/g, " "))}}`)) block.push({ ...one, selector, line: one.line + lineOf(at) - 1 });
        else for (const pair of value.matchAll(/(?<=[{,\s"'])(-{0,2}[a-zA-Z][\w-]*)["']?\s*:\s*("[^"]*"|'[^']*'|`[^`]*`|-?[\d.]+(?=\s*[,}]))/g)) block.push({ selector, line: lineOf(at + pair.index), property: pair[1].startsWith("--") ? pair[1] : pair[1].replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`), value: /^[-\d.]/.test(pair[2]) ? `${pair[2]}px` : pair[2].slice(1, -1) });
        for (const one of block) found.push(...check({ ...one, block }, options).map((item) => ({ ...item, from })));
      }
    }
  }
  const lines = source.split("\n"), off = (rule, line) => [lines[line - 1], lines[line - 2]].some((text) => text?.includes(`croqui: ignore ${rule}`));
  return found.filter(({ rule, line, from = line }) => settings.rules?.[rule] !== "off" && !off(rule, line) && !off(rule, from)).map(({ from, ...item }) => item);
}

const ROOT = /^(html|:root)$/, PAGE = /^(html|:root|body)$/;
/** Does a page keep the place of its scrollbar? Gives null when it does, when it never scrolls, or when there is no style. If not, the first place to look. */
export function scrollbarGutter(sources) {
  let first = null;
  for (const [file, text] of sources) {
    const styles = STYLES.test(file) ? [text] : [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((one) => one[1]);
    if (/<html\b[^>]*scrollbar-gutter:\s*stable/.test(text)) return null;
    for (const css of styles) {
      first ??= { file, line: 1, rule: "scrollbar-gutter", shown: "no html { scrollbar-gutter: stable }" };
      for (const { selector, property, value } of declarations(css, { slashes: !/\.(css|html?)$/i.test(file) })) {
        const names = each(selector);
        if (names.some((one) => ROOT.test(one)) && ((property === "scrollbar-gutter" && /\bstable\b/.test(value)) || (/^overflow(-y)?$/.test(property) && /\bscroll$/.test(value)))) return null;
        if (names.some((one) => PAGE.test(one)) && /^overflow(-y)?$/.test(property) && /\b(hidden|clip)$/.test(value)) return null;
      }
    }
  }
  return first;
}

const slash = (name) => name.split(path.sep).join("/");
/** The files of a folder. What Git ignores is left out, and so are the folders that a tool writes, unless the person names one. */
function list(target) {
  if (fs.statSync(target).isFile()) return [target];
  let names = [];
  try { names = execFileSync("git", ["-C", target, "ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 2 ** 28 }).split("\0").filter(Boolean); } catch { /* not a Git folder: read it whole */ }
  const walk = (folder) => fs.readdirSync(path.join(target, folder), { withFileTypes: true }).flatMap((entry) => { const name = path.join(folder, entry.name); return entry.isDirectory() ? (SKIP.test(slash(name)) ? [] : walk(name)) : entry.isFile() ? [name] : []; });
  return (names.length ? names : walk("")).filter((name) => (STYLES.test(name) || PAGES.test(name)) && !SKIP.test(slash(name))).map((name) => path.join(target, name)).filter((name) => fs.statSync(name, { throwIfNoEntry: false })?.isFile());
}

const TOKENS = /(--|[$@])[\w-]+\s*:\s*(#[0-9a-f]{3,8}\b|rgb|hsl|oklch|oklab)|@import\s+["']tailwindcss|@tailwind\b/i;
function main(words) {
  const stop = (message) => { console.error(message); return 2; }, given = words.filter((name) => name !== "--all"), all = words.includes("--all"), targets = given.length ? given : ["."];
  if (given.some((name) => name.startsWith("-"))) return stop("Use: node styles.mjs [--all] [folder or file ...]");
  const missing = targets.filter((name) => !fs.existsSync(name));
  if (missing.length) return stop(`No such file or folder: ${missing.join(", ")}`);
  let settings = {};
  if (fs.existsSync("croqui.json")) try { settings = JSON.parse(fs.readFileSync("croqui.json", "utf8")); } catch (error) { return stop(`croqui.json is not valid: ${error.message}`); }
  const read = (names) => [...new Set(names)].filter((name) => (STYLES.test(name) || PAGES.test(name)) && !(settings.ignore ?? []).some((part) => slash(name).includes(part))).map((file) => [file, fs.readFileSync(file, "utf8")]);
  // A file that a tool wrote in a few very long lines is not the source, and a line number in it helps nobody.
  const everything = read(targets.flatMap(list)), sources = everything.filter(([file, text]) => given.includes(file) || text.length < 5000 || text.length / text.split("\n").length < 500), built = everything.length - sources.length;
  const skipped = built ? ` ${built} built files were left out.` : "";
  if (!sources.length && targets.some((name) => fs.statSync(name).isDirectory())) return stop(`No style or page to read in ${targets.join(", ")}.${skipped}`);
  settings.typography = [...sources.map(([, text]) => text), ...["package.json", ...targets.map((name) => path.join(name, "package.json"))].filter((name) => fs.existsSync(name)).map((name) => fs.readFileSync(name, "utf8"))].some((text) => /@tailwindcss\/typography|[?&]plugins=[\w,-]*typography/.test(text));
  let found = sources.flatMap(([file, text]) => inspect(file, text, settings).map((item) => ({ file, ...item })));
  if (settings.rules?.["scrollbar-gutter"] === "on") {
    // One file alone does not show the whole page, so the rest of the project is read too.
    const gap = scrollbarGutter(sources);
    if (gap && (targets.some((name) => fs.statSync(name).isDirectory()) || scrollbarGutter(read(list("."))))) found.push(gap);
  }
  // A project with no color token has nothing to compare with, so that rule waits. The tokens can be in a file that was not given.
  const loose = found.filter((item) => item.rule === "loose-color").length, hasTokens = () => settings.tokens?.length || sources.some(([, text]) => TOKENS.test(text)) || read(list(".")).some(([, text]) => TOKENS.test(text));
  const waits = loose > 0 && !hasTokens();
  if (waits) found = found.filter((item) => item.rule !== "loose-color");
  for (const rule of Object.keys(RULES)) {
    const mine = found.filter((item) => item.rule === rule);
    if (!mine.length) continue;
    console.log(`\n${rule} (${mine.length}): ${RULES[rule]}.`);
    const shown = all ? mine : mine.slice(0, 20);
    for (const { file, line, shown: text } of shown) console.log(`  ${slash(file)}:${line}  ${text}`);
    if (mine.length > shown.length) console.log(`  and ${mine.length - shown.length} more. Use --all to see them.`);
  }
  if (waits) console.log(`\nThis project has no color tokens, so ${loose} colors written by hand were not counted.`);
  console.log(`\nFiles read: ${sources.length}. Problems: ${found.length}.${skipped}`);
  return found.length ? 1 : 0;
}

// The exit code is set, and not forced, so that a long list is written to the end.
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) process.exitCode = main(process.argv.slice(2));
