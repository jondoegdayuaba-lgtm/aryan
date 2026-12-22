#!/bin/bash
# Build one episode end to end: narration, music+SFX mix, 3D render, mux.
# Usage (from this folder): ./make_video.sh <ep-name> <mix-script.py>
#   e.g. ./make_video.sh library mix_library.py
# Output: render/ep/<ep-name>/out/video/final.mp4  (1080x1920, 30 fps, -14 LUFS)
set -e
cd "$(dirname "$0")"
EP=$1; MIX=$2; D=render/ep/$EP
# SKIP_TTS=1 keeps an existing (hand-checked) timeline and narration
if [ -z "$SKIP_TTS" ]; then venv/bin/python tts_build.py $D > $D/tts.log 2>&1; fi
venv/bin/python audio/$MIX $D/build
N=$(python3 -c "import json;t=json.load(open('$D/build/timeline.json'));print(round(t['duration']*t['fps']))")
H=$((N / 2)); mkdir -p $D/out/video
(cd render && node render.js --ep $EP video 0 $H ep/$EP/out/video/part0.mp4 > ep/$EP/out/video/log0.txt 2>&1) &
(cd render && node render.js --ep $EP video $H $N ep/$EP/out/video/part1.mp4 > ep/$EP/out/video/log1.txt 2>&1) &
wait
cd $D/out/video
printf "file 'part0.mp4'\nfile 'part1.mp4'\n" > parts.txt
ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy silent.mp4
ffmpeg -v error -y -i silent.mp4 -i ../../build/mix.wav -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-14:TP=-1:LRA=11 -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart final.mp4
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 final.mp4
ffmpeg -v error -y -i final.mp4 -vf "fps=1/2,scale=216:384,tile=8x3" -frames:v 1 sheet.jpg
echo "made $D/out/video/final.mp4"
