# Working on Croqui

- Display name: `Croqui`
- Code name: `Croqui`
- Slug: `croqui`
- Identifier name: `croqui`
- Benefit-first description: A free Claude plugin for UX and UI design, in plain words: options, prototypes, screen reviews and a notebook that learns your taste.
- Repository: `martonpaulo/croqui` (public)
- Landing page: <https://croqui.martonpaulo.com/>, served by GitHub Pages from `docs/`
- License: `MIT`
- Asset folders: `docs`
- Development language: English.
- Product copy: English at the root and Brazilian Portuguese at `/pt-br/`, from `site/strings/`. The plugin answers in the person's language.
- Branch policy: `main` only. A change people will judge is reviewed before it is pushed.
- Push policy: push to `origin/main` on your own after the checks pass, as the other public repositories do (owner, 2026-12-27, [martonpaulo/workbench#3298](https://github.com/martonpaulo/workbench/issues/3298)).
- Rule questions: on
- Published branch: `directory`. It holds `plugin/`; the directory of Claude reads it, so no cleanup deletes it. [How it moves](docs/architecture.md#the-directory-of-claude).
- Published branch: `directory-code`. It holds `code/` from its first submission, under the same rule.
- Commits: Conventional Commits, one subject each.
- Gate: `node scripts/gate.mjs`, every check that `.github/workflows/validate.yml` runs, in its order.
- Versioning: semantic, in the `plugin.json` of `plugin/` and of `code/`. Raise it when the plugin changes, because installed copies update only then.

## Rules

- Read [how Croqui is built](docs/architecture.md) first. It names the owner of each rule, the layers and the checks.
- The reader is a designer who does not code. Every text follows the [writing guide](plugin/skills/design/references/writing.md).
- Never name a private person, client or project. Examples use invented data and say so.
- The 12 `index.html` pages, `404.html` and `sitemap.xml` in `docs/` are built from `site/`. Edit the other files of `docs/` directly.
- A value belongs to a token, a text to one file per language, and a rule to one owner.
- Before a release: follow the [five steps of the directory](docs/architecture.md#the-directory-of-claude), run the checks, install the plugin with an empty `CLAUDE_CONFIG_DIR`, try natural requests in two languages, look at the
  page at phone and desktop widths, and follow the [second look](plugin/skills/design/references/second-look.md).
