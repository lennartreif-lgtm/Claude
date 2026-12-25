#!/usr/bin/env python3
"""Nimmt eine Zeile aus der fertigen Stimme, ohne neu zu sprechen (für Vergleiche: gleiches Video, eine Sache anders).
Aufruf: python tools/satz_raus.py stimme.npy public/ep-x ZEILE PAUSE neue_stimme.npy
ZEILE zählt ab 0 im sprechtext.txt, PAUSE ist der Abstand in Sekunden zwischen der Zeile davor und der Zeile danach.
Schreibt timeline.json und sprechtext.txt im Ordner neu. Geschnitten wird in der Stille."""
import json, re, sys
import numpy as np
npy, ordner, zeile, pause, ziel = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
SR = 48000
v = np.load(npy); tl = json.load(open(f"{ordner}/timeline.json", encoding="utf-8")); W = tl["words"]
vor, nach = max(w["end"] for w in W if w["line"] == zeile - 1), min(w["start"] for w in W if w["line"] == zeile + 1)
a0, e0 = min(w["start"] for w in W if w["line"] == zeile), max(w["end"] for w in W if w["line"] == zeile)
A = min(vor + 0.22, a0 - 0.12); B = max(nach - 0.12, e0 + 0.1)  # Ausklang der alten Zeile und Anlaut der neuen bleiben
luecke = pause - (A - vor) - (nach - B)
assert luecke >= 0, "Pause zu kurz"
bl = int(0.012 * SR); l, r = v[: int(A * SR)].copy(), v[int(B * SR):].copy()
f = np.linspace(1, 0, bl); f = f if v.ndim == 1 else f[:, None]
l[-bl:] = l[-bl:] * f; r[:bl] = r[:bl] * f[::-1]
neu = np.concatenate([l, np.zeros((int(round(luecke * SR)),) + v.shape[1:], v.dtype), r]).astype(v.dtype)
d = (len(v) - len(neu)) / SR
np.save(ziel, neu)
tl["words"] = [{**w, "line": w["line"] - (w["line"] > zeile), "start": round(w["start"] - d * (w["line"] > zeile), 3), "end": round(w["end"] - d * (w["line"] > zeile), 3)} for w in W if w["line"] != zeile]
tl["segs"] = [{**s, "start": round(s["start"] - d * (i > zeile), 3), "end": round(s["end"] - d * (i > zeile), 3)} for i, s in enumerate(tl["segs"]) if i != zeile]
ev = {}
for k, x in tl["ev"].items():
    m = re.fullmatch(r"([a-z]+\d*?)(\d+)", k)
    if k == "end": ev[k] = round(x - d, 3); continue
    n = int(re.search(r"\d+$", k).group()); st = k[: -len(str(n))]
    if n == zeile: continue
    ev[f"{st}{n - (n > zeile)}"] = round(x - d * (n > zeile), 3)
tl["ev"] = ev; tl["duration"] = round(len(neu) / SR, 3)
json.dump(tl, open(f"{ordner}/timeline.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
z = [q for q in open(f"{ordner}/sprechtext.txt", encoding="utf-8").read().split("\n")]
voll = [i for i, q in enumerate(z) if q.strip()]; weg = voll[zeile]; print("entfernt:", z[weg]); del z[weg]
open(f"{ordner}/sprechtext.txt", "w", encoding="utf-8").write("\n".join(z))
print(f"{len(v) / SR:.2f} s -> {len(neu) / SR:.2f} s, Rest-RMS an den Schnitten: {np.abs(l[-bl * 4:]).mean():.5f} {np.abs(r[:bl * 4]).mean():.5f}, Stimme gesamt {np.abs(v).mean():.5f}")
