// The weekly check of the projects Croqui follows: one file holds the commits, and the shared script opens one issue per source that moved.
// The sources are local Git repositories and gh is a fake one, so nothing here reads or writes GitHub.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { SOURCES } from "./authors.mjs";

const PINS = JSON.parse(fs.readFileSync("upstreams.json", "utf8")).sources;

test("scripts/authors.mjs reads each commit from upstreams.json and has none of its own", () => {
  assert.doesNotMatch(fs.readFileSync("scripts/authors.mjs", "utf8"), /\b[0-9a-f]{40}\b/);
  for (const source of SOURCES) assert.equal(source.commit, PINS.find((pin) => pin.id === source.folder)?.commit, source.folder);
  assert.deepEqual(PINS.map((pin) => pin.id), ["emil-kowalski", "jakub-krehel", "diagram-design", "humanizer", "naming"]);
});

test("the workflow runs every Monday on GitHub's runners, and can write only issues", () => {
  const workflow = fs.readFileSync(".github/workflows/upstream-check.yml", "utf8");
  assert.match(workflow, /cron: "\d+ \d+ \* \* 1"/);
  assert.doesNotMatch(workflow, /runs-on: (?!ubuntu-latest)/);
  const granted = [...workflow.matchAll(/^\s+(contents|issues|pull-requests|actions|packages|pages|id-token|statuses|checks|deployments): (\w+)/gm)].map(([, scope, level]) => `${scope}: ${level}`);
  assert.deepEqual([...new Set(granted)].sort(), ["contents: read", "issues: write"]);
});

// A fake gh that keeps the issues of one repository in a file.
const FAKE_GH = `#!/usr/bin/env node
const fs = require("fs"), file = process.env.FAKE_GH_STATE, state = JSON.parse(fs.readFileSync(file, "utf8")), a = process.argv.slice(2);
const flag = (name) => a[a.indexOf(name) + 1], all = (name) => a.flatMap((value, i) => value === name ? [a[i + 1]] : []), input = () => fs.readFileSync(0, "utf8");
const find = () => state.issues.find((issue) => issue.number === Number(a[2]));
state.calls.push(a.slice(0, 2).join(" "));
if (a[0] === "issue" && a[1] === "list") process.stdout.write(JSON.stringify(state.issues.filter((issue) => issue.state === "open").map(({ number, title, body, labels }) => ({ number, title, body, labels: labels.map((name) => ({ name })) }))));
else if (a[0] === "label" && a[1] === "list") process.stdout.write(JSON.stringify(state.labels.map((name) => ({ name }))));
else if (a[0] === "issue" && a[1] === "create") state.issues.push({ number: state.issues.length + 1, state: "open", title: flag("--title"), body: input(), labels: all("--label") });
else if (a[0] === "issue" && a[1] === "edit") Object.assign(find(), { title: flag("--title"), body: input() });
else if (a[0] === "issue" && a[1] === "close") Object.assign(find(), { state: "closed", reason: flag("--reason") });
else { process.stderr.write("unexpected gh " + a.join(" ")); process.exit(1); }
fs.writeFileSync(file, JSON.stringify(state));
`;

test("a source that moved has exactly one issue, and a refused change is not reported again", () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "croqui-upstreams-")), upstream = path.join(folder, "upstream"), bin = path.join(folder, "bin");
  const stateFile = path.join(folder, "gh.json"), manifest = path.join(folder, "upstreams.json"), report = path.join(folder, "report.json");
  const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, FAKE_GH_STATE: stateFile, GIT_AUTHOR_NAME: "Test", GIT_AUTHOR_EMAIL: "test@example.invalid", GIT_COMMITTER_NAME: "Test", GIT_COMMITTER_EMAIL: "test@example.invalid" };
  const git = (...args) => { const run = spawnSync("git", ["-C", upstream, ...args], { env, encoding: "utf8" }); assert.equal(run.status, 0, run.stderr); return run.stdout.trim(); };
  const commit = (file, text) => { fs.mkdirSync(path.dirname(path.join(upstream, file)), { recursive: true }); fs.writeFileSync(path.join(upstream, file), text); git("add", "."); git("commit", "-q", "-m", `change ${file}`); return git("rev-parse", "HEAD"); };
  const pin = (fields) => fs.writeFileSync(manifest, JSON.stringify({ sources: [{ id: "sample", repo: `file://${upstream}`, ref: "refs/heads/main", upstreamPaths: ["skills/guide"], localPaths: ["plugin/skills"], patches: null, licence: "MIT", ...fields }] }));
  const week = () => {
    const check = spawnSync("python3", ["scripts/upstream_check.py", "check", "--manifest", manifest, "--output", report], { env, encoding: "utf8" });
    assert.equal(check.status, 0, check.stderr);
    const sync = spawnSync("python3", ["scripts/upstream_check.py", "sync", "--report", report, "--repo", "owner/croqui"], { env, encoding: "utf8" });
    assert.equal(sync.status, 0, sync.stderr);
    return { said: check.stdout, state: JSON.parse(fs.readFileSync(stateFile, "utf8")) };
  };
  try {
    fs.mkdirSync(bin); fs.writeFileSync(path.join(bin, "gh"), FAKE_GH, { mode: 0o755 });
    fs.writeFileSync(stateFile, JSON.stringify({ issues: [], calls: [], labels: ["type: maintenance", "priority: P3", "effort: XS", "effort: S"] }));
    fs.mkdirSync(upstream); git("init", "-q", "-b", "main");
    const first = commit("skills/guide/guide.md", "one");
    pin({ commit: first });

    // Nothing moved: no issue, and the run passes.
    let run = week();
    assert.match(run.said, /^unchanged {4}sample/m);
    assert.equal(run.state.issues.length, 0);

    // Only a file that is not copied moved: nothing to adopt, so nothing is asked.
    commit("README.md", "other");
    run = week();
    assert.match(run.said, /^unchanged {4}sample/m);
    assert.equal(run.state.issues.length, 0);

    // A copied guide moved: one issue, which names the copied paths and the commits.
    const moved = commit("skills/guide/guide.md", "two");
    run = week();
    assert.equal(run.state.issues.length, 1);
    const [issue] = run.state.issues;
    assert.match(issue.title, /^Upstream sample changed: 1 commit since/);
    assert.match(issue.body, /Upstream paths: `skills\/guide`/);
    assert.match(issue.body, /change skills\/guide\/guide\.md/);
    assert.deepEqual(issue.labels.filter((label) => !label.startsWith("effort: ")), ["type: maintenance", "priority: P3"]);

    // The next week: the same issue, never a second one, and no label is created.
    run = week();
    assert.equal(run.state.issues.length, 1);
    assert.ok(!run.state.calls.includes("label create"));

    // Refused: the review is recorded, the issue closes, and the next run does not report it again.
    pin({ commit: first, reviewed: moved });
    run = week();
    assert.equal(run.state.issues[0].state, "closed");
    assert.equal(run.state.issues[0].reason, "not planned");
    run = week();
    assert.equal(run.state.issues.length, 1);
    assert.equal(run.state.issues.filter((open) => open.state === "open").length, 0);
  } finally { fs.rmSync(folder, { recursive: true, force: true }); }
});
