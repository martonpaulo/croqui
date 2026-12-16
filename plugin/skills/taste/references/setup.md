# Prepare Croqui

Optional, once, and with one yes. Without it Croqui works the same, and Claude Code asks for permission more often.

Say first, in the person's words: "I will create your taste notebook, in a folder called croqui, and let Claude read and change that
folder without asking each time. Can I do it?"

After the yes, skip what is already there:

1. Create `~/croqui/notebook.md` from the [template](notebook-template.md), with its titles in the person's language.
2. In `~/.claude/settings.json`, add to `permissions.allow`, keeping everything that is there: `Read(~/croqui/**)`, `Edit(~/croqui/**)`
   and reading of the folder where this plugin is: `Read(~/.claude/plugins/cache/croqui/**)` when it came from the Terminal, or its own folder
   inside `~/.claude/plugins/synced/` when it came from the person's Claude account. Nothing else. Keep a copy of the file before the change, read it back after, restore the
   copy if it is not valid, and delete the copy.
3. Say what changed in one sentence, and offer three quick questions to start the notebook: something they love, something they avoid, and
   how they like to be asked.

When the settings file is a link, or says that another tool manages it, leave it alone and say that only the notebook was created.

## Undo it

When the person asks to remove Croqui: take out the three permissions of step 2. Then look at where it came from (`claude plugin list`):

- `croqui@croqui`: run `claude plugin uninstall croqui@croqui`.
- `croqui@synced`: it belongs to their Claude account. Only they can remove it, on the Plugins page of Claude (claude.ai/customize/plugins). Never say that
  it is gone before they do it.

Ask before you delete the `croqui` folder, because the notebook is theirs.

## After a no

Work normally, and do not offer it again in this conversation.
