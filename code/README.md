# Croqui for code

Design checks for a web project with code. It is the optional companion of [Croqui](https://github.com/martonpaulo/croqui), and works without it.

Ask Claude Code, in your own words:

- "Check the design of this project."
- "Does this page work on a phone and on a very large screen?"
- "Find the colors that are not tokens."
- "Add the design checks to our CI."

## What it finds

- **In the styles:** text with a width limit of its own, thick borders on one side, colors outside your tokens, and symbols that Safari would draw inside a frame. A project can also ask that every page keeps the place of its scrollbar. It reads CSS, SCSS, Less, HTML, Astro, Vue, Svelte, JSX, TSX and Tailwind classes.
- **In the pages, opened in a real browser at five widths:** pages that ignore the width of a phone, sideways scroll, cut text, text glued to the edge, text that does not fill its column, thick borders on one side, small targets, sections with different left edges, missing pictures, script errors and addresses that answer with an error.

Each rule for the styles can be turned off in `croqui.json`.

## What you need

Node 22, and Chrome, Edge, Brave or Chromium for the pages. It works in Claude Code and in the Code tab of the Claude app, not in the chat. [How to install it](https://github.com/martonpaulo/croqui#for-developers).

## What it runs

Claude runs two programs from [`scripts`](scripts), only when you ask for a check or after a change to the interface. They are readable source, with no packages, no build step and no download. The plugin has no hooks and no servers of its own.

| | `styles.mjs` | `pages.mjs` |
| --- | --- | --- |
| **Reads** | the style and page files of the project, their names from Git, `package.json` and `croqui.json` | the addresses, or the finished HTML files, that it is given |
| **Starts** | Git, to list the files | the browser that is already on your computer, with no window and with an empty profile, never yours. It deletes the profile at the end |
| **Contacts** | nothing | the addresses that it is given. Each page loads as in any visit, with its own scripts and files |
| **Writes** | nothing | one picture for each width, only with `--shots`, in the folder that it is given, `.croqui` in the project unless you choose another |

- For a local HTML file, the folder where the check runs is served on `127.0.0.1`, to your own computer only, and only while the check runs. The scripts of the page can read the files of that folder, except the hidden ones, such as `.env`.
- The programs open pages and measure them. They fill no field and press no button. When a page shows a message of the browser, they accept it, so that the check can continue.
- They read no password, cookie or history of your browser, and they send no report to the author or to anyone. They print the result in the conversation with Claude.

For a problem, [open an issue](https://github.com/martonpaulo/croqui/issues). For a security problem, use [Report a vulnerability](https://github.com/martonpaulo/croqui/security/advisories/new), which is
private. License: [MIT](LICENSE).
