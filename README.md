<div align="center">

# Croqui

**Your design partner inside Claude. You talk, it designs with you.**

[Website](https://croqui.martonpaulo.com/) · [Em português](https://croqui.martonpaulo.com/pt-br/) · [Examples](https://croqui.martonpaulo.com/examples/) · [Does it look made by AI?](https://croqui.martonpaulo.com/ai-signs/)

[![Checks](https://github.com/martonpaulo/croqui/actions/workflows/validate.yml/badge.svg)](https://github.com/martonpaulo/croqui/actions/workflows/validate.yml)
[![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fmartonpaulo%2Fcroqui%2Fmain%2Fplugin%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=2f63e6)](plugin/.claude-plugin/plugin.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-12704a)](LICENSE)

[![A request for three ways to do a screen, three options with the best one marked, and a robot with a notebook.](docs/social-card.jpg)](https://croqui.martonpaulo.com/)

</div>

Croqui is a free plugin for Claude. Ask for what you need, in your own words and your own language. It asks the right questions, shows options, builds prototypes you can click,
reviews screens, draws, and remembers what you like.

## See what it makes

| Same request, two tastes | |
| :---: | :---: |
| [![A library app with a large book cover on a shelf](docs/images/cases/library-warm-en.jpg)](https://croqui.martonpaulo.com/examples/library-warm-en.html) | [![The same app as a quiet table in black, white and red](docs/images/cases/library-precise-en.jpg)](https://croqui.martonpaulo.com/examples/library-precise-en.html) |
| *for someone who likes warm and handmade* | *for someone who likes precise and quiet* |

| "Does this look made by AI?" | "Make the version that really helps" |
| :---: | :---: |
| [![A purple dashboard with equal cards and rainbow bars](docs/images/cases/dashboard-before-en.jpg)](https://croqui.martonpaulo.com/examples/dashboard-before-en.html) | [![A page that says which shoe comes back, why, and what to do](docs/images/cases/dashboard-after-en.jpg)](https://croqui.martonpaulo.com/examples/dashboard-after-en.html) |

| "Show me the same character in six styles" |
| :---: |
| [![The same woman waters a plant in six illustration styles](docs/images/cases/styles-en.jpg)](https://croqui.martonpaulo.com/examples/styles-en.html) |

Click a picture to open the real thing. The people and numbers are invented.

## Start in two minutes

1. Open [the Plugins page of Claude](https://claude.ai/customize/plugins).
2. Click **Add**, then **Add marketplace**, and paste `martonpaulo/croqui`.
3. Open Croqui in the list and click **Add**.
4. Start a new conversation and ask for something real.

In the chat at claude.ai, the free plan is enough. To work with your files, use the **Code** tab of the [Claude app](https://claude.com/download), which needs a paid plan.

<details>
<summary><b>I prefer the Terminal</b></summary>

```sh
claude plugin marketplace add martonpaulo/croqui
claude plugin install croqui@croqui
```

</details>

## Things you can say

> People leave in the middle of the sign-up. Help me understand why.

> Show me three ways to do this screen.

> What is strange in this screenshot?

> Turn this research into a page I can present tomorrow.

> I like it, but it is too tight.

There are no commands to learn, and you never need to say "Croqui".

## Good to know

- **It respects your project.** In an existing product, it follows the identity that is there and changes only what you asked.
- **It learns your taste.** "Never gray again" becomes a line in a notebook that belongs to you. Ask to see it, change it or forget it.
- **It works for developers too.** In a project with code, it edits the real components with your own tokens, and follows your `CLAUDE.md`.
- **You decide.** It recommends one option and says why. It publishes, sends or deletes nothing without your yes.
- **It is light.** It is made of short guides in plain text. Claude opens only the ones your request needs. No server, no account, no data collection.

<details>
<summary><b>Update or remove it</b></summary>

First say "Undo the Croqui setup", to take back the permission it asked for. Your notebook stays until you delete it.

- Installed on the Claude site or app: open [the Plugins page](https://claude.ai/customize/plugins), then Croqui.
- Installed in the Terminal:

  ```sh
  claude plugin marketplace update croqui
  claude plugin update croqui@croqui
  claude plugin uninstall croqui@croqui
  ```

</details>

<details>
<summary><b>How it is built, for developers</b></summary>

| Folder | What is inside |
| --- | --- |
| [`plugin/skills/design`](plugin/skills/design/SKILL.md) | the entry point, and one guide for each kind of work |
| [`plugin/skills/taste`](plugin/skills/taste/SKILL.md) | how it learns what you like |
| [`site`](site) and [`docs`](docs) | the source of the website, and the built pages |

Read [the architecture](docs/architecture.md) and [how to contribute](CONTRIBUTING.md).

</details>

## Credits

Croqui includes guides by [Emil Kowalski](https://github.com/emilkowalski/skills) and [Jakub Krehel](https://github.com/jakubkrehel/skills), and learned from [many other projects](plugin/NOTICE.md).
Found a problem or have an idea? [Tell us](https://github.com/martonpaulo/croqui/issues). MIT license.
