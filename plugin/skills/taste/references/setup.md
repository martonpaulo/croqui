# Prepare Croqui

Optional, and once. Without it Croqui works the same: the notebook is created with its first rule.

**In the claude.ai chat, stop here:** create nothing, and say that the notebook works in the Code tab of the Claude app. The temporary disk of the chat is not the person's computer.

Say first, in the person's words: "I will create your taste notebook, a text file in a folder called croqui. Can I do it?"

After the yes:

1. Create `~/croqui/notebook.md` from the [template](notebook-template.md), with its titles in the person's language. Keep a notebook that already exists.
2. Say what changed in one sentence, and offer three quick questions to start it: something they love, something they avoid, and how they like to be asked.

Never change the settings or the permissions of Claude. The app can ask the person before Croqui opens or changes that folder. Say that this question is normal, and that they can choose to always
allow it there.

## Undo or remove it

1. Look for what an older version left: in `~/.claude/settings.json`, the lines of `permissions.allow` with `~/croqui/` or with the folder of this plugin. When they exist, show them, and take out only them after a yes.
   When the file is a link, or another tool manages it, say so and leave it alone.
2. Find where Croqui came from, with `claude plugin list`:
   - `croqui@croqui`: run `claude plugin uninstall croqui@croqui` after the yes.
   - `croqui@synced`, or the command does not exist: only the person can remove it, on the Plugins page of Claude (claude.ai/customize/plugins). Never say that it is gone before they do it.
3. Say that the `croqui` folder and the `design` folders inside projects stay, because they belong to the person. Delete one only when they ask, after showing what is inside.

## After a no

Work normally, and do not offer it again in this conversation.
