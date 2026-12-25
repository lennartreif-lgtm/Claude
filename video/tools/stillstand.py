#!/usr/bin/env python3
"""Findet Stellen, an denen das Video steht: python tools/stillstand.py film.mp4 [schwelle]
Vergleicht jedes Bild (270x480, grau) mit dem Bild 3 Frames davor. Bewegt sich weniger als `schwelle` Prozent der Bildpunkte
sichtbar (Unterschied über 10 von 255), gilt das Bild als Stillstand. Meldet Strecken ab 0,3 s, dazu die Loopnaht (letztes gegen erstes Bild)."""
import subprocess
import sys

import numpy as np

datei, schwelle = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 0.4
roh = subprocess.run(["ffmpeg", "-v", "error", "-i", datei, "-vf", "scale=270:480:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
b = np.frombuffer(roh, np.uint8).reshape(-1, 480, 270).astype(np.int16)
anteil = np.array([(np.abs(b[i] - b[i - 3]) > 10).mean() * 100 for i in range(3, len(b))])
print(f"{len(b)} Bilder, bewegter Anteil: Mitte {np.median(anteil):.1f} %, kleinster {anteil.min():.2f} % bei {(anteil.argmin() + 3) / 30:.2f} s")
print("je Sekunde:", " ".join(f"{np.median(anteil[i:i + 30]):.1f}" for i in range(0, len(anteil), 30)))
start, fehler = None, 0
for i, a in enumerate(list(anteil) + [99]):
    if a < schwelle and start is None:
        start = i
    elif a >= schwelle and start is not None:
        if i - start >= 9:
            fehler += 1
            print(f"STILLSTAND {(start + 3) / 30:.2f} bis {(i + 3) / 30:.2f} s")
        start = None
print("Loopnaht, abweichende Bildpunkte:", f"{(np.abs(b[-1] - b[0]) > 10).mean() * 100:.2f} %")
print("kein Stillstand" if not fehler else f"{fehler} Stellen")
