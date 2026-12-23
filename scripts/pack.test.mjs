// Each host is packed and checked alone: node --test --test-name-pattern openai scripts/pack.test.mjs
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { unscoped } from "./hosts.mjs";
import { pack } from "./pack.mjs";

const temporary = (t) => { const folder = fs.mkdtempSync(path.join(os.tmpdir(), "croqui-pack-")); t.after(() => fs.rmSync(folder, { recursive: true, force: true })); return folder; };
const tree = (folder) => fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
  .map((entry) => path.relative(folder, path.join(entry.parentPath, entry.name))).sort();
const core = JSON.parse(fs.readFileSync("plugin/.claude-plugin/plugin.json", "utf8"));

/** Packs one host, checks what is true for all of them, and gives back its manifest and its files. */
function packed(t, host, extra = []) {
  const { folder, zip } = pack(host, temporary(t)), files = tree(folder), manifest = JSON.parse(fs.readFileSync(path.join(folder, "plugin.json"), "utf8"));
  assert.deepEqual(files, ["LICENSE", "NOTICE.md", "assets/icon.png", "plugin.json", ...extra, ...tree("plugin/skills").map((file) => `skills/${file}`)].sort());
  for (const file of tree("plugin/skills")) assert.ok(fs.readFileSync(path.join("plugin/skills", file)).equals(fs.readFileSync(path.join(folder, "skills", file))), `${file} differs from the core`);
  const inside = execFileSync("unzip", ["-Z1", zip], { encoding: "utf8" }).split("\n").filter((name) => name && !name.endsWith("/")).sort();
  assert.deepEqual(inside, files, "the ZIP has the files of the folder, with the manifest at its root");
  assert.equal(manifest.version, core.version);
  assert.doesNotMatch(JSON.stringify(manifest), /Claude|Anthropic/, "the listing is about this host");
  return { folder, manifest };
}

// https://developers.openai.com/plugins/deploy/submission#listing-metadata, read on 2026-12-23.
test("openai: the package has the listing that the directory asks for", (t) => {
  const { folder, manifest } = packed(t, "openai"), { interface: listing, publication } = manifest.extensions["com.openai"];
  assert.equal(manifest.$schema, "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json");
  assert.ok(manifest.keywords.length <= 25);
  const short = (text, most) => assert.ok(text.trim() && text.length <= most, `"${text}" has ${text.length} characters, and the limit is ${most}`);
  short(listing.displayName, 30);
  short(listing.developerName, 80);
  for (const text of [listing.shortDescription, ...Object.values(publication.translations).map((one) => one.subtitle)]) short(text, 30);
  for (const text of [listing.longDescription, ...Object.values(publication.translations).map((one) => one.description)]) short(text, 4000);
  assert.ok(listing.defaultPrompt.length <= 3);
  for (const prompt of listing.defaultPrompt) short(prompt, 128);
  for (const key of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) assert.match(listing[key], /^https:\/\//);
  for (const key of ["logo", "composerIcon"]) assert.ok(fs.existsSync(path.join(folder, listing[key])), `${key} is not in the package`);
});

// https://antigravity.google/docs/build-plugins/, the list before publishing, read on 2026-12-23.
test("antigravity: the package has the listing that the Marketplace asks for", (t) => {
  const { folder, manifest } = packed(t, "antigravity", ["README.md"]);
  assert.equal(manifest.$schema, "https://antigravity.google/schemas/v1/plugin.json");
  for (const key of ["name", "displayName", "description", "version", "logo", "suggestedPrompts", "author"]) assert.ok(manifest[key], `${key} is missing`);
  assert.ok(manifest.description.length >= 120 && manifest.description.length <= 160, `the description has ${manifest.description.length} characters, and 120 to 160 fit`);
  assert.ok(manifest.suggestedPrompts.length <= 3);
  assert.ok(fs.existsSync(path.join(folder, manifest.logo)), "the logo is not in the package");
});

test("a skill names one host only after its scope", () => {
  for (const text of ["Claude draws it well.", "Do not copy it to Claude's memory.", "Look in Anthropic's directory.", "It works in the Code tab of the app.", "| Share a page | an Artifact, private |",
    "Ask Codex first.", "Open it in ChatGPT.", "Antigravity can do it.", "Claude is good, and in Claude, it works.", "In Codex, use an Artifact."]) assert.equal(unscoped(text).length, 1, text);
  // The scope ends with its sentence, and a line break does not end a sentence.
  assert.deepEqual(unscoped("In Claude, open the Code tab. Then ask Claude."), ["Then ask Claude."]);
  assert.deepEqual(unscoped("In Claude, say that it works\nin the Code tab of the app."), []);
  assert.deepEqual(unscoped("| Share a page | in Claude, an Artifact | a file |\n- The directory of this host (in Claude, Anthropic's).\n- `someone/claude-drawing-skill`, [a guide](https://claude.ai/x)"), []);
});

test("a new package replaces the old one", (t) => {
  const out = temporary(t), { folder } = pack("openai", out);
  fs.writeFileSync(path.join(folder, "skills/old.md"), "old");
  pack("openai", out);
  assert.ok(!fs.existsSync(path.join(folder, "skills/old.md")));
});

test("an unknown host, and an adapter that repeats the core, are refused", (t) => {
  const hosts = temporary(t);
  fs.mkdirSync(path.join(hosts, "other"));
  fs.writeFileSync(path.join(hosts, "other/plugin.json"), '{"version":"1.0.0"}');
  assert.throws(() => pack("nowhere", hosts, hosts), /Unknown host "nowhere"\. Choose one: other/);
  assert.throws(() => pack(undefined, hosts, hosts), /Unknown host/);
  assert.throws(() => pack("other", hosts, hosts), /repeats what the core decides: version/);
});
