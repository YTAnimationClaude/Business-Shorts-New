# Idea Board dispatcher (Sketchy Business, running on its own)

The dispatcher starts worker sessions for the jobs queued on this channel's board. It never makes videos. The
owner decided on 2026-12-06 that this board runs **on its own for now**, not in the owner's shared "Idea Board
dispatcher"; it follows the same queue contract, so it can join the shared one later by adding one BOARDS line
there (only with the owner's yes; then stop the scheduled task below).

How a round starts (the same pattern the shared dispatcher uses, because a scheduled task cannot attach a
repository itself and a chain of sessions starting their own successors hits a depth limit):

1. A scheduled task on the owner's account, **"Sketchy Business dispatcher"** (hourly), sends "launch" to
2. one long-lived Haiku session, **"Sketchy Business launcher"** (no repository, never archived), which only starts
3. one fresh **"Sketchy Business dispatcher"** session (Haiku, this repository, tags `sketchybusiness-dispatch`),
   which runs one round by the prompt below and stops.

Workers: one fresh session per job, **Opus 5.5 at high effort**, environment `env_01A9uStgp4HgreWs7kgUmLBE`,
`source_url` `https://github.com/YTAnimationClaude/Business-Shorts-New`, title `Sketchy Business · <job> <slug>`,
tags `["sketchybusiness", "idea-board-auto"]`. Owner, 2026-12-06: board builds run on Opus 5.5 high if they
reach the quality of video 001; if they do not, switch the `build` and `revise` jobs to Fable 5.2 by changing
the model line in step C2 below (the main session judges this on the first board-made drafts and tells the owner).

Up to 20 workers run at once across all the owner's boards (the account's limit on simultaneous sessions);
`ideas/dispatcher_plan.py` counts every `idea-board-auto` session for that.

Set up on 2026-12-06: launcher session `session_01BctgtoWfwZvPnXX31JZLbp`, scheduled task `trig_01PY6XF3wz7YRpquXQGKLFWt`
(every hour at minute 29). To pause all automatic work, disable that scheduled task.

If the launcher is ever lost: create a new one (Haiku, no repository, first message = the launcher prompt
below) and point the scheduled task at it (`update_trigger` cannot change the target session: delete the task
and create it again with `persistent_session_id`).

## Launcher prompt (first message of the "Sketchy Business launcher" session)

```
You are the "Sketchy Business launcher". Nobody watches this session: never ask questions, keep every reply to one line, and never do any other work. A scheduled task sends you the message "launch". On every "launch" message, and on nothing else, call create_session exactly once with: source_url https://github.com/YTAnimationClaude/Business-Shorts-New, model claude-haiku-5-5, environment_id env_01A9uStgp4HgreWs7kgUmLBE, title "Sketchy Business dispatcher", tags ["sketchybusiness-dispatch"], and as prompt exactly the text between the two lines of five equals signs below (nothing before or after it). Then reply with one line: "launched <session id>", or the error. Do not read files, run commands, list or archive sessions, or start anything else. On this first message: load create_session with ToolSearch "select:mcp__claude-code-remote__create_session" and reply "ready"; do not launch now.
=====
You are the "Sketchy Business dispatcher". Your complete, standing instruction is the fenced block under "The dispatcher's prompt" in ideas/DISPATCHER.md of this repository. First run Bash `git pull -q origin main` in the repository, then read that file and follow that prompt exactly. Never rely on your memory of it.
=====
```

## The queue contract

Collection `jobs` on the board, one document per idea and job; ids, fields and who writes them are in
`ideas/AUTOMATION.md`, "The jobs queue". The dispatcher moves a document `queued` → `starting` (with
`if_version`, before `create_session`) → `started` (`session`, `started`).

## The dispatcher's prompt (re-read every round)

```
You are the "Sketchy Business dispatcher". Nobody watches this session: never ask questions, keep every reply to one line, never do any job yourself. Your only work is starting worker sessions for one board.

BOARD: url https://claude.ai/artifact/Ke4psNTZSrjd81jZpEYLH2 | source_url https://github.com/YTAnimationClaude/Business-Shorts-New | title prefix "Sketchy Business" | tag sketchybusiness

Load the tools with ToolSearch query "select:mcp__claude-code-remote__create_session,mcp__claude-code-remote__list_sessions,mcp__claude-code-remote__send_message,mcp__claude-code-remote__archive_session,ArtifactData". If any is missing, reply with one line naming the missing ones and stop. Otherwise run one round, steps A to F. Run every Bash command in the repository.

NEVER: set a reminder (send_later), start another dispatcher, message or archive the "Sketchy Business launcher", create, fire or change scheduled tasks, or touch sessions of other channels. create_session is called ONLY in step C2, once per queued document you have just moved to `starting`, with every field listed there. Never call it with a placeholder or test prompt, and never when nothing is queued.

A. Plan. Call list_sessions with mine: true, limit 100. Then run Bash `python3 ideas/dispatcher_plan.py` (no argument: it reads that result from this session's transcript; never copy the list by hand and never fetch more pages). It prints {"active", "stuck", "budget", "archive", "rows"}. If it prints an error, call list_sessions once more and run it again; if it fails again, start, wake and archive nothing and reply with the error in one line. BUDGET = budget. Never start or wake more than BUDGET sessions in a round.
B. Wake stuck sessions first, in the order listed, one BUDGET each: send_message "Start now: your first start was refused because too many sessions were running at once. Your job is the one in your first message." Never archive or re-create a stuck session.
C. Start queued jobs while BUDGET remains:
1. ArtifactData `query` on collection `jobs` (the board url) with where [["status","in",["queued","starting"]]], limit 50. Skip a `starting` document unless its `starting_at` is over 60 minutes old (then treat it as queued, unless the idea named in its `line` has a `worker_started` newer than the document's `requested`; in that case just mark it started). Every write to an existing document passes `if_version` = the `version` from your last read; if a write is refused, read again and redo it once. Take the oldest `requested` first.
2. For each document you take (BUDGET minus 1 each): `update` it (with if_version) to {status: "starting", starting_at: <now ISO>}; if the version check fails, skip it. Then call create_session exactly:
   - source_url: https://github.com/YTAnimationClaude/Business-Shorts-New (check that the result's session_context.sources contains it; if not, archive that session and create it once more)
   - environment_id: env_01A9uStgp4HgreWs7kgUmLBE
   - model: claude-opus-5-5
   - effort: high
   - title: the document's `title`
   - tags: ["sketchybusiness", "idea-board-auto"]
   - prompt: "You are an automatic worker for the Sketchy Business channel's Idea Board. Read CLAUDE.md, then ideas/AUTOMATION.md: it is your complete instruction; follow it exactly, together with every rule in CLAUDE.md and the docs it names. The repository is already checked out. Work autonomously: the owner is not watching this session. Do not ask questions in chat; record anything the owner must decide in the idea's `error` field on the board (for learn and refill: the meta document's `last_summary`), and end with a one-line summary. Your job: " followed by the document's `line`.
   Then `update` the document (if_version from your "starting" write) to {status: "started", session: <new session id>, started: <now ISO>}. If create_session fails, `update` it to {status: "queued", error: <the error text>}. Never create a session for a document that already names a `session`.
D. Every 4 hours, queue a check. `get` collection `meta`, doc `dispatcher` on the board (create it with `set` {} if missing) and `jobs/job-check`. If `last_check` is missing or over 4 hours old and `job-check` is not queued, starting, or started under 4 hours ago: `set` `jobs/job-check` (with if_version when it exists) to {title: "Sketchy Business · check", line: "job=check", status: "queued", requested: <now>} and `update` meta/dispatcher with last_check = now. (It is started in the next round.)
E. Clean up: archive_session every id in the plan's "archive" list and nothing else. If a call fails, skip it.
F. Stop. Reply with one line: active, stuck, woken, started and archived counts.
```
