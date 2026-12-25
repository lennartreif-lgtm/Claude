#!/usr/bin/env bash
# Ganzen Film in vier Teilen gleichzeitig rendern. Aufruf in video/:
#   bash tools/film.sh KOMPOSITION ep-ordner ziel.mp4 [skala=0.5] [crf=16]
# Entwurf (0.5) etwa eine Minute, Endfassung (1, crf 10) mehrere Minuten. Bei Skala 1 kommt der Ton dazu und die Farben werden auf bt709 gesetzt.
set -euo pipefail
K=$1; EP=$2; ZIEL=$3; SK=${4:-0.5}; CRF=${5:-16}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
N=$(node -e "console.log(Math.round((require('./public/$EP/timeline.json').words.slice(-1)[0].end+0.28)*30))")
npx remotion bundle src/index.ts --out-dir "$T/b" >/dev/null 2>&1
P=()
for i in 0 1 2 3; do a=$((N*i/4)); e=$((N*(i+1)/4-1)); npx remotion render "$T/b" "$K" "$T/$i.mp4" --frames=$a-$e --scale "$SK" --crf "$CRF" --muted --concurrency 2 >"$T/$i.log" 2>&1 & P+=($!); done
for i in 0 1 2 3; do wait "${P[$i]}" || { echo "Teil $i fehlgeschlagen"; tail -5 "$T/$i.log"; exit 1; }; echo "file '$T/$i.mp4'" >>"$T/l"; done
ffmpeg -v error -y -f concat -safe 0 -i "$T/l" -c copy "$T/f.mp4"
if [ "$SK" = 1 ]; then ffmpeg -v error -y -i "$T/f.mp4" -i "public/$EP/mix.wav" -map 0:v -map 1:a -shortest -vf "scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv" -c:v libx264 -crf 17 -preset fast -c:a aac -b:a 320k -movflags +faststart "$ZIEL"; else mv "$T/f.mp4" "$ZIEL"; fi
echo "$ZIEL: $(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$ZIEL") Bilder, Soll $N"
