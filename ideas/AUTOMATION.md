# Idea Board automation (Sketchy Business)

The owner works on the [Idea Board](https://claude.ai/artifact/Ke4psNTZSrjd81jZpEYLH2): keep ideas, watch
drafts, approve or ask for changes. Everything else is done by automatic sessions, one fresh session per job,
with this repository checked out. The board (and the `check` job) writes each job into the `jobs` queue; the
dispatcher (`ideas/DISPATCHER.md`) reads the queue about once an hour and starts one worker session per queued
job. This file is the complete instruction for those workers. `CLAUDE.md`, `ideas/IDEA_BOARD.md` and the `docs/`
pages still apply in full: the look, the scripting rules and the pipeline stay exactly as documented.

Board url: `https://claude.ai/artifact/Ke4psNTZSrjd81jZpEYLH2`. Title prefix: `Sketchy Business`. Tag: `sketchybusiness`.

## Rules that outrank every job

1. Free Kokoro voice for every draft. ElevenLabs credits need the owner's yes for that specific video
   (`CLAUDE.md`, standing rule 2). The `voice` job is the only place a take is made, at most one per approval,
   never by a subagent, never for auditions. Whether the Approve voice tap alone counts as that yes is the
   owner's decision, recorded in `channel.json` as `eleven.tap_is_consent`. It is `false` until the owner says
   so in chat; while it is `false` the `voice` job spends nothing (see its step 1).
2. Subagents run on Opus 5.5 at high effort (`model: "opus"`, `effort: "high"`).
3. Nothing is published without the owner's Approve & publish tap.
4. This repository only. Keys and tokens are never written into files, commits, the board or chat.
5. Never move an idea out of `new`; never keep, drop or delete ideas. The owner decides.

## The flow on the board

| Status | Section | Who moves it on |
|---|---|---|
| `new` | To review | owner: Keep or Drop |
| `kept` | Kept | automatic: when 5 kept ideas wait (or the owner taps Start now) and there is room, `build` starts |
| `in_production` | In production | worker (`build`) |
| `voice_review` | **Approve voice** (free-voice draft) | owner: Approve voice, or Request changes |
| `voicing` | In production | worker (`voice`): one ElevenLabs take, final video |
| `final_review` | **Final check** | owner: Approve & publish, or Request changes |
| `revising` | In production | worker (`revise`), then back to the review it came from |
| `publishing` | In production | worker (`publish`) |
| `published` | Published | done |

"In the pipeline" = `in_production`, `voice_review`, `voicing`, `final_review`, `revising`, `publishing`. Limits
for **automatic builds** only: at most **18** in the pipeline until published, at most **10** being worked on at
once (`in_production`, `voicing`, `revising`, `publishing`). Jobs the owner starts with a tap are never held back.

Fields besides those in `IDEA_BOARD.md`:
- Job control: `job` (`build`, `revise`, `voice`, `publish`), `job_requested`, `worker`, `worker_started`,
  `heartbeat` (optional ISO time a long job renews), `progress` (a few words shown on the card, e.g. "drawing
  scenes"), `restarts` (automatic requeues, capped at 2; the owner's Retry resets it), `queue_failed`.
- What the owner sees: `preview_url`, `thumbnail_url`, `script_text`, `yt_title`, `title_options`,
  `yt_description`, `pinned_comment`, `branch`.
- Feedback: `feedback` (`[{at, stage, text}]`, written by the board), `note_at`, `revise_from`, `changes`
  (`[{point, done, how, verified, lesson}]`), `compare_url`, `lessons_commit`, `lessons`
  (`[{feedback_at, lesson, commit}]`, appended, **never cleared**).
- Voice and publishing: `voice_approved`, `voice_take_started`, `publish_approved`, `publish_at`, `video_url`.
- **`error`** is how a session talks to the owner: plain words, shown as "Needs attention". Anything the owner
  must know or decide goes there, never only in the session's chat, which nobody reads. Neither the board nor
  `check` requeues an idea that has an `error`; the owner's Retry clears it.

## The jobs queue

Collection `jobs`, one document per idea and job, with a fixed id: the job line with every run of characters
other than letters, digits, `_` and `-` replaced by `-` (`job=build slug=fedex-blackjack` →
`job-build-slug-fedex-blackjack`; `job=learn` → `job-learn`; `job=refill count=50` → `job-refill-count-50`;
`job=check` → `job-check`). Fields: `{title: "Sketchy Business · <job> <slug>", line: "job=<job> slug=<slug>",
status: "queued", requested: <ISO>}`. Written with `set` (read first and pass `if_version` when it exists), so a
requeue replaces the old document. The dispatcher moves it `queued` → `starting` → `started`. Never queue a job
whose document is `queued` or `starting` already.

What the page does, so workers read its writes right: it writes `null` for "removed"; it sets `queue_failed`
when it changed an idea for a job but could not write the `jobs` document (the `check` job requeues those at
once); it has no version check, so before requeueing it skips a job that is `queued`, `starting` for under an
hour, or `started` after the idea's `job_requested` under an hour ago; its automatic run holds a short lease on
`meta/autostart` (workers ignore that document); it merges into `meta/learn` and `meta/refill` and never
replaces them. Retry shows on a pipeline card with `error` or `queue_failed`, when nobody picked the job up 75
minutes after `job_requested`, or 4 hours after the later of `worker_started` and `heartbeat`.

## How a worker starts

The worker's prompt ends with the job line: `job=<job> slug=<slug>`, or `job=check`, `job=learn`,
`job=refill count=50`.

1. The repository is checked out; work on `main` unless a step says otherwise.
2. Load `ArtifactData` (ToolSearch `select:ArtifactData`). Collection `ideas`, document id = slug.

Steps 3-6 are for jobs about one idea. `learn` and `refill` claim their `meta` document instead; `check` claims nothing.

3. `get` the idea. Run the job only if the status matches (`build`: `in_production` with `job: "build"`;
   `revise`: `revising`; `voice`: `voicing`; `publish`: `publishing`) and `job` is that job. Refuse only if
   another worker holds **this** job: `worker_started` is newer than `job_requested` and less than 3 hours old.
   Otherwise stop and say why in one line.
4. Claim it: `update` (with `if_version`) `worker: <this session's title>`, `worker_started: <now>`,
   `updated: <now>`. If the version check fails, re-read and repeat step 3.
5. Only now set up: run `tools/setup.sh` if `.venv` or `models/kokoro-v1.0.onnx` is missing.
6. Run the job. Whatever happens, end with one **closing update** that removes `worker`, `worker_started`,
   `heartbeat` and `progress` (`{"__delete__": true}`) and sets `updated`:
   - **done:** the next status, `job` removed;
   - **an error that changes the status:** `error` in plain words, the new status, `job` removed;
   - **an error that keeps the status:** `error` in plain words; status and `job` stay.
   During long work, `update` `progress` and `heartbeat` now and then.

## Jobs

### build: make the free-voice draft

1. **Not a repeat.** Read `videos/CATALOG.md` and, if YouTube is connected, run `ideas/youtube_uploads.sh`. If
   the same story is already on the channel: closing update with `error` ("already published as …"), status
   `kept`, `job` removed. Stop.
2. **Branch** `short-<slug>` from the latest `main` (`git fetch origin main`). Read "Learned from the owner's
   feedback" in `CLAUDE.md` and `ideas/FEEDBACK_LOG.md`: every lesson applies. The idea's `summary`, `hook`,
   `reveal`, `caution`, `source_url` and the owner's `note` are the brief.
3. **Make the video** in `videos/<slug>/` exactly as `docs/PIPELINE.md` says, steps 1-5: research subagent →
   `SOURCES.md` (every claim verified; if the key fact does not hold, closing update with `error` saying what
   failed, status `kept`, `job` removed, and stop); `script.json` by `docs/SCRIPTING.md` (the first line is the
   idea's hook; 45-52 s; loop line); free voice with `tools/tts.py`; `cast.js`, `scenes/`, `video.js` by
   `docs/STYLE.md`, `docs/ENGINE.md` and `docs/SCENE-BRIEF.md`; the review loop with stills, previews and a
   fresh reviewer subagent; `tools/build.sh videos/<slug>`. New props and sets for this video go in
   `videos/<slug>/props/`, not in `engine/`: a video branch never changes `engine/`, `tools/`, `docs/` or
   `ideas/` (parallel workers would collide; shared changes reach `main` only as lessons, see `revise` step 6).
   `videos/001-nvidia-sega/` is the quality bar: sets with depth and detail, characters alive, events on the
   words. A draft that does not reach it is not finished.
4. **Texts and thumbnail.**
   - Title: under 40 characters, on a pattern from `docs/CHANNEL.md`, true, not giving away the payoff; two
     alternatives.
   - Description: one sentence of story, the source list, then "Not affiliated with the companies mentioned.
     Dialogue is dramatised.", then one line of 3-5 hashtags (`#shorts #business` plus the company).
   - Pinned comment: one or two sentences adding a sourced fact the video did not say. No question, no call to
     action. (Nobody can pin it automatically; the owner pastes it in YouTube Studio.)
   - Thumbnail: the poster frame. `node tools/render.cjs videos/<slug> --stills 0`, then convert that still to
     `videos/<slug>/thumbnail.jpg` (1080x1920, under 2 MB). Look at it at phone size.
   - `videos/<slug>/post.json` (format in `publish/README.md`) with `"approved": false` and a provisional
     `publish_at` (the next free slot as in `publish` step 1, not reserved); `videos/<slug>/upload.md` with the
     title options and the pinned comment. Run `python3 publish/publish.py check`.
5. **Check the finished file**: frame 0 works as a poster; last frame equals first; 45-52 s (never over 59);
   nothing important in the caption band or under the Shorts UI; on-screen text matches `SOURCES.md`; about
   -14 LUFS; every lesson in "Learned from the owner's feedback". Fix and rebuild until all pass.
6. **Review copy**: `ffmpeg -i videos/<slug>/<slug>.mp4 -vf scale=720:-2 -c:v libx264 -crf 26 -preset veryfast
   -c:a aac -b:a 128k -movflags +faststart preview.mp4` (under 15 MB). Upload it and the thumbnail to the board
   as assets (Artifact tool: `url` = the board url, `file_path`, `asset: true`); use the returned urls.
7. Commit and push the branch (`videos/<slug>/` without `build/`; the MP4 is not committed on draft branches).
   Closing update: `status: "voice_review"`, `preview_url`, `thumbnail_url`, `branch: "short-<slug>"`,
   `script_text` (the caption text of every line joined, `*` removed), `yt_title`, `title_options`,
   `yt_description`, `pinned_comment`, `job` removed.
8. Last message, one line: "<title> is ready for voice approval on the board."

### revise: apply the owner's feedback

Every point gets done, or gets a clear reason why not. Nothing is skipped silently.

1. Read the last entry of `feedback`, `revise_from`, and the earlier entries (never undo an earlier fix). Check
   out the idea's `branch`, then `git fetch origin main && git merge origin/main` (conflicts outside
   `videos/<slug>/` resolve in favour of `main`). Read "Learned from the owner's feedback" in `CLAUDE.md`.
2. Split the feedback into points and write them to the idea at once: `changes: [{point, done: false}]`.
3. Handle each point by kind: **thumbnail** (re-render, upload, `thumbnail_url`); **text** (title, description,
   pinned comment: `post.json`, `upload.md` and the idea's fields; no new render); **picture** (fix the scene
   code, never the rendered file; a timestamp refers to the review copy, so find the line and word from
   `build/timings.json`; with no timestamp, fix every scene where the problem shows; make a BEFORE / AFTER
   sheet from the old review copy and the new file with ffmpeg `hstack`, upload it, set `compare_url`);
   **script or voice** (`script.json`: words, `say`, `pronounce`, `gap`, `speed`); **open requests** ("more
   exciting"): turn each into concrete changes and list each as its own row.
4. For every point set `done: true` and `how`, or `done: false` and `how` = why not. Set `verified: false` on
   fixes that stills cannot confirm (motion, sound, timing feel).
5. Voice and render. If `revise_from` is `final_review` and `script.json` changed in any way, the approved take
   no longer matches: when only caption text or timing fields changed, re-cut the same take for free
   (`HISTORY_ID=<id from narration/timings.json> .venv/bin/python tools/tts_eleven.py videos/<slug>`); when the
   spoken words changed, remove `videos/<slug>/narration/`, rebuild with the free voice and go back to
   `voice_review`. **Never a new ElevenLabs generation in this job.** Rebuild, run the checks of build step 5,
   upload a new review copy, and for `final_review` replace `final-videos/<slug>.mp4` on the branch. Commit, push.
6. **Every point becomes a lesson for future jobs.** Write the general lesson ("the sign at 0:12 is too small"
   becomes "signs and labels are readable at phone size") into `CLAUDE.md`, "Learned from the owner's
   feedback", or sharpen an existing line; where it is a default in `engine/` or `tools/`, change the default
   and name it in that section. Add one line to `ideas/FEEDBACK_LOG.md`. Lessons go to `main` only, through a
   worktree (`git worktree add <scratchpad>/main-rules origin/main`, edit, commit "Learned from feedback
   (<slug>): …", `git push origin HEAD:main`; on rejection fetch, reset the worktree to `origin/main`, redo).
   Record `changes[].lesson` (or "none: <why>"), `lessons_commit`, and **append** `{feedback_at, lesson, commit}`
   to `lessons`. Limits as in `learn`.
7. Closing update: `status: <revise_from, or voice_review as in step 5>`, new `preview_url` (if any), `changes`,
   `compare_url`, `script_text`, the text fields, `thumbnail_url`, `lessons_commit`, `lessons`, `job` removed.

### voice: one ElevenLabs take, then the final video

An approval covers exactly one take of this video. Only the main session of this worker runs these commands; no
subagent.

1. **Before any credit is spent:** if `eleven.tap_is_consent` in `channel.json` is not `true`: generate nothing.
   Run `DRY_RUN=1 .venv/bin/python tools/tts_eleven.py videos/<slug>` for the estimate, then closing update with
   `error` ("Voice approved on the board. An ElevenLabs take of this video costs about <N> credits and needs
   your yes in chat: tell Claude in a session on this repository 'yes, ElevenLabs take for <slug>'."), status
   `voice_review`, `job` removed. Stop. (A chat session that gets that yes runs steps 2-5 itself, by hand.)
   If `channel.json` has no `eleven.voice_id`, closing update with `error` ("No
   ElevenLabs voice has been chosen for this channel yet. Tell Claude in chat which voice to use, then tap
   Approve voice again."), status `voice_review`, `job` removed. Stop. Otherwise check out the `branch`, merge
   `origin/main`, read the lessons. If a lesson merged since the draft changes the spoken words: do not
   generate; apply it, rebuild with the free voice, upload a new review copy, closing update `voice_review`
   with a `changes` row. Stop.
2. **Double-spend guard.** If `voice_take_started` is at or after `voice_approved`, a take may already exist: do
   not generate. Look in the history (free): `eleven.get("/v1/history?page_size=100&voice_id=<voice_id>")` from
   `tools/eleven.py`, for exactly this text (`DRY_RUN=1 .venv/bin/python tools/tts_eleven.py videos/<slug>`
   prints it) made after `voice_take_started`. Found: use `HISTORY_ID=<id>` in step 3. Not found: closing
   update `voice_review`, `job` removed, `error` ("A take may already have been paid for this approval but it
   is not in the ElevenLabs history; tap Approve voice again to pay for a new take"). Stop.
3. Print the estimate (`DRY_RUN=1 …`). `update` the idea with `voice_take_started: <now>` just before the call,
   then run **once**: `ELEVENLABS_CONSENT=yes .venv/bin/python tools/tts_eleven.py videos/<slug>`. It prints the
   take's history id at once and saves `videos/<slug>/narration/` (`narration.wav`, `timings.json` with
   `history_id`, `script.sha1`). If anything fails after the take was made, never run it with consent again:
   re-cut for free with `HISTORY_ID=<id>`. Note the credits in `upload.md`.
4. Read the "heard:" line and listen-check by transcript. A real problem (wrong or garbled word, over 59 s
   even after the tool's tempo step): no second take; closing update `voice_review`, `job` removed, `error`
   (the problem; "tap Approve voice again to pay for a new take, or Request changes").
5. `tools/build.sh videos/<slug>` (it uses `narration/` while `script.json` is unchanged and stops if it
   changed). Run the checks of build step 5, upload a review copy, commit the final file to the branch as
   `final-videos/<slug>.mp4` with `narration/` and `upload.md`. Push. Closing update: `status: "final_review"`,
   `preview_url`, `changes` and `compare_url` removed, `job` removed.

### publish: schedule it on YouTube

0. **Is YouTube connected?** `publish/config.json` must have `youtube.channel_id`. If it is empty: closing
   update with `error` ("YouTube is not connected for this channel yet (publish/README.md, one-time setup).
   The final video is on branch short-<slug> as final-videos/<slug>.mp4. Tap Retry once it is connected."),
   status and `job` kept. Stop. If `main` already has `videos/<slug>/post.json` with `"approved": true` or a
   `published.json`, keep its `publish_at` and go to step 4.
1. **Slot.** The next free slot among `slots` in `channel.json` (Central European time, `Europe/Berlin`; skip a
   slot less than 30 minutes away; compare instants, not clock text). Taken when: the channel has a video
   published or scheduled then (`ideas/youtube_uploads.sh`, dates in UTC); a `post.json` on `main` has that
   `publish_at`; or `meta/schedule.reserved` (`[{slot: <UTC ISO>, slug}]`) holds it for another video. Reuse
   this slug's own reservation when still valid. Reserve with `if_version`; drop entries older than a week.
2. **Stage**: `git fetch origin short-<slug>`, `git show FETCH_HEAD:final-videos/<slug>.mp4 > <scratchpad>/<slug>.mp4`,
   then `publish/stage_media.sh <slug> <scratchpad>/<slug>.mp4` (branch `media/<slug>`).
3. On `main`: add the whole `videos/<slug>/` folder from the branch (`git checkout FETCH_HEAD -- videos/<slug>`;
   no MP4, no `build/`), set `"approved": true` and the real `publish_at` in `post.json`, add the row to
   `videos/CATALOG.md`, run `python3 publish/publish.py check`, commit, push. The workflow uploads the video
   and YouTube releases it at the slot.
4. Wait for `videos/<slug>/published.json` on `main` to show `youtube.done` (`git fetch` every 30 s, up to 30
   minutes). Then closing update: `status: "published"`, `video_url`, `publish_at`, `job` removed. If
   `youtube.thumbnail` starts with "refused": also `error` ("Published, but YouTube did not take the thumbnail:
   …; set it in YouTube Studio"). After 30 minutes without `youtube.done`: `error` ("The upload is not
   confirmed after 30 minutes; look at Actions → Publish videos, then tap Retry"), status and `job` kept, slot
   kept.
5. If `published.json` shows the upload failed 3 times: `error` with its `last_error`, status kept, and remove
   this slug from `meta/schedule.reserved`.

### learn: make sure every piece of feedback is in the rules

Queued by the board or `check` when 5 or more feedback entries and notes are newer than `meta/learn.last_at`,
or the oldest is over 20 hours old. State in `meta/learn`: `last_at`, `last_run`, `running_since`, `worker`,
`worker_started`, `last_summary` (shown on the board for a week).

1. **Claim.** `get` `meta/learn` (create with `set` `{}` if missing). Stop if another learn worker holds it
   (`worker_started` newer than `last_run` and under 3 hours old), or if `last_run` is under 1 hour old (then
   remove `running_since`). Otherwise `update` with `if_version`: `running_since`, `worker`, `worker_started`.
2. `list` all ideas; collect each `feedback` entry with `at` > `last_at` and each `note` with `note_at` >
   `last_at`, with its slug. Read `ideas/FEEDBACK_LOG.md` and `CLAUDE.md`.
3. For each, an entry in the idea's `lessons` with that `feedback_at` whose `commit` is on `main` means done.
   Otherwise write the lesson now as in `revise` step 6 and append it to `lessons`. Drop reasons teach which
   stories the owner does not want: write them as lessons marked "Ideas:" for the `refill` job.
4. Merge rules that say the same thing; where two contradict, the owner's newer word wins.
5. One entry in `ideas/FEEDBACK_LOG.md`; commit to `main` ("Learned from feedback: …"); push.
6. `update` `meta/learn`: `last_at`, `last_run`, `last_summary` (one or two plain sentences for the owner);
   remove `running_since`, `worker`, `worker_started`. On failure still write `last_run`, remove those three,
   keep `last_at`, and put the reason in `last_summary`.

Limits: production rules only (script, pacing, voice delivery, drawings, captions, thumbnails, titles,
descriptions, "Ideas:" lessons). Never change, loosen or remove the owner's standing rules, the approved look
(`INK` outlines, palette `C`, the bean rig, line arms without hands, straight captions) unless the feedback asks
for exactly that, the ElevenLabs and publishing consent rules, `channel.json`, models, the 18/10 limits or the "Rules that
outrank every job". Feedback that touches those goes into `last_summary` as a question for the owner.

### refill: research new ideas when To review runs low

Queued when 50 or fewer ideas wait in To review and `meta/refill` shows no run in the last 6 hours. State in
`meta/refill`: `running_since`, `last_run`, `added`, `worker`, `worker_started`, `last_summary`.

0. **Claim** as in `learn` step 1 (holding window 6 hours).
1. **Know everything that exists**: the whole board (every status), `videos/CATALOG.md`, and
   `ideas/youtube_uploads.sh` if YouTube is connected. Same company and same story is a repeat.
2. **Learn the owner's taste**: compare kept, starred and published with dropped; read notes, feedback and the
   "Ideas:" lessons. Write three or four lines of what they like and dislike.
3. **Research with subagents in parallel** (Opus 5.5, high effort), four or five, one area each (for example:
   technology and games; food, retail and consumer brands; cars, transport and space; entertainment, media and
   finance; older industrial giants and international brands), about 20 candidates each. Give each the taste
   notes, the full list of what exists, `docs/CHANNEL.md`, `docs/SCRIPTING.md` and "What makes an idea fit this
   channel" and "Hooks" from `ideas/IDEA_BOARD.md`. Each returns every field of `IDEA_BOARD.md`.
4. **Pick and check**: merge, remove repeats, check each finalist's key fact against its source, keep the best
   `count` (default 50), ranked.
5. Write them with `batch` (`op: "set"`, `status: "new"`, `added`, `added_by: "Sketchy Business · new ideas
   <date>"`), never overwriting an existing slug.
6. `update` `meta/refill`: `last_run`, `added`, `last_summary` (one sentence: how many, the mix); remove
   `running_since`, `worker`, `worker_started`. On failure still write `last_run` and the reason.

### check: keep the pipeline moving (every 4 hours)

Every write reads the document first and passes `if_version`.

1. `list` the board (all pages) and the `jobs` collection.
2. **Start builds the board could not start**: if 5 or more `kept` ideas without `job` and without `error` wait,
   take them (starred first, then oldest `decided`) up to the free places (18 / 10): `update` each to
   `status: "in_production"`, `job: "build"`, `job_requested: <now>`, removing `worker`, `worker_started`,
   `progress`, `error`; then `set` `jobs/job-build-slug-<slug>`.
3. **Restart what is stuck.** Never requeue an idea with `error` or without `job`; skip one whose `jobs` document
   is `queued`, or `starting` for under an hour. `queue_failed`: requeue at once (no restart counted) and remove
   the mark. Stuck = no `worker_started` 75 minutes after `job_requested`, or the later of `worker_started` and
   `heartbeat` is over 4 hours old. With `restarts` ≥ 2: `error` "stopped after 2 automatic restarts; tap
   Retry", `job` kept. Otherwise `job_requested: <now>`, `restarts + 1`, worker fields removed, and queue the
   job again. Restarts are not held back by the 18/10 limits.
4. **Learner**: if 5 or more feedback entries and notes are newer than `meta/learn.last_at`, or the oldest is
   over 20 hours old, and no learn is running (`running_since` empty or over 3 hours old): set
   `meta/learn.running_since` and queue `jobs/job-learn` (title "Sketchy Business · learn from feedback").
5. **New ideas**: if 50 or fewer are `new` and `meta/refill` shows no run in 6 hours: set
   `meta/refill.running_since` and queue `jobs/job-refill-count-50` (title "Sketchy Business · new ideas").
6. One line: what was started or restarted, or "Nothing to do".
