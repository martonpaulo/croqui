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

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 300" style="--coat:#e9674a;--line:#1d2440" data-lines="3" data-ground="284" data-max-bytes="20000">
<title>Ana, an invented example</title>
<style>.o{stroke:var(--line);stroke-width:3}</style>
<defs>
  <g id="ana-torso"><path class="o" fill="var(--coat)" d="M-20-60H20L16 0H-16Z"/></g>
  <g id="ana-arm-near"><path class="o" fill="var(--coat)" d="M-8 0A8 8 0 0 1 8 0L7 32A7 7 0 0 1-7 32Z"/></g>
</defs>
<symbol id="ana-waving" viewBox="0 0 220 300">
  <title>Ana waves, happy</title>
  <g transform="translate(110 284)">
    <use href="#ana-torso"/>
    <g transform="translate(-19 -54) rotate(115)"><use href="#ana-arm-near"/></g>
  </g>
</symbol>
<use href="#ana-waving" width="220" height="300"/>
<view id="ana-view-waving" viewBox="0 0 220 300"/>
</svg>
```

## Add a pose later

Start from the file alone. Copy the nearest pose, give it a new name and title, and change only its angles and positions. When it needs something that no part has, add one part with `data-extra`. Place it one cell after the last pose, with its view, and widen the `viewBox` of the sheet. The parts and the
other poses stay the same, byte for byte. Run the check again.

## The check

It refuses the sheet when:

- the file is not valid XML, read as text before a page repairs it;
- a line width or a color is not in the declared list;
- a transform has `scale`, `skew` or `matrix`;
- a pose has a part missing that is not an extra one, or a shape of its own;
- a pose leaves its cell or its ground line, unless it is declared as a jump;
- an id repeats, or a `use` leads to nothing;
- the sheet or a pose has no title;
- the file has a script, an outside address, a picture or a filter;
- the file is larger than the declared limit.

Copy this function into the preview page, give it the text of the file, and show what it returns. Keep the text of the file in the page
apart from the drawing, so that the browser cannot repair it first. An empty list passes.

```js
function checkSheet(text) {
  var problems = [], NS = "http://www.w3.org/2000/svg";
  var doc = new DOMParser().parseFromString(text, "image/svg+xml"), svg = doc.documentElement;
  if (doc.getElementsByTagName("parsererror").length || svg.localName !== "svg") return ["The file is not valid XML."];
  var size = new TextEncoder().encode(text).length, limit = Number(svg.getAttribute("data-max-bytes") || 20000);
  if (size > limit) problems.push("The file has " + size + " bytes, and the limit is " + limit + ".");
  if (/<(script|image|filter|foreignObject)\b|\son[a-z]+\s*=/i.test(text)) problems.push("The file has a script, a picture or a filter.");
  if (/\bhttps?:|\bdata:|href\s*=\s*"(?!#)/i.test(text.replace(/xmlns(:\w+)?\s*=\s*"[^"]*"/g, ""))) problems.push("The file has an outside address.");
  var names = {}, values = {};
  (svg.getAttribute("style") || "").split(";").forEach(function (rule) {
    var pair = rule.split(":");
    if (pair.length === 2 && pair[0].trim().indexOf("--") === 0) { names[pair[0].trim()] = 1; values[pair[1].trim().toLowerCase()] = 1; }
  });
  var widths = (svg.getAttribute("data-lines") || "").split(/\s+/).filter(Boolean).map(Number);
  var colors = text.match(/(?:^|[^\w-])(?:fill|stroke|stop-color)\s*[:=]\s*"?\s*[^;"'}\s>]+/g) || [];
  colors.forEach(function (found) {
    var value = found.replace(/^[^:=]*[:=]\s*"?\s*/, ""), variable = /^var\((--[\w-]+)\)$/.exec(value);
    if (!/^(none|transparent|currentColor)$/i.test(value) && !(variable && names[variable[1]]) && !values[value.toLowerCase()]) problems.push("The color " + value + " is not declared.");
  });
  (text.match(/stroke-width\s*[:=]\s*"?\s*[\d.]+/g) || []).forEach(function (found) {
    var width = Number(found.replace(/^[^\d.]*/, ""));
    if (widths.indexOf(width) < 0) problems.push("The line width " + width + " is not declared.");
  });
  if (/transform\s*[:=]\s*"?[^;">]*\b(scale|skew|matrix)/i.test(text)) problems.push("A transform uses scale, skew or matrix.");
  var ids = {};
  Array.prototype.forEach.call(doc.querySelectorAll("[id]"), function (element) {
    if (ids[element.id]) problems.push("The id " + element.id + " repeats.");
    ids[element.id] = 1;
  });
  var target = function (use) { return (use.getAttribute("href") || use.getAttributeNS("http://www.w3.org/1999/xlink", "href") || "").slice(1); };
  Array.prototype.forEach.call(doc.getElementsByTagName("use"), function (use) {
    if (!ids[target(use)]) problems.push("A use leads to #" + target(use) + ", which does not exist.");
  });
  if (!doc.querySelector("svg > title")) problems.push("The sheet has no title.");
  var parts = Array.prototype.map.call(doc.querySelectorAll("defs > g[id]:not([data-extra])"), function (part) { return part.id; });
  var poses = doc.querySelectorAll("symbol"), ground = Number(svg.getAttribute("data-ground"));
  var stage = document.createElementNS(NS, "svg");
  stage.setAttribute("style", "position:absolute;left:-10000px;top:0");
  Array.prototype.forEach.call(doc.querySelectorAll("defs, style"), function (node) { stage.appendChild(document.importNode(node, true)); });
  document.body.appendChild(stage);
  Array.prototype.forEach.call(poses, function (pose) {
    var name = pose.id || "a pose", used = {};
    if (!pose.querySelector(":scope > title")) problems.push("The pose " + name + " has no title.");
    Array.prototype.forEach.call(pose.querySelectorAll("*"), function (node) {
      if (["g", "use", "title", "desc"].indexOf(node.localName) < 0) problems.push("The pose " + name + " draws a " + node.localName + " of its own.");
      if (node.localName === "use") used[target(node)] = 1;
    });
    parts.forEach(function (part) { if (!used[part] && !Object.keys(used).some(function (id) { var extra = doc.getElementById(id); return extra && extra.getAttribute("data-extra") === part; })) problems.push("The pose " + name + " has no " + part + "."); });
    var cell = (pose.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number), group = document.createElementNS(NS, "g");
    Array.prototype.forEach.call(pose.childNodes, function (node) { if (node.localName !== "title") group.appendChild(document.importNode(node, true)); });
    stage.appendChild(group);
    var box = group.getBBox(), bottom = box.y + box.height;
    if (cell.length === 4 && (box.x < cell[0] - 0.5 || box.y < cell[1] - 0.5 || box.x + box.width > cell[0] + cell[2] + 0.5 || bottom > cell[1] + cell[3] + 0.5)) problems.push("The pose " + name + " leaves its cell.");
    if (ground && (pose.hasAttribute("data-jump") ? bottom > ground + 2 : Math.abs(bottom - ground) > 2)) problems.push("The pose " + name + " leaves the ground line.");
  });
  stage.remove();
  return problems;
}
```

The check proves that every pose uses the same parts, lines and colors. It does not prove that a pose is good: a hand can still go behind the
hair. Looking stays required.

## Use one pose

- In a page or a slide, show one pose by its view. In Claude, a published Artifact shows it the same way, when the file is inside it.
- Test it in each browser where people will see it.
- A scene with the character places a pose, and draws only what is around it.
