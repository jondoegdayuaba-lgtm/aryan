#!/bin/bash
# One-time setup: Python venv, Kokoro voice model, three.js. Run from this folder.
set -e
cd "$(dirname "$0")"
[ -x venv/bin/python ] || python3 -m venv venv
venv/bin/pip install -q kokoro-onnx==0.6.1 pocketsphinx==5.1.1 praat-parselmouth scipy soundfile numpy
mkdir -p tts
R=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s tts/kokoro-v1.0.onnx ] || curl -fL -o tts/kokoro-v1.0.onnx $R/kokoro-v1.0.onnx
[ -s tts/voices-v1.0.bin ] || curl -fL -o tts/voices-v1.0.bin $R/voices-v1.0.bin
(cd render && npm install --silent)
echo "setup ok"
