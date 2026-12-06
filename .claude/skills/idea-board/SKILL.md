---
name: idea-board
description: Work with this channel's Idea Board (the page where the owner keeps or drops video ideas and approves drafts). Use when asked to add or generate ideas for the board, fill it, make the next videos from it, update an idea's status, or report what is on it.
---

# Idea Board

Read `ideas/IDEA_BOARD.md` first (board link, fields, status rules, what fits the channel, hooks). Production is
automatic: the jobs and the queue are in `ideas/AUTOMATION.md`, the dispatcher in `ideas/DISPATCHER.md`. Load the
database tool with ToolSearch `select:ArtifactData`; every call takes the board's `url`.

## Job 1: add ideas

1. Read everything already there: `ArtifactData list` on `ideas` (page with `query.cursor` to the end), plus
   `videos/CATALOG.md` and, once YouTube is connected, `ideas/youtube_uploads.sh`. Nothing may come back, in any
   status, even under another title.
2. Research and write the ideas with every field of `ideas/IDEA_BOARD.md`. Research subagents run on Opus 5.5 at
   high effort. Check each key fact against its source.
3. Write them as new documents: `batch`, up to 50 per call, `op: "set"`, `collection: "ideas"`,
   `doc_id: <slug>`, with `status: "new"`, `added` (ISO now), `added_by` (this session's title).
4. Tell the owner how many were added and give the board link.

## Job 2: make the next videos

A chat request to make videos queues builds through the board; this session does not make them itself unless
the owner asks for that explicitly.

1. `list` the board. Take `kept` ideas without `job` and without `error`: starred first, then oldest `decided`,
   as many as asked, within the limits (18 in the pipeline, 10 being worked on). Say how many are held back.
2. Queue each: `update` the idea with `if_version` to `{status: "in_production", job: "build", job_requested:
   <now>, updated: <now>}`, removing `worker`, `worker_started`, `progress`, `error`; then `set`
   `jobs/job-build-slug-<slug>` = `{title: "Sketchy Business · build <slug>", line: "job=build slug=<slug>",
   status: "queued", requested: <now>}` (read it first and pass its `version` if it exists).
3. Tell the owner: the dispatcher starts one worker per job at its next hourly round, and each draft arrives
   under Approve voice.
4. If an idea turns out wrong (the fact does not hold): put the reason in `error`, set it back to `kept` with
   `job` removed. Never drop it yourself.

## Job 3: report

`list` the board and count by status: waiting for review, kept, in production, waiting for Approve voice or the
Final check, published, and which show an `error`. Give the link.
