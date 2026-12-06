# Sketchy Business: visual style

The look comes from studying the two videos in `reference/`: flat 2D cartoons with thick dark outlines,
round-headed characters with line limbs, drawn sets with real furniture and props, hand-lettered signs and bubbles, and limited
but constant motion. Everything here is our own artwork, drawn in code. Nothing is traced or copied from
the references, and no real logos are reproduced.

## The frame (1080 x 1920, 30 fps)

| Zone | Pixels | Rule |
|---|---|---|
| Action zone | x 65-1015, y 300-1180 | Faces, speech bubbles, labels and the key prop live here. |
| Caption band | y 1215-1390 (centre x 500, y 1300, at most 790 px wide) | Reserved for narration captions. Keep it calm: floor, desk front, a table top. No faces or lettering. |
| Shorts UI | y > 1500, x > 890 (lower right), y < 290 | Covered by YouTube's interface. Background art only. |

Fill the whole frame with the set: ceiling or wall at the top, floor or furniture at the bottom. Never
letterbox a 16:9 picture into the vertical frame. Check with `--guides` (see `docs/PIPELINE.md`).

## Line and colour

- One outline colour, `INK` (#1c1b22). Main outlines 7 px, inner details 4-5 px, round caps and joins.
- Flat fills from the palette `C` in `engine/core.js`. Muted walls and floors, saturated colour only on
  what matters (the prop, the character's clothes, a sign). One accent per shot.
- Shading is a second flat tone or a soft transparent shape, never gradients on objects. A soft ground
  shadow under characters and standing props. The engine adds a light vignette and paper grain on top.
- Sets have depth: wall and floor with a skirting line, at least two things on the wall or in the
  background (window, frame, shelf, clock, plant), furniture in front. Empty rooms look cheap.

## Characters (the bean rig, `engine/character.js`)

- Everybody is drawn by `person(cfg, pose)`: round head with ears, nose, shaded and stranded hair and a
  shadow side; a bean body wearing real clothes (collars, lapels, tie, zips, pockets, plaid, folds).
  People differ by skin, hair, glasses, facial hair and outfit.
- **Arms and legs are single thick ink lines that simply end. No hands are drawn, ever** (the owner's
  choice, matching the reference videos). Legs end in small shoes. A character "holds" something by having
  the arm line end at it or curl over its edge. Do not add mitten circles, fists or fingers in scene code.
  The only drawn hands are deliberate props (for example the giant reaching hand in video 001).
- A character keeps the same config for the whole video (`videos/<id>/cast.js`). Real founders are loose
  caricatures recognisable by two or three signature features (Jensen: black side-swept hair, rectangular
  glasses, black leather jacket).
- Characters are never frozen: spread `idle(t, seed)` into every pose (breathing, blinking), use `talk(t)`
  for the mouth while their line is being narrated, and change `mood` when the story turns.
- Typical sizes: full figure scale 1.3-1.8, waist-up behind a desk or table 1.8-2.4, close-up 3+.
- Emotion is carried by brows, mouth and arms. Use the `mood` presets, sweat drops for stress.

## Lettering

- Narration captions: Fredoka Bold, one size, **straight (never tilted)**, white with a thick ink outline,
  1-3 words at a time, each word appearing as it is spoken, highlighted words (marked `*like this*` in the
  script) in yellow. The owner asked for straight captions in a uniform font; the engine does this.
- In-picture lettering (signs, documents, labels, name tags): Patrick Hand (`font: 'print'`), capitals
  for signs. Speech bubbles: Caveat bold (`bubble()`). Stamps and big numbers: Permanent Marker (`font: 'marker'`).
- Company names are hand-lettered in our fonts. We do not redraw trademarked logos or mascots.
- Years, names and amounts that the narrator says should also appear in the picture (a "1993" tag, a name
  tag with an arrow, a "$5,000,000" cheque).
- Text on screen must be readable on a phone: nothing important under 40 px.

## Motion

- Hard cuts between shots, like the references. The engine adds a tiny 6-frame zoom "punch" on each cut.
- Every shot has (1) a slow camera move, usually a push-in of 4-8 % over the shot, (2) living characters,
  (3) at least one timed event that lands on a narrated word: a prop pops in, a stamp hits, a bubble
  appears, a number counts up.
- Something new happens at least every 2-3 seconds. A stronger change (new place, big prop, colour shift)
  every 8-10 seconds.
- Entrances use `pop()` (overshoot) or a slide with `ease.out`; impacts get `shake()`. Nothing drifts in
  linearly.
- Speech bubbles carry short paraphrases of what the narrator says. Dialogue is dramatised, never
  presented as a verbatim quote unless it is one.

## What we avoid

Photos, stock footage, real logos, copied characters, gradients and glossy effects, tiny text, static
slides, more than one idea per shot, anything important under the caption band or the Shorts UI.
