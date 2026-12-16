# Croqui

[![Checks](https://github.com/martonpaulo/croqui/actions/workflows/validate.yml/badge.svg)](https://github.com/martonpaulo/croqui/actions/workflows/validate.yml)
[![Page](https://github.com/martonpaulo/croqui/actions/workflows/pages.yml/badge.svg)](https://github.com/martonpaulo/croqui/actions/workflows/pages.yml)
[![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fmartonpaulo%2Fcroqui%2Fmain%2Fplugin%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=2f63e6)](plugin/.claude-plugin/plugin.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-12704a)](LICENSE)

**A design partner for designers, and for developers without one.** Croqui is a free plugin for [Claude Code](https://code.claude.com/docs/en/overview), the
Claude app that works with the files on your computer. You describe what you need. It asks good questions, compares options, builds a prototype
you can click, and reviews screens.

[![A request for three ways to do a screen, three options with the best one marked, and a robot with a notebook.](docs/social-card.jpg)](https://croqui.martonpaulo.com/)

**[See it working](https://croqui.martonpaulo.com/)** · [Em português](https://croqui.martonpaulo.com/pt-br/) · [Click a prototype it made](https://croqui.martonpaulo.com/examples/bakery-en.html)

## What you ask, what you get

| You say | You get |
| --- | --- |
| "People leave in the middle of the sign-up. Help me understand why." | a short interview, then the problem written in one page |
| "Show me three ways to do this screen." | three different structures side by side, with a recommendation and its reason |
| "Make a prototype of it." | a file that opens in the browser, with the empty, loading, error and full states |
| "What is strange in this screenshot?" | the worst problems first, each with the effect on people and a small fix |
| "Show me this character in six styles." | one board to compare illustration styles, large and small |
| "Does this look made by AI?" | the signs that give it away, and what to use instead |
| "Turn this research into a page I can present." | an illustrated page with a link |
| "I like it, but it is too tight." | the change, and a line in your taste notebook for the next time |

It answers in the language you write in. There are no commands to learn.

**Do you design?** You get things that open and can be clicked, and you never need to read code.
**Do you code?** In your project, it changes the real components with your own tokens, and says which files changed.

## Install

You need a paid Claude plan and the [Claude app](https://claude.com/download), on a Mac or on Windows.

1. Open [the Plugins page of Claude](https://claude.ai/customize/plugins).
2. Click **Add**, then **Add marketplace**. Paste `martonpaulo/croqui` and confirm.
3. Open Croqui in the list and click **Add**.
4. In the app, open the **Code** tab, start a new conversation and write "Prepare Croqui".

<details>
<summary>In the Terminal</summary>

You need [Claude Code](https://code.claude.com/docs/en/setup) and [Git](https://git-scm.com/downloads).

```sh
claude plugin marketplace add martonpaulo/croqui
claude plugin install croqui@croqui
```

</details>

## How it works

Croqui is a set of short guides written in plain text. There is no program, server or account, and it collects no data.

```text
you ask  →  one entry point  →  the guide for this step  →  the result  →  your reaction
                  ↑                                                              │
                  └──────────────────  your taste notebook  ←────────────────────┘
```

Claude reads only the guide that the request needs. The rest stays on the disk and costs nothing.

| Folder | What is inside |
| --- | --- |
| [`plugin/skills/design`](plugin/skills/design/SKILL.md) | the entry point, and one guide for each kind of work |
| [`plugin/skills/taste`](plugin/skills/taste/SKILL.md) | how it learns what you like |
| [`site`](site) | the texts, drawings and template of the site |
| [`docs`](docs) | the finished site, and [how Croqui is built](docs/architecture.md) |

It includes two collections by other authors: [motion, by Emil Kowalski](https://github.com/emilkowalski/skills), and
[color, type, layout and accessibility, by Jakub Krehel](https://github.com/jakubkrehel/skills). Croqui adds about 260 tokens to a conversation until you ask for design work.

## Make it yours

Say "always do it like this" or "never use this color". Croqui shows the rule and writes it in `~/croqui/notebook.md`, a text file that belongs to
you. Ask "What do you know about my taste?" to see it, or "Forget this" to erase a line. To teach a way of working, explain it and say "save this as a guide".

When two rules disagree, the first one in this list wins:

1. the limits: no invented data, and nothing published without your yes;
2. what you asked now;
3. the project: its `CLAUDE.md`, brand and design system;
4. your house rules: your general instructions, or your company's, and the guides they name;
5. your notebook;
6. the guides of Croqui.

## Update or remove

Before you remove it, say "Undo the Croqui setup" to take back the permission. Your notebook stays until you delete it.

- **Installed on the Claude site or app:** open [the Plugins page](https://claude.ai/customize/plugins), then Croqui. You remove it there.
- **Installed in the Terminal:**

  ```sh
  claude plugin marketplace update croqui
  claude plugin update croqui@croqui
  claude plugin uninstall croqui@croqui
  ```

## Help improve it

- Something went wrong, or you have an idea: [tell us in an issue](https://github.com/martonpaulo/croqui/issues).
- You want to add a guide or a language: read [how to contribute](CONTRIBUTING.md).
- The projects that inspired it are in the [credits](plugin/NOTICE.md). Croqui uses the [MIT license](LICENSE).
