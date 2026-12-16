# Prepare Croqui

Once, and with one yes. Say first, in the person's words: "I will create your taste notebook, make Claude read it in
every conversation, and let Claude read and change that folder without asking each time. Claude Code may ask you to confirm. Can I do
it?"

After the yes, keep a copy of each file before you change it, and skip what is already there:

1. Create `~/croqui/notebook.md` from the [template](notebook-template.md), with its titles in the person's language. If it exists,
   leave it as it is.
2. Add the line `@~/croqui/notebook.md` to `~/.claude/CLAUDE.md`. Create the file when it is missing, and change nothing else in it.
3. In `~/.claude/settings.json`, add to `permissions.allow`, keeping everything that is there:
   `Read(~/croqui/**)`, `Edit(~/croqui/**)` and `Read(~/.claude/plugins/cache/croqui/**)`. Nothing else.
4. Read the settings file back. If it is not valid, restore the copy. Then delete the copies.
5. Say what changed in one sentence, and offer three quick questions to start the notebook: something they love, something they
   avoid, and how they like to be asked.

## Undo it

When the person asks to remove Croqui: take out the line of step 2 and the three permissions of step 3, then uninstall the plugin
with the two that came with it (`claude plugin uninstall croqui@croqui --prune`). Ask before you delete the `croqui` folder, because the
notebook is theirs.

## After a no

Work normally and do not offer it again in this conversation. Croqui works without this step. It only asks for
confirmation more often.
