// Joins the core, plugin/, with one adapter, hosts/<host>/, in a package for the catalog of that host.
// node scripts/pack.mjs openai writes .scratch/packages/openai/croqui/ and the ZIP of that folder.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.join(ROOT, "plugin"), HOSTS = path.join(ROOT, "hosts");
// What the core decides for every host. An adapter that repeats one of these could differ from it one day.
const IDENTITY = ["name", "version", "author", "homepage", "repository", "license", "keywords"];

export function pack(host, out, hosts = HOSTS) {
  const known = fs.readdirSync(hosts, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  if (!known.includes(host)) throw new Error(`Unknown host "${host ?? ""}". Choose one: ${known.join(", ")}`);
  const adapter = JSON.parse(fs.readFileSync(path.join(hosts, host, "plugin.json"), "utf8"));
  const repeated = IDENTITY.filter((key) => key in adapter);
  if (repeated.length) throw new Error(`hosts/${host}/plugin.json repeats what the core decides: ${repeated.join(", ")}`);
  const core = JSON.parse(fs.readFileSync(path.join(CORE, ".claude-plugin/plugin.json"), "utf8"));

  const folder = path.join(out, core.name), zip = `${core.name}-${host}-${core.version}.zip`;
  fs.rmSync(folder, { recursive: true, force: true });
  fs.rmSync(path.join(out, zip), { force: true });
  fs.cpSync(path.join(hosts, host), folder, { recursive: true });
  for (const name of ["skills", "LICENSE", "NOTICE.md"]) fs.cpSync(path.join(CORE, name), path.join(folder, name), { recursive: true });
  fs.mkdirSync(path.join(folder, "assets"), { recursive: true });
  fs.copyFileSync(path.join(CORE, ".claude-plugin/icon.png"), path.join(folder, "assets/icon.png"));
  const { $schema, ...listing } = adapter;
  fs.writeFileSync(path.join(folder, "plugin.json"), `${JSON.stringify({ $schema, ...Object.fromEntries(IDENTITY.map((key) => [key, core[key]])), ...listing }, null, 2)}\n`);
  // The manifest stays at the root of the ZIP, where the hosts look for it.
  execFileSync("zip", ["-X", "-q", "-r", path.join("..", zip), ".", "-x", "*.DS_Store"], { cwd: folder });
  return { folder, zip: path.join(out, zip) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const host = process.argv[2];
  try { console.log(pack(host, path.join(ROOT, ".scratch/packages", host ?? "")).zip); } catch (error) { console.error(error.message); process.exit(1); }
}
