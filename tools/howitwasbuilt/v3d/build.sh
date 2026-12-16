#!/bin/bash
# Rendert eine Folge komplett: ./build.sh <ordner> <name>.js <ausgabe.mp4> [stimme.wav]
# Voraussetzung: npm i (three), python3 -m http.server $PORT im v3d-Ordner (macht das Skript selbst).
set -e
cd "$(dirname "$0")"; D=$1; JS=$2; OUT=$3; VO=${4:-$D/voice.wav}; export PORT=${PORT:-8766}
(python3 -m http.server $PORT >/dev/null 2>&1 &) ; sleep 1
DUR=$(python3 -c "import json; t=json.load(open('$D/timing.json')); print(round(t['words'][-1]['b']+1.3,2))")
N=$(python3 -c "print(int($DUR*30))"); Q=$(( (N+3)/4 )); rm -rf /tmp/v3d_fr; 
for i in 0 1 2 3; do a=$((i*Q)); b=$(( (i+1)*Q )); [ $b -gt $N ] && b=$N; node render.js $D/index.html /tmp/v3d_fr $a:$b > /tmp/v3d_r$i.log 2>&1 & done; wait; cat /tmp/v3d_r*.log
ffmpeg -y -loglevel error -f lavfi -i "sine=f=110:d=$DUR" -f lavfi -i "sine=f=164.81:d=$DUR" -f lavfi -i "sine=f=220:d=$DUR" -f lavfi -i "anoisesrc=d=$DUR:c=pink:a=0.3" -filter_complex "[0][1][2]amix=3,tremolo=f=0.15:d=0.5,volume=0.5[p];[3]lowpass=f=400,volume=0.25[n];[p][n]amix=2,afade=t=in:d=2,afade=t=out:st=$(python3 -c "print($DUR-2.5)"):d=2.5[b]" -map "[b]" -ar 48000 /tmp/v3d_bed.wav
ffmpeg -y -loglevel error -i $VO -i /tmp/v3d_bed.wav -filter_complex "[0]aresample=48000,apad[v];[1]volume=0.12[b];[v][b]amix=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11" -t $DUR -ar 48000 /tmp/v3d_mix.wav
ffmpeg -y -loglevel error -framerate 30 -i /tmp/v3d_fr/%05d.jpg -i /tmp/v3d_mix.wav -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffmpeg -y -loglevel error -i "$OUT" -c:v libx264 -crf 27 -preset fast -c:a aac -b:a 128k -movflags +faststart "${OUT%.mp4}_preview.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
