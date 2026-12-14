#!/usr/bin/env python3
"""Paket 28 "Doomscrolling" (Allcott u. a. 2020, Hunt u. a. 2018, Ferster & Skinner 1957):
Stimme + Effekte, ohne Musik (der Nutzer legt "Dreamers" in TikTok darunter), Wortzeiten per Whisper.

Aufruf (im Qwen-venv mit faster-whisper, scipy, num2words):
    HF_HUB_DISABLE_XET=1 python build_audio_doom.py stimme.mp3 ../public/ep-doom/sprechtext.txt ../public/ep-doom
Platzhalter ohne Stimme (Zeiten aus der Textlänge geschätzt, für Layout-Vorschauen):
    python build_audio_doom.py - ../public/ep-doom/sprechtext.txt ../public/ep-doom
Ergebnis: mix.wav (nur mit Stimme) und timeline.json (Wörter, Zeilen, Ereignisse).
"""
import difflib
import json
import re
import subprocess
import sys
from math import exp, pi

import numpy as np

VOICE, TEXT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SR = 48000
TEMPO = 1.09
LEAD_IN = 0.06   # "Halt deine Fresse" in Sekunde 0
TAIL = 0.3       # Nachlauf für den Loop
GAPMAX = 0.2     # längste Pause zwischen zwei Wörtern
SATZGAP = 0.3    # nach Satzende innerhalb einer Zeile
LINEGAP = 0.38   # zwischen zwei Zeilen: Luft zum Atmen, der Schnitt sitzt hier
# Spannungspausen vor bestimmten Wörtern: (Wort, Zeile) -> Pause in Sekunden
SPANNUNG = {("eine", 8): 0.5, ("du", 10): 0.4, ("das", 9): 0.5, ("deine", 11): 0.45}


def norm(w):
    w = w.lower().replace("ß", "ss").replace("ä", "ae").replace("ö", "oe").replace("ü", "ue")
    return re.sub(r"[^a-z0-9]", "", w)


lines = []
paras = []  # Absatznummer je Zeile
p = 0
for l in open(TEXT, encoding="utf-8"):
    l = l.strip()
    if not l:
        p += 1
        continue
    m = re.match(r"\[(\w+)\]\s*(.+)", l)
    art, s = (m.group(1), m.group(2)) if m else ("fakt", l)
    lines.append((art, s.split("||")[0].strip()))
    paras.append(p)
script = [(w, li) for li, (_, s) in enumerate(lines) for w in s.split()]

if VOICE == "-":
    # ---------- Platzhalter: etwa 3 Wörter pro Sekunde, Pausen nach Satz und Absatz ----------
    t, words = LEAD_IN, []
    for k, (w, li) in enumerate(script):
        if k and script[k - 1][1] != li:
            t += 0.42 if paras[li] != paras[script[k - 1][1]] else 0.22
        d = 0.07 + 0.04 * len(w)
        words.append({"text": w, "start": round(t, 3), "end": round(t + d, 3), "line": li})
        t += d + (0.12 if w[-1] in ".?:!," else 0.02)
    total = t + TAIL
    voice = None
else:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-af", f"atempo={TEMPO}", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, np.float32).copy()
    lv = np.where(np.abs(voice) > 0.02 * np.abs(voice).max())[0]
    voice = np.concatenate([np.zeros(int(LEAD_IN * SR), np.float32), voice[max(0, lv[0] - int(0.01 * SR)):]])
    lv = np.where(np.abs(voice) > 0.02 * np.abs(voice).max())[0]
    voice = np.concatenate([voice[: lv[-1] + int(0.12 * SR)], np.zeros(int(TAIL * SR), np.float32)])
    total = len(voice) / SR

    # ---------- Wortzeiten: Whisper hören, auf den Skripttext ausrichten ----------
    from faster_whisper import WhisperModel
    from num2words import num2words
    from scipy.signal import resample_poly
    ohr = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
    v16 = resample_poly(voice, 1, SR // 16000).astype(np.float32)
    heard = [w for seg in ohr.transcribe(v16, language="de", word_timestamps=True)[0] for w in seg.words]

    def wort(w):
        z = re.sub(r"[^0-9]", "", w)
        if z and len(z) == len(re.sub(r"[^0-9a-zA-Z]", "", w)):
            try:
                return num2words(int(z), lang="de", to="year" if len(z) == 4 else "cardinal")
            except Exception:
                return w
        return w

    a = [norm(w) for w, _ in script]
    b = [norm(wort(w.word)) for w in heard]
    times = [None] * len(script)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            h = heard[blk.b + k]
            times[blk.a + k] = (h.start, h.end)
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
    print("nicht gehört:", [script[i][0] for i in range(len(script)) if i not in known])
    words = [{"text": w, "start": round(t[0], 3), "end": round(t[1], 3), "line": li} for (w, li), t in zip(script, times)]

    # ---------- Pausen straffen (nur stille Samples), Spannungspausen einfügen ----------
    env2 = np.convolve(np.abs(voice), np.ones(int(0.01 * SR)) / int(0.01 * SR), mode="same")
    ruhig = env2 < 0.02 * np.abs(voice).max()
    schnitte = []
    for i in range(1, len(words)):
        a_, b_ = words[i - 1]["end"], words[i]["start"]
        key = (norm(words[i]["text"]), words[i]["line"])
        if words[i - 1]["line"] != words[i]["line"]:
            basis = LINEGAP
        elif words[i - 1]["text"][-1:] in ".?!:":
            basis = SATZGAP
        else:
            basis = GAPMAX
        soll = SPANNUNG.get(key, basis)
        gap = b_ - a_
        if gap > soll + 0.02:
            weg = int((gap - soll) * SR)
            mitte = int((a_ + b_) / 2 * SR)
            lo, hi = mitte - weg // 2, mitte + weg - weg // 2
            while hi - lo > int(0.02 * SR) and not ruhig[lo:hi].all():
                lo += int(0.005 * SR)
                hi -= int(0.005 * SR)
            if hi - lo > int(0.02 * SR):
                schnitte.append((lo, hi - lo))
        elif gap < soll - 0.05 and key in SPANNUNG:
            schnitte.append((int((a_ + b_) / 2 * SR), -int((soll - gap) * SR)))
    teile, pos = [], 0
    for at_, n_ in sorted(schnitte):
        teile.append(voice[pos:at_])
        if n_ > 0:
            pos = at_ + n_
        else:
            teile.append(np.zeros(-n_, np.float32))
            pos = at_
    teile.append(voice[pos:])
    voice = np.concatenate(teile)

    def verschoben(t):
        s_ = int(t * SR)
        return t - sum(n_ for at_, n_ in schnitte if at_ < s_) / SR
    for w in words:
        w["start"], w["end"] = round(verschoben(w["start"]), 3), round(verschoben(w["end"]), 3)
    total = len(voice) / SR
    print("Pausen gestrafft, neue Dauer", round(total, 2))

segs = []
for li, (art, s) in enumerate(lines):
    ws = [w for w in words if w["line"] == li]
    segs.append({"art": art, "text": s, "start": ws[0]["start"], "end": ws[-1]["end"]})


def ev_of(key, line, last=False):
    hits = [w["start"] for w in words if norm(w["text"]).startswith(key) and w["line"] == line]
    if not hits:
        raise SystemExit(f"Ereignis {key} in Zeile {line} nicht gefunden")
    return hits[-1] if last else hits[0]


def ev_end(key, line):
    hits = [w["end"] for w in words if norm(w["text"]).startswith(key) and w["line"] == line]
    return hits[0]


ev = {
    "fresse": ev_of("fresse", 0), "entspannung": ev_of("entspannung", 1),
    "dabei": ev_of("dabei", 2), "handy": ev_of("handy", 2), "einsam": ev_of("einsam", 2),
    "warum": ev_of("warum", 3), "aufhoerst": ev_of("aufhoerst", 3), "kommt": ev_of("kommt", 3), "gleich3": ev_of("gleich", 3),
    "lernen": ev_of("lernen", 4), "drei4": ev_of("drei", 4), "videos": ev_of("videos", 4), "produktiv": ev_of("produktivitaet", 4),
    "kind": ev_of("kind", 5), "ja5": ev_of("ja", 5), "gleich5": ev_of("gleich", 5),
    "uhr": ev_of("uhr", 6), "nachts": ev_of("nachts", 6), "noch6": ev_of("noch", 6), "video6": ev_of("video", 6),
    "forscher": ev_of("forscher", 7), "bezahlten": ev_of("bezahlten", 7), "abschalten": ev_of("abzuschalten", 7), "facebook": ev_of("facebook", 7),
    "aha": ev_of("eine", 8), "stunde": ev_of("stunde", 8), "jeden": ev_of("jeden", 8),
    "warum9": ev_of("warum", 9), "tauben": ev_of("tauben", 9), "picken": ev_of("picken", 9), "wildesten": ev_of("wildesten", 9),
    "futter": ev_of("futter", 9), "zufaellig": ev_of("zufaellig", 9),
    "feed": ev_of("feed", 10), "taste": ev_of("taste", 10), "du10": ev_of("du", 10), "taube": ev_of("taube", 10),
    "bildschirm": ev_of("bildschirmzeit", 11), "heute": ev_of("heute", 11),
    "zahl": ev_of("zahl", 11), "kommentare": ev_of("kommentare", 11),
    "mehr12": ev_of("mehr", 12), "drei12": ev_of("drei", 12), "sind": ev_of("sind", 12),
    "end": total,
}
for i, s in enumerate(segs):
    ev[f"z{i}"] = s["start"]

if voice is not None:
    from scipy.signal import lfilter
    N = len(voice)
    rng = np.random.default_rng(30)
    sfx = np.zeros(N, np.float32)

    def add(at, x, gain=1.0):
        i = int(at * SR)
        if i < 0:
            x, i = x[-i:], 0
        if i >= N:
            return
        n = min(len(x), N - i)
        sfx[i:i + n] += gain * x[:n]

    def onepole(x, cutoff):
        k = exp(-2 * pi * cutoff / SR)
        return lfilter([1 - k], [1, -k], x).astype(np.float32)

    def tone(f, dur, decay):
        x = np.arange(int(dur * SR)) / SR
        return (np.sin(2 * pi * f * x) * np.minimum(1, x / 0.003) * np.exp(-x * decay)).astype(np.float32)

    def boom(dur=1.2, f0=48):
        x = np.arange(int(dur * SR)) / SR
        return (np.sin(2 * pi * np.cumsum(f0 + 120 * np.exp(-x * 18)) / SR) * np.exp(-x * 4.5)).astype(np.float32)

    def whoosh(dur=0.5, hi=4000):
        n = int(dur * SR)
        x = rng.standard_normal(n).astype(np.float32)
        x = onepole(x, hi) - onepole(x, 250)
        e = np.linspace(0, 1, n) ** 2.2
        e[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
        return (x * e / (np.abs(x).max() + 1e-6)).astype(np.float32)

    def wisch():
        # Daumen wischt über Glas: kurzes, helles Rauschen mit Klick am Ende
        n = int(0.22 * SR)
        x = rng.standard_normal(n).astype(np.float32)
        x = onepole(x, 7000) - onepole(x, 1800)
        e = np.sin(np.linspace(0, pi, n)) ** 1.5
        y = x * e / (np.abs(x).max() + 1e-6) * 0.7
        y[-int(0.03 * SR):] += tone(3000, 0.03, 200)
        return y.astype(np.float32)

    def klick():
        n = int(0.09 * SR)
        x = np.arange(n) / SR
        a_ = rng.standard_normal(n) * np.exp(-x * 160)
        return (onepole(a_, 6000) * 1.6).astype(np.float32)

    def pick():
        # Schnabel auf Taste: trockenes, hölzernes Tock
        x = np.arange(int(0.07 * SR)) / SR
        y = np.sin(2 * pi * 1350 * x) * np.exp(-x * 90) + rng.standard_normal(len(x)) * np.exp(-x * 400) * 0.5
        return onepole(y.astype(np.float32), 5000)

    def gurr(dur=0.9):
        # Taubengurren: tiefer Ton mit Vibrato, zweimal an- und abschwellend
        x = np.arange(int(dur * SR)) / SR
        f = 300 + 40 * np.sin(2 * pi * 2.2 * x) + 25 * np.sin(2 * pi * 31 * x)
        y = np.sin(2 * pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * pi * np.cumsum(2 * f) / SR)
        e = np.sin(np.clip(x / dur, 0, 1) * pi * 2) ** 2
        return onepole((y * e * 0.5).astype(np.float32), 1600)

    def ping():
        # Benachrichtigung: zwei helle Töne
        return np.concatenate([tone(1568, 0.09, 30) * 0.6, tone(2093, 0.3, 14) * 0.6]).astype(np.float32)

    def muenzen(n=10):
        y = np.zeros(int((n * 0.06 + 0.4) * SR), np.float32)
        for k in range(n):
            i = int((k * 0.06 + rng.random() * 0.03) * SR)
            c = (tone(2093 + rng.random() * 400, 0.35, 16) + 0.6 * tone(3136 + rng.random() * 300, 0.35, 20)) * 0.35
            y[i:i + len(c)] += c[: len(y) - i]
        return y

    def schalter():
        # Kippschalter AUS: zwei harte Klicks und ein tiefes Absacken
        y = np.zeros(int(0.5 * SR), np.float32)
        k = klick()
        y[: len(k)] += k
        y[int(0.05 * SR): int(0.05 * SR) + len(k)] += k * 0.7
        x = np.arange(int(0.45 * SR)) / SR
        d = np.sin(2 * pi * np.cumsum(120 * np.exp(-x * 5) + 30) / SR) * np.exp(-x * 7) * 0.5
        y[int(0.05 * SR): int(0.05 * SR) + len(d)] += d.astype(np.float32)
        return y

    def riss(dur=0.45):
        # Papier reißt: körniges, unregelmäßiges Rauschen
        n = int(dur * SR)
        x = rng.standard_normal(n).astype(np.float32)
        x = onepole(x, 6000) - onepole(x, 700)
        grain = (rng.random(n) > 0.55).astype(np.float32)
        e = np.minimum(1, np.arange(n) / (0.02 * SR)) * np.exp(-np.arange(n) / SR * 3)
        return (x * grain * e / (np.abs(x).max() + 1e-6)).astype(np.float32)

    def uhr(n=12, dt=0.06):
        y = np.zeros(int((n * dt + 0.1) * SR), np.float32)
        for k in range(n):
            c = tone(2400 if k % 2 else 1900, 0.04, 140) * 0.5
            i = int(k * dt * SR)
            y[i:i + len(c)] += c
        return y

    def herz():
        x = np.arange(int(0.5 * SR)) / SR
        return (0.55 * np.sin(2 * pi * np.cumsum(42 + 100 * np.exp(-x * 30)) / SR) * np.exp(-x * 7)).astype(np.float32)

    def spulen(dur=0.7, fwd=True):
        # Band spult: Zirpen steigt (vor) oder fällt (zurück)
        n = int(dur * SR)
        x = np.arange(n) / SR
        f = (300 + 2600 * x / dur) if fwd else (2600 * np.exp(-x * 2.2) + 300)
        y = np.sign(np.sin(2 * pi * np.cumsum(f) / SR)) * 0.22 + rng.standard_normal(n) * 0.15
        return onepole((y * np.minimum(1, x / 0.03) * np.minimum(1, (dur - x) / 0.05)).astype(np.float32), 5000)

    def funkeln(dur=1.0):
        y = np.zeros(int(dur * SR), np.float32)
        for k in range(14):
            c = tone(1800 * 2 ** (k / 7 + rng.random() * 0.1), 0.25, 18) * 0.35
            i = int(k / 14 * (dur - 0.25) * SR)
            y[i:i + len(c)] += c
        return y

    def plopp():
        x = np.arange(int(0.12 * SR)) / SR
        return (np.sin(2 * pi * np.cumsum(300 + 900 * np.exp(-x * 40)) / SR) * np.exp(-x * 30)).astype(np.float32)

    def gong():
        x = np.arange(int(1.6 * SR)) / SR
        y = sum(a * np.sin(2 * pi * f * x) * np.exp(-x * d) for f, a, d in [(196, 1, 1.6), (392.5, 0.5, 2.2), (588, 0.3, 3), (811, 0.2, 4)])
        return (y * np.minimum(1, x / 0.004) * 0.5).astype(np.float32)

    def slot(dur=0.9):
        # Walzen rattern: schnelle Klicks, die langsamer werden
        y = np.zeros(int(dur * SR), np.float32)
        t, dt = 0.0, 0.03
        while t < dur - 0.05:
            c = klick() * 0.4
            i = int(t * SR)
            y[i:i + len(c)] += c[: len(y) - i]
            t += dt
            dt *= 1.08
        return y

    def alarm():
        return np.concatenate([tone(880, 0.12, 6), tone(660, 0.12, 6), tone(880, 0.12, 6), tone(660, 0.2, 6)]).astype(np.float32) * 0.4

    # Einstieg: Feed rauscht, Schlag auf "Fresse", Sog beim Rückzug ins Leere
    add(0.0, boom(1.1, 44), 0.9)
    for k in range(5):
        add(k * 0.1, wisch(), 0.3)
    add(ev["fresse"], boom(0.8, 60), 0.6)
    add(ev["entspannung"] - 0.1, whoosh(0.3), 0.3)
    add(ev["dabei"] - 0.05, whoosh(0.7, 2500), 0.45)
    add(ev["einsam"], boom(1.2, 38), 0.75)
    add(ev["warum"] - 0.12, riss(), 0.5)
    add(ev["kommt"], spulen(0.4), 0.35)
    add(ev["gleich3"] + 0.2, ping(), 0.45)
    for i in (5, 6, 7):  # echtes Wischen im Feed: Loslassen etwa 0,26 s vor dem Satz
        add(ev[f"z{i}"] - 0.3, wisch(), 0.45)
    for i in (3, 4, 9):  # weiche Blenden
        add(ev[f"z{i}"] - 0.35, whoosh(0.45, 1800), 0.22)
    add(ev["drei4"], uhr(12, 0.04), 0.45)
    add(ev["produktiv"], ping(), 0.35)
    add(ev["kind"], plopp(), 0.35)
    add(ev["ja5"], klick(), 0.35)
    add(ev["gleich5"] + 0.2, wisch(), 0.55)
    add(ev["uhr"], tone(1200, 0.08, 40), 0.3)
    for k in range(3):
        add(ev["noch6"] + 0.2 + k * 0.16, wisch(), 0.3 - k * 0.06)
    add(ev["bezahlten"], muenzen(10), 0.45)
    add(ev["abschalten"], schalter(), 0.6)
    add(ev["aha"] - 0.03, boom(1.3, 40), 1.0)
    add(ev["aha"] - 0.03, gong(), 0.35)
    add(ev["jeden"], uhr(6, 0.06), 0.35)
    add(ev["jeden"] + 0.5, funkeln(0.8), 0.35)
    add(ev["warum9"] - 0.3, spulen(0.5), 0.5)
    add(ev["warum9"] + 0.2, ping(), 0.45)
    add(ev["tauben"], gurr(0.7), 0.7)
    for k in range(5):
        add(ev["picken"] + k * 0.14, pick(), 0.5)
    add(ev["zufaellig"], slot(0.7), 0.4)
    add(ev["taste"], pick(), 0.6)
    add(ev["du10"] - 0.05, boom(0.9, 45), 0.7)
    add(ev["taube"] + 0.25, gurr(0.8), 0.7)
    add(ev["bildschirm"], ping(), 0.5)
    add(ev["zahl"], klick(), 0.4)
    add(ev["mehr12"], slot(0.6), 0.4)
    add(ev["drei12"] + 0.12, alarm(), 0.5)
    add(total - 0.45, whoosh(0.45), 0.45)

    mix = voice + sfx * 0.36
    mix /= max(1e-6, np.abs(mix).max())
    mix *= 0.93
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), "-ac", "2", f"{OUT}/mix.wav"],
                   input=mix.astype(np.float32).tobytes(), check=True)

json.dump({"duration": round(total, 3), "platzhalter": voice is None, "words": words, "segs": segs,
           "ev": {k: round(v, 3) for k, v in ev.items()}},
          open(f"{OUT}/timeline.json", "w"), ensure_ascii=False, indent=1)
print("Dauer", round(total, 2))
for i, s in enumerate(segs):
    print(f'{i:2} {s["start"]:6.2f} {s["end"]:6.2f} {s["art"]:12} {s["text"]}')
