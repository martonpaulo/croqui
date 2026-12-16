# Croqui

A design partner inside Claude Code. Say what you need in plain words, and Croqui interviews you, compares options, makes a prototype
you can click, reviews screens and learns your taste.

**[See how it works](https://croqui.martonpaulo.com/)** · [Em português](https://croqui.martonpaulo.com/pt-br/) ·
[Open a prototype it made](https://croqui.martonpaulo.com/examples/bakery-en.html)

## Who it is for

- **UX, UI and product designers** who want help from the first question to the final review.
- **People who need a design and do not have a designer**, such as a founder or a developer.

You do not write code or learn commands. Croqui answers in the language you write in.

## Before you install

- A computer with macOS or Windows.
- A paid Claude plan. The free plan does not include Claude Code.
- [Claude Code](https://code.claude.com/docs/en/setup).
- [Git](https://git-scm.com/downloads). Many Macs already have it.

## Install

1. Open the Terminal. On Windows, open PowerShell.
2. Add Croqui to the list of plugins:

   ```sh
   claude plugin marketplace add martonpaulo/croqui
   ```

3. Install it:

   ```sh
   claude plugin install croqui@croqui
   ```

4. Open Claude Code and write "Prepare Croqui". It creates your taste notebook and asks before it changes anything.

It worked if step 3 says "Successfully installed plugin: croqui@croqui". The Code tab of the Claude desktop app uses the same plugins.

## Use it

Talk as you would to a colleague:

- "People leave in the middle of the sign-up. Help me understand why."
- "Show me three ways to do this screen."
- "What is strange in this screenshot?"
- "Turn this research into a page I can present."
- "Draw the purchase flow."
- "Audit my site."
- "This goes to my client tomorrow. Take a second look."

### Teach it your taste

Say "I like it", "too tight" or "always do it like this". Croqui shows the rule and keeps it in `~/croqui/notebook.md`, a text file that
belongs to you. Ask "What do you know about my taste?" to see it, or "Forget this" to erase a line.

You can change almost everything: the steps, the formats, the number of questions. Explain how you work and say "save this as a guide".

## What it installs

| Plugin | What it does | Cost in every conversation |
| --- | --- | --- |
| `croqui` | the design process and the notebook | about 260 tokens |
| `croqui-motion` | motion, by [Emil Kowalski](https://github.com/emilkowalski/skills) | about 340 tokens |
| `croqui-interface` | color, type, layout and accessibility, by [Jakub Krehel](https://github.com/jakubkrehel/skills) | about 210 tokens |

Your notebook is added to that. The longer guides are read only when the work needs them.

## Update or remove

```sh
claude plugin marketplace update croqui
claude plugin update croqui@croqui
```

```sh
claude plugin uninstall croqui@croqui --prune
```

To also remove what Croqui changed in Claude, ask it first: "Undo the Croqui setup." Your notebook stays in the `croqui` folder of your
computer until you delete it.

## Learn more

- [How it is built](docs/architecture.md), for people who want to extend it.
- [How to contribute](CONTRIBUTING.md).
- [Credits](NOTICE.md). Croqui uses the [MIT license](LICENSE).
