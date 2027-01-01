#!/bin/bash
# Zeichnet Gegenstände und Personen als durchsichtige Bilder nach baukasten/ebenen/. Aufruf: bash baukasten/ebenen.sh [dinge|NAME ...]
# PERSONEN=datei.json nimmt eine andere Personenliste
cd "$(dirname "$0")/.." && export PERSONEN=${PERSONEN:-baukasten/personen.json} && B=baukasten/ebenen && mkdir -p $B
[ -n "$NUR_BUNDLE" ] || npx remotion bundle src/versuch/ebenen.tsx --out-dir $B/bundle >/dev/null 2>&1 || exit 1
[ $# -eq 0 ] && set -- dinge $(python3 -c "import json;print(*json.load(open(__import__('os').environ['PERSONEN'])))")
for n in "$@"; do
  if [ $n = dinge ]; then
    npx remotion render $B/bundle Dinge $B/roh --sequence --image-format=png --concurrency ${KERNE:-4} --log=error || exit 1; mkdir -p $B/dinge
    i=0; for k in $(grep -oP '^  \K[a-z]+(?=: <G)' src/components/Utensilien.tsx); do mv $(printf "$B/roh/element-%02d.png" $i) $B/dinge/$k.png; i=$((i+1)); done; rm -r $B/roh
  else
    python3 -c "import json,sys;d=json.load(open(__import__('os').environ['PERSONEN']))[sys.argv[1]];print(json.dumps({'ab':0,'x':490,'y':1900,'s':1.7,'dauer':1.6,**d}))" $n > $B/$n.json
    npx remotion render $B/bundle Person $B/$n --props=$B/$n.json --sequence --image-format=png --concurrency ${KERNE:-4} --log=error || exit 1; rm $B/$n.json
  fi; done
