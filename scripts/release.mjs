// Moves the branch that the directory of Claude reads, only for a version that passes the review. No other command moves it.
//   node scripts/release.mjs <croqui|croqui-code> <version>          checks, and says what it would push
//   node scripts/release.mjs <croqui|croqui-code> <version> --push   checks, and pushes the branch: it publishes, so it needs the yes of the owner for that version
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { filesOf, reviewed } from "./directory.mjs";

const PLUGINS = { croqui: { folder: "plugin", branch: "directory" }, "croqui-code": { folder: "code", branch: "directory-code" } };
const [name, version, flag] = process.argv.slice(2), plugin = PLUGINS[name];
const stop = (text) => { throw new Error(text); };
process.on("uncaughtException", (error) => { console.error(error.message); process.exit(1); });
const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const holds = (...args) => { try { git(...args); return true; } catch { return false; } };
if (!plugin || !/^\d+\.\d+\.\d+$/.test(version ?? "") || (flag && flag !== "--push")) stop("Use: node scripts/release.mjs <croqui|croqui-code> <version> [--push]");

const { folder, branch } = plugin, tag = `${name}--v${version}`;
if (!holds("rev-parse", "--verify", `refs/tags/${tag}`)) stop(`There is no tag ${tag}.`);
const commit = git("rev-parse", `${tag}^{commit}`);
git("fetch", "--quiet", "origin");
if (!holds("merge-base", "--is-ancestor", commit, "origin/main")) stop(`${tag} is not on main.`);
const inside = JSON.parse(git("show", `${commit}:${folder}/.claude-plugin/plugin.json`)).version;
if (inside !== version) stop(`${tag} holds version ${inside}.`);
if (holds("rev-parse", "--verify", `origin/${branch}`) && !holds("merge-base", "--is-ancestor", `origin/${branch}`, commit)) stop(`${tag} is older than the branch ${branch}, or beside it.`);
const found = reviewed(folder, commit);
if (found.length) stop([`The directory would refuse ${tag}. The branch ${branch} did not move.`, ...found.map(({ reason, file, piece }) => `${folder}/${file}: ${reason}. ${piece}`)].join("\n"));
// The official validator reads files, so it gets the folder as it is in the tag.
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "croqui-release-"));
try {
  for (const [file, content] of filesOf(folder, commit)) { const target = path.join(temporary, file); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, content); }
  const official = spawnSync("claude", ["plugin", "validate", temporary, "--strict", "--profile", "directory"], { encoding: "utf8" });
  if (official.status !== 0) stop(`The official validator does not pass ${tag}. The branch ${branch} did not move.\n${official.error?.message ?? official.stdout + official.stderr}`);
} finally { fs.rmSync(temporary, { recursive: true, force: true }); }
const shared = git("ls-remote", "origin", `refs/tags/${tag}^{}`).startsWith(commit);
if (flag !== "--push") console.log(`${tag} (${commit.slice(0, 7)}) passes both checks. Next: ${shared ? `validate martonpaulo/croqui@${tag} in the portal, and then, with the yes of the owner, run this again with --push` : `git push origin ${tag}, which publishes nothing in the directory`}.`);
else if (!shared) stop(`${tag} is not on GitHub, so the portal could not validate it. Push the tag first. The branch ${branch} did not move.`);
else { git("push", "origin", `${commit}:refs/heads/${branch}`); console.log(`${tag} is on the branch ${branch}. Add the answer of the directory to scripts/directory.json.`); }
