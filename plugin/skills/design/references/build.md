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
- **One family of buttons:** one main, one common and one that looks like a link. Each has one look on every ground, light or dark, and one height. Before you draw another,
  use one of these. At the end, list every button, field and card that exists, and join the ones that are almost equal.
- A text that appears in two places comes from one place. A second language is another file of texts, never a copy of the page.

## Stay still

- On option boards and pages, changing a version does not move what follows. Keep all versions in one cell with the height of the tallest.
- Short information beside long text, such as a status or a price, never shrinks or leaves its box.
- A hidden control is really hidden, and the keyboard focus moves to what replaced it.
- When items wrap, the arrow between them points to the next one.

## Groups and surfaces

- **Choices and what they change are two regions.** Give the choices a visible label that says what to do. Leave clearly more space
  between the two regions than inside each one, or draw a line.
- Space shows what belongs together: small inside a group, larger between groups. Two equal spaces say nothing.
- **An inner surface contrasts with the one that holds it**, and never repeats the color behind its container. It would look like a hole.
- Items in one row share a baseline or a center. A symbol beside a word does not move it.
- An inner corner is smaller than the outer one: the outer radius less the space between them.

## Examples people can use

An interactive example explains itself in three parts: what you do, what happens, and what it changes later. When a person needs to
guess one of them, remove controls or add words.

## Type

Use few sizes and few weights, all from tokens. Digits that people compare have equal width. Balance the lines of a title. A title, a
button and an error wrap instead of being cut. Text cut on purpose has a way to read the whole.

## Links

A link to another site carries the symbol that the icon set of the project uses for it, usually a box with an arrow leaving it. Only
the words are underlined, never the symbol. The last word and the symbol stay together, so the symbol never starts a line alone. The accessible name says that it opens in a new tab.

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
