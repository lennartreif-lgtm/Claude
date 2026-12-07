#!/usr/bin/env python3
"""Paket 19 "Lieber Schmerz als Stille": Stimme + Musik + Effekte, Wortzeiten per Whisper.

Aufruf (im Chatterbox-venv, das faster-whisper und scipy hat):
    HF_HUB_DISABLE_XET=1 python build_audio_stille.py stimme.mp3 text.txt ../public/ep-stille
Ergebnis: mix.wav und timeline.json (Wörter mit Zeiten, Zeilen, Ereignisse).
"""
import difflib
import json
import re
import subprocess
import sys
from math import exp, pi

import numpy as np
from scipy.signal import lfilter

VOICE, TEXT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SR = 48000


def norm(w):
    w = w.lower().replace("ß", "ss").replace("ä", "ae").replace("ö", "oe").replace("ü", "ue")
    return re.sub(r"[^a-z0-9]", "", w)


# ---------- Stimme laden ----------
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
voice = np.frombuffer(raw, np.float32).copy()
TAIL = 1.2  # Nachlauf für den Loop
voice = np.concatenate([voice, np.zeros(int(TAIL * SR), np.float32)])
N = len(voice)
total = N / SR

# ---------- Wortzeiten: Whisper hören, auf den Skripttext ausrichten ----------
lines = []
for l in open(TEXT, encoding="utf-8"):
    l = l.strip()
    if l:
        m = re.match(r"\[(\w+)\]\s*(.+)", l)
        lines.append((m.group(1), m.group(2)) if m else ("fakt", l))
script = [(w, li) for li, (_, s) in enumerate(lines) for w in s.split()]

from faster_whisper import WhisperModel
ohr = WhisperModel("small", device="cpu", compute_type="int8")
heard = [w for seg in ohr.transcribe(VOICE, language="de", word_timestamps=True)[0] for w in seg.words]
a = [norm(w) for w, _ in script]
b = [norm(w.word) for w in heard]
times = [None] * len(script)
for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
    for k in range(blk.size):
        h = heard[blk.b + k]
        times[blk.a + k] = (h.start, h.end)
# Lücken linear füllen
known = [i for i, t in enumerate(times) if t]
for i in range(len(times)):
    if times[i] is None:
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        s0 = times[prev][1] if prev is not None else 0.0
        s1 = times[nxt][0] if nxt is not None else total - TAIL
        span = (nxt if nxt is not None else len(times)) - (prev if prev is not None else -1)
        pos = i - (prev if prev is not None else -1)
        st = s0 + (s1 - s0) * (pos - 0.5) / span
        times[i] = (st, st + (s1 - s0) / span * 0.8)
words = [{"text": w, "start": round(t[0], 3), "end": round(t[1], 3), "line": li} for (w, li), t in zip(script, times)]
segs = []
for li, (art, s) in enumerate(lines):
    ws = [w for w in words if w["line"] == li]
    segs.append({"art": art, "text": s, "start": ws[0]["start"], "end": ws[-1]["end"]})


# ---------- Straffen: jede Zeile an den Wortzeiten ausschneiden, Pausen selbst setzen ----------
# Chatterbox hängt manchmal Atem oder Rauschen an; das fliegt hier raus.
PAUSE = {"provokation": 0.32, "ertappt": 0.45, "fakt": 0.28, "frage": 0.32, "staunen": 0.5, "spott": 0.3, "ekel": 0.3}
teile, neu_t = [], 0.0
for li, sg in enumerate(segs):
    pa = 0.04 if li == 0 else PAUSE.get(sg["art"], 0.3)
    teile.append(np.zeros(int(pa * SR), np.float32))
    neu_t += pa
    a0, a1 = max(0.0, sg["start"] - 0.07), min(total - TAIL, sg["end"] + 0.14)
    stueck = voice[int(a0 * SR):int(a1 * SR)].copy()
    rampe = int(0.012 * SR)
    stueck[:rampe] *= np.linspace(0, 1, rampe)
    stueck[-rampe:] *= np.linspace(1, 0, rampe)
    verschiebung = neu_t - a0
    for w in words:
        if w["line"] == li:
            w["start"] = round(w["start"] + verschiebung, 3)
            w["end"] = round(w["end"] + verschiebung, 3)
    sg["start"] = round(sg["start"] + verschiebung, 3)
    sg["end"] = round(sg["end"] + verschiebung, 3)
    teile.append(stueck)
    neu_t += len(stueck) / SR
teile.append(np.zeros(int(TAIL * SR), np.float32))
voice = np.concatenate(teile)
N = len(voice)
total = N / SR


def ev_of(key, line=None):
    for w in words:
        if norm(w["text"]).startswith(key) and (line is None or w["line"] == line):
            return w["start"]
    raise SystemExit(f"Ereignis {key} nicht gefunden")


ev = {
    "fuenfzehn": ev_of("fuenfzehn"), "minuten": ev_of("minuten"), "selbst": ev_of("selbst"),
    "handy": ev_of("handy", 1), "still": ev_of("still", 1),
    "virginia": ev_of("virginia"), "allein": ev_of("allein"), "gedanken": ev_of("gedanken"),
    "knopf": ev_of("knopf"), "strom": ev_of("stromschlag"),
    "geld": ev_of("geld"), "nie": ev_of("nie", 4), "spueren": ev_of("spueren"),
    "rate": ev_of("rate"), "maenner": ev_of("maenner"), "gedrueckt": ev_of("gedrueckt"),
    "zwei": ev_of("zwei"), "drei": ev_of("drei"),
    "schmerz": ev_of("schmerz"), "stille": ev_of("stille", 7),
    "leg": ev_of("leg", 8), "weg": ev_of("weg", 8), "durch": ev_of("durchhaeltst"),
    "end": total,
}
for i, s in enumerate(segs):
    ev[f"z{i}"] = s["start"]

# ---------- Musik und Effekte ----------
tt = np.arange(N) / SR
rng = np.random.default_rng(19)


def env(a_, b_, attack=0.02, release=0.3):
    e = np.zeros(N, np.float32)
    i0, i1 = int(a_ * SR), min(N, int(b_ * SR))
    if i1 <= i0:
        return e
    seg = np.ones(i1 - i0, np.float32)
    na = min(i1 - i0, max(1, int(attack * SR)))
    nr = min(i1 - i0, max(1, int(release * SR)))
    seg[:na] *= np.linspace(0, 1, na)
    seg[-nr:] *= np.linspace(1, 0, nr)
    e[i0:i1] = seg
    return e


def onepole(x, cutoff):
    k = exp(-2 * pi * cutoff / SR)
    return lfilter([1 - k], [1, -k], x).astype(np.float32)


music = np.zeros(N, np.float32)
# Fläche in e-Moll, dunkel und leise
for f, amp in [(41.2, .5), (82.41, .35), (98.0, .2), (123.47, .14), (164.81, .07), (196.0, .04)]:
    music += amp * np.sin(2 * pi * f * tt + rng.uniform(0, 6)) * (0.75 + 0.25 * np.sin(2 * pi * 0.08 * tt + f))
music *= 0.14
beat = 60 / 84


def kick(at, gain=1.0, f0=50):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    n = min(int(0.5 * SR), N - i)
    x = np.arange(n) / SR
    music[i:i + n] += gain * 0.55 * np.sin(2 * pi * np.cumsum(f0 + 100 * np.exp(-x * 30)) / SR) * np.exp(-x * 7)


# Uhr-Ticken im Hook und im Raum
tick_track = np.zeros(N, np.float32)


def tick(gain=1.0):
    n = int(0.05 * SR)
    x = np.arange(n) / SR
    return (gain * np.sin(2 * pi * 2400 * x) * np.exp(-x * 120)).astype(np.float32)


sfx = np.zeros(N, np.float32)


def add(at, x, gain=1.0):
    i = int(at * SR)
    if i < 0 or i >= N:
        return
    n = min(len(x), N - i)
    sfx[i:i + n] += gain * x[:n]


def boom(dur=1.2, f0=48):
    x = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * pi * np.cumsum(f0 + 120 * np.exp(-x * 18)) / SR) * np.exp(-x * 4.5)).astype(np.float32)


def whoosh(dur=0.5, rise=True):
    n = int(dur * SR)
    x = rng.standard_normal(n).astype(np.float32)
    x = onepole(x, 4000) - onepole(x, 250)
    e = np.linspace(0, 1, n) ** 2.2 if rise else np.sin(np.linspace(0, pi, n)) ** 2
    e[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
    return (x * e / (np.abs(x).max() + 1e-6)).astype(np.float32)


def zap(dur=0.6):
    n = int(dur * SR)
    x = np.arange(n) / SR
    buzz = np.sign(np.sin(2 * pi * 110 * x + 3 * np.sin(2 * pi * 7 * x)))
    crack = rng.standard_normal(n) * (rng.random(n) > 0.985) * 3
    return ((buzz * 0.4 + crack) * np.exp(-x * 4)).astype(np.float32)


def coin():
    n = int(0.35 * SR)
    x = np.arange(n) / SR
    return ((np.sin(2 * pi * 2093 * x) + 0.6 * np.sin(2 * pi * 3136 * x)) * np.exp(-x * 14)).astype(np.float32)


def glitch():
    n = int(0.22 * SR)
    x = rng.standard_normal(n) * (np.sign(np.sin(2 * pi * 37 * np.arange(n) / SR)) + 1) / 2
    return (x * np.exp(-np.arange(n) / SR * 6) * 0.6).astype(np.float32)


# Ticken: Hook bis Handy, dann wieder im leeren Raum
for t0, t1 in [(0.0, ev["z1"]), (ev["allein"], ev["knopf"] - 0.2)]:
    t = t0
    while t < t1:
        add(t, tick(), 0.30)
        t += 0.5
# Puls ab dem Knopf bis zur Auflösung
b_ = ev["knopf"]
while b_ < ev["zwei"] - 0.15:
    kick(b_, 0.6, 46)
    b_ += beat
# Rate-Moment: Musik fast weg, nur Herzschlag
music *= 1 - 0.85 * env(ev["rate"] - 0.1, ev["zwei"] - 0.05, 0.1, 0.02)
hb = ev["rate"]
while hb < ev["zwei"] - 0.2:
    kick(hb, 0.8, 40)
    kick(hb + 0.22, 0.4, 44)
    hb += 0.78
# Nach der Auflösung tiefer Teppich, Anschwellen in den Loop
music += 0.12 * env(ev["zwei"], ev["leg"], 0.3, 0.6) * (np.sin(2 * pi * 51.91 * tt) * 0.6 + np.sin(2 * pi * 103.83 * tt) * 0.3)
music += 0.10 * env(ev["leg"], total, 0.8, 0.02) * np.sin(2 * pi * 41.2 * tt)

# Zoom-Übergänge: Whoosh endet genau am Zeilenanfang
for i in range(1, len(segs)):
    add(ev[f"z{i}"] - 0.5, whoosh(0.5), 0.55)
add(total - 0.6, whoosh(0.6), 0.6)  # Loop-Zoom zurück zum Anfang
add(0.0, boom(1.3, 44), 0.9)
add(ev["fuenfzehn"], tick(2.5), 0.8)
add(ev["handy"] - 0.02, glitch(), 0.35)
add(ev["strom"] + 0.05, zap(0.7), 0.7)
add(ev["geld"], coin(), 0.5)
add(ev["geld"] + 0.12, coin(), 0.35)
add(ev["zwei"] - 0.03, boom(1.4, 38), 1.0)
add(ev["zwei"] + 0.02, zap(0.4), 0.45)
add(ev["drei"], glitch(), 0.4)
add(ev["schmerz"], boom(0.8, 60), 0.5)

vol = onepole(np.abs(voice), 8)
duck = 1 - 0.5 * np.clip(vol / (vol.max() * 0.35 + 1e-6), 0, 1)
mix = voice + music * duck * 0.9 + sfx * 0.5
mix /= max(1e-6, np.abs(mix).max())
mix *= 0.93
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), "-ac", "2", f"{OUT}/mix.wav"],
               input=mix.astype(np.float32).tobytes(), check=True)
json.dump({"duration": total, "words": words, "segs": segs, "ev": {k: round(v, 3) for k, v in ev.items()}},
          open(f"{OUT}/timeline.json", "w"), ensure_ascii=False, indent=1)
print("Dauer", round(total, 2))
for s in segs:
    print(f'{s["start"]:6.2f} {s["end"]:6.2f} {s["art"]:12} {s["text"]}')
