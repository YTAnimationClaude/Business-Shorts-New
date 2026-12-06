#!/usr/bin/env python3
"""Narration with the free local Kokoro voice + word timings.

    .venv/bin/python tools/tts.py videos/001-nvidia-sega

Reads  <video>/script.json   (voice, speed, lines[{id, text, say?, gap?}])
Writes <video>/build/narration.wav   (24 kHz mono, all lines joined with their gaps)
       <video>/build/timings.json    ({duration, lines[{id, start, end, words[{w, start, end}]}]})

`text` is what the captions show (*word* = highlighted). `say` is an optional respelling that only the
voice reads (numbers written out). The script-level `pronounce` map gives IPA for names the voice gets wrong. Word timings come from a local
Whisper model listening to the generated audio and are mapped back onto the caption words.

This tool never calls a paid service. ElevenLabs is a separate, owner-approved step (see docs/PIPELINE.md).
"""
import json, re, sys, difflib
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SR = 24000


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def trim(a, thresh=0.012, pad=0.03):
    idx = np.where(np.abs(a) > thresh)[0]
    if len(idx) == 0:
        return a
    s, e = max(0, idx[0] - int(pad * SR)), min(len(a), idx[-1] + int(0.09 * SR))
    return a[s:e]


def resample16k(a):
    n = int(len(a) * 16000 / SR)
    return np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)


def align(display_words, heard):
    """Map whisper words (heard: [(word, start, end)]) onto the caption words. Returns [(start, end)]."""
    a, b = [norm(w) for w in display_words], [norm(h[0]) for h in heard]
    out = [None] * len(a)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                out[i1 + k] = (heard[j1 + k][1], heard[j1 + k][2])
        elif tag == "replace" and j2 > j1:
            # different spelling (numbers, names): spread the heard span over the caption words by length
            t0, t1 = heard[j1][1], heard[j2 - 1][2]
            lens = [max(1, len(a[i])) for i in range(i1, i2)]
            tot, acc = sum(lens), 0
            for k, i in enumerate(range(i1, i2)):
                out[i] = (t0 + (t1 - t0) * acc / tot, t0 + (t1 - t0) * (acc + lens[k]) / tot)
                acc += lens[k]
    # fill anything still missing by interpolation between neighbours
    for i in range(len(out)):
        if out[i] is None:
            prev = next((out[j][1] for j in range(i - 1, -1, -1) if out[j]), 0.0)
            nxt = next((out[j][0] for j in range(i + 1, len(out)) if out[j]), prev + 0.25)
            out[i] = (prev, max(prev + 0.05, nxt))
    # words the listener merged into a neighbour (e.g. "$5 million" for "five million dollars") get a
    # fair share of that neighbour's time instead of a zero-length slot
    for i in range(1, len(out)):
        if out[i][1] - out[i][0] < 0.07:
            s0, e1 = out[i - 1][0], max(out[i - 1][1], out[i][1])
            la, lb = max(1, len(a[i - 1])), max(1, len(a[i]))
            mid = s0 + (e1 - s0) * la / (la + lb)
            out[i - 1], out[i] = (s0, mid), (mid, e1)
    return out


def main():
    vdir = ROOT / sys.argv[1]
    script = json.loads((vdir / "script.json").read_text())
    build = vdir / "build"
    build.mkdir(exist_ok=True)
    from kokoro_onnx import Kokoro
    from faster_whisper import WhisperModel
    kokoro = Kokoro(str(ROOT / "models/kokoro-v1.0.onnx"), str(ROOT / "models/voices-v1.0.bin"))
    whisper = WhisperModel(str(ROOT / "models/whisper-small.en"), device="cpu", compute_type="int8")
    voice, speed = script.get("voice", "am_michael"), script.get("speed", 1.1)
    lang = "en-gb" if voice.startswith("b") else "en-us"

    t = 0.12
    chunks, lines = [np.zeros(int(t * SR), dtype=np.float32)], []
    for line in script["lines"]:
        say = line.get("say") or line["text"].replace("*", "")
        phon = kokoro.tokenizer.phonemize(say, lang)
        for word, ipa in script.get("pronounce", {}).items():      # hand-written IPA for names the voice gets wrong
            if word.lower() in say.lower():
                alone = kokoro.tokenizer.phonemize(word, lang)
                if alone not in phon:
                    sys.exit(f"pronounce: could not find '{word}' ({alone}) in phonemes of line {line['id']}: {phon}")
                phon = phon.replace(alone, ipa)
        audio, sr = kokoro.create(phon, voice=line.get("voice", voice), speed=line.get("speed", speed), lang=lang, is_phonemes=True)
        assert sr == SR
        audio = trim(audio.astype(np.float32))
        segs, _ = whisper.transcribe(resample16k(audio), word_timestamps=True, language="en", condition_on_previous_text=False)
        heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words if w.start < len(audio) / SR - 0.05]
        words = [w for w in line["text"].split() if norm(w) or w]
        spans = align([w.replace("*", "") for w in words], heard)
        dur = len(audio) / SR
        ws = [{"w": w.replace("*", ""), "start": round(t + min(s, dur), 3), "end": round(t + min(e, dur), 3)} for w, (s, e) in zip(words, spans)]
        lines.append({"id": line["id"], "start": round(t, 3), "end": round(t + dur, 3), "words": ws})
        print(f"{line['id']:>4} {dur:5.2f}s  heard: {' '.join(h[0] for h in heard)}")
        chunks.append(audio)
        gap = line.get("gap", 0.18)
        chunks.append(np.zeros(int(gap * SR), dtype=np.float32))
        t += dur + gap
    out = np.concatenate(chunks + [np.zeros(int(0.3 * SR), dtype=np.float32)])
    peak = np.abs(out).max()
    out = out / peak * 0.89 if peak > 0 else out
    sf.write(build / "narration.wav", out, SR)
    total_words = sum(len(l["words"]) for l in lines)
    duration = round(len(out) / SR, 3)
    (build / "timings.json").write_text(json.dumps({"duration": duration, "voice": voice, "speed": speed, "lines": lines}, indent=1))
    print(f"narration {duration:.2f}s, {total_words} words, {total_words / (duration / 60):.0f} wpm -> {build / 'narration.wav'}")


if __name__ == "__main__":
    main()
