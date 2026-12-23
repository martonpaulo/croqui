// Words that the automatic filter of the directory of Claude reads as a command or a settings file, in any text of a plugin.
const WORDS = /\b(?:npm|npx|pnpm|yarn|brew|curl|wget|sudo)\b|claude plugin|(?:CLAUDE|AGENTS|SKILL)\.md\b|settings\.json|\.mcp\.json|\$\{|\$[A-Z]{2,}|&#?\w+;|window\.top|Node\.js|\b(?:set|export|source|eval|exec|chmod|rm|cp|mv) `?-\w/g;
// A skill of croqui-code finds its programs only with this variable, and the checklist of the directory asks for it:
// https://claude.com/docs/plugins/pre-submission-checklist#review-what-the-plugin-runs-and-connects-to
const ROOT = /\$\{CLAUDE_PLUGIN_ROOT\}/g;

export const refused = (file, text) => [...(/^code\/skills\//.test(file) ? text.replace(ROOT, "") : text).matchAll(WORDS)].map(([word]) => word);
