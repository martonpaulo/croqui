// The gate before a push: every check that CI runs, read from its workflow so that the list has one owner.
import { execSync } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

export const WORKFLOW = ".github/workflows/validate.yml";

/** The commands of the workflow's steps, in their order: each `run:` on one line. */
export const steps = (text) => [...text.matchAll(/^\s*(?:- )?run:\s*(\S.*?)\s*$/gm)].map(([, command]) => command);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const commands = steps(fs.readFileSync(WORKFLOW, "utf8"));
  if (!commands.length) { console.error(`gate: ${WORKFLOW} has no step to run`); process.exit(1); }
  for (const command of commands) {
    console.log(`gate: ${command}`);
    try { execSync(command, { stdio: "inherit" }); } catch { console.error(`gate: failed, ${command}`); process.exit(1); }
  }
  console.log(`gate: pass, ${commands.length} checks`);
}
