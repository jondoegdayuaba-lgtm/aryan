#!/bin/bash
set -e
S=/tmp/claude-0/s/636176375233/scratchpad
cd /home/user/aryan/in-this-town/pipeline/render/ep/shelly44/out/video
printf "file 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy base.mp4
# splice in the eight re-rendered caption windows (frame exact; the rest re-encoded with the renderer's own settings)
rm -rf seg && mkdir seg
prev=0; k=0; : > seg/list.txt
for r in 294:310 522:541 613:649 824:938 1056:1072 1098:1123 1639:1695 1942:1962 2561:2592 2664:2720 2758:2824 2925:2944 3043:3233 3506:3506; do
  a=${r%:*}; b=${r#*:}
  if [ $a -gt $prev ]; then
    ffmpeg -v error -y -i base.mp4 -vf "trim=start_frame=$prev:end_frame=$a,setpts=PTS-STARTPTS" -an -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -r 30 seg/s_$k.mp4
    echo "file 's_$k.mp4'" >> seg/list.txt; k=$((k+1))
  fi
  if [ $b -gt $a ]; then cp ../patch/w_$a.mp4 seg/w_$a.mp4; echo "file 'w_$a.mp4'" >> seg/list.txt; fi
  prev=$b
done
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy silent.mp4
ffmpeg -v error -y -i silent.mp4 -i ../../build/mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1:LRA=11 -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart final.mp4
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 final.mp4
bash $S/flatscan.sh final.mp4 | tail -5
cd /home/user/aryan/in-this-town/pipeline
python3 hooks/hook.py render/ep/shelly44/out/video/final.mp4 $S/h44.mp4 87.62 1.18 "80 YEARS. NOT ONE WORD.|UNTIL TODAY..." 0.17 2>&1 | tail -2
ffprobe -v error -show_entries format=duration -of csv=p=0 $S/h44.mp4
rm -rf $S/q44 && mkdir -p $S/q44
for t in 0.3 0.9 1.6 2.2 2.6 3.4 4.4 5.6 7.4 9.4 10.6 12.6 14.2 15.6 17.0 18.4 20.0 21.0 22.0 23.4 24.6 25.6 27.0 29.6 31.4 33.8 35.6 36.6 38.0 39.6 41.0 42.6 44.2 45.6 47.2 48.4 49.6 51.6 53.4 55.2 56.6 58.6 60.0 61.4 63.0 64.6 66.2 67.6 69.4 71.0 72.6 74.0 75.6 77.0 78.6 80.0 81.6 83.4 85.2 86.6 87.6 88.6 89.4 90.4 91.6 93.0 94.4 95.6 97.0 98.6 100.0 101.6 103.0 104.6 106.4 108.0 109.6 111.0 112.6 114.0 115.4 116.6 117.8 118.8; do
  ffmpeg -v error -y -ss $t -i $S/h44.mp4 -frames:v 1 -vf scale=270:-1 $S/q44/s_$(printf %06.2f $t).jpg
done
python3 $S/sheet.py $S/q44 q44
