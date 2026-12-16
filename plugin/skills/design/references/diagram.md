# Diagram

A diagram exists when seeing is faster than reading. When one sentence is enough, write the sentence.

## 1. Choose by the question

| Question | Drawing |
| --- | --- |
| Which path do people take? | user flow, with decisions and error exits |
| What happens and how does it feel at each step? | journey, with the pains |
| Where does each thing live? | site map or content tree |
| Who talks to whom, and when? | sequence, one column per participant |
| In which situation can this be? | states, with what moves one to another |
| What changes? | before and after, in the same place and scale |
| How do the cases differ? | the same small drawing, once per case |

## 2. Draw

- One idea per figure. The caption states the conclusion, not the subject.
- Show the mechanism: the path through the box says more than its name.
- Every arrow has a verb: "sends", "refuses", "goes back to".
- About nine elements at most. Above that, make an overview and a detail.
- Align to a grid. Arrows turn at right angles and cross no box or text. A line style has one meaning.
- Shape says what a thing is. Color highlights one path, and is never the only signal.
- The start and the end are easy to find.

Draw it as SVG by the [build rules](build.md), with a title and a description for screen readers.

Check these four, because they fail often:

- **Text size on a phone:** font size × width on the screen ÷ width of the drawing. Below 12 px, make a vertical version for the phone.
- **Line ends:** each line touches both shapes. None stops in the empty space.
- **Themes:** the drawing follows the theme of the page, and a light image does not glare on a dark one.
- **Words:** the same path is written beside the drawing, for who cannot see it.

For a group that will edit it, offer a Mermaid version for FigJam or Miro.

## 3. When it is about numbers

Use a chart, and Claude's own chart skill when the session has one.

| To show | Chart |
| --- | --- |
| which is larger | bars, sorted, from zero |
| how it changed | a line |
| the parts of one whole | one divided bar |
| a relation | points |
| one number | the number, large, with what it is compared to |

The title says what the numbers mean. Put names beside the data instead of a legend. Show the source, the date and what is missing.

## 4. Motion

Animate only a process: one step at a time with back and next, or a dot that follows the path and never covers a label. Follow
[motion](motion.md). Stopped, the drawing still makes sense.
