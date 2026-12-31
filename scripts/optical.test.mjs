// The optical adjustment example of the home page, measured in a real browser at a phone width and a desktop width, in both languages.
// Before, the title leaves one word alone on its last line. After, its lines are balanced and its letters keep the edge of the text.
// At 600 px the two cards stand side by side and are at their narrowest, so the row of icons must still fit.
// It needs Chrome or Chromium. Give its path with CHROME_PATH when it is not in a usual place.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

const CHROME = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((file) => file && fs.existsSync(file));
// Where bench-browser is installed, it gives the browser a turn and a CPU limit, and it can wait for a free place.
const LAUNCHER = path.join(os.homedir(), ".local/bin/bench-browser");
const [START, FIRST, LIMIT] = fs.existsSync(LAUNCHER) ? [LAUNCHER, [`--bench-program=${CHROME}`, "--bench-draw=software"], 240000] : [CHROME, [], 60000];
const PAGES = ["docs/index.html", "docs/pt-br/index.html"];
const WIDTHS = [390, 600, 1280];

// Runs in the page: the words of each title, grouped in lines by their height on the page.
const MEASURE = `(async () => {
  await document.fonts.ready;
  const cards = [...document.querySelectorAll(".optical .o-card")].map((card) => {
    const title = card.querySelector(".o-title"), text = card.querySelector("p");
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT), lines = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const match of node.data.matchAll(/\\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const box = range.getBoundingClientRect();
        const line = lines.find((one) => Math.abs(one.top - box.top) < box.height / 2);
        if (line) { line.words.push(match[0]); line.right = box.right; } else lines.push({ top: box.top, left: box.left, right: box.right, words: [match[0]] });
      }
    }
    const icons = [...card.querySelectorAll(".o-icons svg")].map((icon) => icon.getBoundingClientRect().right);
    return { lines: lines.map(({ words, left, right }) => ({ words, width: right - left })), titleLeft: lines[0]?.left, textLeft: text.getBoundingClientRect().left, iconsRight: Math.max(...icons), cardRight: card.getBoundingClientRect().right };
  });
  document.getElementById("croqui-out").textContent = JSON.stringify({ font: document.fonts.check("700 1em Outfit"), cards });
})();`;

function measure(page, width, folder) {
  const html = fs.readFileSync(page, "utf8")
    .replace("<head>", `<head><base href="${pathToFileURL(path.resolve(page)).href}">`)
    .replace("</body>", `<pre id="croqui-out"></pre><script>${MEASURE}</script></body>`);
  const file = path.join(folder, `${page.replace(/\W/g, "-")}-${width}.html`);
  fs.writeFileSync(file, html);
  const run = spawnSync(START, [...FIRST, "--headless", "--no-sandbox", "--disable-gpu", "--allow-file-access-from-files", `--user-data-dir=${path.join(folder, "profile")}`, `--window-size=${width},900`, "--virtual-time-budget=10000", "--dump-dom", pathToFileURL(file).href], { encoding: "utf8", timeout: LIMIT });
  const out = /<pre id="croqui-out">([^<]*)<\/pre>/.exec(run.stdout ?? "");
  assert.ok(out?.[1], `${page} at ${width} px: the browser gave no result: ${run.stderr}`);
  return JSON.parse(out[1].replace(/&quot;/g, '"').replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&"));
}

test("before, the title leaves one word alone; after, its lines are balanced on the edge of the text, and the icons fit", { skip: !CHROME && "no Chrome or Chromium; give its path with CHROME_PATH" }, () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "croqui-optical-"));
  try {
    for (const page of PAGES) for (const width of WIDTHS) {
      const where = `${page} at ${width} px`;
      const { font, cards } = measure(page, width, folder);
      assert.ok(font, `${where}: the title font did not load`);
      assert.equal(cards.length, 2, `${where}: two cards`);
      const [before, after] = cards;
      const words = (card) => card.lines.map((line) => line.words.join(" ")).join(" / ");
      assert.equal(before.lines.length, 2, `${where}: the first title has two lines: ${words(before)}`);
      assert.equal(before.lines[1].words.length, 1, `${where}: the first title leaves one word alone: ${words(before)}`);
      assert.equal(after.lines.length, 2, `${where}: the second title has two lines: ${words(after)}`);
      assert.ok(after.lines[1].words.length >= 2, `${where}: no word is alone on the last line of the second title: ${words(after)}`);
      const [short, long] = after.lines.map((line) => line.width).sort((a, b) => a - b);
      assert.ok(short / long >= 0.5, `${where}: the lines of the second title are near the same length: ${words(after)}`);
      for (const card of cards) {
        assert.ok(card.titleLeft >= card.textLeft - 1, `${where}: the title starts on the edge of the text, with nothing outside it`);
        assert.ok(card.iconsRight <= card.cardRight, `${where}: the row of icons fits in its card`);
      }
    }
  } finally { fs.rmSync(folder, { recursive: true, force: true }); }
});
