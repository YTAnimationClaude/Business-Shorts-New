#!/usr/bin/env python3
"""Publishing hub for this channel: uploads approved videos to YouTube and schedules them.

    python3 publish/publish.py check     validate every videos/*/post.json (no network)
    python3 publish/publish.py run       upload what is approved and not yet done (GitHub Actions)
    python3 publish/publish.py verify    print which YouTube channel the keys belong to
    python3 publish/publish.py uploads   list every video on the channel (read-only)

A video is posted when videos/<slug>/post.json has "approved": true and the file is on branch media/<slug>
(publish/stage_media.sh). The result is written to videos/<slug>/published.json. Keys come from the
environment (repository secrets YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN) and are never printed.
The script refuses to post unless the connected channel is the one in publish/config.json. Standard library only.
"""
import json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
CONFIG = json.loads((ROOT / "publish/config.json").read_text())
TZ = ZoneInfo(CONFIG.get("timezone", "Europe/Berlin"))
API = "https://www.googleapis.com/youtube/v3"
UPLOAD = "https://www.googleapis.com/upload/youtube/v3"
MAX_ATTEMPTS = 3
THUMB_WAIT = 15 * 60


class NotSetUp(Exception):
    pass


def http(method, url, headers=None, data=None, timeout=600):
    """Returns (status, headers, body bytes). Raises RuntimeError with the server's message on 4xx/5xx."""
    req = urllib.request.Request(url, data=data, method=method, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{method} {url.split('?')[0]} -> {e.code}: {e.read().decode(errors='replace')[:400]}")


class YouTube:
    def __init__(self, send=http):
        self.send = send
        missing = [k for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN") if not os.environ.get(k)]
        if missing:
            raise NotSetUp("missing secrets: " + ", ".join(missing))
        body = urllib.parse.urlencode({"client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"],
                                       "refresh_token": os.environ["YT_REFRESH_TOKEN"], "grant_type": "refresh_token"}).encode()
        _, _, raw = send("POST", "https://oauth2.googleapis.com/token", {"Content-Type": "application/x-www-form-urlencoded"}, body)
        self.auth = {"Authorization": "Bearer " + json.loads(raw)["access_token"]}

    def get(self, path):
        return json.loads(self.send("GET", API + path, self.auth)[2])

    def me(self):
        items = self.get("/channels?part=snippet,contentDetails&mine=true").get("items", [])
        if not items:
            raise RuntimeError("the connected Google account has no YouTube channel")
        ch = items[0]
        return {"id": ch["id"], "title": ch["snippet"]["title"], "uploads": ch["contentDetails"]["relatedPlaylists"]["uploads"]}

    def locked_me(self):
        me, want = self.me(), CONFIG["youtube"].get("channel_id", "")
        if not want or me["id"] != want:
            raise RuntimeError(f"connected to channel {me['title']} ({me['id']}) but publish/config.json expects {want!r}; refusing to post")
        return me

    def list_uploads(self, me):
        """[{id, title, privacy, when (UTC ISO: publishAt if scheduled, else publishedAt), duration}]"""
        out, page = [], ""
        while True:
            d = self.get(f"/playlistItems?part=contentDetails&maxResults=50&playlistId={me['uploads']}" + (f"&pageToken={page}" if page else ""))
            ids = [i["contentDetails"]["videoId"] for i in d.get("items", [])]
            if ids:
                for v in self.get("/videos?part=snippet,status,contentDetails&id=" + ",".join(ids)).get("items", []):
                    out.append({"id": v["id"], "title": v["snippet"]["title"], "privacy": v["status"]["privacyStatus"],
                                "when": v["status"].get("publishAt") or v["snippet"]["publishedAt"], "duration": v["contentDetails"].get("duration", "")})
            page = d.get("nextPageToken", "")
            if not page:
                return out

    def upload(self, post, video_path, when, now):
        y = post["youtube"]
        status = {"selfDeclaredMadeForKids": bool(y.get("made_for_kids", False)), "containsSyntheticMedia": bool(y.get("synthetic_media", False))}
        if when > now:
            status.update(privacyStatus="private", publishAt=when.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
        else:
            status.update(privacyStatus="public")
        meta = {"snippet": {"title": y["title"], "description": y.get("description", ""), "tags": y.get("tags", []),
                            "categoryId": str(y.get("category_id") or CONFIG["youtube"].get("category_id", "27")),
                            "defaultLanguage": CONFIG.get("language", "en")}, "status": status}
        size = os.path.getsize(video_path)
        _, headers, _ = self.send("POST", UPLOAD + "/videos?uploadType=resumable&part=snippet,status",
                                  {**self.auth, "Content-Type": "application/json; charset=UTF-8",
                                   "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)}, json.dumps(meta).encode())
        location = next(v for k, v in headers.items() if k.lower() == "location")
        _, _, raw = self.send("PUT", location, {**self.auth, "Content-Type": "video/mp4", "Content-Length": str(size)}, Path(video_path).read_bytes(), 1800)
        return json.loads(raw)["id"]

    def processed(self, vid):
        items = self.get(f"/videos?part=processingDetails,status&id={vid}").get("items", [])
        return bool(items) and items[0].get("status", {}).get("uploadStatus") == "processed"

    def set_thumbnail(self, vid, image):
        kind = "image/png" if str(image).endswith(".png") else "image/jpeg"
        self.send("POST", UPLOAD + f"/thumbnails/set?videoId={vid}&uploadType=media", {**self.auth, "Content-Type": kind}, Path(image).read_bytes())


def parse_when(text):
    return datetime.strptime(text, "%Y-%m-%d %H:%M").replace(tzinfo=TZ)


def load_posts():
    return sorted((p.parent.name, json.loads(p.read_text())) for p in (ROOT / "videos").glob("*/post.json"))


def thumbnail_file(slug, y):
    names = [y["thumbnail"]] if y.get("thumbnail") else ["thumbnail.jpg", "thumbnail.png"]
    for n in names:
        p = ROOT / "videos" / slug / n
        if p.is_file():
            return p
    return None


def validate(slug, post):
    errs, y = [], post.get("youtube") or {}
    if not isinstance(post.get("approved"), bool):
        errs.append('"approved" must be true or false')
    try:
        parse_when(post.get("publish_at", ""))
    except ValueError:
        errs.append('"publish_at" must look like "2026-12-24 19:00" (Central European time)')
    title = y.get("title", "")
    if not title or len(title) > 100:
        errs.append("youtube.title is missing or over 100 characters")
    if "<" in title or ">" in title:
        errs.append("youtube.title must not contain < or >")
    if len(y.get("description", "")) > 5000:
        errs.append("youtube.description is over 5000 characters")
    if sum(len(t) + 3 for t in y.get("tags", [])) > 500:
        errs.append("youtube.tags are too long together")
    if y.get("thumbnail"):
        t = ROOT / "videos" / slug / y["thumbnail"]
        if not t.is_file():
            errs.append(f"thumbnail {y['thumbnail']} is missing")
        elif t.stat().st_size > 2_000_000:
            errs.append("thumbnail is over 2 MB")
    return errs


def check():
    bad = 0
    for slug, post in load_posts():
        for e in validate(slug, post):
            bad += 1
            print(f"{slug}: {e}")
    print("post.json files:", len(load_posts()), "problems:", bad)
    return 1 if bad else 0


def fetch_video(slug):
    """The staged file from branch media/<slug> -> a local path."""
    subprocess.run(["git", "fetch", "-q", "--depth", "1", "origin", f"media/{slug}"], cwd=ROOT, check=True)
    out = Path(os.environ.get("RUNNER_TEMP", "/tmp")) / f"{slug}.mp4"
    with open(out, "wb") as f:
        subprocess.run(["git", "show", "FETCH_HEAD:video.mp4"], cwd=ROOT, check=True, stdout=f)
    return out


def save_state(slug, state):
    p = ROOT / "videos" / slug / "published.json"
    p.write_text(json.dumps(state, indent=1) + "\n")
    if os.environ.get("GITHUB_ACTIONS"):
        for cmd in (["git", "add", str(p)], ["git", "-c", "user.name=publish-hub", "-c", "user.email=noreply@github.com", "commit", "-q", "-m", f"Published state: {slug}"],
                    ["git", "pull", "-q", "--rebase", "origin", "main"], ["git", "push", "-q", "origin", "HEAD:main"]):
            subprocess.run(cmd, cwd=ROOT, check=False)


def run(yt=None, now=None, fetch=fetch_video, save=save_state, wait=time.sleep):
    now = now or datetime.now(timezone.utc)
    todo = []
    for slug, post in load_posts():
        sp = ROOT / "videos" / slug / "published.json"
        state = json.loads(sp.read_text()) if sp.exists() else {}
        y = state.setdefault("youtube", {})
        needs_thumb = y.get("done") and y.get("thumbnail") == "pending"
        if post.get("approved") is True and post.get("youtube") and not validate(slug, post) and (needs_thumb or (not y.get("done") and y.get("attempts", 0) < MAX_ATTEMPTS)):
            todo.append((slug, post, state))
    if not todo:
        print("nothing to publish")
        return 0
    yt = yt or YouTube()
    me, failed = yt.locked_me(), 0
    for slug, post, state in todo:
        y = state["youtube"]
        try:
            if not y.get("done"):
                existing = [u for u in yt.list_uploads(me) if u["title"] == post["youtube"]["title"]]
                if existing:                      # a run that died after uploading: never post twice
                    vid = existing[0]["id"]
                else:
                    y["attempts"] = y.get("attempts", 0) + 1
                    vid = yt.upload(post, fetch(slug), parse_when(post["publish_at"]), now)
                y.update(done=True, id=vid, url=f"https://www.youtube.com/shorts/{vid}", publish_at=post["publish_at"],
                         uploaded=now.strftime("%Y-%m-%dT%H:%M:%SZ"), thumbnail="pending")
                y.pop("last_error", None)
                save(slug, state)
                print(f"{slug}: uploaded {y['url']}")
            thumb = thumbnail_file(slug, post["youtube"])
            if not thumb:
                y["thumbnail"] = "none"
            else:
                waited = 0
                while not yt.processed(y["id"]) and waited < THUMB_WAIT:
                    wait(30)
                    waited += 30
                if yt.processed(y["id"]):
                    try:
                        yt.set_thumbnail(y["id"], thumb)
                        y["thumbnail"] = "set"
                    except RuntimeError as e:
                        y["thumbnail"] = "refused: " + str(e)[:200]
            save(slug, state)
        except Exception as e:                      # noqa: BLE001 - record and move on to the next video
            failed += 1
            y["last_error"] = str(e)[:400]
            save(slug, state)
            print(f"{slug}: ERROR {y['last_error']}")
    return 1 if failed else 0


def verify():
    try:
        me = YouTube().me()
        want = CONFIG["youtube"].get("channel_id", "")
        print(f"youtube: connected to {me['title']} ({me['id']}); config.json expects {want or 'nothing yet'}"
              + ("" if me["id"] == want else "  <- put this id in publish/config.json to allow posting"))
    except NotSetUp as e:
        print(f"youtube: not set up ({e})")
    return 0


def uploads():
    try:
        yt = YouTube()
    except NotSetUp as e:
        print(f"youtube: not set up ({e})")
        return 0
    me = yt.locked_me()
    rows = yt.list_uploads(me)
    for u in rows:
        print("\t".join(["UPLOAD", u["id"], u["when"], u["privacy"], u["duration"], u["title"]]))
    print(f"{len(rows)} videos")
    return 0


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "run"
    fn = {"check": check, "run": run, "verify": verify, "uploads": uploads}.get(cmd)
    if not fn:
        sys.exit(__doc__)
    try:
        sys.exit(fn())
    except NotSetUp as e:
        print(f"youtube: not set up ({e})")
        sys.exit(0 if cmd != "run" else 1)
    except RuntimeError as e:
        print("ERROR", e)
        sys.exit(1)
