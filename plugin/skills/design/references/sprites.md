# Sprites

The word has four meanings. The place where it will be used decides which one: ask when it is not clear.

| Meaning | For | Result |
| --- | --- | --- |
| The same character in several still poses | a mascot for empty screens, a lesson, slides | one SVG pose sheet, by [pose sheet](pose-sheet.md) |
| The same character in many poses, frame by frame | a game, an animated mascot | a sheet and its data |
| Pixel art | a game or a retro look | small images, enlarged by whole numbers |
| Many icons in one file | a site or an app | one SVG with a named symbol for each icon |

For a site, a drawing with separate parts that CSS moves is usually lighter and sharper than frames. Suggest it first, by [illustration](illustration.md) and [motion](motion.md).

## A character that moves

1. **Approve one master drawing:** whole body, neutral pose, plain background. Every frame starts from it, never from the previous frame. A [pose sheet](pose-sheet.md) is a good way to approve it.
2. **List the actions** with the person. A good start is standing (4 frames), walking (8) and jumping (5 or 6).
3. **Build it with joints:** head, body, upper and lower arms and legs, each part with its pivot. Change the pose, never redraw the character.
4. **Keep one cell size, one scale and one ground line**, with about 15% of empty margin. Only a jump leaves the ground.
5. Make the arm and the leg that are farther away darker, or they disappear. In a walk, the second half repeats the first with the other leg.
6. **Look at the sheet and at the loop in motion**, on a light and on a dark background.

Deliver the editable drawing, a transparent PNG at normal and double size, a file with the position, the duration and the name of each action, and a short preview that moves.

## Limits

You do well: flat, line, cut paper and geometric characters, and pixel characters up to about 48 px. Painted textures, complex anatomy and a real person's likeness need an
image model or an illustrator. See the [known list](known-extras.md).
