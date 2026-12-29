// The check of the pose sheet guide, run in a real browser: the example of the guide passes, and one broken copy for each rule is refused.
// It needs Chrome or Chromium. Give its path with CHROME_PATH when it is not in a usual place.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const GUIDE = fs.readFileSync("plugin/skills/design/references/pose-sheet.md", "utf8");
const block = (language) => new RegExp("```" + language + "\\n([\\s\\S]*?)```").exec(GUIDE)[1];
const CHROME = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((file) => file && fs.existsSync(file));

// The example of the guide, with a second pose that jumps.
const good = block("svg").replace("</svg>", `<symbol id="ana-jumping" viewBox="0 0 220 300" data-jump="">
  <title>Ana jumps</title>
  <g transform="translate(110 250)"><use href="#ana-torso"/><g transform="translate(19 -54) rotate(-150)"><use href="#ana-arm-near"/></g></g>
</symbol>
<use href="#ana-jumping" x="220" width="220" height="300"/>
<view id="ana-view-jumping" viewBox="220 0 220 300"/>
</svg>`).replace('viewBox="0 0 220 300" style=', 'viewBox="0 0 440 300" style=');
const broken = (from, to) => { assert.ok(good.includes(from), from); return good.replace(from, to); };
const CASES = {
  good: [good, null],
  // Only the second pose holds the bread, and the first one passes without it.
  extra: [good.replace("</defs>", '  <g id="ana-bread" data-extra=""><path class="o" fill="var(--coat)" d="M-8 0H8V8H-8Z"/></g>\n</defs>').replace(/(ana-jumping"[\s\S]*?<use href="#ana-torso"\/>)/, '$1<use href="#ana-bread" transform="translate(0 -20)"/>'), null],
  // A pose without a part passes only when an extra one takes its place.
  instead: [good.replace("</defs>", '  <g id="ana-arm-bent" data-extra="ana-arm-near"><path class="o" fill="var(--coat)" d="M-8 0H8V20H-8Z"/></g>\n</defs>').replace(/(ana-jumping"[\s\S]*?)<use href="#ana-arm-near"\/>/, '$1<use href="#ana-arm-bent"/>'), null],
  notInstead: [good.replace("</defs>", '  <g id="ana-hat" data-extra=""><path class="o" fill="var(--coat)" d="M-8 0H8V20H-8Z"/></g>\n</defs>').replace(/(ana-jumping"[\s\S]*?)<use href="#ana-arm-near"\/>/, '$1<use href="#ana-hat"/>'), /ana-jumping has no ana-arm-near/],
  xml: [good.replace("</svg>", ""), /not valid XML/],
  width: [broken("stroke-width:3", "stroke-width:4"), /line width 4/],
  color: [broken('fill="var(--coat)"', 'fill="#00ff00"'), /color #00ff00/],
  scale: [broken("rotate(115)", "rotate(115) scale(1.2)"), /scale, skew or matrix/],
  missing: [broken('<g transform="translate(110 284)">\n    <use href="#ana-torso"/>', '<g transform="translate(110 284)">'), /ana-waving has no ana-torso/],
  shape: [broken('<use href="#ana-torso"/>', '<use href="#ana-torso"/><circle r="4"/>'), /draws a circle/],
  cell: [broken("translate(110 284)", "translate(215 284)"), /ana-waving leaves its cell/],
  ground: [broken("translate(110 284)", "translate(110 270)"), /ana-waving leaves the ground line/],
  id: [broken('id="ana-view-waving"', 'id="ana-waving"'), /id ana-waving repeats/],
  nothing: [broken('<use href="#ana-arm-near"/>', '<use href="#ana-tail"/>'), /#ana-tail, which does not exist/],
  sheetTitle: [broken("<title>Ana, an invented example</title>", ""), /sheet has no title/],
  poseTitle: [broken("<title>Ana waves, happy</title>", ""), /ana-waving has no title/],
  script: [broken("<defs>", "<script>alert(1)</script><defs>"), /script, a picture or a filter/],
  picture: [broken("<defs>", '<image href="#ana-torso"/><defs>'), /script, a picture or a filter/],
  filter: [broken("<defs>", '<defs><filter id="ana-blur"/>'), /script, a picture or a filter/],
  address: [broken('<use href="#ana-arm-near"/>', '<use href="https://example.com/arm.svg#arm"/>'), /outside address/],
  size: [broken('data-max-bytes="20000"', 'data-max-bytes="200"'), /bytes, and the limit is 200/],
};

test("the pose sheet check refuses each broken sheet and passes the good one", { skip: !CHROME && "no Chrome or Chromium; give its path with CHROME_PATH" }, () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "croqui-poses-"));
  try {
    const sheets = JSON.stringify(Object.fromEntries(Object.entries(CASES).map(([name, [text]]) => [name, text]))).replace(/</g, "\\u003c");
    fs.writeFileSync(path.join(folder, "check.html"), `<!doctype html><meta charset="utf-8"><body><pre id="out"></pre><script>${block("js")}
const sheets = ${sheets}, results = {};
for (const name in sheets) results[name] = checkSheet(sheets[name]);
document.getElementById("out").textContent = JSON.stringify(results);</script>`);
    const run = spawnSync(CHROME, ["--headless", "--no-sandbox", "--disable-gpu", `--user-data-dir=${path.join(folder, "profile")}`, "--virtual-time-budget=10000", "--dump-dom", `file://${path.join(folder, "check.html")}`], { encoding: "utf8", timeout: 60000 });
    const out = /<pre id="out">([^<]*)<\/pre>/.exec(run.stdout ?? "");
    assert.ok(out?.[1], `the browser gave no result: ${run.stderr}`);
    const results = JSON.parse(out[1].replace(/&quot;/g, '"').replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&"));
    for (const [name, [, expected]] of Object.entries(CASES)) {
      if (expected) assert.ok(results[name].some((problem) => expected.test(problem)), `${name}: ${JSON.stringify(results[name])}`);
      else assert.deepEqual(results[name], [], name);
    }
  } finally { fs.rmSync(folder, { recursive: true, force: true }); }
});
