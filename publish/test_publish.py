"""Offline tests for the publishing hub: python3 -m unittest publish/test_publish.py"""
import json, os, sys, tempfile, unittest
from datetime import datetime, timezone
from pathlib import Path

import importlib.util  # noqa: E402
_spec = importlib.util.spec_from_file_location("hub", Path(__file__).resolve().parent / "publish.py")
publish = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(publish)

POST = {"approved": True, "publish_at": "2026-12-24 19:00",
        "youtube": {"title": "How X Saved Y", "description": "d", "tags": ["a"], "thumbnail": "thumbnail.jpg"}}


class FakeYT:
    def __init__(self, existing=(), channel="UC1", processed=True):
        self.existing, self.channel, self.ok, self.uploaded, self.thumbs = list(existing), channel, processed, [], []

    def locked_me(self):
        if self.channel != publish.CONFIG["youtube"]["channel_id"]:
            raise RuntimeError("refusing to post")
        return {"id": self.channel, "title": "t", "uploads": "UU1"}

    def list_uploads(self, me):
        return self.existing

    def upload(self, post, path, when, now):
        self.uploaded.append((post["youtube"]["title"], when))
        return "vid123"

    def processed(self, vid):
        return self.ok

    def set_thumbnail(self, vid, image):
        self.thumbs.append(vid)


class HubTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root, self.cfg = publish.ROOT, json.loads(json.dumps(publish.CONFIG))
        publish.ROOT = Path(self.tmp.name)
        publish.CONFIG["youtube"]["channel_id"] = "UC1"
        d = publish.ROOT / "videos" / "demo"
        d.mkdir(parents=True)
        (d / "post.json").write_text(json.dumps(POST))
        (d / "thumbnail.jpg").write_bytes(b"x")
        self.saved = []
        self.kw = dict(now=datetime(2026, 12, 20, tzinfo=timezone.utc), fetch=lambda s: "/dev/null",
                       save=lambda slug, st: self.saved.append(json.loads(json.dumps(st))), wait=lambda s: None)

    def tearDown(self):
        publish.ROOT = self.root
        publish.CONFIG.clear()
        publish.CONFIG.update(self.cfg)
        self.tmp.cleanup()

    def test_validate(self):
        self.assertEqual(publish.validate("demo", POST), [])
        bad = {"approved": "yes", "publish_at": "tomorrow", "youtube": {"title": ""}}
        self.assertEqual(len(publish.validate("demo", bad)), 3)

    def test_uploads_schedules_and_sets_thumbnail(self):
        yt = FakeYT()
        self.assertEqual(publish.run(yt, **self.kw), 0)
        self.assertEqual(len(yt.uploaded), 1)
        self.assertEqual(yt.uploaded[0][1].utcoffset().total_seconds(), 3600)   # 19:00 Berlin winter time
        self.assertEqual(self.saved[-1]["youtube"]["thumbnail"], "set")
        self.assertTrue(self.saved[-1]["youtube"]["done"])

    def test_never_posts_twice(self):
        yt = FakeYT(existing=[{"id": "old1", "title": "How X Saved Y"}])
        publish.run(yt, **self.kw)
        self.assertEqual(yt.uploaded, [])
        self.assertEqual(self.saved[-1]["youtube"]["id"], "old1")

    def test_not_approved_is_skipped(self):
        (publish.ROOT / "videos/demo/post.json").write_text(json.dumps({**POST, "approved": False}))
        yt = FakeYT()
        publish.run(yt, **self.kw)
        self.assertEqual(yt.uploaded, [])

    def test_wrong_channel_refuses(self):
        with self.assertRaises(RuntimeError):
            publish.run(FakeYT(channel="UCother"), **self.kw)

    def test_done_is_not_repeated_and_attempts_stop(self):
        (publish.ROOT / "videos/demo/published.json").write_text(json.dumps({"youtube": {"done": True, "id": "v", "thumbnail": "set"}}))
        yt = FakeYT()
        publish.run(yt, **self.kw)
        self.assertEqual(yt.uploaded, [])
        (publish.ROOT / "videos/demo/published.json").write_text(json.dumps({"youtube": {"attempts": 3}}))
        publish.run(yt, **self.kw)
        self.assertEqual(yt.uploaded, [])

    def test_thumbnail_pending_when_not_processed(self):
        yt = FakeYT(processed=False)
        old, publish.THUMB_WAIT = publish.THUMB_WAIT, 60
        try:
            publish.run(yt, **self.kw)
        finally:
            publish.THUMB_WAIT = old
        self.assertEqual(self.saved[-1]["youtube"]["thumbnail"], "pending")


if __name__ == "__main__":
    unittest.main()
