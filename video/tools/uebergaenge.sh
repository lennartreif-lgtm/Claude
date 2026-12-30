#!/usr/bin/env bash
# Übergangsbogen: je Zeit eine Reihe mit 12 aufeinanderfolgenden Bildern, beginnend 1 Bild vor der Zeit.
# Aufruf in video/: bash tools/uebergaenge.sh out/video.mp4 bogen.png 2.67 4.70 9.93 ...
set -euo pipefail
V=$1; ZIEL=$2; shift 2; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; i=0
for z in "$@"; do a=$(awk "BEGIN{s=$z-0.034; print (s<0)?0:s}"); ffmpeg -v error -y -ss "$a" -i "$V" -vf "scale=230:-1,tile=12x1:padding=4" -frames:v 1 "$T/$(printf %02d $i).png" & i=$((i+1)); [ $((i%4)) = 0 ] && wait; done; wait
E1=(); for f in "$T"/*.png; do E1+=(-i "$f"); done
if [ "$i" = 1 ]; then cp "$T/00.png" "$ZIEL"; else ffmpeg -v error -y "${E1[@]}" -filter_complex "vstack=inputs=$i" "$ZIEL"; fi
echo "$ZIEL: $i Übergänge"
