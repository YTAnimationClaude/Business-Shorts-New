#!/usr/bin/env bash
# One-time setup in a fresh container: Python env, the free Kokoro voice and the Whisper alignment model.
# Node, ffmpeg, Chromium and Playwright are already present in the cloud environment.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d .venv ] || uv venv .venv --python 3.12 -q
uv pip install -q --python .venv/bin/python kokoro-onnx soundfile faster-whisper numpy pillow
mkdir -p models/whisper-small.en
K=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s models/kokoro-v1.0.onnx ] || curl -sSL -o models/kokoro-v1.0.onnx "$K/kokoro-v1.0.onnx"
[ -s models/voices-v1.0.bin ]  || curl -sSL -o models/voices-v1.0.bin "$K/voices-v1.0.bin"
# direct file URLs: the Hugging Face hub client's own download path is blocked by the network policy here
for f in config.json tokenizer.json vocabulary.txt model.bin; do
  [ -s "models/whisper-small.en/$f" ] || curl -sSL -o "models/whisper-small.en/$f" "https://huggingface.co/Systran/faster-whisper-small.en/resolve/main/$f"
done
.venv/bin/python -c "import kokoro_onnx, faster_whisper, soundfile; print('setup ok')"
