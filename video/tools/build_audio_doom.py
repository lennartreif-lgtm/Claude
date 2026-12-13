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
TEMPO = 1.08
LEAD_IN = 0.06   # "Halt deine Fresse" in Sekunde 0
TAIL = 0.7       # Nachlauf für den Loop
GAPMAX = 0.26    # längste Pause zwischen zwei Wörtern
# Spannungspausen vor bestimmten Wörtern: (Wort, Zeile) -> Pause in Sekunden
SPANNUNG = {("eine", 12): 0.95, ("du", 22): 0.45, ("halt", 28): 0.3}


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
        soll = SPANNUNG.get(key, GAPMAX) if words[i - 1]["line"] != words[i]["line"] else SPANNUNG.get(key, GAPMAX)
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
    "warum": ev_of("warum", 3), "aufhoeren": ev_of("aufhoeren", 3), "sag": ev_of("sag", 3), "ende": ev_of("ende", 3),
    "tauben": ev_of("tauben", 4),
    "lernen": ev_of("lernen", 5), "drei5": ev_of("drei", 5), "produktiv": ev_of("produktivitaet", 5),
    "feierabend": ev_of("feierabend", 6), "sofa": ev_of("sofa", 6), "fremden": ev_of("fremden", 6), "leben6": ev_of("leben", 6),
    "kind": ev_of("kind", 7), "ja7": ev_of("ja", 7), "gleich": ev_of("gleich", 7), "wischst": ev_of("wischst", 7),
    "nachts": ev_of("nachts", 8), "augen": ev_of("augen", 8), "brennen": ev_of("brennen", 8), "noch8": ev_of("noch", 8),
    "usa": ev_of("usa", 9), "jahr": ev_of("zweitausendachtzehn", 9),
    "forscher": ev_of("forscher", 10), "bezahlen": ev_of("bezahlen", 10), "facebook": ev_of("facebook", 10),
    "vier": ev_of("vier", 10), "abzuschalten": ev_of("abzuschalten", 10),
    "rate": ev_of("rate", 11), "zeit": ev_of("zeit", 11),
    "aha": ev_of("eine", 12), "stunde": ev_of("stunde", 12), "jeden": ev_of("jeden", 12),
    "offline": ev_of("offline", 13), "freunden": ev_of("freunden", 13), "familie": ev_of("familie", 13),
    "besser": ev_of("besser", 14),
    "studie": ev_of("studie", 15), "dreissig": ev_of("dreissig", 15),
    "wochen16": ev_of("wochen", 16), "einsam16": ev_of("einsam", 16), "nieder": ev_of("niedergeschlagen", 16),
    "warum17": ev_of("warum", 17),
    "skinner": ev_of("skinner", 18), "taste18": ev_of("taste", 18), "futter18": ev_of("futter", 18),
    "hart": ev_of("hartnaeckigsten", 19), "unberechenbar": ev_of("unberechenbar", 19),
    "dritten": ev_of("dritten", 20), "zwanzig": ev_of("zwanzigsten", 20),
    "feed": ev_of("feed", 21), "taste21": ev_of("taste", 21), "naechste": ev_of("naechste", 21), "gute": ev_of("gute", 21),
    "du22": ev_of("du", 22), "taube": ev_of("taube", 22),
    "anderen": ev_of("anderen", 23), "eigenes": ev_of("eigenes", 23),
    "folg": ev_of("folg", 24), "zurueck": ev_of("zurueckwillst", 24),
    "bildschirm": ev_of("bildschirmzeit", 25),
    "stunden26": ev_of("stunden", 26), "zahl": ev_of("zahl", 26), "kommentare": ev_of("kommentare", 26),
    "mehr27": ev_of("mehr", 27), "drei27": ev_of("drei", 27),
    "fresse2": ev_of("fresse", 28), "entspannung2": ev_of("entspannung", 29),
    "dabei2": ev_of("dabei", 30), "handy2": ev_of("handy", 30), "einsam2": ev_of("einsam", 30),
    "end": total,
}
for i, s in enumerate(segs):
    ev[f"z{i}"] = s["start"]

if voice is not None:
    from scipy.signal import lfilter
    N = len(voice)
    rng = np.random.default_rng(28)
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
    for k in range(6):
        add(k * 0.12, wisch(), 0.32)
    add(ev["fresse"], boom(0.8, 60), 0.6)
    add(ev["entspannung"] - 0.1, whoosh(0.3), 0.3)
    add(ev["dabei"] - 0.05, whoosh(0.9, 2500), 0.45)
    add(ev["einsam"], boom(1.4, 38), 0.7)
    add(ev["warum"] - 0.15, riss(), 0.55)
    add(ev["ende"], spulen(0.5), 0.4)
    add(ev["ende"] + 0.45, ping(), 0.45)
    add(ev["tauben"] - 0.3, gurr(), 0.8)
    for k in range(3):
        add(ev["tauben"] + 0.55 + k * 0.17, pick(), 0.5)
    # Feed-Szenen: jedes Mal ein Wisch
    for key in ("z4", "z5", "z6", "z7"):
        pass
    for i in (6, 7):
        add(ev[f"z{i}"] - 0.25, wisch(), 0.55)
    add(ev["drei5"], uhr(14, 0.05), 0.5)
    add(ev["produktiv"], ping(), 0.35)
    add(ev["sofa"], plopp(), 0.35)
    add(ev["leben6"], funkeln(0.7), 0.25)
    add(ev["gleich"] + 0.2, wisch(), 0.6)
    add(ev["wischst"], wisch(), 0.6)
    add(ev["z8"] - 0.25, schalter(), 0.45)
    add(ev["brennen"], whoosh(0.4, 1500), 0.3)
    for k in range(4):
        add(ev["noch8"] + 0.25 + k * 0.2, wisch(), 0.3 - k * 0.05)
    add(ev["usa"] - 0.25, whoosh(0.3), 0.35)
    add(ev["jahr"], boom(0.7, 60), 0.4)
    add(ev["bezahlen"], muenzen(10), 0.45)
    add(ev["abzuschalten"], schalter(), 0.6)
    # Rate-Moment: Herzschlag, dann Schlag auf "Eine Stunde"
    hb = ev["rate"] + 0.2
    while hb < ev["aha"] - 0.35:
        add(hb, herz(), 0.85)
        add(hb + 0.22, herz(), 0.4)
        hb += 0.78
    add(ev["aha"] - 0.03, boom(1.3, 40), 1.0)
    add(ev["aha"] - 0.03, gong(), 0.35)
    add(ev["jeden"], uhr(8, 0.07), 0.35)
    add(ev["freunden"], plopp(), 0.4)
    add(ev["familie"], plopp(), 0.4)
    add(ev["besser"], funkeln(0.9), 0.35)
    add(ev["dreissig"], klick(), 0.5)
    add(ev["wochen16"], spulen(0.6), 0.3)
    add(ev["einsam16"] + 0.2, whoosh(0.3, 2000), 0.3)
    add(ev["nieder"] + 0.3, whoosh(0.3, 2000), 0.3)
    # Callback auf die Brücke: Abspielkopf springt ans Ende
    add(ev["warum17"] - 0.35, spulen(0.6), 0.55)
    add(ev["warum17"] + 0.25, ping(), 0.5)
    add(ev["skinner"] - 0.1, klick(), 0.5)
    add(ev["taube" if False else "taste18"], pick(), 0.6)
    add(ev["futter18"], muenzen(4), 0.3)
    # unberechenbar: Picken im Takt, Futter nur manchmal
    t = ev["hart"]
    while t < ev["dritten"] - 0.1:
        add(t, pick(), 0.45)
        t += 0.17
    add(ev["unberechenbar"], slot(0.8), 0.4)
    add(ev["dritten"] + 0.2, muenzen(3), 0.35)
    for k in range(10):
        add(ev["zwanzig"] - 0.6 + k * 0.08, pick(), 0.4)
    add(ev["zwanzig"] + 0.3, muenzen(3), 0.35)
    add(ev["feed"], wisch(), 0.6)
    add(ev["naechste"], wisch(), 0.5)
    add(ev["gute"], funkeln(0.6), 0.3)
    add(ev["du22"] - 0.05, boom(0.9, 45), 0.7)
    add(ev["taube"] + 0.25, gurr(0.8), 0.7)
    add(ev["anderen"], whoosh(0.4, 2000), 0.25)
    add(ev["folg"], klick(), 0.7)
    add(ev["folg"] + 0.12, funkeln(0.7), 0.4)
    add(ev["bildschirm"], ping(), 0.5)
    add(ev["zahl"], klick(), 0.4)
    add(ev["mehr27"], slot(0.7), 0.4)
    add(ev["drei27"] + 0.15, alarm(), 0.55)
    add(ev["fresse2"], boom(0.8, 60), 0.6)
    add(ev["entspannung2"] - 0.1, whoosh(0.3), 0.3)
    add(ev["dabei2"] - 0.05, whoosh(0.9, 2500), 0.45)
    add(ev["einsam2"], boom(1.4, 38), 0.6)
    add(total - 0.5, whoosh(0.5), 0.45)

    mix = voice + sfx * 0.5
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
