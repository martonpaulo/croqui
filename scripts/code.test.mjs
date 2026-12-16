// The rules of croqui-code, each with a case that breaks it and one that does not.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { inspect } from "../code/scripts/styles.mjs";

const rules = (css, file = "a.css", settings) => inspect(file, css, settings).map((item) => `${item.rule}:${item.line}`);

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

const folder = fs.mkdtempSync(path.join(os.tmpdir(), "croqui-code-")), run = (script, ...args) => spawnSync("node", [path.resolve("code/scripts", script), ...args], { cwd: folder, encoding: "utf8" });
test.after(() => fs.rmSync(folder, { recursive: true, force: true }));
test("exit codes of the styles", () => {
  fs.writeFileSync(path.join(folder, "ok.css"), "p{margin:0}"); fs.writeFileSync(path.join(folder, "bad.css"), "p{max-width:9rem}");
  assert.equal(run("styles.mjs", "ok.css").status, 0); assert.equal(run("styles.mjs", "bad.css").status, 1); assert.equal(run("styles.mjs", "no.css").status, 2);
});
test("pages in a real browser", (t) => {
  const head = '<!doctype html><meta name="viewport" content="width=device-width"><title>x</title>';
  fs.writeFileSync(path.join(folder, "ok.html"), `${head}<main style="padding:24px"><section><h1>Hello</h1><p>Text</p></section><section><h2>More</h2></section></main>`);
  fs.writeFileSync(path.join(folder, "bad.html"), `${head}<body style="margin:0"><main><section><h1>Hello</h1><div style="width:900px">wide</div></section><section style="padding-left:40px"><h2>More</h2><p style="max-width:100px">short column of text</p></section></main><script>nope()</script>`);
  const ok = run("pages.mjs", "--widths", "375,1440", "ok.html");
  if (ok.status === 2 && /No Chrome/.test(ok.stderr)) return t.skip("no browser here");
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  const bad = run("pages.mjs", "--widths", "375,1440", "bad.html");
  assert.equal(bad.status, 1, bad.stdout + bad.stderr);
  for (const rule of ["sideways-scroll", "glued-to-the-edge", "text-width", "left-edges", "script-error"]) assert.match(bad.stdout, new RegExp(rule));
});
