#!/usr/bin/env python3
"""Counts for one dispatcher round (ideas/DISPATCHER.md): how many workers may start, which sessions are stuck,
which finished sessions to archive.

    python3 ideas/dispatcher_plan.py           uses the newest list_sessions result in this session's transcript
    python3 ideas/dispatcher_plan.py FILE      uses a file that holds a list_sessions result

Prints one JSON object: {"active", "stuck", "budget", "archive", "rows"}.
- active: sessions tagged idea-board-auto that are working now (all the owner's boards share the account's
  limit on simultaneous sessions, so every board's workers count)
- stuck: this channel's worker sessions still pending 3 minutes after they were created, oldest first
- budget: MAX_WORKERS - active, never below 0
- archive: this channel's finished worker sessions idle for over 2 hours and earlier dispatcher sessions idle
  for over 20 minutes (never the newest dispatcher, which is the one running this), at most 40
"""
import glob, json, os, re, sys
from datetime import datetime, timedelta, timezone

MAX_WORKERS = 20
AUTO_TAG = "idea-board-auto"
CHANNEL_TAG = "sketchybusiness"
DISPATCHER_TITLE = "Sketchy Business dispatcher"


def newest_listing():
    files = glob.glob(os.path.expanduser("~/.claude/projects/*/*.jsonl"))
    if not files:
        sys.exit("no transcript found; pass a file with the list_sessions result")
    calls, text = set(), None
    for line in open(max(files, key=os.path.getmtime), encoding="utf-8"):
        try:
            blocks = (json.loads(line).get("message") or {}).get("content")
        except (ValueError, AttributeError):
            continue
        for b in blocks if isinstance(blocks, list) else []:
            if not isinstance(b, dict):
                continue
            if b.get("type") == "tool_use" and "list_sessions" in b.get("name", ""):
                calls.add(b.get("id"))
            elif b.get("type") == "tool_result" and b.get("tool_use_id") in calls:
                c = b.get("content")
                text = c if isinstance(c, str) else "".join(x.get("text", "") for x in c or [] if isinstance(x, dict))
    if not text:
        sys.exit("no list_sessions result in this session yet; call list_sessions first")
    return text


def rows_of(raw, depth=0):
    a, b = raw.find("{"), raw.rfind("}")
    try:
        data = json.loads(raw[a:b + 1])
    except ValueError:
        if depth == 0:                      # the result was saved to a file and only names it
            for path in re.findall(r"(/[^\s'\"`<>]+)", raw):
                path = path.rstrip(".,;:)")
                if os.path.isfile(path):
                    return rows_of(open(path, encoding="utf-8").read(), 1)
        sys.exit("could not read the list_sessions result")
    data = data.get("ccr", data) if isinstance(data, dict) else data
    return data.get("data", []) if isinstance(data, dict) else data


def when(v):
    try:
        return datetime.fromisoformat(str(v).replace("Z", "+00:00"))
    except ValueError:
        return None


def main():
    rows = rows_of(open(sys.argv[1], encoding="utf-8").read() if len(sys.argv) > 1 else newest_listing())
    now = datetime.now(timezone.utc)
    tags = lambda r: r.get("tags") or []
    status = lambda r: str(r.get("session_status") or r.get("status") or "").upper()
    bucket = lambda r: str(r.get("status_bucket") or "").upper()
    is_disp = lambda r: (r.get("title") or "").lstrip("⚡ ").startswith(DISPATCHER_TITLE)
    pending = lambda r: status(r).endswith("PENDING")
    working = lambda r: bucket(r).endswith("WORKING") and not pending(r)

    auto = [r for r in rows if AUTO_TAG in tags(r) and not is_disp(r)]
    mine = [r for r in auto if CHANNEL_TAG in tags(r)]
    disps = sorted((r for r in rows if is_disp(r)), key=lambda r: r.get("created_at", ""))
    active = [r for r in auto if working(r)]
    stuck = sorted((r for r in mine if pending(r) and (when(r.get("created_at")) or now) < now - timedelta(minutes=3)),
                   key=lambda r: r.get("created_at", ""))
    archive = []
    for r in mine + disps[:-1]:
        if status(r).endswith(("RUNNING", "PENDING", "ARCHIVED")) or bucket(r).endswith("WORKING"):
            continue
        idle = timedelta(minutes=20) if is_disp(r) else timedelta(hours=2)
        u = when(r.get("updated_at"))
        if u and u < now - idle:
            archive.append(r)
    archive.sort(key=lambda r: r.get("updated_at", ""))
    print(json.dumps({"active": len(active), "stuck": [r["id"] for r in stuck], "budget": max(0, MAX_WORKERS - len(active)),
                      "archive": [r["id"] for r in archive[:40]], "rows": len(rows)}))


if __name__ == "__main__":
    main()
