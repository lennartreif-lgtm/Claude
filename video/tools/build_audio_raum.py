#!/usr/bin/env python3
"""Paket 22 "Nicht im Raum": Stimme + Effekte, ohne Musik (der Nutzer legt "Dreamers" in TikTok darunter), Wortzeiten per Whisper.

Aufruf (im Chatterbox-venv, das faster-whisper und scipy hat):
    HF_HUB_DISABLE_XET=1 python build_audio_raum.py stimme.mp3 ../public/ep-raum/sprechtext.txt ../public/ep-raum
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
TEMPO = 1.12
# Diese Zeilen (0-basiert) sind gesprochen, werden aber für die Länge weggelassen
SKIP = {2, 12, 13, 19}
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-af", f"atempo={TEMPO}", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
voice = np.frombuffer(raw, np.float32).copy()
TAIL = 0.8  # Nachlauf für den Loop
voice = np.concatenate([voice, np.zeros(int(TAIL * SR), np.float32)])
N = len(voice)
total = N / SR

# ---------- Wortzeiten: Whisper hören, auf den Skripttext ausrichten ----------
lines = []
for l in open(TEXT, encoding="utf-8"):
    l = l.strip()
    if l:
        m = re.match(r"\[(\w+)\]\s*(.+)", l)
        lines.append((m.group(1), m.group(2).split("||")[0].strip()) if m else ("fakt", l))
script = [(w, li) for li, (_, s) in enumerate(lines) for w in s.split()]

from faster_whisper import WhisperModel
ohr = WhisperModel("small", device="cpu", compute_type="int8")
import tempfile, soundfile as sf
_tmp = tempfile.NamedTemporaryFile(suffix=".wav", delete=False).name
sf.write(_tmp, voice, SR)
heard = [w for seg in ohr.transcribe(_tmp, language="de", word_timestamps=True)[0] for w in seg.words]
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
PAUSE = {"provokation": 0.16, "ertappt": 0.22, "fakt": 0.14, "frage": 0.18, "staunen": 0.28, "spott": 0.16, "ekel": 0.16}
teile, neu_t = [], 0.0
for li, sg in enumerate(segs):
    if li in SKIP:
        continue
    pa = 0.04 if li == 0 else PAUSE.get(sg["art"], 0.3)
    teile.append(np.zeros(int(pa * SR), np.float32))
    neu_t += pa
    a0, a1 = max(0.0, sg["start"] - 0.05), min(total - TAIL, sg["end"] + 0.09)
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
# Weggelassene Zeilen entfernen und neu nummerieren
neu = {alt: k for k, alt in enumerate(li for li in range(len(segs)) if li not in SKIP)}
words = [dict(w, line=neu[w["line"]]) for w in words if w["line"] not in SKIP]
segs = [sg for li, sg in enumerate(segs) if li not in SKIP]
N = len(voice)
total = N / SR


def ev_of(key, line=None):
    for w in words:
        if norm(w["text"]).startswith(key) and (line is None or w["line"] == line):
            return w["start"]
    raise SystemExit(f"Ereignis {key} nicht gefunden")


# ---------- Musik und Effekte ----------
tt = np.arange(N) / SR
rng = np.random.default_rng(22)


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
def piano(f, dur=1.6):
    x = np.arange(int(dur * SR)) / SR
    y = sum(a * np.sin(2 * pi * f * k * x) * np.exp(-x * (2.2 + k)) for k, a in [(1, 1.0), (2, 0.45), (3, 0.2), (4, 0.08)])
    y *= np.minimum(1, x / 0.004)
    return y.astype(np.float32)


def klick():
    n = int(0.09 * SR)
    x = np.arange(n) / SR
    a_ = rng.standard_normal(n) * np.exp(-x * 160)
    b2 = rng.standard_normal(n) * np.exp(-np.maximum(0, x - 0.045) * 220) * (x > 0.045)
    return (onepole(a_ + 0.7 * b2, 6000) * 1.6).astype(np.float32)


def signatur(at):
    # Kennung: Kameraklick, dann drei tiefe Töne abwärts (A2, F2, D2)
    add(at - 0.05, klick(), 1.0)
    add(at - 0.3, whoosh(0.3), 0.35)
    for k, f in enumerate([110.0, 87.31, 73.42]):
        add(at + 0.05 + k * 0.17, piano(f, 1.8 if k == 2 else 0.9), 0.55)



def tuer():
    # Türklinke und kurzes Knarren
    n = int(0.7 * SR)
    x = np.arange(n) / SR
    k = rng.standard_normal(int(0.03 * SR)) * 0.8
    kn = np.sin(2 * pi * np.cumsum(180 + 60 * np.sin(2 * pi * 9 * x)) / SR) * np.exp(-x * 5) * 0.35
    kn[:len(k)] += k
    return onepole(kn.astype(np.float32), 3000)


def tuscheln(dur):
    # Murmeln: bandgefiltertes Rauschen mit Silbenrhythmus
    n = int(dur * SR)
    x = rng.standard_normal(n).astype(np.float32)
    x = onepole(x, 2500) - onepole(x, 600)
    s = (0.5 + 0.5 * np.sin(2 * pi * 5.3 * np.arange(n) / SR + 3 * np.sin(2 * pi * 0.7 * np.arange(n) / SR))) ** 2
    e = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.2 * SR))
    return (x * s * e / (np.abs(x).max() + 1e-6)).astype(np.float32)


ev = {
    "ertappt": ev_of("ertappt"), "schief": ev_of("schiefgegangen"), "schuld": ev_of("schuld"),
    "frei": ev_of("frei"), "rein": ev_of("rein", 5), "rate": ev_of("rate"), "aha": ev_of("jemand", 10),
    "kleber": ev_of("kleber"), "zwei": ev_of("zweihundert"), "widerspricht": ev_of("widerspricht"),
    "teil": ev_of("teil", 14), "haken": ev_of("haken"), "unzuverl": ev_of("vorwirfst"),
    "kommentar": ev_of("was", 16), "denkzettel": ev_of("denkzettel"), "end": total,
}
for i, s in enumerate(segs):
    ev[f"z{i}"] = s["start"]

add(0.0, boom(1.0, 46), 0.7)
add(0.0, tuscheln(min(2.2, ev["z1"])), 0.22)
signatur(ev["ertappt"])
for i in [2, 3, 8, 9, 11, 12, 13, 15, 16]:
    add(ev[f"z{i}"] - 0.35, whoosh(0.35), 0.4)
add(ev["z3"], tuscheln(max(0.5, ev["z4"] - ev["z3"])), 0.25)
add(ev["schief"], boom(0.8, 60), 0.5)
add(ev["schuld"], klick(), 0.6)
add(ev["frei"], glitch(), 0.4)
add(ev["rein"] - 0.2, tuer(), 0.7)
# Rate-Moment: Ticken und Herzschlag bis zur Auflösung
t = ev["rate"]
while t < ev["aha"] - 0.15:
    add(t, tick(), 0.35)
    t += 0.5
hb = ev["rate"] + 0.25
while hb < ev["aha"] - 0.3:
    kick(hb, 0.8, 40)
    kick(hb + 0.22, 0.4, 44)
    hb += 0.78
add(ev["aha"] - 0.03, boom(1.3, 40), 1.0)
add(ev["aha"] + 0.1, coin(), 0.5)
add(ev["kleber"], boom(0.6, 80), 0.4)
add(ev["zwei"], coin(), 0.45)
add(ev["widerspricht"], glitch(), 0.35)
add(ev["teil"], boom(1.1, 44), 0.8)
add(ev["haken"] - 0.3, whoosh(0.3), 0.5)
add(ev["unzuverl"], boom(0.7, 70), 0.5)
add(ev["denkzettel"] - 0.05, klick(), 0.8)
add(total - 0.6, whoosh(0.6), 0.5)

mix = voice + music * 0.9 + sfx * 0.5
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
