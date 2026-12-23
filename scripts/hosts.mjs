// The skills run in any host. A sentence names one, or something that only one has, after its scope: "In Claude, …".
const NAMES = [
  ["Claude", /\bClaude\b|\bclaude\.ai\b|\bAnthropic\b|\bArtifacts?\b|\bCode tab\b/i],
  ["Codex", /\bCodex\b/i],
  ["ChatGPT", /\bChatGPT\b|\bOpenAI\b/i],
  ["Antigravity", /\bAntigravity\b/i],
];

/** The sentences of a guide that name a host outside its scope. Code and addresses are not sentences. */
export const unscoped = (text) => text.replace(/```[\s\S]*?```|`[^`\n]*`|\]\([^)]*\)/g, " ")
  .split(/\n\s*\n|\n(?=\s*(?:[-*#|]|\d+\.) ?)|\||(?<=[.!?][*"”)]*)\s+/)
  .map((sentence) => sentence.replace(/\s+/g, " ").trim())
  .filter((sentence) => NAMES.some(([host, name]) => {
    const scope = new RegExp(`\\bin ${host},`, "i").exec(sentence);
    return name.test(scope ? sentence.slice(0, scope.index) : sentence);
  }));
