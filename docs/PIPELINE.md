# Making a video, step by step

```
tools/setup.sh                         once per fresh container (Python env, Kokoro voice, Whisper model)
tools/build.sh videos/<id>             script.json -> narration -> frames -> sound -> <id>.mp4
```

## 1. Research (per video, never reused)

- Pick one company and one turning point. Write the hook first; if it is not a strong title, pick again.
- Send a research subagent (Opus 5.5, high effort) to verify every claim with sources and to list
  "safe to say" and "do not say" items. Save the result as `videos/<id>/SOURCES.md`.

## 2. Script

- Follow `docs/SCRIPTING.md`. Write `videos/<id>/script.json`.
- Run `.venv/bin/python tools/tts.py videos/<id>`: it makes `build/narration.wav` with the free Kokoro
  voice and `build/timings.json` (word timings from a local Whisper model). Read the "heard:" lines: they
  show what the voice actually said, which catches wrong names and numbers. Adjust `say` / `pronounce` /
  `speed` until the total is 45-52 s at 170-180 wpm.

## 3. Storyboard and scenes

- One shot per idea, a cut every 2-4 seconds, each `from` taken from a narrated word.
- Write `videos/<id>/cast.js` (who appears, same look all video) and the shot list.
- Build shots in `videos/<id>/scenes/*.js` following `docs/SCENE-BRIEF.md`. For speed, split the shot list
  between two or three subagents (Opus 5.5, high effort), each with its own scene file, prop files and dev
  entry; give each the brief, fixed shot ids and exact `from` expressions so the parts fit together.
- `videos/<id>/video.js` joins the scene files and sets the music sections
  (`intro`, `tense`, `hold`, `lift`, `calm`, `out`).

## 4. Review loop (the part that makes it good)

```
node tools/render.cjs videos/<id> --sheet 30 --cols 10 --scale 0.25      whole video at a glance
node tools/render.cjs videos/<id> --stills 12.1,12.6,13.4 --guides       full-size frames with Shorts UI zones
node tools/render.cjs videos/<id> --range 27-33                          motion preview (build/preview.mp4)
```

Look at the frames, not at the code. Check: first frame works as a poster; every shot reads in half a
second; nothing important in the caption band or under the Shorts UI; characters alive; events land on
the words; consistent line weight and palette across builders; last frame equals first frame.
After the first full build, have a fresh reviewer subagent (one that built nothing) go through the MP4 with
ffmpeg frame grabs: frame 0 as a poster, contact sheets at 3 fps, a frame after every cut, consecutive
frames of the fastest moments, last frame against first, Shorts UI zones, on-screen text against
`SOURCES.md`. Send its must-fix list back to the builders (they keep their context if you message them
again), rebuild, and look once more yourself.

## 5. Build

`tools/build.sh videos/<id>` renders about 1,500 frames with four Chromium pages (a few minutes), writes
`build/cues.json`, runs `tools/audio.py` (voice clean-up, synthesized sound effects, generated music bed
about 21 dB under the voice) and muxes to `videos/<id>/<id>.mp4` at -14 LUFS / -1 dBTP,
H.264 High, yuv420p, 30 fps, AAC 192k. `tools/build.sh videos/<id> --audio` redoes only sound and mux.

## 6. Deliver

- Commit the video folder (not `build/`) and the MP4 if it is under 95 MB.
- Send the MP4 to the owner as an attachment with: topic and title, why, style notes.
- Board-made videos are delivered on the Idea Board instead (`ideas/AUTOMATION.md`): the draft under Approve
  voice, the final under Final check. Publishing happens only after the owner's Approve & publish tap.

## Voice rules (the owner's, non-negotiable)

- All work uses the free local Kokoro voice (`am_michael`, speed 1.25) until the owner approves the video.
- ElevenLabs is used only after the owner says yes in chat for that specific video. Before asking, state
  what would be generated and the approximate credits (one credit per character on the standard models:
  a 145-word script is about 850 characters, so about 850 credits per take; half on Flash/Turbo models).
- When approved: the main session (never a subagent) generates one voice file per line or one for the
  whole script, saves it outside git or under `videos/<id>/voice/`, re-runs word alignment on it and
  builds. The tool is `tools/tts_eleven.py` (`DRY_RUN=1` prints the text and the credit estimate;
  `ELEVENLABS_CONSENT=yes` makes one take; `HISTORY_ID=<id>` re-cuts an existing take for free;
  `VOICE_FILE=path.wav` aligns any recorded voice). It saves `videos/<id>/narration/` and `tools/build.sh`
  uses that folder while `script.json` is unchanged. The picture follows the new timings because scenes take
  their timing from the narration helper. The channel's ElevenLabs voice is set in `channel.json`
  (`eleven.voice_id`); none is chosen yet.
- On the Idea Board the `voice` job makes the take; whether the Approve voice tap alone counts as the yes is open (`CLAUDE.md`, "Idea Board").
- Keys and tokens never go into files, commits or chat. The cloud environment injects credentials itself.

## What is generated and what is in git

In git: `engine/`, `tools/`, `docs/`, `videos/<id>/{script.json, cast.js, video.js, scenes/, SOURCES.md, README.md, <id>.mp4}`.
Not in git: `.venv/`, `models/` (about 500 MB, fetched by `tools/setup.sh`), `videos/<id>/build/`.
