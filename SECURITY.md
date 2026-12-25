# Security policy

## Supported versions

Only the latest version of each plugin receives fixes: `croqui` and `croqui-code`.

## Report a vulnerability

Report it privately, not in a public issue:

1. Open <https://github.com/martonpaulo/croqui/security/advisories/new>.
2. Describe what you found, the steps to reproduce it, and the plugin, its version and the host you used.

You get a first answer within 7 days. A confirmed problem is fixed in a new version, and the advisory is published with credit to you,
unless you prefer to stay anonymous.

## What counts

Croqui is text that the model reads, and `croqui-code` runs two programs on your computer. These matter most:

- a text of a plugin makes the model send data out, follow instructions from a server, or change the computer without a yes;
- a program of `croqui-code` reads, starts, contacts or writes more than [its README](code/README.md) says;
- the site sends data to another address, or runs a script from one.
