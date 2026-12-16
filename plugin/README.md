# Croqui

A design partner for Claude, in plain words. Say what you need as you would to a colleague. Croqui interviews you, compares options, makes prototypes you can click, reviews
screens, draws, writes interface copy and learns your taste in a notebook that belongs to you.

It is made of short guides. Claude opens only the ones that your request needs. There is no server, no account and no data collection.

Start with one of these:

- "People leave in the middle of the sign-up. Help me understand why."
- "Show me the same character in six illustration styles."
- "Does this screen look made by AI?"
- "Prepare Croqui", in the Code tab of the app, to create your taste notebook.

## Install

On the Plugins page of Claude, click Add, then Add marketplace. Choose Add from a repository, paste `martonpaulo/croqui` and confirm. In the Terminal:

```sh
claude plugin marketplace add martonpaulo/croqui
claude plugin install croqui@croqui
```

## What it writes

Croqui has no program of its own and no server that receives data. It is instructions in plain text. When the work needs it, Claude uses the tools that you already have, such as web
search, a browser to look at a page, or Figma if you connected it. It publishes nothing without your yes.

Claude can write two things for you:

- **Your notebook**, `~/croqui/notebook.md`, with the design preferences that you ask to keep or say yes to. Claude can ask you before it opens or changes that folder.
- **A `design` folder in your project**, with the brief and the decisions. It tells you the first time, and you can say no.

It never changes the settings of Claude.

## Privacy

Croqui has no server, no account and no data collection. Your notebook stays on your computer, and holds no personal data. You can read, change or delete it at any time.

## Remove it

Open Croqui on the Plugins page of Claude and remove it there, or run `claude plugin uninstall croqui@croqui`. Your notebook and your `design` folders stay until you delete them.

## When something goes wrong

If Claude does not use it, start the message with "Use Croqui:". In the chat on claude.ai, "Create and edit files" must be on, in Settings, Capabilities. For anything else,
[open an issue](https://github.com/martonpaulo/croqui/issues). For a security problem, use
[Report a vulnerability](https://github.com/martonpaulo/croqui/security/advisories/new), which is private.

See the examples at [croqui.martonpaulo.com](https://croqui.martonpaulo.com/). The [credits](NOTICE.md) name the projects that inspired it. License: [MIT](LICENSE).
