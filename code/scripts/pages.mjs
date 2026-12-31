#!/usr/bin/env node
// Opens pages in the Chrome of this computer, with no window, and measures them at several widths. It writes only the pictures of --shots and sends no report. Each page loads as in any visit.
//   node pages.mjs [--widths 320,375,768,1440,2500] [--shots folder] [--chrome path] <address, HTML file or folder> ...
// exit 0: nothing found, 1: something found, 2: the check did not run
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const RULES = {
  "page-error": "the address did not give the page",
  "no-phone-width": "the page ignores the width of a phone, and is shown very small. Add <meta name=\"viewport\" content=\"width=device-width\">",
  "sideways-scroll": "the page is wider than the window",
  "cut-text": "a part of the text is hidden",
  "glued-to-the-edge": "the text starts less than 8 px from the edge of the window",
  "text-width": "the text has a limit of its own, and leaves a hole beside it",
  "side-border": "a thick border on one side only. Use a soft surface, an icon with a word, or space",
  "small-target": "less than 24 px wide or high, and hard to touch",
  "left-edges": "the sections do not start at the same place",
  "missing-picture": "the picture did not open",
  "script-error": "a script of the page failed",
};
const USE = "Use: node pages.mjs [--widths 375,1440] [--shots folder] [--chrome path] <address, HTML file or folder> ...";
const stop = (message) => { console.error(message); process.exit(2); };
let values, targets;
try { ({ values, positionals: targets } = parseArgs({ allowPositionals: true, options: { widths: { type: "string", default: "320,375,768,1440,2500" }, shots: { type: "string" }, chrome: { type: "string" } } })); } catch (error) { stop(`${error.message}\n${USE}`); }
const widths = values.widths.split(",").map(Number);
if (!targets.length || !widths.every((width) => width >= 200)) stop(USE);
if (typeof WebSocket === "undefined") stop("This check needs Node 22 or newer.");
if (values.chrome && !fs.existsSync(values.chrome)) stop(`No browser at ${values.chrome}`);
const windows = [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean).flatMap((folder) => ["Google/Chrome", "Microsoft/Edge", "BraveSoftware/Brave-Browser", "Chromium"].map((name) => `${folder}/${name}/Application/${{ "Google/Chrome": "chrome", "Microsoft/Edge": "msedge", "Chromium": "chrome" }[name] ?? "brave"}.exe`));
const CHROME = [values.chrome, process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "/Applications/Chromium.app/Contents/MacOS/Chromium",
  ...["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "brave-browser"].map((name) => `/usr/bin/${name}`), "/snap/bin/chromium", ...windows].find((file) => file && fs.existsSync(file));
if (!CHROME) stop("No Chrome, Edge, Brave or Chromium was found. Give its path with --chrome.");

// Runs inside the page: go down to the end and back, so that what waits for the scroll is there.
async function settle() {
  const wait = (time) => new Promise((done) => setTimeout(done, time));
  // A page that just arrived, or that another page led to, can still have no element.
  for (let turns = 0; !document.body && turns < 200; turns++) await wait(50);
  for (let y = 0, steps = 0; y < document.documentElement.scrollHeight && steps < 40; y += innerHeight, steps++) { scrollTo({ top: y, behavior: "instant" }); await wait(50); }
  scrollTo({ top: 0, behavior: "instant" });
  await Promise.race([document.fonts.ready, wait(5000)]);
  await wait(500);
}

// Runs inside the page. Each result is [rule, element, its words, detail].
function measure(asked) {
  const went = location.href, status = performance.getEntriesByType("navigation")[0]?.responseStatus;
  if (status >= 400) return JSON.stringify({ went, out: [["page-error", "", "", `it answered ${status}`]] });
  const out = [], root = document.documentElement, width = root.clientWidth, all = [...document.body.querySelectorAll("*")];
  const seen = (node) => { const box = node.getBoundingClientRect(); return box.width > 1 && box.height > 1 && box.bottom + scrollY > 0 && node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !node.closest("[aria-hidden=true]"); };
  const name = (node) => `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}${typeof node.className === "string" && node.className.trim() ? `.${node.className.trim().split(/\s+/)[0]}` : ""}`;
  const words = (node) => { const text = (node.textContent.trim() || node.getAttribute("aria-label") || node.alt || node.title || node.placeholder || node.name || (node.currentSrc ?? "").split("/").at(-1)).replace(/\s+/g, " "); return text ? `"${text.slice(0, 40)}"` : ""; };
  // An app often scrolls a box as large as the window, and not the page. That box counts as the page.
  const large = (node) => node.clientWidth >= width * 0.9 && node.clientHeight >= innerHeight * 0.6;
  const scrolls = (node) => /auto|scroll/.test(getComputedStyle(node).overflowX) && node.scrollWidth > node.clientWidth + 1;
  const shell = [root, ...all.filter((node) => large(node) && seen(node) && scrolls(node))].find((node) => node.scrollWidth > node.clientWidth + 1);
  const inside = (node, test) => { for (let up = node.parentElement; up && up !== document.body && up !== shell; up = up.parentElement) if (test(up)) return true; return false; };
  if (width > asked + 1) out.push(["no-phone-width", "", "", `it is drawn for ${width} px`]);
  if (shell) {
    const wide = all.filter((node) => node.getBoundingClientRect().right > width + 1 && seen(node) && !inside(node, (up) => getComputedStyle(up).overflowX !== "visible")), end = Math.max(...wide.map((node) => node.getBoundingClientRect().right));
    const cause = wide.findLast((node) => node.getBoundingClientRect().right >= end - 1);
    out.push(["sideways-scroll", cause ? name(cause) : "", cause ? words(cause) : "", `makes the page ${shell.scrollWidth} px wide`]);
  }
  // An element can show a mistake on purpose: data-croqui-ignore="side-border" names the rules that skip that element, and only it.
  const say = (node, rule, detail) => { if (!node.getAttribute("data-croqui-ignore")?.split(/\s+/).includes(rule)) out.push([rule, name(node), words(node), detail]); };
  const own = (node) => [...node.childNodes].filter((child) => child.nodeType === 3 && child.textContent.trim());
  for (const node of all) {
    const parts = own(node);
    if (!parts.length || ["SCRIPT", "STYLE", "NOSCRIPT", "OPTION", "TEXTAREA"].includes(node.tagName) || !seen(node)) continue;
    // Only its own words: a note for screen readers inside it can be hidden far away.
    const boxes = parts.map((part) => { const range = document.createRange(); range.selectNodeContents(part); return range.getBoundingClientRect(); }).filter((one) => one.width);
    if (!boxes.length) continue;
    const ink = { left: Math.min(...boxes.map((one) => one.left)), right: Math.max(...boxes.map((one) => one.right)), bottom: Math.max(...boxes.map((one) => one.bottom)) };
    const style = getComputedStyle(node), box = node.getBoundingClientRect(), parent = node.parentElement, around = getComputedStyle(parent);
    let frame = node; while (getComputedStyle(frame).display === "inline" && frame.parentElement) frame = frame.parentElement;
    const cut = getComputedStyle(frame), edge = frame.getBoundingClientRect(), hides = (value) => value === "hidden" || value === "clip";
    const line = parseFloat(cut.lineHeight) || parseFloat(cut.fontSize) * 1.2;
    const lost = !shell && ink.right > width + 1 && ink.left >= 0 && ink.left < width && !inside(node, (up) => getComputedStyle(up).overflowX !== "visible" && !large(up));
    if (lost || (edge.width > 1 && edge.height > 1 && ((hides(cut.overflowX) && cut.textOverflow !== "ellipsis" && (ink.right > edge.right + 1 || ink.left < edge.left - 1)) || (hides(cut.overflowY) && cut.webkitLineClamp === "none" && ink.bottom > edge.bottom + line / 2)))) say(node, "cut-text", "");
    if (box.left >= 0 && ink.left >= 0 && ink.left < 8 && !node.closest("pre,code,table") && !inside(node, scrolls)) say(node, "glued-to-the-edge", `starts at ${Math.round(ink.left)} px`);
    const start = parent.getBoundingClientRect().left + parent.clientLeft + parseFloat(around.paddingLeft), room = parent.clientWidth - parseFloat(around.paddingLeft) - parseFloat(around.paddingRight), before = box.left - start, after = room - before - box.width;
    if (/^(P|H[1-6]|LI|BLOCKQUOTE|DT|DD|FIGCAPTION)$/.test(node.tagName) && !/^(none|100%|calc\(100% - .*)$/.test(style.maxWidth) && around.display === "block" && ["static", "relative"].includes(style.position) && style.float === "none" && style.textOverflow !== "ellipsis" && box.width < room - 16 && Math.abs(before - after) > 2) say(node, "text-width", `uses ${Math.round(box.width)} of ${Math.round(room)} px`);
  }
  for (const node of all) {
    // A box with no width is a triangle, and a line between the cells of a table separates them.
    if (!node.clientWidth || node.matches("table,tr,td,th") || !seen(node)) continue;
    const style = getComputedStyle(node), thick = ["Top", "Right", "Bottom", "Left"].filter((side) => parseFloat(style[`border${side}Width`]) >= 3 && !/^(transparent|rgba\(.*, 0\))$/.test(style[`border${side}Color`]));
    if (thick.length === 1 && /Left|Right/.test(thick[0])) say(node, "side-border", `has it on the ${thick[0].toLowerCase()}`);
  }
  for (const node of document.querySelectorAll("button,[role=button],input:not([type=hidden],[type=range]),select,summary")) {
    const box = node.getBoundingClientRect();
    if ((box.width >= 24 && box.height >= 24) || !seen(node) || node.closest("label") || node.labels?.length) continue;
    // A larger area can be drawn with ::before or ::after.
    if (["::before", "::after"].some((part) => { const area = getComputedStyle(node, part); return area.content !== "none" && area.position === "absolute" && parseFloat(area.width) >= 24 && parseFloat(area.height) >= 24; })) continue;
    say(node, "small-target", `is ${Math.round(box.width)} by ${Math.round(box.height)} px`);
  }
  const sections = [...document.querySelectorAll("main section")].filter((part) => !part.parentElement.closest("section") && seen(part)).map((part) => ({ part, box: part.getBoundingClientRect(), title: [...part.querySelectorAll("h1:not(figure *),h2:not(figure *)")].find((title) => title.closest("section") === part) }));
  const starts = [];
  for (const { part, box, title } of sections) {
    // Sections side by side start at different places because they must.
    if (!title || !seen(title) || getComputedStyle(title).textAlign === "center" || sections.some((other) => other.part !== part && other.box.top < box.bottom - 1 && other.box.bottom > box.top + 1)) continue;
    // With a picture before the title, the picture is the start.
    const left = Math.round(Math.min(title.getBoundingClientRect().left, ...[...part.querySelectorAll("img,picture,video,svg,h3,p,ul,ol")].filter((node) => seen(node) && node.getBoundingClientRect().width < width - 1 && node.getBoundingClientRect().left >= 0).map((node) => node.getBoundingClientRect().left)));
    if (!starts.some((one) => Math.abs(one.left - left) <= 2)) starts.push({ left, text: words(title) });
  }
  if (starts.length > 1) out.push(["left-edges", "", "", starts.map(({ left, text }) => `${text} at ${left} px`).join(", ")]);
  for (const node of document.images) if (node.currentSrc && node.complete && !node.naturalWidth && node.checkVisibility()) out.push(["missing-picture", "", node.currentSrc.replace(location.origin, "").slice(0, 120), ""]);
  return JSON.stringify({ went, out });
}

const TYPES = { ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2" };
const servers = [];
async function address(target) {
  if (/^https?:\/\//.test(target)) return target;
  let full = path.resolve(target);
  if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, "index.html");
  if (!fs.existsSync(full)) throw new Error(`No such file: ${target}. An address needs http:// at the start.`);
  // A file needs its neighbors, so the folder is served on this computer only, while the check runs.
  const root = process.cwd(), isFile = (file) => fs.existsSync(file) && fs.statSync(file).isFile();
  if (path.relative(root, full).startsWith("..") || path.isAbsolute(path.relative(root, full))) throw new Error(`${target} is outside this folder. Run the check from the root of the project.`);
  // "/app.css" in dist/about/index.html means dist/app.css: each folder of the page, from the outside, can be the root of the site.
  const roots = path.relative(root, path.dirname(full)).split(path.sep).reduce((list, part) => part ? [...list, path.join(list.at(-1), part)] : list, [root]);
  // A script of the page could read a hidden file, such as .env. Only the hidden folders that hold the page itself are open.
  const own = path.relative(root, path.dirname(full)).split(path.sep), hidden = (file) => path.relative(root, file).split(path.sep).some((part, index) => part.startsWith(".") && part !== own[index]);
  const server = http.createServer((request, response) => {
    let name = "";
    try { name = decodeURIComponent(new URL(request.url, "http://x").pathname); } catch { response.writeHead(400).end(); return; }
    const file = roots.map((folder) => path.join(folder, name)).filter((one) => one.startsWith(root)).flatMap((one) => [one, path.join(one, "index.html")]).find((one) => isFile(one) && !hidden(one));
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream" }).end(fs.readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}/${path.relative(root, full).split(path.sep).map(encodeURIComponent).join("/")}`;
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "croqui-"));
// Where the bench-browser launcher is installed, it gives the browser a turn and a CPU limit. Most computers have no such file, and the browser starts by itself.
const LAUNCHER = path.join(os.homedir(), ".local/bin/bench-browser"), launcher = fs.existsSync(LAUNCHER);
const START = launcher ? 180 : 30; // seconds; the launcher can wait for a free place
// The browser of a person asks for updates and lists when it starts. This one stays quiet.
const browser = spawn(launcher ? LAUNCHER : CHROME, [...(launcher ? [`--bench-program=${CHROME}`] : []), "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--use-mock-keychain", "--password-store=basic", "--hide-scrollbars", "--mute-audio", ...(process.env.CI || process.getuid?.() === 0 ? ["--no-sandbox"] : []), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const gone = new Promise((done) => { browser.once("exit", done); browser.once("error", done); }), wait = (time) => new Promise((done) => setTimeout(done, time));
let quit = () => browser.kill();
// The browser ends its own child processes when it is asked to close. A temporary folder that stays never changes the result.
const close = async () => {
  for (const server of servers) server.close();
  quit();
  if (await Promise.race([gone, wait(5000).then(() => "late")]) === "late") { browser.kill("SIGKILL"); await Promise.race([gone, wait(2000)]); }
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* the system cleans its temporary folder */ }
};
// The last lines are written before the program ends.
const finish = async (code) => { await close(); process.stdout.write("", () => process.exit(code)); };
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(signal, () => finish(2));

async function connect() {
  const socketAddress = await new Promise((done, fail) => {
    let text = "";
    const late = setTimeout(() => fail(new Error(`The browser did not answer in ${START} seconds.`)), START * 1000);
    browser.stderr.on("data", (data) => { text += data; const match = /ws:\/\/\S+/.exec(text); if (match) { clearTimeout(late); done(match[0]); } });
    gone.then(() => fail(new Error(`The browser closed before it opened a page: ${CHROME}`)));
  });
  const socket = new WebSocket(socketAddress), waiting = new Map(), listeners = new Set();
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error("No connection to the browser.")); });
  socket.onclose = () => { for (const { fail } of waiting.values()) fail(new Error("The browser closed before the end of the check.")); };
  socket.onmessage = ({ data }) => { const message = JSON.parse(data); if (!message.id) { for (const listen of listeners) listen(message); return; } const one = waiting.get(message.id); waiting.delete(message.id); if (message.error) one?.fail(new Error(message.error.message)); else one?.done(message.result); };
  let id = 0;
  const send = (method, params = {}, sessionId) => new Promise((done, fail) => {
    const mine = ++id, late = setTimeout(() => { waiting.delete(mine); fail(new Error("The page did not answer in 30 seconds.")); }, 30000), end = (then) => (value) => { clearTimeout(late); then(value); };
    waiting.set(mine, { done: end(done), fail: end(fail) });
    socket.send(JSON.stringify({ id: mine, method, params, sessionId }));
  });
  return { send, listeners };
}

/** Opens one address at one width, and gives what the page has wrong there. */
async function look({ send, listeners }, target, url, width) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" }), { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }), errors = [];
  let loaded;
  const ready = new Promise((done) => { loaded = done; }), listen = ({ sessionId: from, method, params }) => {
    if (from !== sessionId) return;
    if (method === "Runtime.exceptionThrown") errors.push((params.exceptionDetails.exception?.description ?? params.exceptionDetails.text).split("\n")[0]);
    if (method === "Page.loadEventFired") loaded();
    // A page that asks "Are you sure?" waits for an answer, and nobody is there.
    if (method === "Page.javascriptDialogOpening") send("Page.handleJavaScriptDialog", { accept: true }, sessionId).catch(() => {});
  };
  listeners.add(listen);
  await send("Page.enable", {}, sessionId); await send("Runtime.enable", {}, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 }, sessionId);
  const opened = await send("Page.navigate", { url }, sessionId);
  if (opened.errorText) throw new Error(`${target} did not open: ${opened.errorText}${/REFUSED/.test(opened.errorText) ? ". Is its server running?" : ""}`);
  await Promise.race([ready, wait(15000)]);
  const run = async (expression) => {
    // A page that sends the person to another address stops the measure, so it starts again there.
    for (let times = 0; ; times++) try {
      const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true }, sessionId);
      if (exceptionDetails) throw new Error(`${target} could not be measured: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
      return result.value;
    } catch (error) { if (times >= 5 || !/navigated|context/i.test(error.message)) throw error; await wait(1000); }
  };
  const { went, out } = JSON.parse(await run(`(${settle})().then(() => (${measure})(${width}))`));
  if (values.shots) { const { data } = await send("Page.captureScreenshot", { captureBeyondViewport: true, format: "png" }, sessionId); fs.writeFileSync(path.join(values.shots, `${target.replace(/^https?:\/\//, "").replace(/[^\w.-]+/g, "-")}-${width}.png`), Buffer.from(data, "base64")); }
  listeners.delete(listen); await send("Target.closeTarget", { targetId });
  return { went, out: [...out, ...errors.map((text) => ["script-error", "", text, ""])] };
}

let total = 0;
try {
  const page = await connect();
  quit = () => page.send("Browser.close").catch(() => browser.kill());
  if (values.shots) fs.mkdirSync(values.shots, { recursive: true });
  for (const target of targets) {
    // The same element in many places is one problem, and one line.
    const url = await address(target), results = new Map();
    let last = url;
    for (const width of widths) {
      const { went, out } = await look(page, target, url, width);
      last = went;
      for (const [rule, who, words, detail] of out) {
        const key = who ? `${rule} ${who}` : `${rule} ${words}`, one = results.get(key) ?? { rule, shown: [who, words, detail].filter(Boolean).join(" "), words: new Set(), widths: new Set() };
        one.words.add(words); one.widths.add(width); results.set(key, one);
      }
    }
    const plain = (one) => one.replace(/[#?].*$/, "").replace(/(index\.html)?\/?$/, "").replace(/\/$/, "");
    console.log(`\n${target}: ${results.size ? `${results.size} ${results.size === 1 ? "problem" : "problems"}` : "nothing found"} at ${widths.join(", ")} px${plain(last) === plain(url) || (url !== target && last.startsWith(new URL(url).origin)) ? "" : `. It went to ${last}`}`);
    for (const [rule, meaning] of Object.entries(RULES)) {
      const mine = [...results.values()].filter((one) => one.rule === rule);
      if (mine.length) console.log(`  ${rule}: ${meaning}.`);
      for (const { shown, words, widths: where } of mine) console.log(`    ${shown}${words.size > 1 ? `, and ${words.size - 1} more like it` : ""}  (at ${[...where].join(", ")} px)`);
    }
    total += results.size;
  }
  await finish(total ? 1 : 0);
} catch (error) { console.error(error.message); await finish(2); }
