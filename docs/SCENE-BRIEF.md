# Brief for a scene builder (human or subagent)

You are drawing and animating shots for a Sketchy Business Short. Read these first, in this order:
`docs/STYLE.md`, `docs/ENGINE.md`, `engine/core.js`, `engine/character.js`, `engine/props/basics.js`,
the video's `script.json`, `cast.js` and `dev_example.js`. To see the look we are echoing (not copying), pull a
few frames from `reference/*.mp4` with ffmpeg and look at them: note the thick outlines, the drawn sets with
furniture and wall details, the simple faces. Skip the sponsor segments.

## What you deliver

1. One scene file `videos/<id>/scenes/<yourname>.js`:
   ```js
   export default function (n) {            // n = narration helper (n.start, n.word, ...)
     return [ { id, from, render(t, ctx), sfx: [[localTime, name, gain]] }, ... ];   // your shots, in time order
   }
   ```
2. Your props in `engine/props/<topic>.js` (new files only, one function per prop, reusable in later videos).
3. A dev entry `videos/<id>/dev_<yourname>.js` (copy the pattern in `dev_example.js`) that plays only your shots.

## Rules

- Do not edit `engine/core.js`, `engine/character.js`, `engine/video.js`, `engine/stage.html`,
  `engine/props/basics.js`, `tools/*`, `script.json` or `cast.js`: other people are using them right now. If
  you need something they lack, build it in your own files and mention it in your report.
- Take all timing from the narration helper (`n.start('L3')`, `n.word('L3', 'triangles')`), never from
  hard-coded absolute seconds.
- Draw everything yourself in code. Company names are hand-lettered text in our fonts; do not redraw real
  logos, mascots or trade dress. Speech bubbles are short paraphrases.
- Characters have no hands: arms are ink lines that end at, or curl over, what they hold. Never draw
  mitten circles, fists or fingers on a character.
- Every shot: full-frame set with depth, a slow camera move, living characters (`idle`, `talk`, mood
  changes), and timed events that land on narrated words. Something new at least every 2-3 seconds.
- Respect the frame zones in `docs/STYLE.md`: faces, bubbles and lettering inside x 65-1015, y 300-1180;
  nothing important in the caption band (y 1215-1390), under y 1500 or in the top 290 px.
- Aim high. This is the channel's first video and it sets the bar: rich drawn sets, clear staging, jokes
  told with pictures, crisp timing. A plain character on an empty wall is not good enough.

## How to check your work (do this many times)

```
node tools/render.cjs videos/<id> --entry dev_<yourname>.js --stills 4.3,5.6,7.4 --guides --scale 0.5
```
then open `videos/<id>/build/sheet_dev_<yourname>.jpg` (and the full-size PNGs in `build/stills_dev_<yourname>/`)
with the Read tool and look at them critically: overlaps, things cut off at the frame edge, unreadable
text, floating objects, limbs in odd places, empty areas, anything under the captions. `--guides` tints
the zones covered by YouTube's interface. Render stills at the start, middle and end of every shot plus
the moments just after each timed event. Fix what you see and look again until every still would work as
a poster. Times passed to `--stills` are absolute video seconds.

Do not commit, do not push, do not call any paid service (no ElevenLabs), do not use the network.
When done, report: the files you wrote, the shot list with what happens in each, any rig or engine
limitation you hit, and anything you are not happy with.
