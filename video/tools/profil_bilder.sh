#!/bin/bash
# Profilbild (drei Hintergründe) und Banner zeichnen. Aufruf: bash tools/profil_bilder.sh <zielordner>
cd "$(dirname "$0")/.." && Z=$1 && mkdir -p $Z && npx remotion bundle src/versuch/profil.tsx --out-dir $Z/bundle --log=error >/dev/null || exit 1
for i in 0 1 2; do npx remotion still $Z/bundle Bild $Z/bild$i.png --frame=$i --log=error & done
npx remotion still $Z/bundle Menge $Z/banner.png --log=error & wait
