# Build rules

For everything you create: prototypes, option boards, pages and diagrams.

## One file, nothing to install

Deliver one HTML file with its styles and script inside, that opens with a double click. A web font has a fallback.

## Tokens

- Use the project's tokens when they exist.
- Otherwise, open the styles with one token block: color, type, space, radius, border, shadow, size and duration.
- Name a token by its role: `--action`, `--danger`, `--space-section`. Values live only in that block.
- Outside it, there are no loose values. The exceptions are hairlines and the coordinates of a drawing.
- One visual decision has one token. Two values that are almost equal are one token.

## Once

- Repeated pieces are one component, written once and filled with data. Content lives apart from the structure.
- A text that appears in two places comes from one place. A second language is another file of texts, never a copy of the page.

## Stay still

- Changing an option, a tab or a state does not move what follows. Keep all versions in one cell that has the height of the tallest.
- Short information beside long text, such as a status or a price, never shrinks or leaves its box.
- A hidden control is really hidden, and the keyboard focus moves to what replaced it.
- When items wrap, the arrow between them points to the next one.

## Links

A link to another site carries the symbol that the icon set of the project uses for it, usually a box with an arrow leaving it. Only
the words are underlined, never the symbol. The accessible name says that it opens in a new tab.

## People

Follow [accessibility](accessibility.md). Content is readable with no interaction and with motion off. Example data is marked as an
example, outside the design when it is a prototype.

## Look at it

Capture it at a phone width (375 px) and a desktop width (1440 px), and look at each image:

- nothing cut, overlapping, squeezed or scrolling sideways;
- every control changes something visible, with the mouse and the keyboard, and can go back;
- animations move, and stop with reduced motion;
- text inside a drawing is readable at the phone width, or the phone has its own drawing;
- all the requested content is there: count it;
- the first screen says what it is in five seconds.

One capture per screen and size is usually enough. Repeat only what changed.
