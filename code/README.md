# Croqui for code

Design checks for a web project with code. It is the optional companion of [Croqui](https://github.com/martonpaulo/croqui), and works without it.

Ask Claude Code, in your own words:

- "Check the design of this project."
- "Does this page work on a phone and on a very large screen?"
- "Find the colors that are not tokens."
- "Add the design checks to our CI."

## What it finds

- **In the styles:** text with a width limit of its own, thick borders on one side, and colors outside your tokens. A project can also ask that every page keeps the place of its scrollbar. It reads CSS, SCSS, Less, HTML, Astro, Vue, Svelte, JSX, TSX and Tailwind classes.
- **In the pages, opened in a real browser at five widths:** pages that ignore the width of a phone, sideways scroll, cut text, text glued to the edge, thick borders on one side, small targets, sections with different left edges, missing pictures, script errors and addresses that answer with an error.

Every rule can be turned off in `croqui.json`.

## Install

```sh
claude plugin marketplace add martonpaulo/croqui
claude plugin install croqui-code@croqui
```

It needs Node 22, and Chrome, Edge, Brave or Chromium for the pages. It works in Claude Code and in the Code tab of the Claude app, not in the chat.

## What it runs

Two programs, in [`scripts`](scripts), with no packages and no build step. They read the files of your project, or open the addresses that you give. The browser runs with an empty profile that is
deleted at the end. When you check a local HTML file, its folder is served on your own computer while the check runs. They change nothing in your project, and write only the pictures that you ask for with
`--shots`. They send nothing.

For a problem, [open an issue](https://github.com/martonpaulo/croqui/issues). For a security problem, use [Report a vulnerability](https://github.com/martonpaulo/croqui/security/advisories/new), which is
private. License: [MIT](LICENSE).
