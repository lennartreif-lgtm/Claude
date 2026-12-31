#!/usr/bin/env python3
"""Endkontrolle eines fertigen Films. Aufruf in video/: python tools/kontrolle.py out/film.mp4 public/ep-x [--ohne-hoeren]
Misst Format, Länge, Loop, Sprünge, Stillstand und Lautheit. Schreibt danach die fertige Mischung mit Whisper mit und vergleicht sie Zeile für Zeile mit dem Sprechtext:
Was Whisper unter den Geräuschen nicht versteht, versteht am Handy-Lautsprecher vermutlich auch der Zuschauer schlecht. Das Hören durch einen Menschen ersetzt es nicht.
Braucht numpy, für die Mitschrift faster_whisper (large-v3-turbo)."""
import difflib, json, re, subprocess, sys
import numpy as np
film, ordner = sys.argv[1], sys.argv[2]; schlecht = []
def sag(name, wert, gut): print(f"{'ok    ' if gut else 'FEHLER'} {name}: {wert}"); schlecht.append(name) if not gut else None
i = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", film], capture_output=True, text=True, check=True).stdout)
v = next(s for s in i["streams"] if s["codec_type"] == "video"); sek = float(i["format"]["duration"])
sag("Format", f"{v['width']}x{v['height']}, {v['r_frame_rate']}, {v.get('color_space')}", (v["width"], v["height"], v.get("color_space")) == (1080, 1920, "bt709") and v["r_frame_rate"] in ("30/1", "60/1")); BPS = int(v["r_frame_rate"].split("/")[0])
sag("Länge", f"{sek:.2f} s", sek <= 38)
f = subprocess.run(["ffmpeg", "-v", "error", "-i", film, "-vf", "scale=270:480", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True); sag("Dekodieren", f.stderr.decode()[:200] or "fehlerfrei", not f.stderr)
a = np.frombuffer(f.stdout, np.uint8).reshape(-1, 480, 270, 3); d = np.array([np.abs(a[k + 1].astype(np.int16) - a[k]).mean() / 2.55 for k in range(len(a) - 1)])
lp = np.abs(a[-1].astype(np.int16) - a[0]).mean() / 2.55; sag("Loop, letztes gegen erstes Bild", f"{lp:.2f} %", lp < 1)
m = l = e = 0
for k, x in enumerate(d):
    l = l + 1 if x < 0.02 else 0
    if l > m: m, e = l, k
sag("Längster Stillstand", f"{m} Bilder bei {e / BPS:.1f} s", m <= BPS // 5)
print("       Größte Bildwechsel:", ", ".join(f"{k / BPS:.2f} s ({d[k]:.0f} %)" for k in np.argsort(-d)[:6]))
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", film, "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
I, P = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
sag("Lautheit", f"{I} LUFS, Spitze {P} dBTP", abs(I + 14) <= 0.5 and P <= -1)
import os
if os.path.exists(f"{ordner}/mund.json"):  # Mund nach der alten Zeilenfolge fiel sonst nicht auf (26.12.2026)
    mu = json.load(open(f"{ordner}/mund.json")); tl_ = json.load(open(f"{ordner}/timeline.json", encoding="utf-8"))
    im = [any(w["start"] - 0.05 <= i / 30 <= w["end"] + 0.1 for w in tl_["words"]) for i in range(len(mu))]
    zu = [v for v, k in zip(mu, im) if not k]; offen = sum(v > 0.15 for v in zu) / max(1, len(zu)); sag("Mund passt zur Stimme", f"in Pausen {offen * 100:.0f} % offen", offen < 0.15)
if "--ohne-hoeren" not in sys.argv:
    from faster_whisper import WhisperModel
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", film, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    s, _ = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=4).transcribe(x, language="de", beam_size=1)
    w = lambda t: re.findall(r"\w+", t.lower().replace("ß", "ss"))
    h = w(" ".join(q.text for q in s)); Z = [re.sub(r"^\[\w+\]\s*", "", q.strip()) for q in open(f"{ordner}/sprechtext.txt", encoding="utf-8") if q.strip()]
    soll = [(q, k) for k, z in enumerate(Z) for q in w(z)]; da = set()
    for b in difflib.SequenceMatcher(None, [q for q, _ in soll], h, autojunk=False).get_matching_blocks(): da |= set(range(b.a, b.a + b.size))
    q = len(da) / len(soll); sag("Mitschrift der Mischung", f"{q * 100:.0f} % der Wörter erkannt", q >= 0.93)
    for k, z in enumerate(Z):
        fehlt = [soll[j][0] for j in range(len(soll)) if soll[j][1] == k and j not in da]
        if fehlt: print(f"       Zeile {k + 1}, nicht erkannt: {', '.join(fehlt)}  |  {z}")
print("ERGEBNIS:", "bestanden" if not schlecht else "prüfen: " + ", ".join(schlecht)); sys.exit(1 if schlecht else 0)
