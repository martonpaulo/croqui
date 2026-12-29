// Every version that the directory answered: the check gives the same answer, with the same first reason, and finds each file that the directory named.
// It reads the versions from Git, so it needs the whole history.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { RECORD, filesOf, review } from "./directory.mjs";

for (const [folder, entries] of Object.entries(RECORD)) for (const [at, { version, commit, answer, reason, files = [] }] of entries.entries()) {
  if (answer === "none") continue;
  test(`${folder} ${version} at ${commit}: ${answer}${reason ? `, ${reason}` : ""}`, () => {
    const before = entries.slice(0, at).findLast((entry) => entry.answer === "accepted")?.commit;
    const found = review(folder, filesOf(folder, commit), before && filesOf(folder, before));
    assert.equal(found[0]?.reason, reason, JSON.stringify(found[0]));
    for (const file of files) assert.ok(found.some((one) => one.reason === reason && one.file === file), `${file} is not found`);
  });
}

test("a release that the directory would refuse does not move its branch", () => {
  const run = (...args) => spawnSync("node", ["scripts/release.mjs", ...args], { encoding: "utf8" });
  const refused = run("croqui", "4.2.0", "--push");
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /would refuse croqui--v4\.2\.0\. The branch directory did not move/);
  assert.match(run("croqui", "9.9.9", "--push").stderr, /no tag/);
  assert.match(run("other", "1.0.0").stderr, /^Use:/);
});
