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

This is true for a prototype too, not only for a product. A second version of the same piece is where a design starts to fall apart.

- Start from the person's own words, names and pictures. Ask for them when they change the design.
- Repeated pieces are one component, written once and filled with data. Content lives apart from the structure.
- **One family of buttons:** one main, one common and one that looks like a link. Each has one look on every ground, light or dark, and one height. Before you draw another,
  use one of these. At the end, list every button, field and card that exists, and join the ones that are almost equal.
- A text that appears in two places comes from one place. A second language is another file of texts, never a copy of the page.

## One width

- A page has **one content width and one left edge**, the same in every section, from the title to the last note.
- **Text fills the width of its column.** Never give a paragraph, a title or a note a width limit of its own: no `max-width`, no `ch`. The hole it leaves on the right looks like a mistake.
- When lines become too long to read, change the layout: a narrower page, a second column, or a picture beside the text.
- Measure it: at 1440 and at 2500 wide, the left and the right edges of every section are equal.

## The phone is a design of its own

Do not only let the desktop version shrink. At 375 and at 412 wide, look at each screen and decide:

- A drawing and its title share one row, or the drawing has the whole width. Never a small drawing alone with a hole beside it.
- A button that fills the width has its text in the center. Buttons of the same group have the same width.
- The menu shows every option without cutting a word, in even rows.
- Short things stay side by side. Only what does not fit goes below.
- Spaces get smaller together, by the same scale. Nothing touches the edge of the screen.
- Nothing important depends on hover. The keyboard and the rounded edges of the phone never cover the field or the main button.
- Look also at the width where the layout changes, and at a tablet: 768.

## Show it, do not fold it

Short content stays open on the page. A toggle that hides three lines costs a click and tells nobody what is inside. Fold only something long that few people need, and say in the label what is there.

Text in its own font appears once. Never show a first font that changes a moment later: load the font before the text, or keep the first one.

## Stay still

- A change of [state](states.md) or version does not move what follows. On option boards and pages, keep all versions in one cell with the height of the tallest.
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

Capture it at 375 and 1440 px, and look at each image. Check also 320 for sideways scroll, 412 and 768 for the layout, and 2500 for equal edges:

- nothing cut, overlapping, squeezed or scrolling sideways;
- every control changes something visible, with the mouse and the keyboard, and can go back;
- animations move, and stop with reduced motion;
- text inside a drawing is readable at the phone width, or the phone has its own drawing;
- all the requested content is there: count it;
- the first screen says what it is in five seconds.

One capture per screen and size is usually enough. Repeat only what changed.
