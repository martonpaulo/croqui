# Motion

## Should it move?

- Each animation has one reason: show where something came from, show a change of state, explain, answer an action, or avoid a sudden
  jump.
- An action repeated many times a day, or started by the keyboard, does not animate.
- A number animates only when its value really changed.

## Starting durations

| Element | Duration |
| --- | --- |
| Press | 100 to 160 ms |
| Tooltip | 125 to 200 ms |
| Menu | 150 to 250 ms |
| Dialog, panel, notice | 200 to 500 ms |

They fit a working interface. An illustrated scene follows its own rhythm.

## How

- Enter and leave with an ease-out curve. Closing is faster than opening.
- Start near the final size, never from zero. A menu grows from the button that opened it.
- Animate `transform` and `opacity`. Width, height and position make the page slow.
- Use a transition for what can be interrupted.
- Movement on hover belongs inside `@media (hover: hover) and (pointer: fine)`.

## Reduced motion

With `prefers-reduced-motion: reduce`, movement, scale and automatic repetition stop. A short change of color or opacity can stay.
Automatic motion longer than five seconds has a visible pause button (WCAG 2.2.2).

## See it move

A CSS rule can cancel an animation with no error. A general selector such as `svg g[class]` beats `.float`. Write it as
`svg g:where([class])`. Compare two moments, then test with reduced motion.
