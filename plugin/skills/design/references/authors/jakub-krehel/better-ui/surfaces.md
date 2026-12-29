# Surfaces

Recipes for concentric radius, optical alignment, shadow rings and image outlines.

## Concentric border radius

> outerRadius = innerRadius + padding + borderWidth

## Optical alignment

### Buttons with text and an icon

Start the icon side at `2px` less padding than the text side, then judge by eye.

### Play button triangles

A triangle centered by its bounding box looks pushed toward its flat side, so shift it toward its point, about `2px`.

### Asymmetric icons

Stars, arrows and carets carry uneven visual weight. Fix the `viewBox` or path in the SVG, so the component needs no extra offset. Where the asset cannot change, nudge its wrapper.

## Shadow recipes

### Light mode

Three layers. The first acts as a 1px ring, `0 0 0 1px` at 6% black. The second adds lift, `0 1px 2px -1px` at 6%, and the third ambient depth, `0 2px 4px` at 4%. On hover, each is 2 points stronger.

### Dark mode

Depth shadows vanish on dark backgrounds, so dark mode keeps one white ring, `0 0 0 1px` at 8% white, and 13% on hover.

### Usage

The transparent border keeps the box the same size as the border it replaces.

## Image outlines

Use `outline` rather than `border` because it never changes the image's size. At `outline-offset: -1px` it sits just inside the edge and follows the corner radius.
