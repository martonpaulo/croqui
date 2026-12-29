# Pose sheet

The result is one SVG file that holds one character in many poses. A pose added months later is still the same character, because every
pose is built from the same parts, and no pose draws anything of its own.

## When

| The person wants | Answer |
| --- | --- |
| One scene, once | a normal [illustration](illustration.md) |
| A mascot in empty screens, errors, onboarding or email | pose sheet |
| A lesson, or cards with actions | pose sheet |
| Slides or a story with a character that returns | pose sheet, and scenes built from it |
| A character that waves on a page | one pose with moving parts, by [motion](motion.md) |
| A game | a pose sheet to approve the character, then frames, by [sprites](sprites.md) |
| Pixel art, a photo, a painted look, strong perspective | another route, by [illustration](illustration.md#7-when-this-is-not-enough) |

Suggest it in one line from the third picture of the same character, or when the pictures will come over months. Never for one scene.
In Portuguese, call it "folha de poses".

## Steps

1. **Choose the style first,** by [style-board](style-board.md). Write the line widths, the colors and the shadow that never change. A style
   with no outline, such as picture-book or cut-paper, declares no line width. A style with an uneven line, such as sketch, draws its lines as
   filled shapes, so it declares none either.
2. **List the poses with the person:** a name, one sentence that the pose must say, and where it will be used. Six at most in the first round.
3. **Draw the standing pose** and get a yes.
4. **Split it into parts,** each drawn once, with its joint at 0,0. The near limb and the far limb are two parts, and the far one is darker.
5. **Write each pose with only `use`, `translate` and `rotate`.** A pose never draws. No `scale`, because it changes the line.
6. **Look at it** large, at real size, and filled with black. Ask what each pose says, without its name. A pose that nobody names is changed.
7. **Run the check below.** Fix a part or an angle, and never draw again.
8. **Keep it** as `design/characters/<name>.svg`, with its rules in `design/illustration.md`, as [style-board](style-board.md#6-keep) says.

## The file

- A part is a `g` with an id, inside `defs`. A `symbol` would cut a part that turns.
- A part that only some poses need, such as closed eyes or an object in the hand, is also in `defs`, and has `data-extra`. When it takes the
  place of a part, the value is the id of that part, as in `data-extra="ana-eyes"`. Every other part is in every pose.
- A pose is a `symbol` with the cell as its `viewBox`, and a `title`. A pose that jumps has `data-jump`.
- The sheet places every pose with a `use`, side by side, one cell apart, so the whole file shows all of them. A symbol alone is never drawn.
- A `view` for each pose, with the `viewBox` of its place, so that a page or a slide shows one pose with the address of the file, a `#`, and the id of the view.
- Colors are variables on the `svg`. Each id starts with the name of the character.
- The `svg` declares its rules: `data-lines` (the line widths), `data-ground` (the ground line, in the cell) and `data-max-bytes`.
  20 000 bytes for six poses is a starting value, and not a standard.

For an invented character called Ana, the parts are `ana-torso`, `ana-arm-near` and so on. The pose `ana-waving` places each part by its id: the torso at the feet, and
the near arm at the shoulder, turned 115 degrees. The view is `ana-view-waving`.

## Add a pose later

Start from the file alone. Copy the nearest pose, give it a new name and title, and change only its angles and positions. When it needs something that no part has, add one part with `data-extra`. Place it one cell after the last pose, with its view, and widen the `viewBox` of the sheet. The parts and the
other poses stay the same, byte for byte. Run the check again.

## The check

Refuse the sheet when:

- the file is not valid XML: read it as text, because a browser can repair it;
- a line width or a color is not in the declared list;
- a transform has `scale`, `skew` or `matrix`;
- a pose has a part missing that is not an extra one, or a shape of its own;
- a pose leaves its cell or its ground line, unless it is declared as a jump;
- an id repeats, or a `use` leads to nothing;
- the sheet or a pose has no title;
- the file has a script, an outside address, a picture or a filter;
- the file is larger than the declared limit.

Go through this list with the file open, one line at a time, and look for each fault in the text of the file. Then open the sheet in a browser and look at every pose. Say
which lines you could not check.

The check proves that every pose uses the same parts, lines and colors. It does not prove that a pose is good: a hand can still go behind the
hair. Looking stays required.

## Use one pose

- In a page or a slide, show one pose by its view. In Claude, a published Artifact shows it the same way, when the file is inside it.
- Test it in each browser where people will see it.
- A scene with the character places a pose, and draws only what is around it.
