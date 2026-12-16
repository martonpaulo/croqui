# Accessibility

The base is WCAG 2.2, level AA.

| Check | Minimum |
| --- | --- |
| Text contrast (1.4.3) | 4.5:1, or 3:1 for large text: 24 px, or 18.66 px bold |
| Parts of controls, focus, and graphics people need to understand (1.4.11) | 3:1 |
| Target size (2.5.8) | 24 by 24 px, and 44 by 44 is better on touch |
| Zoom and reflow (1.4.4, 1.4.10) | usable at 200%, and with no sideways scroll at 320 px |

- Color is never the only signal. Add text, an icon, a shape or a position.
- Everything works with the keyboard, in reading order, with a visible focus that nothing covers.
- Every control has a name, a role and a state that a screen reader can say. The name contains the visible text.
- Use real headings in order, real lists, real buttons and the page's language.
- A field has a visible label. Its error is tied to it and says how to fix it.
- A message that appears alone is announced without moving the focus.
- A dialog keeps the focus, closes with Esc and returns the focus to what opened it.
- Dragging has an alternative with single clicks.
- An image that says something has a text alternative. A decorative one is hidden from screen readers.
- Text survives more space between lines and letters (1.4.12). Nobody types the same thing twice in one process (3.3.7) or solves a
  memory test to sign in (3.3.8).
- A language that reads from right to left mirrors the layout.
- Motion follows [motion](motion.md#reduced-motion).
