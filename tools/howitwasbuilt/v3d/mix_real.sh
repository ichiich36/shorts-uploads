#!/bin/bash
# Echter Ton fuer den Bau-Kanal (Regel tools/audio/README.md: keine Sinus-Betten).
# ./mix_real.sh <bild.mp4 aus build.sh> <stimme.wav> <musik.mp3> <ausgabe.mp4> [sfx.mp3@start@ende@pegel ...]
# Musik wird unter der Stimme abgesenkt (sidechain), danach -14 LUFS (2 Durchgaenge).
set -e
IN=$1; VO=$2; MUS=$3; OUT=$4; shift 4
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
ARGS=(-i "$VO" -stream_loop -1 -i "$MUS"); FC="[0]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=$DUR[v];[v]asplit[v1][v2];[1]aresample=48000,atrim=0:$DUR,volume=0.35,afade=t=in:d=1.5,afade=t=out:st=$(python3 -c "print($DUR-3)"):d=3[m];[m][v2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];"
MIX="[v1][md]"; n=2; i=0
for s in "$@"; do IFS=@ read f a b g <<< "$s"; ARGS+=(-stream_loop -1 -i "$f"); L=$(python3 -c "print($b-$a)"); D=$(python3 -c "print(int($a*1000))")
  FC+="[$n]aresample=48000,aformat=channel_layouts=stereo,atrim=0:$L,volume=$g,afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print(max(0,$L-0.6))"):d=0.6,adelay=$D|$D[s$i];"; MIX+="[s$i]"; n=$((n+1)); i=$((i+1)); done
FC+="${MIX}amix=$((i+2)):duration=first:normalize=0[mix]"
ffmpeg -y -v error "${ARGS[@]}" -filter_complex "$FC" -map "[mix]" -t $DUR /tmp/mr_pre.wav
J=$(ffmpeg -i /tmp/mr_pre.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -v error -i /tmp/mr_pre.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 /tmp/mr.wav
ffmpeg -y -v error -i "$IN" -i /tmp/mr.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffmpeg -i "$OUT" -af ebur128 -f null - 2>&1 | grep -A1 Integrated | tail -1
