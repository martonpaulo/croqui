# Prepare Croqui

Optional, once, and with one yes. Without it Croqui works the same, and Claude Code asks for permission more often.

Say first, in the person's words: "I will create your taste notebook, in a folder called croqui, and let Claude read and change that
folder without asking each time. Can I do it?"

After the yes, skip what is already there:

1. Create `~/croqui/notebook.md` from the [template](notebook-template.md), with its titles in the person's language.
2. In `~/.claude/settings.json`, add to `permissions.allow`, keeping everything that is there: `Read(~/croqui/**)`, `Edit(~/croqui/**)`
   and `Read(~/.claude/plugins/cache/croqui/**)`. Nothing else. Keep a copy of the file before the change, read it back after, restore the
   copy if it is not valid, and delete the copy.
3. Say what changed in one sentence, and offer three quick questions to start the notebook: something they love, something they avoid, and
   how they like to be asked.

When the settings file is a link, or says that another tool manages it, leave it alone and say that only the notebook was created.

## Undo it

When the person asks to remove Croqui: take out the three permissions of step 2, then uninstall the plugin with the two that came with it
(`claude plugin uninstall croqui@croqui --prune -y`). Ask before you delete the `croqui` folder, because the notebook is theirs.

## After a no

Work normally, and do not offer it again in this conversation.
