"""Mischung mit echten Aufnahmen (25.12.2026): Stereo, Raum, Absenken unter der Stimme, Stimmkette, -14 LUFS.
Wird von build_audio_*.py gerufen, wenn sfx.json "echt": true enthält.

Eintrag in sfx.json:
  t      Zeit in Sekunden (mit "treffer": Zeitpunkt, an dem die Stelle `treffer` der Aufnahme liegen soll)
  probe  Nummer aus public/geraeusche/  oder  synth + args (Funktion aus dem Bauskript)
  start, dur   Ausschnitt der Aufnahme, auf/weg Ein- und Ausblenden, tempo (2 = doppelt so schnell und höher)
  hp, lp Hoch- und Tiefpass, pan -1..1 (oder [von, bis]), raum 0..1 Hallanteil, breit = Aufnahme als Stereofläche
  ziel   Pegel in dB gegen die Stimme (Akzent: lautestes 50-ms-Fenster, bett: 90 %-Wert)
  bett   true = Umgebung, duck = Absenkung in dB unter der Stimme (Umgebung 5, Akzent 3)
"""
import json
import os
import re
import subprocess

import numpy as np
from pedalboard import (Compressor, HighpassFilter, HighShelfFilter, Limiter, LowpassFilter, LowShelfFilter, PeakFilter, Pedalboard, Reverb)

SR = 48000


def laden(ordner, nr, cache={}):
    if nr not in cache:
        roh = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{ordner}/{nr}.opus", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        cache[nr] = np.frombuffer(roh, np.float32).copy()
    return cache[nr]


def effektiv(x, s=0.05):
    n = int(s * SR)
    c = np.cumsum(np.concatenate([[0.0], np.pad(x.astype(np.float64) ** 2, (n // 2, n - n // 2 - 1))]))
    return np.sqrt(np.maximum(c[n:] - c[:-n], 0) / n)[:len(x)]


def rampe(n, auf, weg):
    h = np.ones(n, np.float32)
    a, w = min(n, int(auf * SR)), min(n, int(weg * SR))
    if a:
        h[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if w:
        h[-w:] *= np.cos(np.linspace(0, np.pi / 2, w)) ** 2
    return h


def messen(x):
    m = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode().split("Summary:")[1]
    return float(re.search(r"I:\s+(-?[\d.]+)", m).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+)", m).group(1))


def mischen(voice, liste, synths, out, ordner):
    N = len(voice)
    stimme = Pedalboard([HighpassFilter(75), LowShelfFilter(180, 1.0), PeakFilter(320, -1.5, 1.0), Compressor(-22, 2.2, 6, 120), PeakFilter(3200, 1.2, 0.8), HighShelfFilter(9000, 1.5)])(voice.astype(np.float32), SR)
    v = effektiv(stimme)
    ref = np.sqrt(np.mean(v[v > 0.1 * v.max()] ** 2))
    # Seitenkette: wie sehr spricht die Stimme gerade (0..1), schnell runter, langsam hoch
    offen, s, k_a, k_r = np.zeros(N // 480 + 1), 0.0, 0.45, 0.045
    vv = np.clip(v[::480] / (0.35 * ref), 0, 1)
    for i, q in enumerate(vv):
        s += (q - s) * (k_a if q > s else k_r)
        offen[i] = s
    offen = np.interp(np.arange(N), np.arange(len(vv)) * 480, offen[:len(vv)])
    summe, hall, bericht = np.zeros((2, N), np.float32), np.zeros((2, N), np.float32), []
    for e in liste["sfx"]:
        if "probe" in e:
            x, tempo = laden(ordner, e["probe"]), e.get("tempo", 1.0)
            a = int(e.get("start", 0) * SR)
            b = min(len(x), a + int(e["dur"] * tempo * SR)) if "dur" in e else len(x)
            x = x[a:b]
            if tempo != 1:
                x = np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), x).astype(np.float32)
            t = e["t"] - (e["treffer"] - e.get("start", 0)) / tempo if "treffer" in e else e["t"]
        else:
            x, t = synths[e["synth"]](**e.get("args", {})).astype(np.float32), e["t"]
            if "dur" in e:
                x = x[:int(e["dur"] * SR)]
        kette = [HighpassFilter(e.get("hp", 110))] + ([LowpassFilter(e["lp"]), LowpassFilter(e["lp"])] if "lp" in e else [])
        bett = e.get("bett", False)
        x = Pedalboard(kette)(x, SR) * rampe(len(x), e.get("auf", 0.25 if bett else 0.004), e.get("weg", 0.3 if bett else 0.05))
        q = effektiv(x)
        x = x * ref * 10 ** (e["ziel"] / 20) / ((np.percentile(q, 90) if bett else q.max()) + 1e-9)
        if e.get("breit"):  # Fläche: rechts die um eine halbe Länge versetzte Aufnahme
            r = np.roll(x, len(x) // 2) * 0.75 + x * 0.35
            st = np.stack([x * 0.9, r * rampe(len(x), 0.1, 0.1)])
        else:
            p = e.get("pan", 0)
            p = np.linspace(*p, len(x)) if isinstance(p, list) else p
            w = (np.asarray(p) + 1) * np.pi / 4
            st = np.stack([x * np.cos(w) * 1.414, x * np.sin(w) * 1.414])
        i = int(t * SR)
        if i < 0:
            st, i = st[:, -i:], 0
        n = min(st.shape[1], N - i)
        if n <= 0:
            continue
        st = st[:, :n] * 10 ** (-e.get("duck", 5 if bett else 3) * offen[i:i + n] / 20)
        summe[:, i:i + n] += st
        hall[:, i:i + n] += st * e.get("raum", 0)
        bericht.append((i / SR, (i + n) / SR, 20 * np.log10(effektiv(st.mean(0)).max() / ref + 1e-9), e["was"]))
    nass = Pedalboard([Reverb(room_size=0.55, damping=0.45, wet_level=1, dry_level=0, width=1)])(hall, SR)
    ger = summe + nass[:, :N]
    if liste.get("stille"):
        for a, b in liste["stille"]:
            h = np.ones(N)
            i, j = int(a * SR), int(b * SR)
            h[i:j] = 0
            z = int(0.05 * SR)
            h[max(0, i - z):i] = np.linspace(1, 0, min(z, i))
            ger *= h
    mix = np.stack([stimme, stimme]) + ger
    aus = mix * 10 ** ((-14 - messen(mix.T.reshape(-1))[0]) / 20)
    schwelle = -2.5
    for _ in range(12):  # Lautheit und Spitze wechselseitig nachstellen
        fertig = Pedalboard([Limiter(schwelle, 60)])(aus.astype(np.float32), SR)
        laut, spitze = messen(fertig.T.reshape(-1))
        if abs(laut + 14) < 0.06 and spitze <= -1.5:
            break
        if spitze > -1.5:
            schwelle -= spitze + 1.6
        aus = aus * 10 ** ((-14 - laut) / 20)
    if spitze > -1.5:
        fertig *= 10 ** ((-1.5 - spitze) / 20)
    print("Lautheit, True Peak:", *messen(fertig.T.reshape(-1)))
    z = fertig.T.reshape(-1).astype(np.float32).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", f"{out}/mix.wav"], input=z, check=True)
    g = effektiv(ger.mean(0))
    for a, b, p, w in sorted(bericht):
        print(f"{a:6.2f} bis {b:6.2f} {p:6.1f} dB  {w}")
    # Verständlichkeit: Abstand Stimme zu Geräusch, während gesprochen wird
    sp = v > 0.3 * ref
    d = 20 * np.log10(v[sp] / (g[sp] + 1e-6))
    print(f"Abstand Stimme zu Geräusch beim Sprechen: Mitte {np.median(d):.1f} dB, engste 5 % unter {np.percentile(d, 5):.1f} dB")
    for a in range(0, N, SR):
        w = d[(np.where(sp)[0] >= a) & (np.where(sp)[0] < a + SR)]
        if len(w) and np.median(w) < 9:
            print(f"  eng bei {a // SR} s: {np.median(w):.1f} dB")
    if os.environ.get("NUR_GERAEUSCH"):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", os.environ["NUR_GERAEUSCH"]], input=ger.T.reshape(-1).astype(np.float32).tobytes(), check=True)
