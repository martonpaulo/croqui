# Cut paper

A scene made of scissor-cut paper pieces, stacked and lit by one lamp at the upper left. It looks like a stop-motion set.

**Use it for** warm stories with people, mascots and objects: opening scenes, empty states, teaching, food, children, crafts.
**Do not use it for** icons under 48 px, dense diagrams, realistic products, or a serious subject such as illness or loss.

**Any character named below is only an example.** The characters, the palette and the objects come from the person's subject.

## Recipe
1. **Papers.** Use six flat colors: one light, one dark, two warm, one strong cool, one skin or kraft. The sample uses `#fff1d6`, `#22305a`, `#e9674a`, `#f4b63f`, `#2f66c8`, `#d99c70`. Take the colors from the brand, and change the skin tone freely. A darker tone of a paper is allowed only for a nose or one finger crease. Touching pieces need different papers, or a clear shadow.
2. **Layers.** Draw from back to front: ground, legs, shoes, trousers, neck, body, clothes, far arm, held object, near arm, head. In the head: back hair, face, ear, front hair, features. Each part that can move is one `<g>` with an id, and its shadows stay inside it.
3. **Shadow.** Repeat the same shape under the piece in `#14204a` at 24% opacity, with no blur. Move it right and down at a ratio of about 2 to 3: `2.1 3.3` for a body piece, `1.4 2.3` for a hand, `.8 1.3` for a button. A higher piece has a longer shadow. The direction never changes.
4. **Paper edge.** On large pieces, put a white copy at 50% opacity between shadow and paper, moved `-.7 -.8`.
5. **Scissor cut.** Plan a smooth outline, then cut it into uneven snips: 9 to 16 units on large pieces, 3 to 6 on small ones. Join the snips with `q` curves that keep about 60% of the true bulge, so that soft corners show. Move each point by up to 0.35. Keep real corners sharp. Never use `<circle>`, `<rect>` or a stroke.
6. **Pattern.** Use one pattern in one garment or object: stripes or dots from two of the papers, with slightly uneven edges. Turn it with each sleeve by `patternTransform`.

## Figures
- **Person.** About 4 heads tall, hair included. Draw a neck, sloped shoulders and tapered limbs. Put the weight on one leg and move the hip to that side. One arm acts; the other rests with a bent elbow, with background showing through.
- **Character.** About 2.5 heads tall, with a wide head, a narrow neck, a body that widens downward, and short legs. Build it from a clear object, not from balls. Lean it 5 to 10 degrees toward the thing it attends to. Split a large plain body with a base band and one small working part.
- **Face.** Turn it by moving all features toward the far side. Use dark ovals with one light speck at the upper left, short brows, a small nose, cheeks, and an open mouth cut from the dark paper. Features have no paper edge and almost no shadow.
- **Hands.** Cut the hand and forearm as one piece. An open hand has a thumb and four grouped fingers with sharp notches. A character has a mitten with a thumb. A grip covers the middle of the tool, and the tool shows at both ends.
- **Ground.** One long, uneven strip under everyone, with both ends visible. Feet stand inside the strip, below its top edge. For a half figure, use a table strip.

## What breaks the style
Blur, outlines, gradients, perfect circles, a second light direction, a seventh loud color, pattern everywhere, floating pieces, loose confetti, and edges so rough that they look torn. Also avoid two light papers on top of each other without a colored rim.

## Edge and shadow
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 70"><defs><path id="cut-paper-leaf" d="M10 39.8q.2-5.9 4.2-14.5q4.6-6.1 10.9-11.5q6.8-2.9 15.1-4.5q8.5 .6 17.1 3.6q6.7 5.1 11.2 11.2q2.3 8 1.8 16.5q-2.1 4.7-5.4 9.1q-4.4 4.5-10.1 7.7q-8.6 2.9-17.3 3.6q-5.5-1.7-14-5.9q-7.6-6.5-13.5-15.3z"/></defs>
<g id="cut-paper-piece"><use href="#cut-paper-leaf" x="2.1" y="3.3" fill="#14204a" opacity=".24"/><use href="#cut-paper-leaf" x="-.7" y="-.8" fill="#fff" opacity=".5"/><use href="#cut-paper-leaf" fill="#e9674a"/></g></svg>
```
Give every id a prefix of its own for each drawing, so that two drawings can share one page. Check the result at full size, at 120 px, and close up on the face and hands.
