# Publishing hub (YouTube)

Uploads each approved video of this repository to **this channel's** YouTube and schedules it. It runs on
GitHub Actions (`.github/workflows/publish.yml`); nothing runs on the owner's computer. Written fresh for this
repository on 2026-12-06, modelled on the hub of the owner's other channels. YouTube only for now (the other
channels' hubs can also post to Instagram and TikTok; ask if this channel should).

**Status: not connected yet.** `publish/config.json` has no `youtube.channel_id` and the repository has no
YouTube secrets, so nothing can be posted. Until the one-time setup below is done, the board's `publish` job
stops with "YouTube is not connected" and keeps the final video on its branch.

## Day to day

1. A worker makes the video and writes `videos/<slug>/post.json` with `"approved": false`.
2. The owner watches the final video on the Idea Board and taps **Approve & publish** (or says "publish" in chat).
3. The `publish` job puts the file on branch `media/<slug>` (`publish/stage_media.sh`), sets `"approved": true`
   and the posting time, and pushes to `main`.
4. The workflow uploads it as private with a release time; YouTube makes it public at `publish_at`. The
   thumbnail is set once YouTube has processed the video (a later scheduled run sets it if that takes long).
5. The result is in `videos/<slug>/published.json`. A failed upload is retried up to 3 times, then waits for a person.

It cannot pin a comment (paste it in YouTube Studio).

## `post.json`

```json
{
  "approved": false,
  "publish_at": "2026-12-24 19:00",
  "youtube": {
    "title": "How Sega Saved Nvidia",
    "description": "…",
    "tags": ["nvidia", "business"],
    "category_id": "27",
    "made_for_kids": false,
    "synthetic_media": false,
    "thumbnail": "thumbnail.jpg"
  }
}
```

`publish_at` is Central European time (summer time is handled). Check files without posting:
`python3 publish/publish.py check`. Offline tests: `python3 -m unittest publish/test_publish.py`.

## One-time setup (the owner's step)

Add each value as a secret on GitHub: this repository → **Settings → Secrets and variables → Actions → New
repository secret**. Never paste them into chat or a file.

1. Create the YouTube channel "Sketchy Business" (handle of your choice).
2. In the Google Cloud project you already use for the other channels (APIs & Services → Credentials), take the
   existing OAuth client's **Client ID** and **Client secret**: secrets `YT_CLIENT_ID` and `YT_CLIENT_SECRET`.
   (No project yet: create one, enable **YouTube Data API v3**, set the consent screen to External and publish
   it to "In production", create a **Web application** client with the redirect URI
   `https://developers.google.com/oauthplayground`.)
3. Open https://developers.google.com/oauthplayground → gear icon → tick **Use your own OAuth credentials** →
   paste the Client ID and secret. In the scope box type exactly
   `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly`
   → **Authorize APIs** → choose the account and **the Sketchy Business channel** → Allow →
   **Exchange authorization code for tokens** → copy the **Refresh token**: secret `YT_REFRESH_TOKEN`.
4. Repository → **Actions → Publish videos → Run workflow → mode: verify**. The log prints the connected
   channel's id. Tell Claude (or put it in `publish/config.json` as `youtube.channel_id`). Until it matches,
   the script refuses to post.

## Files

- `publish/publish.py`: the script (Python standard library only); `publish/test_publish.py`: offline tests
- `publish/config.json`: this channel's YouTube channel id, time zone, category
- `publish/stage_media.sh`: puts a finished video on `media/<slug>`
- `.github/workflows/publish.yml`: runs on approval, every 6 hours, or by hand (`run`, `verify`, `uploads`)
- `ideas/youtube_uploads.sh`: prints every video on the channel (uses the workflow's read-only `uploads` mode)
