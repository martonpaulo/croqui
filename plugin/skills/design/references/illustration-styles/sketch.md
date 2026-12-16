# Sketch style

A designer's quick drawing in brush pen: one dark uneven line over flat color that does not quite meet it.

**It fits** friendly explanations, characters, small scenes and empty screens. **It does not fit** interface icons under 24 px,
technical diagrams that need exact measures, serious or legal messages, and realistic products.

**The people, the robot and their colors below are only examples of proportion.** Never put them in another person's work: the characters, the palette and the objects come from the subject.

- **Canvas:** spots are 240 × 200 with the ground at y=184. Line widths below are for that size.
- **Light:** always from the upper left, also when a character is mirrored. The shadow is one darker flat shape on the right and bottom.
- **Line:** ink `#1d2440`. Draw each stroke as a filled shape, not with `stroke`: go along one side of the line, then return along the other, 2 to 3.3
  apart in the middle and about a third of that at the ends. Let the width vary by 15%. Outer contours are heaviest, face and folds are 1.6 to 2.4.
- **Open ends:** build a contour from two to four strokes. They almost meet, or cross by 1 unit. Add one thin searching line (1.2) beside one large contour.
- **Color:** put it under the line and move it 1 to 2 units right and down. A thin gap at the upper left shows the background and reads as light.
- **Corners:** objects have straight sides with a slight bow and strokes that cross at the corner. Devices and bubbles have round corners of 7 to 11.
- **Tones:** one flat color and at most one shadow tone per shape. No gradient, texture, blur or transparency, except the contact shadow.
- **Palette:** blue `#4b86f2` with `#2f63cf`, cream `#fff6e3`, coral `#ff7457`, yellow `#ffc93f` with `#f0a526`, green `#58b98b`, purple `#8f7be0`,
  paper `#fffdf8`. The designer: skin `#fad5bf` with `#eba78f`, hair `#f2cd6b` with `#d9a441`, jacket `#f0a3ad`, trousers `#8c2f45`. Use three or four in a scene, over a pale background.
- **People:** about four heads tall, with a neck, sloping shoulders, a waist, elbows and wrists. Put the weight on one leg and tilt the hips against the shoulders.
  Loose hair is four to six large curly masses with scalloped edges, in two tones, plus a few lines for the curls. Clothes are plain.
- **Robot:** about 2.3 heads tall without the antenna. A wide rounded box for the head, cream face plate turned to one side, coral ear and antenna tip, pencil behind the ear, short neck,
  pear body, arms with a clear shoulder and elbow (the near one `#5b92f6` over the body, the far one `#2f63cf` behind it), cream mittens, coral sneakers with a cream sole. From one drawing to the next, keep the size and the colors of a character. Change the lean, gaze, brows and hands.
- **Face:** the robot has tall dark ovals with one white dot. People have small white eyes with the pupil against the side they look at. Both have short brows, a small mouth and
  coral cheeks. A person also has a tiny nose. Move eyes, brows and mouth together toward the subject.
- **Hands:** a mitten with a separate thumb and two or three finger lines. The wrist is narrower than the hand. A person's hand, from wrist to fingertip, is as long as the face from chin to brow, or shorter. A hand touches what it holds and covers its edge.
- **Ground:** one long stroke with thin ends, and a small ink shadow at 16% under the feet. Everything stands on it, is held, or is a bubble with a tail.
- **Dark background:** draw the outer line in cream, or place the character on a light surface such as a screen.

**What breaks it:** a uniform `stroke`, closed perfect outlines, color that fills the line exactly, a ball for a body, tube arms with no elbow, more than two shadow tones,
hearts, stars, sparkles, and the same pose repeated.

Snippet: a mug on the ground. Color first and slipped, then tapered strokes, with a gap at the upper left.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 70" fill="#1d2440">
  <path fill="#ff7457" d="M19 17L53 17L50 56L23 56z"/>
  <path fill="#d9553b" d="M44 17L53 17L50 56L39 56z"/>
  <path d="M16 16.4C18 30 18 42 21 55L22 54.8C21 42 21 30 17.2 16z"/>
  <path d="M15 14.6C28 13 40 13.4 53 15L53 16C40 16.2 28 16 15 15.6z"/>
  <path d="M51 14C51.4 28 50 42 47.4 55.6L48.8 56C53 42 54.6 28 52.2 14z"/>
  <path d="M51 24C62 20 67 27 64 34C61 41 55 43 49 43.4L49 44.6C57 45 64 42 66.6 35C70 25 62 17 51 22.8z"/>
  <path d="M4 57C28 55.4 52 56 76 56.8L76 57.2C52 58.8 28 58.6 4 57.4z"/>
</svg>
```
