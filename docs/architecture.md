# How Croqui is built

For people who maintain or extend it.

## Parts

| Part | Role | Who changes it |
| --- | --- | --- |
| `skills/design/SKILL.md` | the door: how to talk, what wins, which guide to open | Croqui |
| `skills/design/references/` | the guides, each one opened only when its step comes | Croqui |
| `skills/taste/` | turns reactions into rules and guides | Croqui |
| `~/croqui/` | the person's notebook and their own guides | the person |
| `design/` in a project | its brief, decisions, taste and guides | the project |
| `site/` | texts, drawings and template of the web page | Croqui |
| `docs/` | the published page, written by `site/build.mjs` | the build |

An update replaces only what belongs to Croqui. The notebook is outside `~/.claude` because Claude Code asks for a confirmation for every
change in that folder.

## Principles

1. **Layers.** Limits, request, project, notebook, guides. Only the limits are fixed, and they are in one list, in the door.
2. **Pluggable.** A new guide is one file and one line that says when to use it.
3. **One owner per rule.** Other files link to it.
4. **Cost on demand.** Every conversation carries only the descriptions of the skills. The notebook and the guides wait for design work.
5. **Data apart from rules.** Lists that get old have their own file: word lists, one per language, and known plugins, with a date.
6. **No loose values.** The page and everything Croqui creates use tokens.

## Who owns each rule

| Rule | Owner |
| --- | --- |
| Conversation, limits and priority | `skills/design/SKILL.md` |
| Tokens, single file, sizes to check, links | `references/build.md` |
| Accessibility numbers | `references/accessibility.md` |
| Severity and certainty | `references/critique.md` |
| States | `references/states.md` |
| Visual finish | `references/finish.md` |
| Signs of generated work | `references/generic.md` |
| Illustration | `references/illustration.md` |
| Privacy, price and consent | `references/trust.md` |
| Motion and reduced motion | `references/motion.md` |
| Words | `references/writing.md` and `references/words/` |
| Notebook, personal guides and setup | `skills/taste/` |

## Dependencies

| What | Needed? | For |
| --- | --- | --- |
| Claude Code with plugins | yes | run Croqui |
| Git | yes | download it |
| `croqui-motion`, `croqui-interface` | installed together | fine detail |
| A browser | optional | see screens |
| The Figma connection | optional | read variables and components |

There are no packages, scripts, hooks or servers. `references/tools.md` says what to do when something is missing.

The two extra plugins are entries of `.claude-plugin/marketplace.json`. Each one points to the author's `skills` folder, lists only the
design parts and fixes a commit in `sha`. To update one: read what changed, replace the `sha`, raise the `version` of the entry and test the
install with an empty `CLAUDE_CONFIG_DIR`.

## Add a guide

1. Write `references/<name>.md`: the result, the steps and how to check. Leave out what the model does well alone.
2. Add one line to "Paths" in the door.
3. When people would ask for it with new words, add them to the `description`.
4. Run the checks, try three natural requests and raise the `version` in `.claude-plugin/plugin.json`.

## Change the page

Edit the texts in `site/strings/`, the template in `site/build.mjs` the characters in `site/drawings/` or the drawings with words in `site/scenes.mjs`. Then run `node site/build.mjs`. The share
images come from `site/card.css` and the texts: run it with `--cards`, and capture each page of `.scratch/cards/` as a JPEG of 1200 by 630 px. A new
language is a new file in `site/strings/`.

## Release

Raise `version` in `.claude-plugin/plugin.json` by semantic versioning: a rule that changes its meaning is a major version, a new guide is a minor
one. After the checks pass on `main`, tag the commit as `croqui--v<version>`. Other collections depend on those tags to stay at a version
they tested.

## Checks

```sh
node scripts/check.mjs
claude plugin validate . --strict
```
