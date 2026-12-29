<!-- header:start: written by readme_header.py from product.json; never edit by hand -->

<div align="center">

<a href="https://croqui.martonpaulo.com/"><img src="docs/social-card.jpg" width="100%" alt="Croqui: a design partner inside Claude. In the Claude directory. A request for three ways to do a screen, three options with the best one marked, and a robot with a notebook."></a>

# Croqui

A free Claude plugin for UX and UI design, in plain words: interviews, options, prototypes, screen reviews, illustration styles and a notebook that learns your taste.

<img src="docs/icon.svg" height="28" align="absmiddle" alt=""> &nbsp; <b>Croqui</b>

<a href="https://croqui.martonpaulo.com/install/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/header/claude-dark.svg"><img src="docs/readme/header/claude-light.svg" height="66" align="middle" alt="Croqui: Available in the Claude directory"></picture></a>

<a href="https://croqui.martonpaulo.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/header/website-dark.svg"><img src="docs/readme/header/website-light.svg" height="56" align="middle" alt="Visit the Website"></picture></a>

<a href="https://github.com/martonpaulo/croqui/releases"><picture><source media="(prefers-color-scheme: dark)" srcset="https://croqui.martonpaulo.com/readme/downloads-dark.svg"><img src="https://croqui.martonpaulo.com/readme/downloads-light.svg" height="36" align="middle" alt="The number of downloads from every channel"></picture></a>

<a href="https://github.com/martonpaulo/croqui/blob/main/plugin/.claude-plugin/plugin.json"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fmartonpaulo%2Fcroqui%2Fmain%2Fplugin%2F.claude-plugin%2Fplugin.json&amp;query=%24.version&amp;label=version&amp;style=flat&amp;labelColor=30363d&amp;color=2f63e6" height="20" alt="version"></a>
<a href="https://croqui.martonpaulo.com/"><img src="https://img.shields.io/badge/works%20with-Claude%2C%20Codex%2C%20Antigravity-2f63e6?style=flat&amp;labelColor=30363d" height="20" alt="works with Claude, Codex, Antigravity"></a>

<a href="https://github.com/martonpaulo/croqui/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/martonpaulo/croqui/validate.yml?branch=main&amp;style=flat&amp;labelColor=30363d&amp;label=validate" height="20" alt="validate"></a>
<a href="https://github.com/martonpaulo/croqui/actions/workflows/deploy.yml"><img src="https://img.shields.io/github/actions/workflow/status/martonpaulo/croqui/deploy.yml?branch=main&amp;style=flat&amp;labelColor=30363d&amp;label=deploy" height="20" alt="deploy"></a>

</div>

<!-- header:end -->

Croqui is a free Claude plugin for UX and UI design. Ask for what you need, in your own words and your own language. It asks the right questions, shows options, builds prototypes you can click,
reviews screens, draws, and remembers what you like.

## See what it makes

### The same library app for two people

| Likes warm and handmade | Likes precise and quiet |
| :---: | :---: |
| [![A library app with a large book cover on a shelf](docs/images/cases/library-warm-en.jpg)](https://croqui.martonpaulo.com/examples/library-warm-en.html) | [![The same app as a quiet table in black, white and red](docs/images/cases/library-precise-en.jpg)](https://croqui.martonpaulo.com/examples/library-precise-en.html) |

### A dashboard for a shoe store

| Before | After |
| :---: | :---: |
| [![A purple dashboard with equal cards and rainbow bars](docs/images/cases/dashboard-before-en.jpg)](https://croqui.martonpaulo.com/examples/dashboard-before-en.html) | [![A page that says which shoe comes back, why, and what to do](docs/images/cases/dashboard-after-en.jpg)](https://croqui.martonpaulo.com/examples/dashboard-after-en.html) |

### Illustration styles for a plant app

[![The same woman waters a plant in six illustration styles](docs/images/cases/styles-en.jpg)](https://croqui.martonpaulo.com/examples/styles-en.html)

Click a picture to open the real thing. The people and numbers are invented.

## Start in one minute

1. Open [Croqui in the directory of Claude](https://croqui.martonpaulo.com/install/) and click **Add**. You can also search for Croqui on the Plugins page.
2. Start a new conversation and ask for something real.

It works in the chat at claude.ai. To work with your files, use the **Code** tab of the [Claude app](https://claude.com/download). Close the app and open it again after you add Croqui, so that
the Code tab receives it. To check, type `/croqui` there.

In the Terminal, it is one line:

```sh
claude plugin install croqui@anthropic-plugin-directory
```

## In Codex or Antigravity

Croqui also works there, with the same guides. For Codex, in the Terminal:

```sh
codex plugin marketplace add martonpaulo/croqui
codex plugin add croqui@croqui
```

Then start a new conversation. The ChatGPT app on your computer shows it in Plugins after you open the app again. When Croqui does not start by itself, type `$` and choose `croqui:design`, because Codex reads only the names of the skills.

ChatGPT on the web and on the phone needs Croqui in the public directory of OpenAI, and it is not there yet.

For [Antigravity](https://antigravity.google/), in the Terminal:

```sh
agy plugin install https://github.com/martonpaulo/croqui/tree/main/plugin
```

Then start a new conversation. To remove it, use `agy plugin uninstall croqui`.

## Things you can say

- "People leave in the middle of the sign-up. Help me understand why."
- "Show me three ways to do this screen."
- "What is strange in this screenshot?"
- "Turn this research into a page I can present tomorrow."
- "I like it, but it is too tight."

There are no commands to learn, and you never need to say "Croqui".

## Good to know

- **It respects your project.** In an existing product, it follows the identity that is there and changes only what you asked.
- **It learns your taste.** "Never gray again" becomes a line in a notebook that belongs to you. Ask to see it, change it or forget it.
- **It works for developers too.** In a project with code, it edits the real components with your own tokens, and follows your `CLAUDE.md`.
- **You decide.** It recommends one option and says why. It publishes, sends or deletes nothing without your yes.
- **It is light.** It is made of short guides in plain text. Claude opens only the ones your request needs. No server, no account, no data collection.

## Update or remove it

On the Claude site or app, open [the Plugins page](https://claude.ai/customize/plugins), then Croqui. In the Terminal:

```sh
claude plugin update croqui@anthropic-plugin-directory
claude plugin uninstall croqui@anthropic-plugin-directory
```

Your notebook, and the `design` folder that Croqui can create in a project, stay until you delete them.

## For developers

**Croqui for code** is a second plugin, with automatic design checks for a web project. It reads the styles, opens the pages in a real browser at five widths, and says what breaks and where:
text that does not fill its column, thick borders on one side, colors outside the tokens, sideways scroll, cut text, small targets and sections out of line. The same two programs run in CI.

```sh
claude plugin marketplace add martonpaulo/croqui
claude plugin install croqui-code@croqui
```

Then ask: "Check the design of this project." [See what it runs](code/README.md).

### How it is built

| Folder | What is inside |
| --- | --- |
| [`plugin/skills/design`](plugin/skills/design/SKILL.md) | the entry point, and one guide for each kind of work |
| [`plugin/skills/taste`](plugin/skills/taste/SKILL.md) | how it learns what you like |
| [`code`](code/README.md) | the second plugin, with the checks for a project with code |
| [`site`](site) and [`docs`](docs) | the source of the website, and the built pages |

Read [the architecture](docs/architecture.md) and [how to contribute](CONTRIBUTING.md).

## Credits

Croqui includes guides by [Emil Kowalski](https://github.com/emilkowalski/skills) and [Jakub Krehel](https://github.com/jakubkrehel/skills), and learned from [many other projects](plugin/NOTICE.md).
For what Croqui does not do, see the [projects worth knowing](docs/known-extras.md).
Found a problem or have an idea? [Tell us](https://github.com/martonpaulo/croqui/issues). MIT license.
