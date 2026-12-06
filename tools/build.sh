#!/usr/bin/env bash
# Builds a finished Short from a video folder.
#   tools/build.sh videos/001-nvidia-sega            full build (narration is reused if script.json is unchanged)
#   tools/build.sh videos/001-nvidia-sega --audio    re-mix sound and re-mux only (frames already rendered)
#   VOICE=path/to/voice.wav tools/build.sh ...       use an approved replacement voice track instead of Kokoro
# Output: <video>/<folder-name>.mp4  (1080x1920, 30 fps, H.264 + AAC, -14 LUFS)
set -euo pipefail
cd "$(dirname "$0")/.."
V="${1:?usage: tools/build.sh videos/<id> [--audio]}"; V="${V%/}"
MODE="${2:-}"
PY=.venv/bin/python
B="$V/build"; mkdir -p "$B"
NAME="$(basename "$V")"

# 1. narration + word timings: the approved take saved in <video>/narration/ (tools/tts_eleven.py), else the free Kokoro voice
HASH="$(sha1sum "$V/script.json" | cut -d' ' -f1)"
if [ -f "$V/narration/timings.json" ]; then
  if [ "$(cat "$V/narration/script.sha1" 2>/dev/null)" != "$HASH" ]; then
    echo "script.json changed after the approved voice take in $V/narration/." >&2
    echo "Re-cut the take for free (HISTORY_ID=<id> $PY tools/tts_eleven.py $V), or remove $V/narration/ to go back to the free voice." >&2
    exit 1
  fi
  echo "== narration (approved take from $V/narration)"
  cp "$V/narration/narration.wav" "$V/narration/timings.json" "$B/"; echo "$HASH" > "$B/script.sha1"
elif [ ! -f "$B/timings.json" ] || [ "$(cat "$B/script.sha1" 2>/dev/null)" != "$HASH" ]; then
  echo "== narration (Kokoro)"; $PY tools/tts.py "$V" 2>&1 | grep -vi warn; echo "$HASH" > "$B/script.sha1"
fi

# 2. frames + cue list
if [ "$MODE" != "--audio" ] || [ ! -f "$B/video.mp4" ]; then
  echo "== frames"; node tools/render.cjs "$V"
fi

# 3. sound design and mix
echo "== sound"
if [ -n "${VOICE:-}" ]; then $PY tools/audio.py "$V" --voice "$VOICE"; else $PY tools/audio.py "$V"; fi

# 4. loudness (two-pass, -14 LUFS integrated, -1 dBTP) and mux
echo "== mux"
M="$(ffmpeg -hide_banner -i "$B/mix.wav" -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')"
j() { echo "$M" | $PY -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=$(j input_i):measured_TP=$(j input_tp):measured_LRA=$(j input_lra):measured_thresh=$(j input_thresh):offset=$(j target_offset):linear=true"
ffmpeg -v error -y -i "$B/video.mp4" -i "$B/mix.wav" -map 0:v -map 1:a -c:v copy -af "$AF" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$V/$NAME.mp4"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of default=nw=1 "$V/$NAME.mp4" | tr '\n' ' '; echo
echo "done: $V/$NAME.mp4"
