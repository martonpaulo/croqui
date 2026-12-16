#!/usr/bin/env node
// Opens pages in the Chrome of this computer, with no window, and measures them at several widths. It changes nothing and sends nothing.
//   node pages.mjs [--widths 320,375,768,1440,2500] [--shots folder] [--chrome path] <address or HTML file> ...
// exit 0: nothing found, 1: something found, 2: wrong use, or no browser
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const { values, positionals: targets } = parseArgs({ allowPositionals: true, options: { widths: { type: "string", default: "320,375,768,1440,2500" }, shots: { type: "string" }, chrome: { type: "string" } } });
const widths = values.widths.split(",").map(Number), stop = (message) => { console.error(message); process.exit(2); };
if (!targets.length || !widths.every((width) => width >= 200)) stop("Use: node pages.mjs [--widths 375,1440] [--shots folder] <address or HTML file> ...");
if (typeof WebSocket === "undefined") stop("This check needs Node 22 or newer.");
const CHROME = [values.chrome, process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((file) => file && fs.existsSync(file));
if (!CHROME) stop("No Chrome, Edge, Brave or Chromium was found. Give its path with --chrome.");

// Runs inside the page.
function measure() {
  const out = [], seen = (node) => { const box = node.getBoundingClientRect(), style = getComputedStyle(node); return box.width > 1 && box.height > 1 && style.visibility !== "hidden" && style.opacity !== "0" && !node.closest("[aria-hidden=true]"); };
  const name = (node) => `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}${typeof node.className === "string" && node.className ? `.${node.className.trim().split(/\s+/)[0]}` : ""}`;
  const words = (node) => `"${node.textContent.trim().replace(/\s+/g, " ").slice(0, 40)}"`, width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > width + 1) {
    const wide = [...document.body.querySelectorAll("*")].filter((node) => seen(node) && node.getBoundingClientRect().right > width + 1);
    out.push(["sideways-scroll", `the page is ${document.documentElement.scrollWidth} px wide${wide.length ? `, because of ${name(wide.at(-1))}` : ""}`]);
  }
  const own = (node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim());
  const texts = [...document.body.querySelectorAll("*")].filter((node) => own(node) && seen(node) && !["SCRIPT", "STYLE", "NOSCRIPT", "OPTION"].includes(node.tagName));
  for (const node of texts) {
    const style = getComputedStyle(node), box = node.getBoundingClientRect(), parent = node.parentElement, around = getComputedStyle(parent);
    if (["hidden", "clip"].includes(style.overflowX) && node.scrollWidth > node.clientWidth + 1 && style.textOverflow !== "ellipsis") out.push(["cut-text", `${name(node)} ${words(node)}`]);
    const range = document.createRange(); range.selectNodeContents(node); const ink = range.getBoundingClientRect();
    if (ink.width && box.left >= 0 && ink.left >= 0 && ink.left < 8 && !node.closest("pre,code,table")) out.push(["glued-to-the-edge", `${name(node)} ${words(node)} is ${Math.round(ink.left)} px from the edge`]);
    const inside = parent.clientWidth - parseFloat(around.paddingLeft) - parseFloat(around.paddingRight);
    if (/^(P|H[1-6]|LI|BLOCKQUOTE)$/.test(node.tagName) && !["none", "100%"].includes(style.maxWidth) && around.display === "block" && box.width < inside - 16) out.push(["text-width", `${name(node)} ${words(node)} uses ${Math.round(box.width)} of ${Math.round(inside)} px`]);
  }
  for (const node of document.querySelectorAll("button,[role=button],input:not([type=hidden]),select,summary")) { const box = node.getBoundingClientRect(); if (seen(node) && (box.width < 24 || box.height < 24) && !node.closest("label") && !document.querySelector(`label[for="${CSS.escape(node.id || "-")}"]`)) out.push(["small-target", `${name(node)} ${words(node)} is ${Math.round(box.width)} by ${Math.round(box.height)} px`]); }
  const starts = new Map();
  const sections = [...document.querySelectorAll("main section")].filter((part) => !part.parentElement.closest("section"));
  for (const part of sections.map((section) => section.querySelector("h1,h2")).filter(Boolean)) if (seen(part) && getComputedStyle(part).textAlign !== "center") { const left = Math.round(part.getBoundingClientRect().left); if (![...starts.keys()].some((other) => Math.abs(other - left) <= 2)) starts.set(left, words(part)); else starts.set([...starts.keys()].find((other) => Math.abs(other - left) <= 2), words(part)); }
  if (starts.size > 1) out.push(["left-edges", `sections start at different places: ${[...starts].map(([left, text]) => `${left} px (${text})`).join(", ")}`]);
  for (const node of document.images) if (node.complete && !node.naturalWidth && seen(node)) out.push(["missing-picture", node.getAttribute("src").slice(0, 80)]);
  return JSON.stringify(out);
}

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
const servers = [];
async function address(target) {
  if (/^https?:/.test(target)) return target;
  if (!fs.existsSync(target)) stop(`No such file: ${target}`);
  // A file needs its neighbors, so the folder is served on this computer only, while the check runs.
  const root = process.cwd(), full = path.resolve(target);
  if (!full.startsWith(root + path.sep)) stop(`${target} is outside this folder. Run the check from the root of the project.`);
  const server = http.createServer((request, response) => {
    let file = path.join(root, decodeURIComponent(new URL(request.url, "http://x").pathname));
    if (file !== root && !file.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(fs.readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}/${path.relative(root, full).split(path.sep).map(encodeURIComponent).join("/")}`;
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "croqui-"));
const browser = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--mute-audio", ...(process.env.CI ? ["--no-sandbox"] : []), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const gone = new Promise((done) => browser.once("exit", done)), wait = (time) => new Promise((done) => setTimeout(done, time));
let quit = () => browser.kill();
// The browser ends its own child processes when it is asked to close. A temporary folder that stays never changes the result.
const close = async () => {
  for (const server of servers) server.close();
  quit();
  if (await Promise.race([gone, wait(5000).then(() => "late")]) === "late") { browser.kill("SIGKILL"); await Promise.race([gone, wait(2000)]); }
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* the system cleans its temporary folder */ }
};
let total = 0;
try {
  const socketAddress = await new Promise((done, fail) => { let text = ""; const late = setTimeout(() => fail(new Error("The browser did not answer in 30 seconds.")), 30000); browser.stderr.on("data", (data) => { text += data; const match = /ws:\/\/\S+/.exec(text); if (match) { clearTimeout(late); done(match[0]); } }); browser.once("exit", () => fail(new Error("The browser closed before it opened a page."))); });
  const socket = new WebSocket(socketAddress), waiting = new Map(), listeners = new Set();
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error("No connection to the browser.")); });
  socket.onmessage = ({ data }) => { const message = JSON.parse(data); if (message.id) { const { done, fail } = waiting.get(message.id); waiting.delete(message.id); message.error ? fail(new Error(message.error.message)) : done(message.result); } else for (const listen of listeners) listen(message); };
  let id = 0;
  const send = (method, params = {}, sessionId) => new Promise((done, fail) => { waiting.set(++id, { done, fail }); socket.send(JSON.stringify({ id, method, params, sessionId })); });
  quit = () => send("Browser.close").catch(() => browser.kill());
  if (values.shots) fs.mkdirSync(values.shots, { recursive: true });
  for (const target of targets) {
    const url = await address(target), results = new Map();
    for (const width of widths) {
      const { targetId } = await send("Target.createTarget", { url: "about:blank" }), { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }), errors = [];
      const listen = (message) => { if (message.sessionId !== sessionId) return; if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails.exception?.description?.split("\n")[0] ?? message.params.exceptionDetails.text); if (message.method === "Page.loadEventFired") loaded(); };
      let loaded; const ready = new Promise((done) => { loaded = done; });
      listeners.add(listen);
      await send("Page.enable", {}, sessionId); await send("Runtime.enable", {}, sessionId);
      await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 }, sessionId);
      const opened = await send("Page.navigate", { url }, sessionId);
      if (opened.errorText) throw new Error(`${target} did not open: ${opened.errorText}`);
      await Promise.race([ready, new Promise((done) => setTimeout(done, 15000))]);
      await send("Runtime.evaluate", { expression: "document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,500)))", awaitPromise: true }, sessionId);
      const { result } = await send("Runtime.evaluate", { expression: `(${measure})()` }, sessionId);
      for (const [rule, text] of [...JSON.parse(result.value), ...errors.map((text) => ["script-error", text])]) { const key = `${rule}  ${text}`.replace(/\d+ px wide/, "wider than the window").replace(/uses \d+ of \d+ px/, "does not fill its column").replace(/(different places): .*/, "$1"); results.set(key, [...(results.get(key) ?? []), width]); }
      if (values.shots) { const { data } = await send("Page.captureScreenshot", { captureBeyondViewport: true, format: "png" }, sessionId); fs.writeFileSync(path.join(values.shots, `${target.replace(/^https?:\/\//, "").replace(/[^\w.-]+/g, "-")}-${width}.png`), Buffer.from(data, "base64")); }
      listeners.delete(listen); await send("Target.closeTarget", { targetId });
    }
    console.log(`\n${target}: ${results.size ? `${results.size} problems` : "nothing found"} at ${widths.join(", ")} px`);
    for (const [text, where] of results) console.log(`  ${text}  (at ${[...new Set(where)].join(", ")})`);
    total += results.size;
  }
} catch (error) { console.error(error.message); await close(); process.exit(2); }
await close();
process.exit(total ? 1 : 0);
