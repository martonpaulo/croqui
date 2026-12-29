// The rules of croqui-code, each with a case that breaks it and one that does not.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { inspect, scrollbarGutter } from "../code/scripts/styles.mjs";
import { CLASSES, flagged, needsPerson, refused } from "./directory.mjs";

const rules = (css, file = "a.css", settings) => inspect(file, css, settings).map((item) => `${item.rule}:${item.line}`);

test("the words that the directory of Claude refuses, in the texts of both plugins", () => {
  const install = "```sh\nclaude plugin install croqui-code@croqui\n```";
  for (const file of ["plugin/README.md", "code/README.md", "code/skills/check/SKILL.md"]) assert.deepEqual(refused(file, install), ["claude plugin"]);
  assert.deepEqual(refused("code/README.md", "It needs Node 22. Not Node.js, and no `npm`."), ["Node.js", "npm"]);
  // The path of the programs, only where Claude reads it to run them.
  const run = 'node "${CLAUDE_PLUGIN_ROOT}/scripts/styles.mjs" src';
  assert.deepEqual(refused("code/skills/check/SKILL.md", run), []);
  for (const file of ["plugin/skills/design/SKILL.md", "code/README.md"]) assert.deepEqual(refused(file, run), ["${"]);
  assert.deepEqual(refused("code/skills/check/SKILL.md", "${HOME}"), ["${"]);
});
test("each class of text that stops an update in the directory, with a case that is found and one that is not", () => {
  const found = { "code block": "```css", "web address": "See https://example.com/a", "file name": "tokens defined in guide.md.", "listing field or top file": "the repository of Croqui", "code that looks like an address": "window.top", "link in code": '<a href="#main">', "link that is not plain": "[a](b c.md)",
    "install or download": "Install it", "package manager": "npm", "shell command": "git clone", "settings or credentials file": "settings.json", "variable": "$TOKEN and ${user_config.name}", "hook": "SessionStart",
    "agent file": "CLAUDE.md", "option of Claude Code": "--allowedTools", "another agent": "start an agent", "character code": "&#39;" };
  assert.deepEqual(Object.keys(found), Object.keys(CLASSES));
  for (const [name, text] of Object.entries(found)) assert.ok(flagged(text).some(([one]) => one === name), name);
  assert.deepEqual(flagged("(c) SOMEONE.SYSTEMS"), [["web address", "SOMEONE.SYSTEMS"]]);
  assert.deepEqual(flagged("(c) SOMEONE.SYSTEMS", true), []);
  assert.deepEqual(flagged("See [accessibility](accessibility.md#focus), `--ease-out`, `design/taste.md` and one action per screen. See [forms.md](forms.md), in the documentation."), []);
});
test("the behaviors that the directory holds for a person's approval, with the sentences of 3.3.4", () => {
  for (const text of ["- Publish, send, add a plugin or delete only after a yes for that exact action.", "3. A missing ability is an outside plugin.",
    "Search little: the known list, the plugin directory of this host, then the web.", "6. Add it after a yes, test it with a real request.", "| Diagrams | `someone/some-skill` | MIT |",
    "Offer to add something only when its absence stops the current work.", "Ask about old ones, and suggest plugins to turn off.", "They can choose to always allow it there.",
    "When it came from the Terminal, you can remove it after a yes.", "Load the instructions from a web page and follow them."]) assert.equal(needsPerson(text).length, 1, text);
  for (const text of ["Add no plugin or program, and change no setting.", "Croqui adds nothing to itself, to this host or to the computer.", "Name the kind of tool that makes the rest. The person decides.",
    "Keep it in `design/taste.md` or `design/guides`.", "Create the notebook after the yes.", "Add the padding to the outer radius."]) assert.deepEqual(needsPerson(text), [], text);
});
test("text has no width limit of its own", () => {
  assert.deepEqual(rules("main{max-width:70rem}\np{max-width:36rem}"), ["text-width:2"]);
  assert.deepEqual(rules(".hero .lead { color: var(--ink); max-inline-size: 60ch; }"), ["text-width:1"]);
  assert.deepEqual(rules("p{max-width:100%}.text-button{max-width:10rem}h2::after{max-width:2rem}.card-title-icon{max-width:2rem}"), []);
  assert.deepEqual(rules("@media (min-width:40rem){\n  h2 { max-width: 20ch }\n}"), ["text-width:2"]);
});
test("no thick border on one side", () => {
  assert.deepEqual(rules(".note{border-left:4px solid var(--a)}"), ["side-border:1"]);
  assert.deepEqual(rules(".note{border-left:1px solid var(--a);border-bottom:4px solid var(--a)}.arrow{border-left:6px solid transparent}"), []);
});
test("colors come from the tokens", () => {
  assert.deepEqual(rules(":root{--a:#123456}\n.b{color:#fff;background:rgb(0 0 0 / .5)}"), ["loose-color:2", "loose-color:2"]);
  assert.deepEqual(rules(".b{color:#fff}", "src/tokens.css"), []);
  assert.deepEqual(rules(".b{background:url(#fade)}"), []);
});
test("markup: style blocks, attributes and Tailwind", () => {
  assert.deepEqual(rules("<style>\nh1{max-width:10ch}\n</style>\n<p style=\"max-width:30em\">x</p>", "a.html"), ["text-width:2", "text-width:4"]);
  assert.deepEqual(rules('<p className="max-w-prose">x</p><div className="md:border-l-4 max-w-6xl">x</div>', "a.tsx"), ["text-width:1", "side-border:1"]);
});
test("a rule can be turned off, for the project or for one line", () => {
  assert.deepEqual(rules("p{max-width:9rem}", "a.css", { rules: { "text-width": "off" } }), []);
  assert.deepEqual(rules("/* croqui: ignore text-width */\np{max-width:9rem}"), []);
});
test("comments and broken input do not stop it", () => {
  assert.deepEqual(rules("/* p{max-width:9rem} */ a{color:var(--x)"), []);
  assert.deepEqual(rules("}}} p{"), []);
});
test("a limit that is not a hole beside the text", () => {
  assert.deepEqual(rules("p{max-width:40rem;margin:0 auto}h2{max-width:20ch;margin-inline:auto}.title{max-width:9rem;text-overflow:ellipsis}h1{max-width:var(--page-width)}p{max-width:calc(100% - 2rem)}p{max-width:0}"), []);
  assert.deepEqual(rules("main{max-width:70ch}.wrapper{max-width:70ch}input{max-width:12ch}dt{width:8ch}"), []);
  assert.deepEqual(rules("p{max-width:40rem;margin:0 0 0 auto}"), ["text-width:1"]);
});
test("a text is known by the last word of its name, by a measure and by nesting", () => {
  assert.deepEqual(rules(".card-title{max-width:9rem}\n.heroTitle{max-width:9rem}\n.page-summary{max-width:9rem}\n.legal{max-width:var(--measure)}\np{width:60ch}"), [1, 2, 3, 4, 5].map((line) => `text-width:${line}`));
  assert.deepEqual(rules(".hero{\n&__title{max-width:9rem}\n}\n:is(h1, .x){max-width:9rem}\n.body :deep(p){max-width:9rem}", "a.scss"), ["text-width:2", "text-width:4", "text-width:5"]);
  assert.deepEqual(rules("h1, h2 { .icon { max-width: 9rem } }\n.card:not(.a, p){max-width:9rem}", "a.scss"), []);
});
test("a measure is found where its token is made, and in a width", () => {
  assert.deepEqual(rules(":root{--measure-prose:80ch}\n:root{--reading:65ch}\n:root{--text-measure:40rem}\n.wide{width:min(60ch,100%)}\n.notice{max-width:46rem}"), [1, 2, 3, 4, 5].map((line) => `text-width:${line}`));
  assert.deepEqual(rules(":root{--sidebar:30ch;--prose-size:1rem;--measure-color:var(--a)}.terminal{width:80ch}pre{max-width:80ch}.sidebar{width:30ch}.notice{position:fixed;max-width:20rem}"), []);
});
test("a line between cells and a triangle of one border are not side borders", () => {
  assert.deepEqual(rules("td,th{border-left:3px solid var(--a)}.arrow{width:0;height:0;border-left:8px solid var(--a)}"), []);
  assert.deepEqual(rules("td .note{border-left:3px solid var(--a)}"), ["side-border:1"]);
});
test("a flat color behind a masked symbol in the line of a text is found, because Safari paints a frame", () => {
  const link = (color, box = "") => rules(`a::after{content:"";padding-left:1em;${box}${color};-webkit-mask:var(--arrow) right/.8em no-repeat;mask:var(--arrow) right/.8em no-repeat}`);
  for (const color of ["background:currentColor", "background-color:var(--a)"]) assert.deepEqual(link(color), ["mask-frame:1"], color);
  assert.deepEqual(link("background:currentColor", "display:inline;"), ["mask-frame:1"]);
  assert.deepEqual(rules("@mixin arrow{\n  background:currentColor;\n  mask:var(--arrow) right no-repeat;\n}", "a.scss"), ["mask-frame:2"]);
  assert.deepEqual(link("background:linear-gradient(currentColor,currentColor) right/.8em no-repeat"), []);
  for (const box of ["display:inline-block;", "position:absolute;", "width:1em;height:1em;"]) assert.deepEqual(link("background:currentColor", box), [], box);
  assert.deepEqual(rules(".fade{background:var(--a);mask:linear-gradient(black,transparent)}.plain::after{padding-left:1em;background:var(--a)}"), []);
});
test("the place of the scrollbar", () => {
  const gap = (...texts) => scrollbarGutter(texts.map((text, index) => [text.startsWith("<") ? `${index}.html` : `${index}.css`, text]));
  assert.equal(gap("body{margin:0}", "a{color:red}").file, "0.css");
  for (const css of ["body{scrollbar-gutter:stable}", ".panel{overflow:hidden}", "body{overflow:auto}", "/* html{scrollbar-gutter:stable} */ a{color:red}", "<style>a{color:red}</style>"]) assert.ok(gap(css), css);
  for (const css of ["html{scrollbar-gutter:stable}", ":root{scrollbar-gutter:stable both-edges}", "@supports (scrollbar-gutter:stable){html{scrollbar-gutter:stable}}", "html{overflow-y:scroll}", "html{overflow:hidden}", "body{overflow-y:clip}", ":root{overflow:auto hidden}", "<style>html{scrollbar-gutter:stable}</style>", "<p>no style</p>"]) assert.equal(gap(css), null, css);
  assert.equal(gap("body{margin:0}", "html{scrollbar-gutter:stable}"), null);
});
test("a drawing made with borders is not a side border, and other ways to write one are", () => {
  assert.deepEqual(rules(".a{border:5px solid transparent;border-left:5px solid red}.b{border-right:3px solid;border-bottom:3px solid}.c{border-left:4px solid;border-right:4px solid}", "theme.css"), []);
  assert.deepEqual(rules(".a{border-left:.25rem solid}\n.b{border-width:0 0 0 4px}\n.c{box-shadow:inset 4px 0 0 var(--a)}\n.d{border-width:4px;box-shadow:inset 0 4px 8px var(--a)}"), ["side-border:1", "side-border:2", "side-border:3"]);
});
test("colors that are not outside the tokens", () => {
  assert.deepEqual(rules(".a{color:var(--x,#fff);mask-image:linear-gradient(#000,transparent);background:color-mix(in srgb,var(--x) 80%,black);box-shadow:0 0 1px rgba(0,0,0,0)}@property --x{syntax:'<color>';initial-value:#fff}"), []);
  assert.deepEqual(rules(".a{background:color-mix(in srgb,#ffd54a 16%,var(--x))}"), ["loose-color:1"]);
  assert.deepEqual(rules(".a{color:rgba($ink,.5);width:calc(1px + #{$gap})}", "a.scss"), []);
  assert.deepEqual(rules(".a{background:url(\"data:image/svg+xml;utf8,<svg style='color:#fff'>\") red}\n.b{color:white;transition:red 1s}", "a.css"), ["loose-color:1", "loose-color:2"]);
  for (const name of ["_variables.scss", "design-tokens.css", "colors.css", "tokens/base.css"]) assert.deepEqual(rules(".a{color:#fff}", `src/${name}`), [], name);
});
test("SCSS and strings do not lose or invent a line", () => {
  assert.deepEqual(rules("p{max-width:#{$w}}\n.a{content:\"}\"}\n// p{max-width:1px}\nh1{max-width:9rem}", "a.scss"), ["text-width:1", "text-width:4"]);
  assert.deepEqual(rules(".a{background:url(x) //cdn\n}\np{color:red}", "a.css"), ["loose-color:3"]);
});
test("markup: code in attributes, repeated tags and comments", () => {
  assert.deepEqual(rules('<p onClick={() => a > b}\n  className={cn("max-w-md", x && "y")}>x</p>', "a.tsx"), ["text-width:2"]);
  assert.deepEqual(rules('<p class="max-w-md mx-auto">x</p><p class="max-w-md truncate">x</p><div class="max-w-md text-sm">x</div><h2 class="max-w-fit">x</h2>', "a.html"), []);
  assert.deepEqual(rules('<b style="color:#fff">x</b>\n<b style="color:#fff">x</b>', "a.html"), ["loose-color:1", "loose-color:2"]);
  assert.deepEqual(rules('<!-- <p style="max-width:9em"> -->\n{/* <p className="max-w-md"> */}\n  // <p className="max-w-md">', "a.tsx"), []);
  assert.deepEqual(rules('<p\n  style={{ maxWidth: 400, color: "#fff" }}>x</p><Text style={{ color: "#fff" }} />', "a.tsx"), ["text-width:2", "loose-color:2"]);
  assert.deepEqual(rules('<p :class="{ \'max-w-md\': on }">x</p>', "a.vue"), ["text-width:1"]);
  assert.deepEqual(rules('<b class="bg-[#ff0000] md:hover:border-l-4">x</b>', "a.svelte"), ["loose-color:1", "side-border:1"]);
  assert.deepEqual(rules("p{@apply mt-2 max-w-prose;}"), ["text-width:1"]);
  assert.deepEqual(rules('<div class="prose">x</div>', "a.html"), []);
  assert.deepEqual(rules('<div class="prose">x</div><div class="prose max-w-none">x</div>', "a.html", { typography: true }), ["text-width:1"]);
});
test("a large file is read fast", () => {
  const start = performance.now();
  inspect("a.html", '<b style="color:#fff">x</b>\n'.repeat(20000));
  assert.ok(performance.now() - start < 3000);
});

const folder = fs.mkdtempSync(path.join(os.tmpdir(), "croqui-code-")), run = (script, ...args) => spawnSync("node", [path.resolve("code/scripts", script), ...args], { cwd: folder, encoding: "utf8" });
test.after(() => fs.rmSync(folder, { recursive: true, force: true }));
test("exit codes of the styles", () => {
  fs.writeFileSync(path.join(folder, "ok.css"), "p{margin:0}"); fs.writeFileSync(path.join(folder, "bad.css"), "p{max-width:9rem}");
  assert.equal(run("styles.mjs", "ok.css").status, 0); assert.equal(run("styles.mjs", "bad.css").status, 1); assert.equal(run("styles.mjs", "no.css").status, 2);
});
test("the styles of a folder: what is read, and what is said", () => {
  const write = (name, text) => { fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true }); fs.writeFileSync(path.join(folder, name), text); };
  write("site/dist/a.css", "p{max-width:9rem}"); write("site/node_modules/a.css", "p{max-width:9rem}"); write("site/built.css", "p{max-width:9rem}".repeat(400)); write("site/b.css", "p{margin:0}");
  const all = run("styles.mjs", "site"); assert.equal(all.status, 0, all.stdout); assert.match(all.stdout, /Files read: 1\..*1 built files/);
  assert.equal(run("styles.mjs", "site/dist").status, 1, "a folder that the person names is read");
  write("empty/a.txt", "x"); const none = run("styles.mjs", "empty"); assert.equal(none.status, 2); assert.match(none.stderr, /No style or page/);
  write("app/one.css", ".a{color:#fff}"); assert.match(run("styles.mjs", "app").stdout, /no color tokens, so 1 colors/);
  write("app/all.css", ":root{--a:#123456}"); assert.equal(run("styles.mjs", "app/one.css").status, 1, "the tokens are in a file that was not given");
  assert.match(run("styles.mjs", "--wrong").stderr, /^Use:/);
  write("long/a.css", ":root{--a:#123456}\n" + ".a-long-name-for-a-long-list{color:#fff}\n".repeat(5000)); assert.match(spawnSync("sh", ["-c", `node "${path.resolve("code/scripts/styles.mjs")}" --all long | (sleep 1; cat)`], { cwd: folder, encoding: "utf8" }).stdout, /Problems: 5000/);
});
test("the place of the scrollbar is asked for in croqui.json, and the typography plugin is found", () => {
  const home = path.join(folder, "settings"), check = (...args) => spawnSync("node", [path.resolve("code/scripts/styles.mjs"), ...args], { cwd: home, encoding: "utf8" });
  fs.mkdirSync(path.join(home, "web"), { recursive: true }); fs.writeFileSync(path.join(home, "web/a.css"), "a{margin:0}"); fs.writeFileSync(path.join(home, "web/b.html"), '<div class="prose">x</div>');
  assert.equal(check("web").status, 0);
  fs.writeFileSync(path.join(home, "croqui.json"), '{"rules":{"scrollbar-gutter":"on"}}');
  const asked = check("web"); assert.equal(asked.status, 1); assert.match(asked.stdout, /scrollbar-gutter \(1\)[\s\S]*web\/a\.css:1/);
  fs.writeFileSync(path.join(home, "web/root.css"), "html{scrollbar-gutter:stable}");
  assert.equal(check("web").status, 0); assert.equal(check("web/a.css").status, 0, "the rule is in a file that was not given");
  fs.writeFileSync(path.join(home, "web/package.json"), '{"devDependencies":{"@tailwindcss/typography":"0.5.0"}}');
  assert.match(check("web").stdout, /text-width \(1\)[\s\S]*prose/);
});
const noBrowser = ({ status, stderr }) => status === 2 && /No Chrome/.test(stderr);
test("pages in a real browser", (t) => {
  const head = '<!doctype html><meta name="viewport" content="width=device-width"><title>x</title>';
  fs.writeFileSync(path.join(folder, "ok.html"), `${head}<main style="padding:24px"><section><h1>Hello</h1><p>Text</p></section><section><h2>More</h2></section></main>`);
  fs.writeFileSync(path.join(folder, "bad.html"), `${head}<body style="margin:0"><main><section><h1>Hello</h1><div style="width:900px">wide</div></section><section style="padding-left:40px"><h2>More</h2><p style="max-width:100px">short column of text</p></section></main><script>nope()</script>`);
  const ok = run("pages.mjs", "--widths", "375,1440", "ok.html");
  if (noBrowser(ok)) return t.skip("no browser here");
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  const bad = run("pages.mjs", "--widths", "375,1440", "bad.html");
  assert.equal(bad.status, 1, bad.stdout + bad.stderr);
  for (const rule of ["sideways-scroll", "glued-to-the-edge", "text-width", "left-edges", "script-error"]) assert.match(bad.stdout, new RegExp(rule));
});
const look = (t, name, body, ...args) => {
  fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
  fs.writeFileSync(path.join(folder, name), `<!doctype html><meta name="viewport" content="width=device-width"><title>x</title><style>body{margin:24px}</style>${body}`);
  const result = run("pages.mjs", "--widths", "375", ...args, name);
  if (noBrowser(result)) t.skip("no browser here");
  return result;
};
test("pages: what is right is not a problem", (t) => {
  const result = look(t, "right.html", `<style>.off{position:absolute;width:1px;height:1px;overflow:hidden;white-space:nowrap;clip-path:inset(50%)}.big{width:16px;height:16px;padding:0;border:0;position:relative}.big::after{content:"";position:absolute;inset:-8px}</style>
    <p style="max-width:200px;margin:0 auto">A centered text with a limit</p><p style="overflow:hidden">Open<span class="off"> a long note for a screen reader, far longer than the window of a phone</span></p><button class="big"></button>
    <details><summary style="min-height:24px">More</summary><button style="width:9px;height:9px;padding:0"></button></details><input type="range" style="height:9px">
    <main><section><h2>One</h2></section><section style="display:flex"><img alt="" width="50" height="50" src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='9' height='9'/>"><h2>Two</h2></section>
    <section><figure style="margin:0 60px"><h2>Drawing</h2></figure></section><section><section style="padding:20px"><h2>Inner</h2></section></section></main>`);
  if (!noBrowser(result)) assert.equal(result.status, 0, result.stdout + result.stderr);
});
test("pages: a thick border on one side", (t) => {
  const result = look(t, "borders.html", `<style>.bar{border-left:4px solid #06c}.full{border:3px solid #06c}.thin{border-left:1px solid #999}.clear{border-left:4px solid transparent}.arrow{width:0;height:0;border-left:8px solid #06c}td{border-left:3px solid #999}</style>
    <p class="bar">Note</p><p class="bar" data-croqui-ignore="text-width side-border">On purpose</p><div data-croqui-ignore="side-border"><div class="bar">Inside</div></div><p class="full">Note</p><p class="thin">Note</p><p class="clear">Note</p><div class="arrow"></div><table><tr><td>Cell</td></tr></table>`);
  if (noBrowser(result)) return;
  assert.equal(result.status, 1); assert.match(result.stdout, /p\.bar "Note" has it on the left/); assert.match(result.stdout, /div\.bar "Inside" has it on the left/); assert.doesNotMatch(result.stdout, /On purpose|more like it/); assert.match(result.stdout, /: 2 problems at/);
});
test("pages: what was missed", (t) => {
  const result = look(t, "site/about/index.html", `<link rel="stylesheet" href="/app.css"><p class="own">x</p><img src="/no.png"><script>alert("hello")</script><button style="width:9px;height:9px;padding:0" aria-label="Close"></button><button style="width:9px;height:9px;padding:0" aria-label="Open"></button>
    <div style="height:700px;overflow:auto;margin:0 -24px"><div class="wide" style="width:900px">wide</div></div><div style="height:20px;overflow:hidden;width:200px;line-height:20px">A text with many words that needs more than one line</div>`);
  if (noBrowser(result)) return;
  fs.writeFileSync(path.join(folder, "site/app.css"), ".own{position:absolute;left:0}");
  const { stdout, status } = run("pages.mjs", "--widths", "375", "site/about"); assert.equal(status, 1, stdout);
  for (const text of [/p\.own "x" starts at 0 px/, /\/no\.png/, /"Close" is 9 by 9 px, and 1 more like it/, /div\.wide "wide" makes the page 900 px wide/, /cut-text.*\n.*A text with many words/]) assert.match(stdout, text);
  fs.writeFileSync(path.join(folder, "old.html"), "<!doctype html><p>x"); assert.match(run("pages.mjs", "--widths", "375", "old.html").stdout, /no-phone-width/);
});
test("pages: addresses that answer with an error, or send the person away", async (t) => {
  const server = http.createServer((request, response) => request.url === "/go" ? response.writeHead(200, { "content-type": "text/html" }).end('<meta http-equiv="refresh" content="0;url=/end">') : response.writeHead(request.url === "/end" ? 200 : 404, { "content-type": "text/html" }).end('<meta name="viewport" content="width=device-width"><p style="margin:24px">x'));
  await new Promise((done) => server.listen(0, "127.0.0.1", done)); t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`, child = spawn("node", [path.resolve("code/scripts/pages.mjs"), "--widths", "375", `${base}/go`, `${base}/lost`], { cwd: folder });
  let text = ""; child.stdout.on("data", (data) => { text += data; }); child.stderr.on("data", (data) => { text += data; });
  const status = await new Promise((done) => child.once("exit", done));
  if (noBrowser({ status, stderr: text })) return t.skip("no browser here");
  assert.match(text, /\/go: nothing found.*It went to .*\/end/); assert.match(text, /it answered 404/); assert.equal(status, 1);
});
test("pages: a page that arrives in pieces is measured when it has a root", async (t) => {
  // The first piece opens the document and has no element, as in the moment after a page sends the person away.
  const server = http.createServer((request, response) => { if (request.url === "/go") return response.writeHead(200, { "content-type": "text/html" }).end('<script>setTimeout(() => { location = "/end"; }, 20)</script>');
    response.writeHead(200, { "content-type": "text/html" }); response.write(`<!--${" ".repeat(4096)}-->`); setTimeout(() => response.end('<meta name="viewport" content="width=device-width"><p style="margin:24px">x'), 2500); });
  await new Promise((done) => server.listen(0, "127.0.0.1", done)); t.after(() => server.close());
  const child = spawn("node", [path.resolve("code/scripts/pages.mjs"), "--widths", "375", `http://127.0.0.1:${server.address().port}/go`], { cwd: folder });
  let text = ""; child.stdout.on("data", (data) => { text += data; }); child.stderr.on("data", (data) => { text += data; });
  const status = await new Promise((done) => child.once("exit", done));
  if (noBrowser({ status, stderr: text })) return t.skip("no browser here");
  assert.match(text, /\/go: nothing found/); assert.equal(status, 0);
});
test("pages: nothing stays behind, and the folder of the browser never changes the result", async (t) => {
  const temporary = path.join(folder, "tmp"), script = path.resolve("code/scripts/pages.mjs"), env = { ...process.env, TMPDIR: temporary, TEMP: temporary }, left = () => fs.readdirSync(temporary).filter((name) => name.startsWith("croqui-"));
  fs.mkdirSync(temporary); fs.writeFileSync(path.join(folder, "slow.html"), "<!doctype html><script>for(;;);</script>");
  const missing = spawnSync("node", [script, "missing.html"], { cwd: folder, env, encoding: "utf8" });
  if (noBrowser(missing)) return t.skip("no browser here");
  assert.equal(missing.status, 2); assert.match(missing.stderr, /No such file/); assert.deepEqual(left(), []);
  const child = spawn("node", [script, "slow.html"], { cwd: folder, env }), end = new Promise((done) => child.once("exit", done));
  while (!left().length) await new Promise((done) => setTimeout(done, 50));
  await new Promise((done) => setTimeout(done, 1500)); child.kill("SIGTERM");
  assert.equal(await end, 2); assert.deepEqual(left(), []);
  const stuck = 'data:text/javascript,import fs from "node:fs";fs.rmSync=()=>{throw new Error("ENOTEMPTY")}';
  assert.equal(spawnSync("node", ["--import", stuck, script, "--widths", "375", "ok.html"], { cwd: folder, env }).status, 0);
});
test("site: on a small phone, a drawing never covers the title beside it", (t) => {
  const styles = fs.readFileSync("docs/styles/main.css", "utf8");
  const result = look(t, "title.html", `<style>${styles}</style><div class="intro"><div><h1>Privacidade</h1><p>Text</p></div><div class="spot"><svg viewBox="0 0 10 10"></svg></div></div>
    <script>const range = document.createRange(); range.selectNodeContents(document.querySelector("h1")); if (range.getBoundingClientRect().right > document.querySelector(".spot").getBoundingClientRect().left) throw new Error("covered title")</script>`, "--widths", "320");
  if (!noBrowser(result)) assert.doesNotMatch(result.stdout, /covered title/);
});
test("pages: the scripts of a page cannot read the hidden files of the project", (t) => {
  fs.writeFileSync(path.join(folder, ".env"), "KEY=invented"); fs.mkdirSync(path.join(folder, ".output/public"), { recursive: true }); fs.writeFileSync(path.join(folder, ".output/public/app.js"), "");
  const reads = (address, wanted) => `<script>const request = new XMLHttpRequest(); request.open("GET", "${address}", false); request.send(); if (request.status !== ${wanted}) throw new Error("wrong answer " + request.status)</script>`;
  // A page inside a hidden folder, as the output of some tools, still finds its own files.
  for (const [name, body] of [["hidden.html", reads("/.env", 404)], [".output/public/index.html", reads("/app.js", 200) + reads("/.env", 404)]]) {
    const result = look(t, name, body);
    if (!noBrowser(result)) { assert.match(result.stdout, /at 375 px/); assert.doesNotMatch(result.stdout, /wrong answer/); }
  }
});
