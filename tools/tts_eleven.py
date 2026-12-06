#!/usr/bin/env python3
"""The owner-approved voice take: ElevenLabs (or any recorded voice file) -> narration + word timings.

    DRY_RUN=1                .venv/bin/python tools/tts_eleven.py videos/<slug>   text + credit estimate, nothing generated
    ELEVENLABS_CONSENT=yes   .venv/bin/python tools/tts_eleven.py videos/<slug>   ONE new take (spends credits)
    HISTORY_ID=<id>          .venv/bin/python tools/tts_eleven.py videos/<slug>   re-cut an existing take (free)
    VOICE_FILE=path.wav      .venv/bin/python tools/tts_eleven.py videos/<slug>   any voice recording, aligned locally (free)

Reads  <video>/script.json and channel.json ("eleven": {voice_id, model, voice_settings, max_seconds, max_tempo}).
Writes <video>/narration/narration.wav, timings.json (same format as tools/tts.py, plus engine and history_id)
       and script.sha1. tools/build.sh uses that folder instead of the free voice while script.json is unchanged.

The whole script is read in one pass so the delivery flows. Each line is spoken from `say_eleven`, else `say`,
else `text`. Standing rule: no credits without the owner's yes for this specific video; a subagent never runs this.
"""
import hashlib, json, os, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tts import align, norm, resample16k, ROOT   # noqa: E402
import eleven                                    # noqa: E402

SR = 44100


def spoken(line):
    return (line.get("say_eleven") or line.get("say") or line["text"]).replace("*", "")


def whisper_words(audio):
    from faster_whisper import WhisperModel
    model = WhisperModel(str(ROOT / "models/whisper-small.en"), device="cpu", compute_type="int8")
    a24 = np.interp(np.linspace(0, len(audio) - 1, int(len(audio) * 24000 / SR)), np.arange(len(audio)), audio).astype(np.float32)
    segs, _ = model.transcribe(resample16k(a24), word_timestamps=True, language="en", condition_on_previous_text=False)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]


def atempo(audio, factor):
    with tempfile.TemporaryDirectory() as tmp:
        a, b = os.path.join(tmp, "a.wav"), os.path.join(tmp, "b.wav")
        sf.write(a, audio, SR)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", f"atempo={factor:.4f}", "-ar", str(SR), b], check=True)
        out, _ = sf.read(b, dtype="float32")
    return out


def main():
    vdir = ROOT / sys.argv[1]
    script = json.loads((vdir / "script.json").read_text())
    cfg = json.loads((ROOT / "channel.json").read_text()).get("eleven", {})
    lines = script["lines"]
    text = " ".join(spoken(l).strip() for l in lines)
    n_words = sum(len(l["text"].split()) for l in lines)

    if os.environ.get("DRY_RUN") == "1":
        print(f"DRY RUN: {len(text)} characters = about {len(text)} credits for one take; {n_words} caption words; "
              f"voice {cfg.get('voice_id') or 'NOT CHOSEN'}, model {cfg.get('model')}")
        print(text)
        return

    hid, engine = os.environ.get("HISTORY_ID"), "elevenlabs"
    if os.environ.get("VOICE_FILE"):
        audio, sr = sf.read(os.environ["VOICE_FILE"], dtype="float32", always_2d=True)
        audio = audio.mean(axis=1)
        if sr != SR:
            audio = np.interp(np.linspace(0, len(audio) - 1, int(len(audio) * SR / sr)), np.arange(len(audio)), audio).astype(np.float32)
        heard, engine = [], "file"
    elif hid:
        audio, heard, _ = eleven.from_history(hid, SR)
    else:
        if not cfg.get("voice_id"):
            sys.exit("No ElevenLabs voice is chosen for this channel yet (channel.json, eleven.voice_id). The owner picks it.")
        audio, heard, hid = eleven.speak(text, cfg["voice_id"], cfg.get("model", "eleven_v4"), cfg.get("voice_settings"), SR)
    if not heard:                                 # no timings from the service: listen locally
        heard = whisper_words(audio)
    if not heard:
        sys.exit("no words found in the voice track")
    print("heard:", " ".join(h[0] for h in heard))

    # cut to the speech, keep 0.12 s before the first word and 0.3 s after the last
    t0 = max(0.0, heard[0][1] - 0.12)
    t1 = min(len(audio) / SR, heard[-1][2] + 0.3)
    audio = audio[int(t0 * SR):int(t1 * SR)]
    heard = [(w, s - t0, e - t0) for w, s, e in heard]

    # one light tempo step only when the take is longer than the Short allows
    max_s, factor = float(cfg.get("max_seconds", 53)), 1.0
    if len(audio) / SR > max_s:
        factor = min(float(cfg.get("max_tempo", 1.12)), (len(audio) / SR) / (max_s - 1.5))
        audio = atempo(audio, factor)
        heard = [(w, s / factor, e / factor) for w, s, e in heard]
        print(f"tempo x{factor:.3f} to fit {max_s:.0f} s")

    words = [w for l in lines for w in l["text"].split()]
    spans = align([w.replace("*", "") for w in words], heard)
    dur = len(audio) / SR
    out_lines, i = [], 0
    for l in lines:
        ws = l["text"].split()
        sp = spans[i:i + len(ws)]
        i += len(ws)
        out_lines.append({"id": l["id"], "start": round(min(sp[0][0], dur), 3), "end": round(min(sp[-1][1], dur), 3),
                          "words": [{"w": w.replace("*", ""), "start": round(min(s, dur), 3), "end": round(min(e, dur), 3)}
                                    for w, (s, e) in zip(ws, sp)]})
    peak = float(np.abs(audio).max())
    audio = audio / peak * 0.89 if peak > 0 else audio

    out = vdir / "narration"
    out.mkdir(exist_ok=True)
    sf.write(out / "narration.wav", audio, SR)
    (out / "timings.json").write_text(json.dumps({"duration": round(dur, 3), "engine": engine, "history_id": hid,
                                                   "voice": cfg.get("voice_id") if engine == "elevenlabs" else os.environ.get("VOICE_FILE"),
                                                   "tempo": round(factor, 3), "lines": out_lines}, indent=1))
    (out / "script.sha1").write_text(hashlib.sha1((vdir / "script.json").read_bytes()).hexdigest() + "\n")
    for l in out_lines:
        print(f"{l['id']:>4} {l['start']:6.2f}-{l['end']:6.2f}  {' '.join(w['w'] for w in l['words'])[:70]}")
    print(f"narration {dur:.2f}s, {n_words} words, {n_words / (dur / 60):.0f} wpm, history id {hid} -> {out}")
    if dur > 59:
        print("WARNING: over 59 seconds; a Short must be shorter. Tighten the script or the take.")


if __name__ == "__main__":
    main()
