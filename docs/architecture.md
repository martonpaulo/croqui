# How Croqui is built

For people who maintain or extend it.

## Parts

| Part | Role | Who changes it |
| --- | --- | --- |
| `plugin/skills/design/SKILL.md` | the door: how to talk, what wins, which guide to open | Croqui |
| `plugin/skills/design/references/` | the guides, each one opened only when its step comes | Croqui |
| `plugin/skills/taste/` | turns reactions into rules and guides | Croqui |
| `~/croqui/` | the person's notebook and their own guides | the person |
| `design/` in a project | its brief, decisions, taste and guides | the project |
| `code/` | a second plugin, `croqui-code`, with checks for people who code. It shares no file with the first one | Croqui |
| `hosts/` | one adapter for each catalog that is not the directory of Claude. [What it holds](#other-hosts) | Croqui |
| `site/` | texts, drawings and template of the web page | Croqui |
| `docs/` | the published site. `site/build.mjs` writes the 12 `index.html` pages, `install/` (the short address that leads to the directory of Claude), `404.html` and `sitemap.xml` | the build |
| `product.json`, `site/glyph.svg` | the record of the project (colors, stores, ways to install) and its mark. The header of `README.md` and `docs/readme/header/` are written from them | Croqui |
| `docs/styles/`, `docs/scripts/`, `docs/examples/`, the fonts and the other pictures | the look, the behavior and the prototypes, edited there | Croqui |

An update replaces only what belongs to Croqui. The notebook is outside `~/.claude` because Claude Code asks for a confirmation for every
change in that folder.

## Principles

1. **Layers.** Limits, request, project, house rules, notebook, guides. Only the limits are fixed, and they are in one list, in the door.
2. **Pluggable.** A new guide is one file and one line that says when to use it.
3. **One owner per rule.** Other files link to it.
4. **Cost on demand.** Every conversation carries only the descriptions of the skills. The notebook and the guides wait for design work.
5. **Data apart from rules.** Lists that get old have their own file: word lists, one per language, and [projects worth knowing](known-extras.md), with a date. The second list is for people and stays outside the plugin.
6. **No loose values.** The page and everything Croqui creates use tokens.

## Who owns each rule

| Rule | Owner |
| --- | --- |
| Conversation, limits and priority | `plugin/skills/design/SKILL.md` |
| Tokens, single file, sizes to check, links | `references/build.md` |
| Accessibility numbers | `references/accessibility.md` |
| Severity and certainty | `references/critique.md` |
| States | `references/states.md` |
| Visual finish | `references/finish.md` |
| Optical adjustment | `references/optical.md` |
| Signs of generated work | `references/generic.md` |
| Illustration | `references/illustration.md` |
| Pose sheets and their check | `references/pose-sheet.md` |
| Privacy, price and consent | `references/trust.md` |
| Motion and reduced motion | `references/motion.md` |
| Words | `references/writing.md` and `references/words/` |
| Width of the page, buttons, what to look at | `references/build.md` |
| Charts | `references/dashboard.md` |
| Fields and their errors | `references/forms.md` |
| Notebook, personal guides and setup | `plugin/skills/taste/` |
| Header of the README | `product.json` |

## Dependencies

| What | Needed? | For |
| --- | --- | --- |
| Claude, in the chat, the app or the Terminal, or [another host](#other-hosts) | yes | run Croqui |
| The Code tab of the app, or Claude Code | for files and the notebook | read and write on the person's computer |
| Git | only in the Terminal | download it |
| A browser | optional | see screens |
| The Figma connection | optional | read variables and components |

The main plugin has no packages, scripts, hooks or servers. `croqui-code` has two programs and no packages. `references/tools.md` says what to do when something is missing.

The guides of two other authors live in `plugin/skills/design/references/authors/`, from a fixed commit. `upstreams.json` holds the commit of each project Croqui
follows: these two, and the two that gave the rules for diagrams and for generated text, with no file copied.

Every Monday, the workflow `Upstream check` runs `scripts/upstream_check.py`, a copy of the shared tool of the owner's other projects. It only reads each
project. When a project changed the files Croqui follows, it opens one issue for it, and updates that issue in the next weeks. A project with nothing new asks nothing, and its line is in the log of the run.

- **Adopt:** read the difference, set `commit` of that project in `upstreams.json`, run `node scripts/authors.mjs` for a copied guide, and read the difference again.
- **Refuse:** set `reviewed` of that project to the commit named in the issue.

The next run closes the issue either way. They are inside the plugin so that one click installs everything, and they cost nothing until a
request needs them.

Only the `plugin/` folder is installed. The site, the examples and the scripts stay in the repository.

## Add a guide

1. Write `references/<name>.md`: the result, the steps and how to check. Leave out what the model does well alone.
2. Add one line to "Paths" in the door.
3. When people would ask for it with new words, add them to the `description`.
4. Add its name to `inside.groups` in each file of `site/strings/`. The checks compare the number.
5. Run the checks, try three natural requests and raise the `version` in `plugin/.claude-plugin/plugin.json`.

## Change the page

There are three buttons, in section 4 of `docs/styles/main.css`: the main one, the common one and the one that looks like a link. The checks refuse an unknown kind of `.button`.

Edit the texts in `site/strings/`, the template in `site/build.mjs`, the characters in `site/drawings/`, the drawings with words in `site/scenes.mjs`
or the small comparisons in `site/demos.mjs`. The pictures of the cases are captures of `docs/examples/`, 4 by 3, as JPEG: 1120 px wide and at most 200 KB, or 2256 px and 400 KB for a picture alone in its row. Then run `node site/build.mjs`. The share
images come from `site/card.css` and the texts: run it with `--cards`, and capture each page of `.cache/cards/` as a JPEG of 1200 by 630 px. A new
language is a new file in `site/strings/`.

## The directory of Claude

Published from <https://claude.ai/directory/manage>, only by the owner's account. The command with `--profile directory` runs a part of its checks. The portal runs more, on words: it refuses pictures and
fonts other than the icon, install steps, commands, and names of settings files in any text of the plugin. `scripts/directory.mjs` repeats the ones that refused a version, for `plugin/` and `code/`, and `scripts/check.mjs` runs them.

A second check reads what the texts make Claude do, against the [policy](https://support.claude.com/articles/13145358-anthropic-software-directory-policy). It refused 3.3.4 with «Needs a person's approval» and no file name.
So the main plugin never adds, searches for or removes a plugin or a program, never names a project to add, never takes instructions from outside, and never changes a setting. `needsPerson` in `scripts/directory.mjs` refuses
the known sentences of that kind in `plugin/`. It cannot know every wording, so read each change of a guide with the policy open. A version can still be refused.

A third check matches words. It refused 4.0.0, because it accepts no change of any text while the plugin has a code block, a web address, an install step or another of its classes, also in a file that did not change.
`CLASSES` in `scripts/directory.mjs` holds them, `scripts/check.mjs` refuses each one in `plugin/`, and `node scripts/directory.mjs` counts them. So `scripts/authors.mjs` takes the samples of code and the web addresses
out of the guides of other authors, and the plugin says code in words. The addresses in the link fields of `plugin.json` stay. The credits are in `plugin/LICENSE`, after the license of Croqui: a top-level license can hold a name that reads as an address,
while no other text names that file or a link field. The record of the copied guides is in `scripts/authors/`, outside the plugin.

[Each plugin folder is a submission of its own](https://claude.com/docs/plugins/submit), with its own branch, not `main`. So a change of the site, or a release of the other plugin, never restarts a review.
After a release, move the branch of that plugin, and only that one. **Only `scripts/release.mjs` moves it, never `git push`.** The steps, in this order, are the same for both plugins:

1. Tag the commit of `main`, with green CI, and run `node scripts/release.mjs <plugin> <version>`. It runs the review, with the real answers of the directory, and then the official validator.
2. Push the tag. It publishes nothing in the directory, which follows the branch.
3. In the [portal](https://claude.ai/directory/manage), choose **Submit new**, **Plugin bundle**, and write the folder and `martonpaulo/croqui@<tag>`. Select **Validate**, and do not submit. The four warnings about fields of the listing are expected.
4. With the yes of the owner for that version, run the command of the table. It publishes when the directory accepts it.
5. Read the answer in the portal, in **Versions**, and add it to `scripts/directory.json`, also when it is accepted. A refusal that the review did not foresee fails there first, and then the rule changes.

Steps 1 and 3 do not show the policy check on an update of a text: on 2026-12-29 the official validator and **Validate** passed 4.2.0, which the directory had refused. Only the push gives that answer. An
[appeal](https://claude.com/docs/plugins/submit#appeal-a-refusal-or-a-rejection) is possible once for each decision, and a new commit ends it.


| Plugin | Folder | Branch | After a release |
| --- | --- | --- | --- |
| `croqui` | `plugin` | `directory` | `node scripts/release.mjs croqui <version> --push` |
| `croqui-code`, not submitted yet | `code` | `directory-code` | `node scripts/release.mjs croqui-code <version> --push` |

`scripts/directory.json` records every version that the directory answered, with its reason and the files that it named. `scripts/directory.test.mjs` asks the review for the same answer on each one. The review is our reading of the answers: a version that passes can still be refused.

It cannot reproduce or know:

- 3.2.3, which was never picked up, and one 3.3.2 (`89c850b`), whose result stayed pending.
- The exact list of files. It finds each file that the directory named, and also others. The directory says that «other files may have it too».
- Why the sentences about other plugins passed in 3.3.1. The review takes that rule as one for updates of a text.
- The programs of `croqui-code`. It reads the texts, and the directory never answered about that plugin.

`code/README.md` tells the reviewer what the two programs read, start, contact and write. A change of the programs changes that table, and the privacy page of the site, in the same commit.
A change of the icon needs an appeal, because the automatic check refuses any new picture.

## Other hosts

The core is `plugin/`: the skills, the license, the credits, the icon and the identity. Other hosts load the same skills, and install them from this repository with no other file.

A catalog asks for more. So each one has an adapter, `hosts/<host>/`, with only what that host reads and the core does not have: the fields of its manifest, and a README if it asks for one.
An adapter has no rule, no copy of a skill, no picture and no version. `node scripts/pack.mjs <host>` joins it with the core in `.cache/packages/<host>/`, as a folder and as a ZIP, without the other adapters.
`scripts/pack.test.mjs` checks each package alone. A new host is a new folder in `hosts/` and a test with its limits.

| Host | Install from this repository | Catalog |
| --- | --- | --- |
| Codex, and the ChatGPT app on a computer | yes, it reads `.claude-plugin/marketplace.json` | [the directory of OpenAI](https://developers.openai.com/plugins/deploy/submission) takes the ZIP at <https://platform.openai.com/plugins>. On 2026-12-23 it refused the package before the review: «We are not accepting more skills-only submissions at this time» |
| ChatGPT on the web and on the phone | no | the same one |
| Antigravity | yes, it converts the Claude plugin | [the Marketplace](https://antigravity.google/docs/build-plugins/) has a [form](https://forms.gle/2EX5RFYPoJe1UgxR9), for a company or organization. Submitted on 2026-12-23 as an independent developer; the form does not say if one is accepted. No answer yet |

Only the owner's account submits.

The skills speak to any host, as [the guide of OpenAI](https://developers.openai.com/plugins/guides/submit-claude-plugin) asks: "you" for the model, "this host" for the product. What only one host has starts with its scope, "In Claude, …", in the same sentence, and says what to do
elsewhere when that is known. `scripts/hosts.mjs` has the names, and `scripts/check.mjs` refuses one without its scope. The guides of other authors stay as they wrote them.

To try a package in Codex, put its folder in a marketplace file of your own and install it with an empty `CODEX_HOME`. For Antigravity, run `agy plugin validate --strict .cache/packages/antigravity/croqui`, and install that folder with an empty `HOME`.

## Release

Raise `version` in `plugin/.claude-plugin/plugin.json`, or in `code/.claude-plugin/plugin.json`, by semantic versioning: a rule that changes its meaning is a major version, a new guide is a minor
one. After the checks pass on `main`, tag the commit as `croqui--v<version>` or `croqui-code--v<version>`, and run `node scripts/release.mjs`, as [the directory of Claude](#the-directory-of-claude) says. An installed copy can stay at a tag.

## Checks

`node scripts/gate.mjs` runs every check that CI runs, read from `.github/workflows/validate.yml`. Run it before a push. The last three below need Claude Code on your computer, so CI does not run them.

```sh
node scripts/check.mjs
node scripts/directory.mjs review plugin
node scripts/directory.mjs review code
node --test scripts/directory.test.mjs
node code/scripts/styles.mjs --all site plugin
node --test scripts/code.test.mjs
node --test scripts/pack.test.mjs
node --test scripts/optical.test.mjs
node --test scripts/upstreams.test.mjs
claude plugin validate . --strict
claude plugin validate ./plugin --strict --profile directory
claude plugin validate ./code --strict --profile directory
```

The header of the README is not edited by hand. Change `product.json`, then the maintainer runs `readme_header.py write --root .` and `readme_header.py check --root .` from Workbench, the owner's shared tools.
GitHub Actions has no copy of that script, so the check runs on the maintainer's computer. A store appears in the header only when its state is `published`: when a person with no account can open its page.

The install count of the header comes from `counted` in `product.json`: the number that the owner reads on the page of the directory, which asks for a sign-in, and the last day that it covers. Write a new number and its day together.
Each deploy draws the picture with `scripts/render-download-count.sh` and `scripts/store_counts.py`, two copies of the owner's shared tools.
