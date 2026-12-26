#!/usr/bin/env python3
"""Ton der Story "Morgen dran": python tools/story_morgen.py ordner_mit_01_bis_04.wav
Setzt die vier Sprechteile (Stimme E) hintereinander, Radklacken unter Teil 2, Schlag auf den schwarzen Balken, Tick beim Pfeil.
Schreibt public/story-morgen.wav (nicht im Repo) und public/story-morgen.json: Beginn der vier Teile, Ende, Beginn von "Also"."""
import json, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
SR = 48000; r = np.random.default_rng(4); teile = []
for i in range(1, 5):
    a, q = sf.read(f'{sys.argv[1]}/0{i}.wav'); a = resample_poly(a, SR, q); k = np.where(np.abs(a) > .012)[0]; teile.append(a[max(0, k[0] - 960):k[-1] + 2400])
def pause(a):  # längste Stille in Teil 1: davor steht "Profil.", danach "Also"
    e = np.array([np.sqrt((a[i:i + 480] ** 2).mean()) for i in range(0, len(a) - 480, 480)]) < .012; b = l = 0; ende = 0
    for i, x in enumerate(e[:-12]):
        l = l + 1 if x and i > 20 else 0
        if l > b: b, ende = l, i
    return (ende + 1) * .01
start = [.12]
for a, luft in zip(teile, (.3, .45, .55)): start.append(start[-1] + len(a) / SR + luft)
ende = start[3] + len(teile[3]) / SR; dauer = round((ende + 1.9) * 30) / 30; out = np.zeros(int(dauer * SR) + 1)
def dazu(t, s): i = int(t * SR); e = min(len(out), i + len(s)); out[i:e] += s[:e - i]
def klack(f0, g, ab=110.): n = int(.09 * SR); t = np.arange(n) / SR; return g * (np.sin(2 * np.pi * f0 * t) * np.exp(-t * ab) + .5 * r.normal(size=n) * np.exp(-t * 420))
for a, s in zip(teile, start): dazu(s, a * .9)
von, bis = round((start[1] - .15) * 30), round((start[2] - .05) * 30); w = [von]
while w[-1] < bis: n = bis - w[-1]; w.append(w[-1] + (3 if n > 24 else 4 if n > 12 else 6))
for x in w[:-1]: dazu(x / 30, klack(900 * 2 ** (r.uniform(-2, 2) / 12), .055 if x < bis - 24 else .09))
dazu(bis / 30 + .6, klack(170, .5, 38)); dazu(start[3] + .5, klack(1250, .12, 60))
sf.write('/tmp/_sm.wav', out, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_sm.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9,volume=2.5dB,alimiter=limit=0.85:level=false', '-ar', str(SR), 'public/story-morgen.wav'], check=True)
json.dump([round(x, 3) for x in start] + [round(ende, 3), round(start[0] + pause(teile[0]), 3)], open('public/story-morgen.json', 'w')); print(open('public/story-morgen.json').read(), dauer)
