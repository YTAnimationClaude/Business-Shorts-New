#!/usr/bin/env python3
"""Sound design + mix. Everything is synthesized here, so there is nothing to license.

    .venv/bin/python tools/audio.py videos/001-nvidia-sega [--voice path.wav]

Reads  <video>/build/narration.wav (or --voice) and <video>/build/cues.json (written by tools/render.cjs)
Writes <video>/build/mix.wav  (48 kHz stereo: voice + sound effects + music bed, before loudness normalisation)

cues.json holds {duration, cues: [{t, sfx, gain} | {t, music: section}]}.
Music sections: intro, tense, hold, lift, calm, out  (see SECTIONS below).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
rng = np.random.default_rng(7)


def tt(d):
    return np.arange(int(d * SR)) / SR


def bandpass(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1e-6)) ** 4) * 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))


def noise(d):
    return rng.standard_normal(int(d * SR))


def sweep(f0, f1, d, curve=1.0):
    t = tt(d)
    f = f0 + (f1 - f0) * (t / d) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def dec(d, tau):
    return np.exp(-tt(d) / tau)


def fade(x, a=0.004, r=0.01):
    n = len(x)
    e = np.ones(n)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    e[n - nr:] *= np.linspace(1, 0, nr)
    return x * e


def bell(f, d, tau, partials=((1, 1), (2.76, 0.45), (5.4, 0.2))):
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * p * t) * np.exp(-t / (tau / p ** 0.6)) for p, a in partials)


def place(buf, x, at):
    i = int(at * SR)
    if i >= len(buf):
        return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += x


# ---------------------------------------------------------------- sound effects (mono, peak about 1.0)
def sfx_pop():
    return fade(sweep(620, 190, 0.09) * dec(0.09, 0.03)) * 0.9


def sfx_blip():
    return fade(np.sin(2 * np.pi * 980 * tt(0.06)) * dec(0.06, 0.02)) * 0.6


def sfx_whoosh(d=0.42, lo=300, hi=2600):
    out, n = np.zeros(int(d * SR)), 10
    for k in range(n):
        c = lo * (hi / lo) ** (1 - abs(2 * k / (n - 1) - 1))  # up then down
        seg = bandpass(noise(d), c * 0.7, c * 1.4)
        w = np.exp(-0.5 * ((tt(d) - d * (k + 0.5) / n) / (d / n * 1.2)) ** 2)
        out += seg * w
    return out / np.abs(out).max() * 0.8


def sfx_swish():
    return sfx_whoosh(0.2, 900, 5200) * 0.8


def sfx_tick():
    return fade((np.sin(2 * np.pi * 2300 * tt(0.03)) + 0.5 * noise(0.03)) * dec(0.03, 0.006)) * 0.7


def sfx_type():
    return fade((np.sin(2 * np.pi * 1500 * tt(0.025)) + 0.8 * bandpass(noise(0.025), 1500, 6000)) * dec(0.025, 0.006)) * 0.5


def sfx_ding():
    return fade(bell(1568, 0.9, 0.35)) * 0.6


def sfx_sparkle():
    out = np.zeros(int(0.7 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186]):
        place(out, bell(f, 0.4, 0.12) * 0.35, i * 0.07)
    return out


def sfx_cash():
    out = np.zeros(int(0.9 * SR))
    place(out, bandpass(noise(0.05), 2000, 9000) * dec(0.05, 0.012) * 0.6, 0)
    place(out, sfx_thud() * 0.35, 0.0)
    place(out, bell(2637, 0.7, 0.25) * 0.5, 0.07)
    place(out, bell(3520, 0.7, 0.3) * 0.45, 0.13)
    return out


def sfx_thud():
    return fade(sweep(110, 48, 0.2) * dec(0.2, 0.06) + bandpass(noise(0.2), 60, 500) * dec(0.2, 0.03) * 0.5) * 0.9


def sfx_stamp():
    out = np.zeros(int(0.3 * SR))
    place(out, sfx_thud(), 0)
    place(out, bandpass(noise(0.08), 700, 3500) * dec(0.08, 0.018) * 0.7, 0)
    return out


def sfx_boom():
    d = 0.9
    return fade(sweep(82, 34, d, 0.5) * dec(d, 0.28) + bandpass(noise(d), 30, 260) * dec(d, 0.18) * 0.7, 0.003, 0.1) * 0.95


def sfx_rise():
    d = 0.9
    e = (tt(d) / d) ** 2
    return fade((sweep(180, 1300, d, 2) * 0.4 + bandpass(noise(d), 800, 7000) * 0.5) * e, 0.01, 0.02) * 0.6


def sfx_fail():
    out = np.zeros(int(0.75 * SR))
    for i, (f0, f1) in enumerate([(294, 277), (233, 196)]):
        d = 0.3 if i == 0 else 0.42
        ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * (tt(d) / d) ** 2) / SR
        tone = sum(np.sin(ph * k) / k for k in range(1, 7))
        place(out, fade(bandpass(tone, 150, 1500) * np.minimum(1, tt(d) / 0.02) * dec(d, 0.3), 0.01, 0.06) * 0.5, i * 0.3)
    return out


def sfx_ring():
    d = 0.55
    t = tt(d)
    return fade((np.sin(2 * np.pi * 1400 * t) + np.sin(2 * np.pi * 1750 * t)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * t))), 0.005, 0.03) * 0.3


def sfx_scribble():
    out = np.zeros(int(0.55 * SR))
    for i in range(5):
        d = 0.07 + 0.02 * (i % 2)
        place(out, fade(bandpass(noise(d), 1800, 5500), 0.01, 0.02) * 0.5, i * 0.1)
    return out


def sfx_splash():
    d = 0.6
    return fade(bandpass(noise(d), 300, 6000) * dec(d, 0.16) + bandpass(noise(d), 80, 400) * dec(d, 0.08), 0.003, 0.1) * 0.6


def sfx_cheer():
    d = 1.3
    t = tt(d)
    x = bandpass(noise(d), 600, 3200) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t + np.sin(2 * np.pi * 2.3 * t) * 2))
    e = np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - 0.5) / 0.35)
    claps = np.zeros(len(t))
    for k in range(26):
        place(claps, bandpass(noise(0.02), 1200, 5000) * dec(0.02, 0.005) * 0.6, rng.uniform(0.05, 1.0))
    return fade(x * e * 0.5 + claps * e, 0.01, 0.1) * 0.6


SFX = {k[4:]: v for k, v in globals().items() if k.startswith("sfx_")}

# ---------------------------------------------------------------- music bed
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}


def hz(name, octave):
    return 440 * 2 ** ((NOTE[name] + (octave - 4) * 12 - 9) / 12)


# i - VI - III - VII in D minor: works as tension (sparse) and as lift (full)
CHORDS = [("D", ["D", "F", "A"]), ("A#", ["A#", "D", "F"]), ("F", ["F", "A", "C"]), ("C", ["C", "E", "G"])]
#            layer gains:  bass pluck  hi   perc  pad
SECTIONS = {
    "intro": (0.8, 1.0, 0.0, 0.7, 0.5),
    "tense": (1.0, 0.55, 0.0, 0.3, 0.9),
    "hold":  (0.0, 0.0, 0.0, 0.0, 1.0),
    "lift":  (1.0, 1.0, 1.0, 1.0, 0.7),
    "calm":  (0.7, 0.8, 0.35, 0.45, 0.7),
    "out":   (0.5, 0.6, 0.0, 0.0, 0.8),
}


def pluck(f, d=0.45, bright=0.5):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.05) + 0.25 * bright * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.03)) * np.exp(-t / 0.14) * np.minimum(1, t / 0.004)


def bass_note(f, d=0.5):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t / 0.22) * np.minimum(1, t / 0.008)


def music(duration, marks):
    """marks: [(time, section)] sorted. Tempo is chosen so the piece is a whole number of 4-bar phrases: it loops."""
    bars = max(4, int(round(duration / 2.15 / 4)) * 4)
    bar = duration / bars
    beat = bar / 4
    n = int(duration * SR) + SR
    layers = {k: np.zeros((n, 2)) for k in ("bass", "pluck", "hi", "perc", "pad")}

    def put(layer, x, at, pan=0.0, g=1.0):
        i = int(at * SR)
        x = x[: n - i]
        layers[layer][i:i + len(x), 0] += x * g * (1 - max(0, pan))
        layers[layer][i:i + len(x), 1] += x * g * (1 + min(0, pan))

    arp = [0, 1, 2, 1, 0, 2, 1, 2]
    for b in range(bars):
        root, triad = CHORDS[b % 4]
        t0 = b * bar
        # bass on 1 and the "and" of 2, fifth on 3
        put("bass", bass_note(hz(root, 2)), t0, 0, 0.9)
        put("bass", bass_note(hz(root, 2), 0.3), t0 + beat * 1.5, 0, 0.5)
        put("bass", bass_note(hz(triad[2], 2)), t0 + beat * 2, 0, 0.7)
        for e in range(8):  # eighth-note pizzicato arpeggio with a little swing
            sw = beat * 0.06 if e % 2 else 0
            f = hz(triad[arp[e]], 4 if arp[e] else 3 + 1)
            acc = 1.0 if e % 4 == 0 else 0.7
            put("pluck", pluck(f), t0 + e * beat / 2 + sw, 0.25 if e % 2 else -0.25, 0.5 * acc)
            if e in (1, 3, 4, 6, 7):
                put("hi", pluck(hz(triad[(arp[e] + 1) % 3], 5), 0.35, 0.3), t0 + e * beat / 2 + sw, -0.35 if e % 2 else 0.35, 0.28)
            put("perc", bandpass(noise(0.04), 5000, 12000) * dec(0.04, 0.009), t0 + e * beat / 2 + sw, 0.15, 0.16 if e % 2 else 0.08)
        for k in (0, 2):
            put("perc", sweep(95, 45, 0.12) * dec(0.12, 0.04), t0 + k * beat, 0, 0.5)
        put("perc", bandpass(noise(0.09), 900, 4000) * dec(0.09, 0.02), t0 + beat * 1, 0, 0.14)
        put("perc", bandpass(noise(0.09), 900, 4000) * dec(0.09, 0.02), t0 + beat * 3, 0, 0.14)
        # pad: soft sustained triad, overlapping bars
        t = tt(bar * 1.25)
        env = np.minimum(1, t / (bar * 0.3)) * np.minimum(1, (bar * 1.25 - t) / (bar * 0.3))
        chord = sum(np.sin(2 * np.pi * hz(nm, 3) * t + i) + 0.4 * np.sin(2 * np.pi * hz(nm, 4) * t * 1.003) for i, nm in enumerate(triad))
        put("pad", chord * env, t0, 0, 0.09)
    # section automation
    marks = sorted(marks) or [(0, "intro")]
    if marks[0][0] > 0:
        marks = [(0, marks[0][1])] + marks
    times = np.arange(n) / SR
    out = np.zeros((n, 2))
    for li, name in enumerate(("bass", "pluck", "hi", "perc", "pad")):
        g = np.zeros(n)
        for i, (mt, sec) in enumerate(marks):
            target = SECTIONS[sec][li]
            prev = SECTIONS[marks[i - 1][1]][li] if i else target
            ramp = np.clip((times - mt) / 0.35, 0, 1)
            sel = times >= mt
            g[sel] = (prev + (target - prev) * ramp)[sel]
        out += layers[name] * g[:, None]
    out = out[: int(duration * SR)]
    # short fades at the very ends so the loop point has no click
    k = int(0.02 * SR)
    out[:k] *= np.linspace(0, 1, k)[:, None]
    out[-k:] *= np.linspace(1, 0, k)[:, None]
    return out, bars, 60 / beat


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


def main():
    vdir = ROOT / sys.argv[1]
    build = vdir / "build"
    voice_path = Path(sys.argv[sys.argv.index("--voice") + 1]) if "--voice" in sys.argv else build / "narration.wav"
    cues = json.loads((build / "cues.json").read_text())
    duration = cues["duration"]
    n = int(duration * SR)

    # voice: resample to 48 kHz with gentle clean-up (high-pass, light compression, a little presence)
    v48 = build / "voice48.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(voice_path), "-af",
                    "aresample=48000:resampler=soxr,highpass=f=70,acompressor=threshold=-21dB:ratio=3:attack=5:release=90:makeup=2,equalizer=f=3400:t=q:w=1.2:g=2,equalizer=f=220:t=q:w=1:g=-1.5",
                    "-ac", "1", "-c:a", "pcm_f32le", str(v48)], check=True)
    voice, sr = sf.read(v48, dtype="float32")
    assert sr == SR
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    speech = voice[np.abs(voice) > 0.02]
    v_db = rms_db(speech)

    # sound effects
    fx = np.zeros(n + SR)
    used = {}
    for c in cues["cues"]:
        if "sfx" not in c:
            continue
        if c["sfx"] not in SFX:
            print("unknown sfx", c["sfx"])
            continue
        place(fx, SFX[c["sfx"]]() * c.get("gain", 1.0), max(0, c["t"]))
        used[c["sfx"]] = used.get(c["sfx"], 0) + 1
    fx = fx[:n]

    # music
    marks = [(c["t"], c["music"]) for c in cues["cues"] if "music" in c]
    mus, bars, bpm = music(duration, marks)
    mus_db = rms_db(mus[np.abs(mus).sum(axis=1) > 1e-4])
    mus *= 10 ** ((v_db - 21 - mus_db) / 20)          # music bed about 21 dB under the voice
    fx *= 10 ** ((v_db + 5) / 20)                      # a full-gain effect peaks about 13 dB under full scale, well below voice peaks
    mix = mus.copy()
    mix[:, 0] += voice + fx
    mix[:, 1] += voice + fx
    peak = np.abs(mix).max()
    if peak > 0.97:
        mix *= 0.97 / peak
    sf.write(build / "mix.wav", mix, SR, subtype="PCM_24")
    print(f"mix {duration:.2f}s | voice {v_db:.1f} dB RMS | music {bars} bars at {bpm:.0f} bpm | sfx {used}")


if __name__ == "__main__":
    main()
