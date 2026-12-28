---
name: check
description: "Design checks for a project with code. Use when the person asks to check, lint or test the styles, tokens or pages of a web project, to find text that does not fill its column, thick borders on one side, colors outside the tokens, sideways scroll, cut text, small targets or different left edges, to check pages at phone and desktop widths, or to add these checks to CI. Also use it after a change to the interface of a web project, before saying that it is ready. Not for native apps, unit tests, security or performance."
---

# Check

Two small programs read the project and print what breaks a design rule. They change nothing in the project, write only the pictures of `--shots`, and send no report. The second one opens the addresses that you give it, and each page loads as in any visit. Answer in the person's language.

## 1. Styles

From the root of the project:

```sh
node "${CLAUDE_PLUGIN_ROOT}/scripts/styles.mjs" src
```

It reads CSS, SCSS, Less, HTML, Astro, Vue, Svelte, JSX and TSX, Tailwind classes too, and finds:

| Rule | What it means |
| --- | --- |
| `text-width` | a text has a width limit of its own, and leaves a hole beside it. A centered text and a line cut with "..." are fine |
| `side-border` | a thick border on one side only, the most common sign of a generated page |
| `mask-frame` | a flat color behind a masked symbol in the line of a text, which Safari shows as a frame around the symbol |
| `loose-color` | a color written by hand, in a project that has color tokens |
| `scrollbar-gutter` | only when the project turns it on: a page does not keep the place of its scrollbar, so short and long pages start at different places |

## 2. Pages

Start the project's own server when it needs one, and give the addresses. A folder of finished HTML, such as `dist`, needs no server: give the folder or the file.

```sh
node "${CLAUDE_PLUGIN_ROOT}/scripts/pages.mjs" --shots .croqui http://localhost:3000/ http://localhost:3000/pricing
```

It opens each page in the Chrome, Edge, Brave or Chromium of this computer, with no window, at 320, 375, 768, 1440 and 2500 px, and finds pages that ignore the width of a phone, sideways scroll, cut text, text glued to the edge, text that
does not fill its column, thick borders on one side, small targets, sections with different left edges, missing pictures, script errors and addresses that answer with an error. It needs Node 22. `--shots` saves one picture for each width: **look at them**, because a
program does not see an ugly page. Do not commit that folder.

An element that shows a mistake on purpose, such as the "before" of a comparison, can be left out of a rule with `data-croqui-ignore="side-border"` (several names, separated by spaces). It covers that element only, not what is inside it.

## 3. Decide

- Check each result in the code before you call it a problem. A rule is a question, and the project can have a good reason.
- When the project's own rules say the opposite, they win. Turn the rule off for the project, and say it.
- Fix what the person asked for, with the project's own tokens and components. List the rest, with the file and the line.
- Run the same check again after a fix, and say the result with numbers.

## Settings

Create `croqui.json` in the root only when the project needs it:

```json
{ "rules": { "text-width": "off" }, "tokens": ["src/styles/palette.css"], "ignore": ["legacy/"] }
```

These settings are only for the styles. `scrollbar-gutter` waits for `"on"`. Every other rule is on until the project says `"off"`.

One place can be left out with a comment in the line or in the line above: `/* croqui: ignore side-border */`.

## In CI

When the person asks for it, copy the two programs to the project, for example to `scripts/croqui/`, and call them from the workflow that already exists. It finds the Chrome that the Linux machines of GitHub already have.
Exit 0 is clean, 1 means that something was found, and 2 means that the check did not run. In an old project, start with one rule, or with the files that changed.
