#!/bin/bash
# Rendert den Musterfilm in vier Teilen gleichzeitig. Aufruf: bash baukasten/film.sh PYTHON ZIEL.mp4 (SZENE.py mit gleicher Schnittstelle als drittes Argument möglich)
cd "$(dirname "$0")/.."; PY=$1; Z=$2; D=${3:-baukasten/demo.py}; T=$(mktemp -d); G=$($PY $D dauer 2>/dev/null | cut -d' ' -f1); N=$(python3 -c "print(round($G*60))")
for k in 0 1 2 3; do $PY $D film $((N*k/4)) $((N*(k+1)/4)) $T/$k.mp4 2>$T/$k.log & echo "file '$T/$k.mp4'" >> $T/l; done; $PY $D ton $T/ton.wav >/dev/null 2>&1; wait
A=anull; [ -n "$TON" ] || A=loudnorm=I=-14:TP=-1.5:LRA=11 # TON=mix.wav nimmt eine fertige Tonspur
ffmpeg -v error -y -f concat -safe 0 -i $T/l -i ${TON:-$T/ton.wav} -map 0:v -map 1:a -c:v copy -af "$A" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart "$Z" && rm -r $T || cat $T/*.log
