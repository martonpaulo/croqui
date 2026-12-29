import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Words that the automatic filter of the directory of Claude reads as a command or a settings file, in any text of a plugin.
const WORDS = /\b(?:npm|npx|pnpm|yarn|brew|curl|wget|sudo)\b|claude plugin|(?:CLAUDE|AGENTS|SKILL)\.md\b|settings\.json|\.mcp\.json|\$\{|\$[A-Z]{2,}|&#?\w+;|window\.top|Node\.js|\b(?:set|export|source|eval|exec|chmod|rm|cp|mv) `?-\w/g;
// A skill of croqui-code finds its programs only with this variable, and the checklist of the directory asks for it:
// https://claude.com/docs/plugins/pre-submission-checklist#review-what-the-plugin-runs-and-connects-to
const ROOT = /\$\{CLAUDE_PLUGIN_ROOT\}/g;

export const refused = (file, text) => [...(/^code\/skills\//.test(file) ? text.replace(ROOT, "") : text).matchAll(WORDS)].map(([word]) => word);

// The directory refuses, with «Needs a person's approval» and no file name, a plugin that has Claude or the person add another plugin, takes its
// instructions from outside, runs a little-known package or changes the computer. These are the sentences that say so. A sentence that forbids it passes.
// A wording can escape them: read a change of a guide with the policy open, https://support.claude.com/articles/13145358-anthropic-software-directory-policy
const OTHER = String.raw`(?:plugins?|packages?|extensions?|connectors?|skills?|programs?|marketplaces?)`;
const BEHAVIORS = [
  new RegExp(String.raw`\b(?:add|install|get|download|set up|enable|try|recommend|suggest|search for|look for|find|turn (?:on|off))\b[^|]*\b${OTHER}\b`, "i"),
  new RegExp(String.raw`\b${OTHER}\b[^|]*\b(?:enters?|directory|is worth (?:adding|installing))\b`, "i"),
  /\b(?:add|install|remove|uninstall|enable) (?:it|them|something)\b[^|]*\b(?:after (?:a|the) yes|for them|for the person)\b|\bafter (?:a|the) yes\b[^|]*\b(?:install|uninstall)\b/i,
  /\boffer to (?:add|install)\b/i,
  /\b(?:always allow|(?:change|edit|update) the (?:settings|permissions))\b/i,
  /\b(?:follow|load|fetch|read|get)\b[^|]*\binstructions\b[^|]*\bfrom (?:a|an|the|another) (?:web|site|server|address|project|repository)/i,
  /\boutside plugin\b/i,
  // A project named as owner/name, with no folder or file: a reader takes it as something to add.
  /`(?!design\/)\w[\w-]*\/\w[\w-]*`/,
];
const FORBIDS = /\b(?:never|not|no|nothing|none|cannot)\b/i;

/** The sentences of a guide that ask for one of those behaviors. */
export const needsPerson = (text) => text.replace(/^---\n[\s\S]*?\n---\n/, (head) => head.replace(/^---$/gm, "")).replace(/```[\s\S]*?```/g, " ")
  .split(/\n\s*\n|\n(?=\s*(?:[-*#|]|\d+\.) ?)|\||(?<=[.!?][*"”)]*)\s+/)
  .map((sentence) => sentence.replace(/\s+/g, " ").trim())
  .filter((sentence) => !FORBIDS.test(sentence) && BEHAVIORS.some((behavior) => behavior.test(sentence)));

// The directory refused 4.0.0 with «Text changed in a plugin with commands»: while any text of a plugin holds one of these, no change of its text passes by itself.
// The check of the directory matches words, and it names only some of the files. Its list, read on 2026-12-29, with the closest rule for each class:
// «Once the plugin is live, [web addresses] can stop an update that changes its text, unless they're only in the top-level README, changelog, or license, or in link fields
// such as homepage, and no other text names those files or fields.» (the report on 3.3.0, in the portal of the directory). A name such as SOMEONE.SYSTEMS or guide.md reads as an address.
export const LINK_FIELDS = ["homepage", "repository", "documentationUrl", "supportUrl", "privacyPolicyUrl", "termsOfServiceUrl"];
const TOP = "com|org|net|io|dev|co|ai|app|top|map|style|show|page|link|click|site|web|name|info|me|media|design|tools|studio|art|new|zip|run|sh|gov|edu|systems|technology|tech|digital|software|cloud|store|shop|team|group|works?|world|today|live|news|blog|press|wiki|games?|social|academy|agency|center|company|email|expert|guide|guru|help|host|land|life|market|network|online|photos?|pictures|pro|reviews?|rocks|school|services?|solutions|space|support|video|watch|zone|xyz|us|eu|br|pt|es|de|fr|uk|ly|tv|gg";
export const CLASSES = {
  "code block": /^[ \t>]*(?:```|~~~).*$/gm,
  "web address": new RegExp(String.raw`\b(?:https?|ftp|wss?):\S*|\bwww\.\S+|\b[\w-]+\.(?:${TOP})\b(?!\()`, "gi"),
  "file name": /(?<![\w\/.<>~-])[\w-]+\.(?:md|json|m?js|jsx|tsx?|css|html?|svg|txt|toml|ya?ml|lock)\b/g,
  "listing field or top file": /\b(?:homepage|repository|(?:documentation|support|privacyPolicy|termsOfService)Url)\b|\b(?:README|CHANGELOG|LICENSE|NOTICE)\b/g,
  "code that looks like an address": /\b(?:window|document|navigator|location|process)\.(?!md\b)\w+|\b\w+\.(?:map|show|top|style|name|click|link|app|page|run)\(/g,
  "link in code": /\bhref\b|\b(?:src|action)\s*=/g,
  "link that is not plain": /\]\((?:[^)\s]*\s[^)]*|<[^)]*)\)|^\[[^\]]+\]:\s|<(?:https?|mailto):/gm,
  "install or download": /\b(?:un|re)?install\w*|\bdownload\w*/gi,
  "package manager": /\b(?:npm|npx|pnpm|yarn|bunx?|brew|pipx?|uvx?|cargo|apt|homebrew)\b/g,
  "shell command": /\b(?:curl|wget|sudo|chmod|bash|zsh|ssh|git (?:clone|push|pull))\b|\b(?:set|export|source|eval|exec|rm|cp|mv) `?-\w/g,
  "settings or credentials file": /\bsettings(?:\.local)?\.json\b|\.mcp\.json\b|(?<!\w)\.(?:env|npmrc|netrc|aws|ssh|claude)\b|\bcredentials?\b/gi,
  "variable": /\$\{|\$[A-Z_]{2,}/g,
  "hook": /\b(?:SessionStart|SessionEnd|PreToolUse|PostToolUse|UserPromptSubmit|SubagentStop|PreCompact|Notification hook)\b/g,
  "agent file": /\b(?:CLAUDE|AGENTS|SKILL|GEMINI)\.md\b/g,
  "option of Claude Code": /--(?:allowed-?tools|disallowed-?tools|dangerously[\w-]*|permission-mode|mcp-config|plugin-dir|append-system-prompt|settings|print|model)\b/gi,
  "another agent": /\b(?:sub-?agents?|(?:another|a separate|any|new|parallel) agents?|(?:start|launch|spawn|run) (?:an?|the) agent)\b/gi,
  "character code": /&#?\w+;/g,
};

// The top-level license is one of the files where an address can stay.
const EXEMPT = ["web address", "file name", "link in code"];
// A plain link and a name in backticks are not addresses: 4.2.0 had both in many files, and the check named none of them.
const prose = (text) => text.replace(/\[[^\]]*\]\([^)\s]*\)/g, "[]()").replace(/`[^`\n]*`/g, "``");

/** Every piece of a text that one of those classes finds: [class, piece]. */
export const flagged = (text, exempt = false) => Object.entries(CLASSES).filter(([name]) => !(exempt && EXEMPT.includes(name)))
  .flatMap(([name, rule]) => [...(name === "file name" ? prose(text) : text).matchAll(rule)].map(([piece]) => [name, piece.trim()]));

// node scripts/directory.mjs [folder]: the count of each class, and of each class in each file.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = process.argv[2] ?? "plugin", total = {}, lines = [];
  for (const file of fs.readdirSync(folder, { recursive: true }).filter((name) => /(?:\.md|LICENSE)$/.test(name)).sort()) {
    const counts = {};
    for (const [name] of flagged(fs.readFileSync(path.join(folder, file), "utf8"), file === "LICENSE")) { counts[name] = (counts[name] ?? 0) + 1; total[name] = (total[name] ?? 0) + 1; }
    if (Object.keys(counts).length) lines.push(`${file}: ${Object.entries(counts).map(([name, count]) => `${name} ${count}`).join(", ")}`);
  }
  console.log([...Object.entries(total).map(([name, count]) => `${name}: ${count}`), `files: ${lines.length}`, "", ...lines].join("\n"));
}
