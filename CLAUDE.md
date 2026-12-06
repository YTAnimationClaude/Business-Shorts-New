# MOVED (owner, 2026-12-06): this channel now lives in YTAnimationClaude/Channel_Business

Sketchy Business was moved, with its history and branches, to https://github.com/YTAnimationClaude/Channel_Business (its GitHub secrets hold the channel's YouTube keys). This repository is no longer used: do not work or push here. A session started on this repository (except a "Sketchy Business dispatcher" round, which only reads ideas/DISPATCHER.md) stops and tells the owner to start it on Channel_Business.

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

The channel is **Sketchy Business** (the owner's choice on 2026-12-06; the working name before was "Napkin
Empires"): one turning point of a famous company per Short, 45-52 seconds,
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
| `ideas/IDEA_BOARD.md` | the Idea Board: link, idea fields, what fits the channel, hooks |
| `ideas/AUTOMATION.md` | the automatic jobs the board starts (build, revise, voice, publish, learn, refill, check) |
| `ideas/DISPATCHER.md` | how queued jobs become worker sessions |
| `publish/README.md` | the YouTube publishing hub and its one-time setup |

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
- Videos started from the Idea Board follow `ideas/AUTOMATION.md`: folder `videos/<slug>/` (the idea's slug, no
  number), branch `short-<slug>`, new props in `videos/<slug>/props/`, delivery on the board.
- Do not publish, schedule or post anything. Deliver the MP4 to the owner in the session. The one path to
  YouTube is the board's `publish` job, which runs only after the owner's own Approve & publish tap on that
  video (the owner asked on 2026-12-06 for every feature of the other boards, publishing included).
- Commit to `main` and push when a video or a pipeline change is finished. `build/`, `.venv/` and `models/`
  stay out of git; the final MP4 goes in `videos/NNN-slug/` if it is under 95 MB.

## Idea Board (built 2026-12-06)

**Board:** https://claude.ai/artifact/Ke4psNTZSrjd81jZpEYLH2 (page source `ideas/idea-board.html`; the data lives
on the artifact). What the owner decided for it:

- It works like the boards of the owner's other channels, with every feature they have: review of ideas,
  automatic builds, Approve voice, Request changes, Final check, Approve & publish, learning from feedback,
  automatic new ideas.
- For this purpose only, the owner allowed reading the Idea Board files of the other channels
  (`Giuse002/Shorts_History`: `ideas/`, the idea-board skill, `publish/`). Nothing was copied: page, jobs,
  tools and hub were written fresh here. Standing rule 4 is otherwise unchanged.
- It runs on its own dispatcher for now (`ideas/DISPATCHER.md`). Joining the shared dispatcher, or changing
  anything in another channel's repository, needs the owner's yes.
- Board builds run on Opus 5.5 at high effort if they reach the quality of video 001; if they do not, use
  Fable 5.2 (`ideas/DISPATCHER.md` says where to switch). Not yet tested on a real board build.
- Open, the owner has not decided: (a) whether the Approve voice tap alone counts as the yes for one ElevenLabs
  take. Until the owner says so in chat, standing rule 2 holds as written and the `voice` job spends nothing
  (`eleven.tap_is_consent` is `false` in `channel.json`; only the owner's word changes it). (b) Which
  ElevenLabs voice the channel uses (`eleven.voice_id` is empty). (c) The YouTube channel and its keys
  (`publish/README.md`); until then nothing can be published. (d) Posting times (`slots` in `channel.json`
  are the other channels' 03:00, 11:00, 19:00 Central European time as a placeholder).

## Learned from the owner's feedback

Every build, revision and voice job reads this section; the `revise` and `learn` jobs add to it
(`ideas/FEEDBACK_LOG.md` has the history). First entries: 2026-12-06, on the first cut of video 001.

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
