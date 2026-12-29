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
