#!/bin/bash
# ./build.sh <page relative to tools/howitwasbuilt, e.g. cars/night/index.html> <out.mp4> [procs]
# Renders all frames in parallel, then mixes voice + soft real wind ambience + whooshes at scene cuts (no music: Content-ID rule), -14 LUFS.
set -e
cd "$(dirname "$0")"; PAGE=$1; OUT=$2; NP=${3:-4}; export PORT=${PORT:-8766}; A=../../audio/sfx
(python3 -m http.server $PORT --directory .. >/dev/null 2>&1 &) ; sleep 1
DUR=$(python3 -c "import json; t=json.load(open('timing.json')); print(round(t['words'][-1]['b']+1.3,2))")
N=$(python3 -c "print(int($DUR*30))"); Q=$(( (N+NP-1)/NP )); FR=/tmp/fr_$(basename $(dirname $PAGE)); rm -rf $FR
for i in $(seq 0 $((NP-1))); do a=$((i*Q)); b=$(( (i+1)*Q )); [ $b -gt $N ] && b=$N; node render.js $PAGE $FR $a:$b > /tmp/r_$i.log 2>&1 & done; wait; cat /tmp/r_*.log
CUTS=$(python3 -c "import json; t=json.load(open('timing.json')); print(' '.join(str(round(s['a']-0.25,2)) for s in t['sents'][1:]))")
ARGS=(-i voice.wav -stream_loop -1 -i $A/ambience/wind/02_soft_wind.mp3); FC="[0]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=$DUR[v];[1]aresample=48000,aformat=channel_layouts=stereo,atrim=0:$DUR,volume=0.10,afade=t=in:d=1.5,afade=t=out:st=$(python3 -c "print($DUR-2.5)"):d=2.5[w];"
MIX="[v][w]"; n=2; for c in $CUTS; do ARGS+=(-i $A/whoosh/02_simple_whoosh.mp3); D=$(python3 -c "print(max(0,int($c*1000)))"); FC+="[$n]aresample=48000,aformat=channel_layouts=stereo,volume=0.16,adelay=$D|$D[s$n];"; MIX+="[s$n]"; n=$((n+1)); done
FC+="${MIX}amix=$n:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[mix]"
ffmpeg -y -v error "${ARGS[@]}" -filter_complex "$FC" -map "[mix]" -t $DUR -ar 48000 /tmp/mix.wav
ffmpeg -y -v error -framerate 30 -i $FR/%05d.jpg -i /tmp/mix.wav -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
