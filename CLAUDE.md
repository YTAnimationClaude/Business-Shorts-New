# Business Shorts New

YouTube Shorts about famous companies, in the animation style of the two videos in `reference/`. Everything
else (research, style, narration, tools, how the videos are made) is decided by the sessions working here
and written down in this repository as they go.

## The owner's standing rules (never break these)
1. **Free voice first.** Every narration is made with the free local Kokoro voice until the owner gives
   final approval of the video.
2. **No ElevenLabs credits without the owner's yes in chat** for that specific use. State what would be
   generated and roughly how many credits first. Subagents never call ElevenLabs.
3. **Subagents run on Opus 5.5 at high effort** (`model: "opus"`, `effort: "high"`), always.
4. **This repository only.** Do not read, clone or copy from any other repository; build everything fresh.
5. Keys and tokens are never written into files, commits or chat.

## What this repository is (decided 2026-12-06)

The channel is **Napkin Empires**: one turning point of a famous company per Short, 45-52 seconds,
hand-drawn-looking 2D cartoon, one narrator, handwritten captions. Videos are made entirely in code:
scenes are JavaScript functions that return SVG for a 1080 x 1920 frame, headless Chromium renders the
frames, Python makes the narration and synthesizes all music and sound effects, ffmpeg joins it.
No stock assets, no footage, no real logos.

| Read this | For |
|---|---|
| `docs/CHANNEL.md` | identity, topics, packaging, monetisation safety |
| `docs/SCRIPTING.md` | story shape, sentence rules, `script.json` format |
| `docs/STYLE.md` | the look: frame zones, line, colour, characters, lettering, motion |
| `docs/ENGINE.md` | API of `engine/` (core, character rig, video timeline, props) |
| `docs/PIPELINE.md` | step-by-step production, review loop, build, voice rules |
| `docs/SCENE-BRIEF.md` | the brief handed to anyone (subagent) who builds shots |
| `docs/research/` | the research behind the rules |

## Working rules for sessions

- New container: run `tools/setup.sh` first (models are not in git).
- Make a video: new folder `videos/NNN-slug/` with `script.json`, `SOURCES.md`, `cast.js`, `scenes/`, `video.js`,
  then `tools/build.sh videos/NNN-slug`. `videos/001-nvidia-sega/` is the worked example.
- Every factual claim is verified by a research subagent and recorded in the video's `SOURCES.md` before
  the script is final. Prefer dated milestones over present-tense superlatives.
- All picture timing comes from the narration helper (`n.start`, `n.word`), never hard-coded seconds, so a
  new voice take re-syncs the picture automatically.
- Judge by looking: render stills and previews (`tools/render.cjs`) and read the images. The first frame
  must work as a poster, the last frame must equal the first (seamless loop).
- Reuse the engine, the rig and props; draw new sets and stage new shots for every video (the channel must
  not look templated).
- The same look every time: `INK` outlines, palette `C`, the detailed bean rig, straight Fredoka Bold
  captions, Kokoro `am_michael` at speed 1.25 unless the owner has approved another voice.
- Do not publish, schedule or post anything. Deliver the MP4 to the owner in the session.
- Commit to `main` and push when a video or a pipeline change is finished. `build/`, `.venv/` and `models/`
  stay out of git; the final MP4 goes in `videos/NNN-slug/` if it is under 95 MB.

## Owner feedback so far (2026-12-06, on the first cut of video 001)

- Captions must be straight, not slanted, in a uniform font. Done in the engine (`CAPTION` in `engine/video.js`).
- Characters must be higher quality and more detailed. The rig was redrawn (version 2 in `engine/character.js`).
- Hands: the round mitten hands "look really bad"; the owner wants them exactly like the reference videos
  (the owner named the source as "Crayon Capital"), which draw arms as plain black lines with no hands. All
  characters now follow that; see `docs/STYLE.md`.
- "Make the video with Fable 5.2." This session's reading: picture work on a video (rig, captions, shot
  fixes, final assembly) is done by the main session, which runs on Fable 5.2, not handed to subagents.
  Subagents, when used at all, still run on Opus 5.5 at high effort (standing rule 3). Ask the owner if a
  future session needs this settled differently.
- On the revised cut (straight captions, detailed rig, line arms without hands) the owner said: "i like this
  look". Treat this look as the channel's approved style. It is not the final approval of video 001 and not a
  yes to ElevenLabs credits.
- The owner then asked for an Idea Board for this channel "just like the others", to be built in a separate
  session. That replaces the first brief's "no idea boards" line for this channel. Publishing and schedules
  are still only done when the owner asks for them.
