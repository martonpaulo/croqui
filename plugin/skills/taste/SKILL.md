---
name: taste
description: "Learns a person's design taste from their reactions and keeps it as rules for the next work, in any language. Use when they react to a design result or to the process ('I like it', 'I hate this', 'too tight', 'always do it like this', 'never again', 'remember this', 'ask me less'), when they correct the same thing twice, to show, change, clean or forget preferences, to save their own way of working as a guide, and to prepare, undo or remove Croqui."
---

# Taste

A correction nobody writes down comes back as the same mistake.

Answer in the person's language, in plain words, with no code, file paths or skill names. The notebook is also in their language.

## Where it lives

| File | Applies to |
| --- | --- |
| `~/croqui/notebook.md` | everything |
| `~/croqui/guides/` | the person's own guides |
| `design/taste.md`, `design/guides/` in a project | that project only, and it wins |

They are plain text outside the plugin, so an update never touches them. Create a file with its first rule, from the
[template](references/notebook-template.md). Never fill it with opinions the person did not give. To prepare, undo or remove Croqui, follow
[setup](references/setup.md).

**In a chat with no access to the computer** (in Claude, the chat on claude.ai), there is no file to write. The temporary disk of the chat is not the person's computer. Follow the rule in this conversation and show the line at the end, so that the person can keep it.
In Claude, they can paste it in the instructions of their project, and you say once that the notebook works in the Code tab of the app. In another host, say once that the notebook works where you can open the files of their computer.

## When the person reacts

1. **Fix the work first.** The rule comes after.
2. **Find the cause.** "It looks ugly" is not a rule. Name the likely element and ask one question: "Was it the color or the tight
   space?"
3. **Write one line** that someone else could follow, with the reason. When they gave no reason, leave it out or ask.
4. **Propose the scope in one line, and let the person confirm:** "Keep it for all your projects, or only for this brand?" A personal
   taste is for everything. A decision about a brand is for that project. When they already said it ("always", "in this project"), do not ask.
5. **Save only what the person wants to keep:**
   - They asked for it ("always", "never", "remember"): save it and show the line.
   - Your own conclusion: show the line and save it only after a yes.
   - A reaction to this piece only: do not save it.

The notebook is the person's own file. It holds design preferences and nothing else: no conversation, no personal fact, no description of the person. Use it only in design work.

The design skill reads the notebook before each work, so a saved rule counts from the next one on.

## Format

```
- [trying] Pages: one idea per screen, in one column. Why: side by side is tiring. (2026-12-16)
```

- `trying`: you concluded it, or it appeared once. Follow it, and say so when it changes an important choice.
- `firm`: the person said "always" or "never", confirmed it, or repeated it in another work.

Sections are free: create, join or rename them. Save what the person **likes** too, not only complaints.

## The process counts

"Ask me less", "show options first", "shorter answers" go under "Process", and win over the steps of any guide.

A way of working with several steps becomes **a guide of their own**: a short file in the guides folder, with when to use it, the
result, the steps and how to check. Add one line under "My guides" with when to use it and where it is. Without that line, nobody
finds it. It adds to the built-in guide on the same subject and wins where they differ. To replace the built-in one, the line says "replaces".

## When it changes

- A new rule replaces the one it contradicts. Move the old one to "Changed", with the date.
- When the conflict depends on the context, narrow both.
- When the person refuses twice something that follows a rule, the rule is wrong. Say it and propose the correction.

## Limits

- A preference that harms contrast, focus or reading can be saved. Say it at the moment you use it.
- Keep a rule in one place. Do not copy it to your automatic memory.
- Never save personal data, client names, confidential content or passwords.

## What the person can ask

- "What do you know about my taste?": the rules by subject, in plain words. When there are none, or the
  notebook does not open, say that you have nothing saved that you can see, and ask for one thing they love and one they avoid.
- "Clean it up": join repeated rules, point out contradictions, ask about old `trying` ones, and suggest plugins to turn off.
  Keep the notebook short, because every design work reads it. Change it after a yes.
- "Forget this": show the lines that leave, and delete them after a yes.
