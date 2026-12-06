"""Small ElevenLabs client for the owner-approved voice take (see docs/PIPELINE.md, "Voice rules").

The API key is injected by the cloud environment's network proxy; nothing is read from or written to files.
`speak` refuses to run unless ELEVENLABS_CONSENT=yes is set, because every call spends credits.
`from_history` and `get` are free.
"""
import base64, json, os, subprocess, tempfile, time
import soundfile as sf

API = "https://api.elevenlabs.io"
HEADERS = ["-H", "xi-api-key: proxy-injected", "-H", "Content-Type: application/json"]


def _curl(args):
    r = subprocess.run(["curl", "-sS", "--fail-with-body", "-m", "240", *args], capture_output=True)
    if r.returncode:
        raise RuntimeError((r.stdout.decode(errors="replace") + r.stderr.decode(errors="replace"))[:500])
    return r.stdout


def get(path):
    return json.loads(_curl([*HEADERS, API + path]))


def _decode(mp3_bytes, sr):
    with tempfile.TemporaryDirectory() as tmp:
        mp3, wav = os.path.join(tmp, "a.mp3"), os.path.join(tmp, "a.wav")
        with open(mp3, "wb") as f:
            f.write(mp3_bytes)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", str(sr), wav], check=True)
        audio, _ = sf.read(wav, dtype="float32")
    return audio


def words_from_chars(al):
    """Character timings from the service -> [(word, start, end)]; [bracketed tags] are left out."""
    out, cur, t0, t1, depth = [], "", None, None, 0
    for ch, a, b in zip(al.get("characters", []), al.get("character_start_times_seconds", []),
                        al.get("character_end_times_seconds", [])):
        if ch == "[":
            depth += 1
        if depth == 0 and not ch.isspace():
            if not cur:
                t0 = a
            cur, t1 = cur + ch, b
        elif cur:
            out.append((cur, t0, t1))
            cur = ""
        if ch == "]":
            depth = max(0, depth - 1)
    if cur:
        out.append((cur, t0, t1))
    return out


def _history_id(header_text):
    hid = None
    for line in header_text.splitlines():
        k, _, v = line.partition(":")
        if k.strip().lower() == "history-item-id" and v.strip():
            hid = v.strip()
    return hid


def find_in_history(text, voice_id, since_unix):
    """Newest history item with this voice and exactly this text made after `since_unix` (free). None if none."""
    try:
        items = get(f"/v1/history?page_size=100&voice_id={voice_id}").get("history", [])
        hits = [i for i in items if i.get("text") == text and float(i.get("date_unix", 0)) >= since_unix]
        return max(hits, key=lambda i: i.get("date_unix", 0))["history_item_id"] if hits else None
    except Exception:
        return None


def speak(text, voice_id, model, settings=None, sr=44100):
    """One paid take. Returns (audio, [(word, start, end)], history_id)."""
    if os.environ.get("ELEVENLABS_CONSENT") != "yes":
        raise SystemExit(f"Refused: a take spends about {len(text)} ElevenLabs credits. It needs the owner's yes for "
                         "this video (chat, or the Approve voice tap on the Idea Board); then set ELEVENLABS_CONSENT=yes.")
    body = {"text": text, "model_id": model}
    if settings:
        body["voice_settings"] = settings
    started = time.time() - 5
    with tempfile.TemporaryDirectory() as tmp:
        hdr = os.path.join(tmp, "h.txt")
        raw = _curl([*HEADERS, "-D", hdr, "-X", "POST", "-d", json.dumps(body),
                     f"{API}/v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_192"])
        header_text = open(hdr, errors="replace").read() if os.path.exists(hdr) else ""
    d = json.loads(raw)
    if "audio_base64" not in d:
        raise RuntimeError(json.dumps(d)[:600])
    # The id comes from this response (or an exact text match), never "the newest item": the account is shared.
    hid = _history_id(header_text) or find_in_history(text, voice_id, started)
    print(f"take made: history id {hid or 'NOT FOUND (look it up by voice, text and time)'}", flush=True)
    words = words_from_chars(d.get("normalized_alignment") or d.get("alignment") or {})
    return _decode(base64.b64decode(d["audio_base64"]), sr), words, hid


def from_history(history_id, sr=44100):
    """Download a take that already exists (free). Returns (audio, words or [], item)."""
    item = get(f"/v1/history/{history_id}")
    al = item.get("alignments") or {}
    al = dict(al.get("normalized_alignment") or al.get("alignment") or {})
    st, en = al.get("character_start_times_seconds", []), al.get("character_end_times_seconds", [])
    if any(e < s for s, e in zip(st, en)):      # some history items store durations in the "end" field
        al["character_end_times_seconds"] = [s + e for s, e in zip(st, en)]
    audio = _decode(_curl([HEADERS[0], HEADERS[1], f"{API}/v1/history/{history_id}/audio"]), sr)
    return audio, words_from_chars(al), item
