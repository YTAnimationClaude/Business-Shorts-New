# Engine reference

Videos are code. A scene is a pure function `render(t)` that returns an SVG string for a 1080 x 1920
frame; headless Chromium screenshots every frame and ffmpeg joins them. No DOM state, no CSS animation,
no randomness without a seed: any frame can be rendered alone and always looks the same.

```
engine/core.js        maths, easing, SVG helpers, palette
engine/character.js   person(), idle(), talk(), blink(), bubble(), nameTag(), handPos()
engine/video.js       makeVideo(): narration timings -> scenes -> frames, captions
engine/props/*.js     reusable drawn props and set pieces (one function each, local origin)
engine/stage.html     the page Chromium renders
videos/<id>/          script.json, cast.js, scenes/*.js, video.js, build/ (generated, not in git)
```

## core.js

- Constants: `W`=1080, `H`=1920, `INK`, `SW`=7, palette `C` (wall, floor, wood, red, yellow, green, navy, skin1-4, grey1-6 ...).
- Time: `ramp(t, t0, t1, ease.inOut)` gives 0..1; `tween(t, t0, t1, a, b, e)`; `keys(t, [[time, value], ...])`;
  `pop(t, t0, d)` scale 0 -> overshoot -> 1; `popInOut(t, t0, t1)`; `shake(t, t0, amp, d)`; `wob(t, speed, seed)` -1..1;
  `rnd(seed)` 0..1; `typed(str, t, t0, cps)` typewriter substring; easings `ease.linear|in|out|inOut|outQuad|back|elastic|bounce`.
- Shapes (all take an options object `{fill, stroke, sw, op, dash, r}`; stroke defaults to INK at 7 px, fill to none):
  `path(d, o)`, `rect(x, y, w, h, o)`, `circle(cx, cy, r, o)`, `ellipse(cx, cy, rx, ry, o)`, `line(x1, y1, x2, y2, o)`,
  `poly([[x, y], ...], o)`, `flat(d, fill, op)` (no outline).
- Text: `text(str, x, y, {size, font: 'print'|'hand'|'brush'|'marker', fill, anchor, weight, rot, outline, ow, op})`,
  `textBlock('two\nlines', x, y, o)`.
- Groups: `at({x, y, s, sx, sy, r, op}, ...children)` translate, rotate, scale about the local origin;
  `cam({zoom, fx, fy, dx, dy, rot}, ...children)` camera that brings the focus point to the frame centre;
  `zoomAt({zoom, fx, fy, rot}, ...children)` zooms about a point without moving it (the usual slow push-in); `bg(fill)`; `rays(cx, cy, r0, r1, n, color, rot, op)`;
  `clipRect(x, y, w, h, r)` returns `[defsString, id]`, use as `defs + at({clip: id}, ...)`.

## character.js

`person(cfg, pose)` draws a figure with its feet at the local origin (standing height about 470 units).
Head centre is (0, -372) with radius 96; shoulders are at (+-72, -258). Arms and legs are ink lines of width
`ARM_W` with no hands: `armL` / `armR` give the point where the arm line ends. `tone(hex, k)` lightens or darkens a colour.

- `cfg`: `{ skin, hair: 'side'|'short'|'curly'|'spiky'|'parted'|'sides'|'bob'|'bun'|'cap'|'bald', hairColor,
  glasses: 'rect'|'round', moustache, beard, shoeColor, outfit: { type: 'shirt'|'suit'|'jacket'|'hoodie'|'tee'|'dress'|'apron'|'plaid', color, shirt, tie } }`
- `pose`: `{ view: 'front'|'back', face: -1..1 (head turn), lookX, lookY, mood: 'neutral'|'happy'|'worried'|'angry'|'surprised'|'sad'|'determined'|'smug',
  mouth: 'smile'|'grin'|'frown'|'wavy'|'o'|'gasp'|'smirk'|'flat', talk: 0..1, blink: 0..1, eyes: 'closed'|'happy'|'x', wide,
  armL, armR: preset or [x, y] hand position in local units, legs: true|false|'sit', stride: -1..1, tilt, bob, lean, sweat, tear, blush,
  shadow: false, holdL, holdR: svg drawn at the end of that arm }`
- Arm presets: `down hip up cheer point out chin head phone table chest cross shrug wave forward face`.
  `armL` is the character's left on screen (negative x). Custom positions are local coordinates, e.g. `[150, -300]`.
- `legs: false` hides the legs (use when the figure is behind a desk or cropped at the waist).
- Life: `{...idle(t, seed)}` in every pose; `talk(t, seed)` for a speaking mouth; `blink(t, seed)`.
- `bubble(text, x, y, {tx, ty, size, w, thought})` speech bubble with tail to (tx, ty); `nameTag(text, x, y)`.

## video.js

```js
// videos/<id>/video.js
import { makeVideo } from '../../engine/video.js';
export default ({ script, timings }) => {
  const scenes = [...];              // [{ id, from, render(t, ctx), sfx: [[localTime, name, gain]] }]
  return makeVideo({ script, timings, scenes });
};
```

- A scene runs from its `from` (seconds on the narration clock) until the next scene's `from`.
- `render(t, ctx)`: `t` = seconds since this scene started, `ctx.dur` = scene length, `ctx.T` = absolute time,
  `ctx.rel(abs)` converts an absolute narration time to scene time.
- Narration helper `n` (from `narration(script, timings)`, also `ctx.n`): `n.start('L3')`, `n.end('L3')`,
  `n.word('L3', 'triangles')` = when that word starts, `n.wordEnd(...)`. Time everything from these, never from
  hard-coded seconds, so a new voice take keeps the picture in sync.
- Captions are drawn by the engine on top of every scene (set `captions: false` on a scene to hide them).
- `sfx` names: `pop whoosh swish tick type ding cash thud stamp boom rise fail ring scribble splash cheer sparkle`.

## Props

One function per prop in `engine/props/<topic>.js`, drawn around a local origin stated in a comment, placed
with `at({x, y, s}, prop())`. Props take options for labels and colours so later videos can reuse them.
Animated props take a 0..1 progress or a time parameter; they never read a clock themselves.
