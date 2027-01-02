#!/usr/bin/env python3
"""Paket 41 "Ich hab keine Vorurteile.", Psycho-Falle #14 (abgeleitet vom Skript für Paket 40, 25.12.2026). Früher: Paket 32 "Eltern", Psycho-Falle #5 (Harvard Study of Adult Development; Rechnung sechzig Treffen als Annahme):
Stimme + Effekte, ohne Musik (der Nutzer legt "Dreamers" in TikTok darunter), Wortzeiten per Whisper.
Abgeleitet von build_audio_eltern.py (Zögern nach Lautstärke gekürzt, echte Stille vor Zeilen nachgemessen).
Ton: warm und leise, der Höhepunkt ist Stille vor "Und irgendwann".

Aufruf (im Qwen-venv mit faster-whisper, scipy, num2words):
    HF_HUB_DISABLE_XET=1 python build_audio_witz.py stimme.mp3 ../public/ep-witz/sprechtext.txt ../public/ep-witz
Platzhalter ohne Stimme:
    python build_audio_witz.py - ../public/ep-witz/sprechtext.txt ../public/ep-witz
Nur Geräusche neu (Stimme und Wortzeiten bleiben, 19.12.2026): fertige Stimmspur (NUR_STIMME-Datei) statt mp3,
Wortzeiten aus der vorhandenen timeline.json, Geräusche aus sfx.json:
    python build_audio_witz.py nur.npy ../public/ep-witz/sprechtext.txt ../public/ep-witz
"""
import difflib
import json
import os
import re
import subprocess
import sys
from math import exp, pi

import numpy as np

VOICE, TEXT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SR = 48000
TEMPO = 1.14
LEAD_IN = 0.06   # "Halt deine Fresse" in Sekunde 0
TAIL = 0.3       # Nachlauf für den Loop
GAPMAX = 0.1    # längste Pause zwischen zwei Wörtern im Satz (0.2 klang an Zögerern wie Stocken)
SATZGAP = 0.26   # nach Satzende innerhalb einer Zeile
LINEGAP = 0.34   # zwischen zwei Zeilen: Luft zum Atmen, der Schnitt sitzt hier
# Spannungspausen vor bestimmten Wörtern: (Wort, Zeile) -> Pause in Sekunden
SPANNUNG = {}  # leer: alle Pausen setzt MINLINE an die echte Stille. (25.12.2026)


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
# Echte Stille vor bestimmten Zeilen nachmessen: Whisper legte "ich." und "Wie" aneinander,
# obwohl die Stimme nur 0,1 s Luft ließ (17.12.2026). Fehlende Stille an der leisesten Stelle einfügen.
MINLINE = {1: 0.32, 2: 0.3, 3: 0.8, 4: 0.42, 5: 0.6, 6: 0.55, 7: 0.5, 8: 0.36, 9: 0.5, 10: 0.7, 11: 0.6, 12: 0.85, 13: 0.36}  # 3: der Witz bricht ab, alle warten
if os.path.exists(f"{OUT}/pausen.json"):  # eigene Pausen je Paket, ab Paket 42
    MINLINE = {int(k): v for k, v in json.load(open(f"{OUT}/pausen.json", encoding="utf-8")).items()}


def stille_vor_zeilen(voice, zeilen):
    for li, want in zeilen.items():
        env4 = np.sqrt(np.convolve(voice ** 2, np.ones(480) / 480, mode="same"))  # je Zeile neu: die Spur wird mit jeder Pause länger
        ws = [w for w in words if w["line"] == li]
        pv = [w for w in words if w["line"] == li - 1]
        a0, b0 = int((pv[-1]["start"] + 0.08) * SR), int(ws[0]["end"] * SR)
        q = np.concatenate([[False], env4[a0:b0] < 0.03 * env4.max(), [False]]).astype(np.int8)
        d_ = np.diff(q)
        runs = list(zip(np.where(d_ == 1)[0], np.where(d_ == -1)[0]))
        if not runs:
            continue
        st, en = max(runs, key=lambda r: r[1] - r[0])
        have = (en - st) / SR
        if have >= want:
            continue
        at_, n_ = a0 + (st + en) // 2, int((want - have) * SR)
        voice = np.concatenate([voice[:at_], np.zeros(n_, np.float32), voice[at_:]])
        for w in words:
            for k_ in ("start", "end"):
                if w[k_] * SR >= at_:
                    w[k_] = round(w[k_] + n_ / SR, 3)
        for w in ws:  # Whisper setzte den Zeilenanfang zu früh: an das Ende der Stille legen
            w["start"] = max(w["start"], round((at_ + n_) / SR + (en - st) / SR / 2, 3))
            w["end"] = max(w["end"], w["start"] + 0.05)
        print(f"Zeile {li}: Stille {have:.2f} s auf {want:.2f} s verlängert")
    return voice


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
elif VOICE.endswith(".npy"):
    # ---------- fertige Stimmspur: kein Whisper, keine Pausenarbeit, Zeiten bleiben exakt ----------
    voice = np.load(VOICE).astype(np.float32)
    words = json.load(open(f"{OUT}/timeline.json", encoding="utf-8"))["words"]
    alt = json.load(open(f"{OUT}/timeline.json", encoding="utf-8"))["duration"]
    if abs(len(voice) / SR - alt) > 0.02:
        sys.exit(f"Stimmspur ({len(voice) / SR:.3f} s) passt nicht zur timeline.json ({alt} s): die Pausen kämen doppelt hinein. Bitte die zuletzt mit NUR_STIMME gespeicherte Spur nehmen.")
    # Nur ausdrücklich genannte Zeilen verlängern, zum Beispiel PAUSE_ZEILEN=11 (Paket 36, Runde 2). Danach mit NUR_STIMME neu speichern.
    voice = stille_vor_zeilen(voice, {int(z): MINLINE[int(z)] for z in os.environ.get("PAUSE_ZEILEN", "").split(",") if z})
    total = len(voice) / SR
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
            # Nachklang des vorigen Worts schonen: frühestens 0,15 s nach seinem Ende schneiden,
            # Schnitt kurz vor dem nächsten Wort (Wortanfänge erkennt Whisper genauer als Wortenden)
            weg = int(min(gap - soll, max(0.0, (b_ - 0.05) - (a_ + 0.15))) * SR)
            if weg < int(0.02 * SR):
                continue
            hi = int((b_ - 0.05) * SR)
            lo = hi - weg
            while hi - lo > int(0.02 * SR) and not ruhig[lo:hi].all():
                lo += int(0.005 * SR)
                hi -= int(0.005 * SR)
            if hi - lo > int(0.02 * SR):
                schnitte.append((lo, hi - lo))
        elif gap < soll - 0.05 and key in SPANNUNG:
            # Pause an der leisesten Stelle zwischen den Wörtern einfügen, nicht in der Mitte: sonst reißt der Nachklang ab
            w0, w1 = int((a_ - 0.03) * SR), int((b_ + 0.03) * SR)
            still = w0 + int(np.argmin(env2[w0:w1])) if w1 > w0 else int((a_ + b_) / 2 * SR)
            schnitte.append((still, -int((soll - gap) * SR)))
    teile, pos = [], 0
    XF = int(0.02 * SR)  # kurze Blende an jeder Schnittstelle gegen hartes Abreißen
    for at_, n_ in sorted(schnitte):
        stueck = voice[pos:at_].copy()
        if len(stueck) > 2 * XF:
            if pos:
                stueck[:XF] *= np.linspace(0, 1, XF) ** 0.7
            stueck[-XF:] *= np.linspace(1, 0, XF) ** 0.7
        teile.append(stueck)
        if n_ > 0:
            pos = at_ + n_
        else:
            teile.append(np.zeros(-n_, np.float32))
            pos = at_
    rest = voice[pos:].copy()
    if pos and len(rest) > XF:
        rest[:XF] *= np.linspace(0, 1, XF) ** 0.7
    teile.append(rest)
    voice = np.concatenate(teile)

    def verschoben(t):
        s_ = int(t * SR)
        return t - sum(n_ for at_, n_ in schnitte if at_ < s_) / SR
    for w in words:
        w["start"], w["end"] = round(verschoben(w["start"]), 3), round(verschoben(w["end"]), 3)
    total = len(voice) / SR
    print("Pausen gestrafft, neue Dauer", round(total, 2))

    # Zögerer der Stimme mitten im Satz kürzen. Whisper zieht das Wortende über solche Stillen, darum nach Lautstärke.
    # Satzpausen (nach . ? ! :) bleiben, alles andere über 0,1 s wird auf 0,07 s gekürzt (16.12.2026, "Stimme stockt").
    env3 = np.sqrt(np.convolve(voice ** 2, np.ones(480) / 480, mode="same"))
    still = env3 < 0.03 * env3.max()
    kurz = []
    for li in sorted(set(w["line"] for w in words)):
        ws = [w for w in words if w["line"] == li]
        a0, b0 = int((ws[0]["start"] + 0.05) * SR), int((ws[-1]["end"] - 0.05) * SR)
        q = np.concatenate([[False], still[a0:b0], [False]]).astype(np.int8)
        d_ = np.diff(q)
        for st, en in zip(np.where(d_ == 1)[0], np.where(d_ == -1)[0]):
            if en - st <= int(0.1 * SR):
                continue
            t = (a0 + st) / SR
            prev = [w["text"] for w in ws if w["start"] < t][-1:]
            if prev and prev[0].rstrip("“”«\"")[-1:] in tuple(".?!:"):
                continue
            keep = int(0.07 * SR)
            kurz.append((a0 + st + keep // 2, (en - st) - keep))
    if kurz:
        teile, pos = [], 0
        for at_, n_ in sorted(kurz):
            stueck = voice[pos:at_].copy()
            if len(stueck) > 2 * XF:
                if pos:
                    stueck[:XF] *= np.linspace(0, 1, XF) ** 0.7
                stueck[-XF:] *= np.linspace(1, 0, XF) ** 0.7
            teile.append(stueck)
            pos = at_ + n_
        rest = voice[pos:].copy()
        rest[:XF] *= np.linspace(0, 1, XF) ** 0.7
        teile.append(rest)
        voice = np.concatenate(teile)
        for w in words:
            for k_ in ("start", "end"):
                s_ = int(w[k_] * SR)
                w[k_] = round(w[k_] - sum(n_ for at_, n_ in kurz if at_ < s_) / SR, 3)
        total = len(voice) / SR
        print("Zögerer gekürzt:", len(kurz), "neue Dauer", round(total, 2))

    voice = stille_vor_zeilen(voice, MINLINE)
    total = len(voice) / SR

segs = []
for li, (art, s) in enumerate(lines):
    ws = [w for w in words if w["line"] == li]
    segs.append({"art": art, "text": s, "start": ws[0]["start"], "end": ws[-1]["end"]})


def ev_of(key, line, last=False):
    hits = [w["start"] for w in words if norm(w["text"]).startswith(key) and w["line"] == line]
    if not hits:
        print(f"Hinweis: Ereignis {key} in Zeile {line} nicht gefunden")
        return None
    return hits[-1] if last else hits[0]


SCHLUESSEL = list(dict.fromkeys((norm(w_), l_) for w_, l_ in script))  # jedes Wort je Zeile, erstes Vorkommen
ev = {"end": total}
for k_, l_ in SCHLUESSEL:
    v_ = ev_of(k_, l_)
    if v_ is not None:
        ev[f"{k_}{l_}"] = v_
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

    def flaps(n=14, dt=0.035):
        # Fallblattanzeige am Flughafen: Blätter klappern
        y = np.zeros(int((n * dt + 0.15) * SR), np.float32)
        for k in range(n):
            c = klick() * (0.5 + 0.3 * rng.random())
            i = int((k * dt + rng.random() * 0.008) * SR)
            y[i:i + len(c)] += c[: len(y) - i]
        return onepole(y, 4500)

    def jet(dur=1.4):
        # Flugzeug zieht vorbei: Rauschen, dessen Filter erst steigt und dann fällt
        n = int(dur * SR)
        x = rng.standard_normal(n).astype(np.float32)
        lo, hi = onepole(x, 900), onepole(x, 3200)
        m = np.sin(np.linspace(0, pi, n))
        y = lo * (1 - m) + hi * m
        return (y * m ** 1.4 / (np.abs(y).max() + 1e-6)).astype(np.float32)

    def scratch(dur=0.45):
        # Plattennadel kratzt: Tonhöhe hoch und wieder runter
        n = int(dur * SR)
        x = np.arange(n) / SR
        f = 220 + 900 * np.sin(np.clip(x / dur, 0, 1) * pi * 1.5) ** 2
        y = np.sign(np.sin(2 * pi * np.cumsum(f) / SR)) * 0.3 + rng.standard_normal(n) * 0.25
        return onepole((y * np.minimum(1, x / 0.01) * np.minimum(1, (dur - x) / 0.04)).astype(np.float32), 3500)

    def tipp(n=6, dt=0.09):
        y = np.zeros(int((n * dt + 0.1) * SR), np.float32)
        for k in range(n):
            c = (tone(1800 + rng.random() * 300, 0.03, 220) * 0.4 + klick()[: int(0.03 * SR)] * 0.3)
            i = int((k * dt + rng.random() * 0.03) * SR)
            y[i:i + len(c)] += c[: len(y) - i]
        return y

    def senden():
        x = np.arange(int(0.25 * SR)) / SR
        return (np.sin(2 * pi * np.cumsum(500 + 1400 * x / 0.25) / SR) * np.exp(-x * 9) * 0.5).astype(np.float32)

    def stempel():
        y = boom(0.5, 70) * 0.7
        k = klick()
        y[: len(k)] += k
        return y

    def welle(dur=1.4):
        n = int(dur * SR)
        x = rng.standard_normal(n).astype(np.float32)
        x = onepole(x, 2200) - onepole(x, 200)
        e = np.sin(np.linspace(0, pi, n)) ** 2
        return (x * e / (np.abs(x).max() + 1e-6) * 0.6).astype(np.float32)

    def neon():
        # Leuchtröhre zündet: Brummen mit Flackern
        x = np.arange(int(0.6 * SR)) / SR
        hum = np.sin(2 * pi * 100 * x) * 0.3 + np.sin(2 * pi * 200 * x) * 0.15
        flick = (np.sin(2 * pi * 13 * x) > -0.2).astype(np.float32)
        return (hum * flick * np.minimum(1, x / 0.02) * np.exp(-x * 2)).astype(np.float32)

    def pling():
        return (tone(2637, 0.25, 22) * 0.5).astype(np.float32)

    def raum(dur=2.0):
        # leiser Nachtraum: tiefes Rauschen, das langsam atmet
        n = int(dur * SR)
        x = rng.standard_normal(n).astype(np.float32)
        x = onepole(x, 500) - onepole(x, 60)
        e = np.sin(np.linspace(0, pi, n)) ** 1.2
        return (x * e / (np.abs(x).max() + 1e-6) * 0.5).astype(np.float32)

    def ticks(n=10, dt=0.07, f=2600):
        # Liste rollt am Handy: feine Rastung, die langsamer wird
        y = np.zeros(int((n * dt * 2 + 0.2) * SR), np.float32)
        t_ = 0.0
        for k in range(n):
            c = tone(f, 0.02, 260) * 0.35
            i = int(t_ * SR)
            y[i:i + len(c)] += c[: len(y) - i]
            t_ += dt * (1 + k * 0.09)
        return y

    def backspace(n=8, dt=0.075):
        y = np.zeros(int((n * dt + 0.1) * SR), np.float32)
        for k in range(n):
            c = tone(1200, 0.03, 200) * 0.35 + klick()[: int(0.03 * SR)] * 0.2
            i = int(k * dt * SR)
            y[i:i + len(c)] += c[: len(y) - i]
        return y

    def papier(n=6):
        # Blätter fallen auf einen Stapel
        y = np.zeros(int((n * 0.08 + 0.4) * SR), np.float32)
        for k in range(n):
            c = riss(0.18) * 0.4
            i = int(k * 0.08 * SR)
            y[i:i + len(c)] += c[: len(y) - i]
        return y

    def knack():
        # Zigarette bricht: trockener Knack mit kurzem Krümeln
        y = klick() * 1.2
        r = riss(0.2) * 0.3
        out = np.zeros(int(0.3 * SR), np.float32)
        out[: len(y)] += y
        out[int(0.02 * SR): int(0.02 * SR) + len(r)] += r
        return out

    def fahrt(dur=4.0):
        # Fahrtwind im Auto: leises, ungleichmäßiges Rauschen, kommt und geht weich
        n = int(dur * SR)
        x = rng.standard_normal(n).astype(np.float32)
        x = onepole(x, 1500) - onepole(x, 350)
        t_ = np.arange(n) / SR
        e = np.minimum(1, t_ / 0.7) * np.minimum(1, (dur - t_) / 0.35) * (1 + 0.18 * np.sin(2 * pi * 0.9 * t_) + 0.1 * np.sin(2 * pi * 2.3 * t_))
        return (x * e / (np.abs(x).max() + 1e-6)).astype(np.float32)

    def hupe(dur=0.34):
        # Autohupe: zwei Töne in großer Terz, trocken
        t_ = np.arange(int(dur * SR)) / SR
        y = sum(np.tanh(2.2 * np.sin(2 * pi * f * t_)) for f in (415, 523)) * 0.4
        return onepole((y * np.minimum(1, t_ / 0.008) * np.minimum(1, (dur - t_) / 0.05)).astype(np.float32), 3200)

    def autotuer():
        # Autotür fällt zu: satter Schlag, dahinter das Schloss
        t_ = np.arange(int(0.4 * SR)) / SR
        y = onepole((rng.standard_normal(len(t_)) * np.exp(-t_ * 26)).astype(np.float32), 900) * 2.4 + 0.5 * np.sin(2 * pi * np.cumsum(170 + 90 * np.exp(-t_ * 30)) / SR) * np.exp(-t_ * 16)
        k = klick()
        y[int(0.035 * SR): int(0.035 * SR) + len(k)] += k * 0.5
        return y.astype(np.float32)

    def herzton():
        return (tone(1046, 0.11, 14) * np.minimum(1, np.arange(int(0.11 * SR)) / (0.004 * SR))[: len(tone(1046, 0.11, 14))]).astype(np.float32)

    # ---------- Paket 37: Porzellan, Holz, Müllbeutel (Cutter, 23.12.2026), eigene Klangsynthese ----------
    # Teiltöne einer freien runden Platte sind unharmonisch. Hohe klingen schneller aus, gestapelte Teller dämpfen sich gegenseitig.
    PORZ = [(1.0, 1.0, 1.0), (1.73, 0.75, 1.15), (2.33, 0.62, 1.35), (3.27, 0.42, 1.7), (3.91, 0.34, 2.0), (4.72, 0.22, 2.5)]

    def scherbe(f0, aus=0.3, hart=1.0, dauer=None, r=None):
        # ein Teller wird angeschlagen. aus = Sekunden bis -60 dB beim Grundton
        r = r or rng
        n = int((dauer or aus) * SR)
        x = np.arange(n) / SR
        y = np.zeros(n)
        for k, (v, a, d) in enumerate(PORZ):
            f = f0 * v * (1 + 0.012 * (r.random() - 0.5))
            if f > 9200:
                continue
            # zwei dicht benachbarte Töne je Teilton: kein Teller ist ganz rund, das gibt das typische Schwirren
            y += a * hart ** k * np.exp(-x * 6.9 * d / aus) * (np.sin(2 * pi * f * x + r.random() * 6) + 0.6 * np.sin(2 * pi * f * 1.006 * x + r.random() * 6))
        rausch = r.standard_normal(n) * np.exp(-x * 700)
        rausch = rausch - onepole(rausch.astype(np.float32), 2500)
        y = (y + 1.5 * rausch) * np.minimum(1, x / 0.0004) * np.minimum(1, (n / SR - x) / 0.01)
        return (y / (np.abs(y).max() + 1e-9)).astype(np.float32)

    def teller(var=0, nach=2, holz_=0.5, aus=0.26):
        # Knall auf den Stapel: drei Teller schlagen im Abstand weniger Millisekunden an, darunter kurz die Theke, danach klappert es nach
        r = np.random.default_rng(370 + var)
        f = [(1740, 2130, 2790), (1590, 2310, 2520), (1860, 2040, 3010)][var % 3]
        y = np.zeros(int(0.62 * SR), np.float32)

        def leg(at, x, g):
            i = int(at * SR)
            m = min(len(x), len(y) - i)
            y[i:i + m] += g * x[:m]
        for k, (at, g) in enumerate([(0.0, 1.0), (0.005 + 0.003 * var, 0.7), (0.013 + 0.004 * r.random(), 0.45)]):
            leg(at, scherbe(f[k], aus * (1 - 0.15 * k), 0.95, r=r), g)
        x = np.arange(int(0.14 * SR)) / SR
        h = np.sin(2 * pi * np.cumsum(235 + 90 * np.exp(-x * 70)) / SR) * np.exp(-x * 42) + 0.5 * np.sin(2 * pi * 520 * x) * np.exp(-x * 70)
        h = h + 1.4 * onepole((r.standard_normal(len(x)) * np.exp(-x * 90)).astype(np.float32), 1100)
        leg(0, (h * np.minimum(1, x / 0.001)).astype(np.float32), holz_)
        at, g = 0.15 + 0.02 * var, 0.42
        for k in range(nach):  # die hüpfenden Teller landen: leiser, dichter, heller
            leg(at, scherbe(f[k % 3] * (1.12 + 0.07 * k), 0.13, 0.8, r=r), g)
            leg(at + 0.012, scherbe(f[(k + 1) % 3] * 1.05, 0.1, 0.7, r=r), g * 0.5)
            at += 0.085 * 0.72 ** k
            g *= 0.62
        return y / np.abs(y).max()

    def kreisel(dur=0.76):
        # der oberste Teller eiert aus: Takt wie im Bild (TellerStapelG), wird schneller und leiser
        r = np.random.default_rng(377)
        y = np.zeros(int((dur + 0.12) * SR), np.float32)
        for n_ in range(12):
            z = (n_ + 0.5) / 2  # 1,6 k + 4,2 k^2 = z
            k = (-1.6 + (1.6 ** 2 + 4 * 4.2 * z) ** 0.5) / (2 * 4.2)
            if k >= 0.97:
                break
            c = scherbe(1980 + 60 * (n_ % 2), 0.09, 0.7, r=r)
            i = int(k * dur * SR)
            y[i:i + len(c)] += c[: len(y) - i] * (1 - k) ** 0.9
        return y / np.abs(y).max()

    def klang(f0=1760, aus=0.4):
        # ein einzelner Teller klingt leise nach
        y = scherbe(f0, aus, 0.55, r=np.random.default_rng(379))
        return onepole(y, 6000)

    def schleif(dur=0.42):
        # Porzellan schleift über Holz
        n = int(dur * SR)
        x = np.arange(n) / SR
        y = rng.standard_normal(n).astype(np.float32)
        y = onepole(y, 4200) - onepole(y, 1100)
        y = y * (0.65 + 0.35 * np.sin(2 * pi * 41 * x + 3 * np.sin(2 * pi * 5 * x))) + 0.1 * np.sin(2 * pi * 1930 * x) * y
        return (y * np.sin(np.linspace(0, pi, n)) ** 1.1 / (np.abs(y).max() + 1e-6)).astype(np.float32)

    def holz(f0=310, dumpf=0.0):
        # Brett trifft Holz: kurzer Schlag mit zwei Teiltönen
        x = np.arange(int(0.2 * SR)) / SR
        y = np.sin(2 * pi * np.cumsum(f0 * (1 + 0.25 * np.exp(-x * 90))) / SR) * np.exp(-x * 34) + 0.55 * (1 - 0.6 * dumpf) * np.sin(2 * pi * f0 * 2.31 * x) * np.exp(-x * 58)
        y = y + 1.6 * onepole((rng.standard_normal(len(x)) * np.exp(-x * 120)).astype(np.float32), 2400 - 1500 * dumpf)
        return (y * np.minimum(1, x / 0.0008) / np.abs(y).max()).astype(np.float32)

    def strichliste(n=7, dt=0.105):
        # sieben kurze Stiftstriche auf Fliesen
        y = np.zeros(int((n * dt + 0.1) * SR), np.float32)
        for k in range(n):
            m = int((0.075 if k != 4 else 0.095) * SR)
            c = rng.standard_normal(m).astype(np.float32)
            c = (onepole(c, 5200) - onepole(c, 1500)) * np.sin(np.linspace(0, pi, m)) ** 0.7
            i = int(k * dt * SR)
            y[i:i + m] += c / np.abs(c).max() * (0.85 + 0.15 * rng.random())
        return y

    def kante(dur=0.62):
        # die Kante läuft durch die Figur: ein Strich auf Papier, gleichmäßig, am Ende weg
        n = int(dur * SR)
        y = rng.standard_normal(n).astype(np.float32)
        y = onepole(y, 5000) - onepole(y, 1600)
        e = np.minimum(1, np.arange(n) / (0.05 * SR)) * np.linspace(1, 0, n) ** 0.7
        return (y * e * (0.75 + 0.25 * np.sin(2 * pi * 23 * np.arange(n) / SR)) / np.abs(y).max()).astype(np.float32)

    def rascheln(dur=0.4):
        # Müllbeutel: viele kleine Knicke in dünner Folie, dicht beim Anheben, danach vereinzelt
        n = int(dur * SR)
        y = np.zeros(n, np.float32)
        r = np.random.default_rng(383)
        for _ in range(95):
            i = int(min(0.97, r.random() ** 1.5) * n)
            m = int((0.003 + 0.011 * r.random()) * SR)
            c = r.standard_normal(m) * np.exp(-np.linspace(0, 5, m))
            c = onepole(c.astype(np.float32), 3000 + 5000 * r.random())
            c = c - onepole(c, 900)
            m = min(m, n - i)
            y[i:i + m] += (c[:m] / (np.abs(c).max() + 1e-6)) * (0.25 + 0.75 * r.random() ** 2)
        return y / np.abs(y).max()

    # ---------- Paket 39: Schlüssel, Auto, Schnee (Cutter, 24.12.2026), eigene Klangsynthese ----------
    def leg(y, at, x, g=1.0):
        i = int(at * SR)
        m = min(len(x), len(y) - i)
        if m > 0:
            y[i:i + m] += g * x[:m]
        return y

    def metall(f0=2600, aus=0.16, r=None):
        # ein kleiner Stab aus Stahl (Schlüsselbart, Gabelzinke): unharmonische Teiltöne, hohe klingen kürzer
        r = r or rng
        x = np.arange(int(aus * SR)) / SR
        y = np.zeros(len(x))
        for v, a, d in [(1.0, 1.0, 1.0), (1.47, 0.7, 1.2), (2.09, 0.55, 1.5), (2.76, 0.4, 1.9), (3.42, 0.22, 2.4)]:
            f = f0 * v * (1 + 0.03 * (r.random() - 0.5))
            if f < 11000:
                y += a * np.exp(-x * 6.9 * d / aus) * np.sin(2 * pi * f * x + r.random() * 6)
        y = y * np.minimum(1, x / 0.0004) * np.minimum(1, (aus - x) / 0.008)
        return (y / (np.abs(y).max() + 1e-9)).astype(np.float32)

    def schluessel(art='holz', var=0):
        # holz: fällt auf den Tisch, Bart zuerst, dann Bund und Anhänger. haken: pendelt am Haken aus. hand: gedämpft in der Handfläche. schloss: gleitet ein, rastet
        r = np.random.default_rng(380 + var)
        T = {'holz': [(0, 1), (0.034, .62), (0.071, .4), (0.112, .26), (0.15, .14)], 'haken': [(0, .9), (0.06, .55), (0.17, .6), (0.3, .36), (0.45, .24), (0.62, .13)],
             'hand': [(0, .8), (0.022, .6), (0.05, .35)], 'schloss': [(0, .3), (0.018, .35), (0.036, .4), (0.056, .5), (0.09, 1)]}[art]
        kl = {'holz': 0.15, 'haken': 0.22, 'hand': 0.06, 'schloss': 0.04}[art]
        y = np.zeros(int((T[-1][0] + kl + 0.05) * SR), np.float32)
        for k, (at, g) in enumerate(T):
            leg(y, at, metall((2350, 3100, 2700, 3650, 2900, 3300)[(k + var) % 6], kl, r), g * (0.55 if art == 'holz' else 1))
        if art == 'holz':
            leg(y, 0, holz(285), 0.9)
            leg(y, 0.034, holz(420), 0.3)
        if art == 'hand':
            x = np.arange(int(0.09 * SR)) / SR
            leg(y, 0, onepole((r.standard_normal(len(x)) * np.exp(-x * 60)).astype(np.float32), 1300) * 3.2)
        return y / np.abs(y).max()

    def plakette():
        # Pappe knallt auf Papier: harter Schlag, 20 ms später die Kante
        x = np.arange(int(0.24 * SR)) / SR
        s = onepole((rng.standard_normal(len(x)) * np.exp(-x * 48)).astype(np.float32), 3200)
        y = s / np.abs(s).max() + 0.9 * np.sin(2 * pi * np.cumsum(215 + 170 * np.exp(-x * 60)) / SR) * np.exp(-x * 24)
        y = leg(y.astype(np.float32), 0.02, klick(), 0.4)
        return y / np.abs(y).max()

    def verriegeln():
        # Zentralverriegelung von draußen: zweimal dumpfes Klacken, je zwei Anschläge
        y = np.zeros(int(0.32 * SR), np.float32)
        for at in (0.0, 0.18):
            leg(y, at, holz(640, 0.4), 0.8)
            leg(y, at + 0.022, holz(480, 0.7), 0.5)
        y = onepole(y, 2200)[: int(0.3 * SR)]
        return y / np.abs(y).max()

    def doppelteller():
        # zwei Teller setzen im selben Abtastwert auf: ein Klang aus zwei Tellern
        r = np.random.default_rng(381)
        y = scherbe(1740, 0.3, 0.8, r=r) + 0.9 * scherbe(2160, 0.3, 0.8, dauer=0.3, r=r)
        return leg(y, 0, holz(255), 1.0) / 2.2

    def schuessel(k=0):
        # volle Schüssel landet auf dem Tuch, jede einen Schritt höher (Dur-Tonleiter)
        f = 760 * 2 ** ((0, 2, 4, 5, 7)[k] / 12)
        y = scherbe(f, 0.24, 0.6, dauer=0.166, r=np.random.default_rng(384 + k)) * 0.7
        return leg(y, 0, holz(230 + 12 * k, 0.6), 0.7)

    def gabel():
        y = metall(3350, 0.32, np.random.default_rng(390)) * 0.8
        return leg(y, 0, holz(600, 0.5), 0.35)

    def knarren(dur=1.1):
        # Holz knarrt: Haften und Rutschen gibt einen ungleichmäßigen Impulszug, Bretter klingen bei vier Tönen mit
        n = int(dur * SR)
        u = np.linspace(0, 1, n)
        rate = 26 + 48 * np.sin(pi * u) ** 1.3 + 9 * np.sin(2 * pi * 2.3 * u * dur)
        ph = np.cumsum(rate) / SR
        i = np.where(np.diff(np.floor(ph)) > 0)[0]
        z = np.zeros(n, np.float32)
        r = np.random.default_rng(391)
        z[np.clip(i + (r.standard_normal(len(i)) * 0.0022 * SR).astype(int), 0, n - 1)] = 0.6 + 0.4 * r.random(len(i))
        y = np.zeros(n)
        for f, g, q in [(395, 1.0, 70), (760, 0.8, 95), (1310, 0.55, 130), (2150, 0.3, 190)]:
            k = 2 * np.exp(-q / SR) * np.cos(2 * pi * f / SR)
            c = lfilter([1], [1, -k, np.exp(-2 * q / SR)], z)
            y += g * c / np.abs(c).max()
        e = np.minimum(1, u / 0.12) * np.minimum(1, (1 - u) / 0.18) * (0.75 + 0.25 * np.sin(2 * pi * 1.7 * u * dur + 1))
        return (y * e / np.abs(y).max()).astype(np.float32)

    def kloss(var=0):
        # Kloß in Soße: weich, kurz, feucht
        x = np.arange(int(0.16 * SR)) / SR
        y = np.sin(2 * pi * np.cumsum(190 + 25 * var + 130 * np.exp(-x * 45)) / SR) * np.exp(-x * 30)
        s = onepole((rng.standard_normal(len(x)) * np.exp(-x * 42)).astype(np.float32), 1500)
        y = (y + 0.9 * s / np.abs(s).max()) * np.minimum(1, x / 0.002)
        return (y / np.abs(y).max()).astype(np.float32)

    def motorton(f, hell):
        # Vierzylinder im Leerlauf: Zündfolge f (Verlauf in Hz) als Impulszug, dazu etwas Rauschen im selben Takt
        ph = np.cumsum(f) / SR
        p = np.exp(-(ph % 1) * 7) * (1 + 0.25 * np.sin(pi * np.floor(ph)))
        y = p - onepole(p.astype(np.float32), 90) + 0.35 * rng.standard_normal(len(f)) * p
        return onepole(y.astype(np.float32), hell)

    def zuendung(dur=0.62):
        # Anlasser dreht 0,3 s, dann springt der Motor an
        n, a = int(dur * SR), int(0.3 * SR)
        x = np.arange(n) / SR
        y = np.zeros(n, np.float32)
        s = np.sign(np.sin(2 * pi * 310 * x[:a])) * 0.3 + np.sin(2 * pi * 620 * x[:a]) * 0.3 + 0.4 * rng.standard_normal(a)
        y[:a] = onepole((s * (0.55 + 0.45 * np.sin(2 * pi * 13 * x[:a]))).astype(np.float32), 1800) * np.minimum(1, x[:a] / 0.01)
        m = motorton(38 + 60 * np.exp(-((x[: n - a] - 0.09) / 0.09) ** 2), 1500)
        y[a:] = m / np.abs(m).max() * np.minimum(1, x[: n - a] / 0.02) * np.minimum(1, (x[n - a - 1] - x[: n - a]) / 0.12)
        return y / np.abs(y).max()

    def motor(dur=2.0, weg=0.5):
        # laufender Motor als Grund, blendet kurz ein; weg = Sekunden bis er am Ende verschwunden ist
        x = np.arange(int(dur * SR)) / SR
        y = motorton(34 + 5 * np.minimum(1, x / 1.2) + 0.6 * np.sin(2 * pi * 1.1 * x), 700)
        return (y / np.abs(y).max() * np.minimum(1, x / 0.15) * np.minimum(1, (dur - x) / weg)).astype(np.float32)

    def motor_aus(dur=0.26):
        # Zündung aus: die Folge wird langsamer und bleibt stehen
        x = np.arange(int(dur * SR)) / SR
        y = motorton(38 * (1 - x / dur) ** 0.6 + 6, 1100)
        return (y / np.abs(y).max() * (1 - x / dur) ** 0.8 * np.minimum(1, x / 0.01)).astype(np.float32)

    def reifen(dur=5.0, licht=(), weg=0.3):
        # Reifen auf Schnee, von drinnen gehört: dumpfes Rauschen mit feinem Knirschen. licht = Sekunden, an denen eine Laterne vorbeizieht (kaum hörbares Atmen)
        n = int(dur * SR)
        x = np.arange(n) / SR
        y = rng.standard_normal(n).astype(np.float32)
        y = onepole(onepole(y, 900), 1400)
        y = y / np.abs(y).max()
        z = (rng.random(n) < 90 / SR) * rng.random(n)
        z = onepole(z.astype(np.float32), 1600)
        e = np.minimum(1, x / 0.6) * np.minimum(1, (dur - x) / weg)
        for a in licht:
            e = e * (1 + 0.35 * np.exp(-((x - a) / 0.13) ** 2))
        y = (y + 0.35 * z / np.abs(z).max()) * e
        return (y / np.abs(y).max()).astype(np.float32)

    def wind(dur=6.0, weg=0.4, auf=0.0):
        # Winterwind: Rauschen, dessen Tonhöhe langsam wandert. weg = 0,008 reißt an der Türschwelle ab, auf = Anstieg zum Ende
        n = int(dur * SR)
        x = np.arange(n) / SR
        z = rng.standard_normal(n).astype(np.float32)
        a_, b_ = onepole(z, 900) - onepole(z, 420), onepole(z, 1700) - onepole(z, 800)
        w = 0.5 + 0.5 * np.sin(2 * pi * 0.31 * x + 0.8)
        y = a_ * (1 - w) + b_ * w * 0.9
        e = np.minimum(1, x / 0.7) * np.minimum(1, (dur - x) / weg) * (0.7 + 0.3 * np.sin(2 * pi * 0.47 * x)) * (1 + auf * (x / dur) ** 3)
        y = y * e
        return (y / np.abs(y).max()).astype(np.float32)

    def blinker(tief=0):
        # Blinkerrelais: zwei trockene Kontakte dicht hintereinander, rechts tiefer
        f = 1250 if not tief else 830
        x = np.arange(int(0.07 * SR)) / SR
        c = (np.sin(2 * pi * f * x) + 0.5 * np.sin(2 * pi * f * 2.4 * x)) * np.exp(-x * 110)
        y = np.zeros(int(0.12 * SR), np.float32)
        leg(y, 0, c.astype(np.float32))
        leg(y, 0, klick(), 0.4)
        leg(y, 0.016, c.astype(np.float32), 0.45)
        return y / np.abs(y).max()

    def wende(dur=1.0):
        # Reifen drehen auf Schnee: Knirschen in vielen kleinen Brüchen, am dichtesten in der Mitte
        n = int(dur * SR)
        u = np.linspace(0, 1, n)
        z = rng.standard_normal(n).astype(np.float32)
        y = (onepole(z, 3600) - onepole(z, 500))
        k = onepole((rng.random(n) < 260 / SR).astype(np.float32), 60)
        y = y * (0.35 + k / k.max()) * np.sin(pi * u ** 0.8) ** 1.2
        return (y / np.abs(y).max()).astype(np.float32)

    def stoff(dur=0.45):
        # Strickjacke oder Ärmel streift vorbei
        n = int(dur * SR)
        u = np.linspace(0, 1, n)
        z = rng.standard_normal(n).astype(np.float32)
        y = (onepole(z, 2600) - onepole(z, 450)) * np.sin(pi * u) ** 1.3 * (0.8 + 0.2 * np.sin(2 * pi * 17 * u * dur))
        return (y / np.abs(y).max()).astype(np.float32)

    # ---------- Paket 39: Sticker und Handy (24.12.2026), eigene Klangsynthese ----------
    def vibrieren(dur=0.34):
        # Handy brummt: 178 Hz mit harten Obertönen, leichtes Klappern
        x = np.arange(int(dur * SR)) / SR
        y = sum(a * np.sign(np.sin(2 * pi * 178 * k * x)) for k, a in [(1, 0.5), (2, 0.35), (5, 0.16)]) * (0.75 + 0.25 * np.sin(2 * pi * 29 * x))
        y = onepole(y.astype(np.float32), 1900) * np.minimum(1, x / 0.012) * np.minimum(1, (dur - x) / 0.03)
        return (y / np.abs(y).max()).astype(np.float32)

    def klatscher(var=0):
        # Sticker klatscht auf: kurzer Papierschlag, darunter ein dumpfer Tupfer
        x = np.arange(int(0.11 * SR)) / SR
        z = rng.standard_normal(len(x)).astype(np.float32)
        y = (onepole(z, 5200) - onepole(z, 700)) * np.exp(-x * 75) * 1.3 + 0.9 * np.sin(2 * pi * (250 + 26 * var) * x) * np.exp(-x * 44)
        return (y / np.abs(y).max()).astype(np.float32)

    def abziehen(dur=0.3):
        # Folie löst sich: Rauschen, das heller wird, mit kleinen Rissen
        n = int(dur * SR); u = np.linspace(0, 1, n)
        z = rng.standard_normal(n).astype(np.float32)
        y = (onepole(z, 7000) - onepole(z, 1500)) * (0.25 + 0.75 * u) * (0.55 + 0.45 * np.sign(np.sin(2 * pi * (40 + 70 * u) * u * dur * 3))) * np.minimum(1, (1 - u) / 0.06)
        return (y / np.abs(y).max()).astype(np.float32)

    # ---------- Paket 40: Dusche, Kiefer, Glas ----------
    def dusche(dur=3.0, auf=0.25, weg=0.3, dumpf=1500):
        # Wasser hinter der Tür: breites Rauschen, oben gedämpft, mit einzelnen Tropfen
        n = int(dur * SR); x = np.arange(n) / SR
        z = rng.standard_normal(n).astype(np.float32)
        y = onepole(z, dumpf) - onepole(z, 320)
        k = onepole((rng.random(n) > 0.9993).astype(np.float32) * rng.random(n).astype(np.float32) * 40, 3800)
        y = (y + 0.5 * k) * (1 + 0.12 * np.sin(2 * pi * 1.7 * x) + 0.08 * np.sin(2 * pi * 4.3 * x))
        y = y * np.minimum(1, x / auf) * np.minimum(1, (dur - x) / weg)
        return (y / np.abs(y).max()).astype(np.float32)

    def tropfen(f0=900):
        x = np.arange(int(0.13 * SR)) / SR
        y = np.sin(2 * pi * np.cumsum(f0 * (1 + 0.9 * np.minimum(1, x / 0.05))) / SR) * np.exp(-x * 38) * np.minimum(1, x / 0.002)
        return y.astype(np.float32)

    # ---------- Paket 40: Flüssiges (02.01.2027), eigene Klangsynthese ----------
    def _band(n, lo, hi, seed=1):
        # Rauschen im Frequenzband lo bis hi
        q = np.fft.rfft(np.random.default_rng(seed).standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
        q *= np.exp(-0.5 * (np.log2(np.maximum(f, 1) / np.sqrt(lo * hi)) / (0.5 * np.log2(hi / lo))) ** 2)
        y = np.fft.irfft(q, n); return y / (np.abs(y).max() + 1e-9)

    def _blasen(n, je_s, lo, hi, seed=2, dicke=0.03):
        # viele kleine Tropfen mit steigender Tonhöhe
        r = np.random.default_rng(seed); y = np.zeros(n + SR // 4)
        for _ in range(int(je_s * n / SR)):
            m = int(r.uniform(.5, 1.5) * dicke * SR); x = np.arange(m) / SR; f = np.exp(r.uniform(np.log(lo), np.log(hi))); k = int(r.uniform(0, n)); y[k:k + m] += r.uniform(.2, 1) * np.sin(2 * pi * f * (x + 6 * x * x)) * np.exp(-x * 4 / (m / SR)) * np.minimum(1, x / .001)
        return y[:n] / (np.abs(y).max() + 1e-9)

    def plaetschern(dur=1.0, tief=1.0, seed=3):
        # Strahl auf Stein oder in Wasser: Rauschen mit dichten Tropfen
        n = int(dur * SR); x = np.arange(n) / SR; e = np.minimum(1, x / .06) * np.minimum(1, (dur - x) / .12)
        return ((.35 * _band(n, 900 * tief, 5200 * tief, seed) * (1 + .3 * np.sin(2 * pi * 9 * x)) + _blasen(n, 130, 500 * tief, 2600 * tief, seed + 1)) * e).astype(np.float32)

    def wischen(dur=0.3, auf=1, seed=5):
        # nasser Mopp über Fliesen: Rauschen, dessen Höhe mit dem Zug wandert, dazu leises Quatschen
        n = int(dur * SR); x = np.arange(n) / SR; u = x / dur; h = _band(n, 1800, 7000, seed); t_ = _band(n, 400, 1600, seed + 1); v = u if auf > 0 else 1 - u
        return ((h * v + t_ * (1 - v) + .5 * _blasen(n, 90, 300, 1100, seed + 2)) * np.sin(pi * u) ** .7).astype(np.float32)

    def spuelung(dur=1.1, seed=7):
        # Toilette: Schwall, der tiefer wird, dann gurgelt der Abfluss
        n = int(dur * SR); x = np.arange(n) / SR; u = x / dur; y = _band(n, 700, 4500, seed) * (1 - u) ** 1.2 + _band(n, 120, 900, seed + 1) * np.sin(pi * np.minimum(1, u * 1.15)); gl = .5 + .5 * np.sin(2 * pi * np.cumsum(9 + 12 * u) / SR)
        return ((y * (1 - .6 * u * gl) + .9 * _blasen(n, 60, 150, 600, seed + 2, .07) * u) * np.minimum(1, x / .05) * np.minimum(1, (dur - x) / .2)).astype(np.float32)

    def schwall(dur=0.7, seed=9):
        # dicke Flüssigkeit klatscht hoch, comichaft
        n = int(dur * SR); x = np.arange(n) / SR; u = x / dur
        return ((_band(n, 250, 1800, seed) * np.sin(pi * u) ** .6 + 1.1 * _blasen(n, 55, 110, 480, seed + 1, .09) + .6 * np.sin(2 * pi * np.cumsum(70 + 130 * u) / SR) * np.sin(pi * u)) * np.minimum(1, x / .02) * np.minimum(1, (dur - x) / .1)).astype(np.float32)

    def biss():
        # Zähne schnappen zu: hartes Klacken, zwei Schläge kurz nacheinander
        y = np.zeros(int(0.3 * SR), np.float32)
        for at, g, f in ((0, 1.0, 420), (0.018, 0.7, 610)):
            leg(y, at, holz(f), g)
        x = np.arange(len(y)) / SR
        return (y + 0.5 * np.sin(2 * pi * np.cumsum(190 + 160 * np.exp(-x * 50)) / SR) * np.exp(-x * 20)).astype(np.float32)

    def glas(f=1500):
        # Fingerkuppe auf Glas, darunter der Ton der Taste
        x = np.arange(int(0.12 * SR)) / SR
        y = np.sin(2 * pi * f * x) * np.exp(-x * 55) * 0.6 + np.sin(2 * pi * 330 * x) * np.exp(-x * 60) * 0.8 + rng.standard_normal(len(x)) * np.exp(-x * 500) * 0.4
        return onepole((y * np.minimum(1, x / 0.001)).astype(np.float32), 5500)

    def schloss():
        y = np.zeros(int(0.3 * SR), np.float32)
        leg(y, 0, glas(2100), 0.7); leg(y, 0.07, klick(), 1.0); leg(y, 0.1, tone(1760, 0.16, 26), 0.45)
        return y

    def pfiff():
        # Hinterherpfeifen: ein Ton steigt, Pause, der zweite steigt und fällt. Reiner Ton mit etwas Atem (Paket 44)
        def zug_(dur, fs):
            x = np.arange(int(dur * SR)) / SR
            f = np.interp(x / dur, np.linspace(0, 1, len(fs)), fs) * (1 + 0.004 * np.sin(2 * pi * 31 * x))
            ph = 2 * pi * np.cumsum(f) / SR
            h = np.minimum(1, x / 0.03) * np.minimum(1, (dur - x) / 0.06)
            r = rng.standard_normal(len(x)) * 0.05
            return ((np.sin(ph) + 0.07 * np.sin(2 * ph) + r) * h).astype(np.float32)
        return np.concatenate([zug_(0.27, [1050, 1300, 1950, 2250]), np.zeros(int(0.07 * SR), np.float32), zug_(0.46, [1150, 1750, 1900, 1500, 1050, 850])])

    # Unter dem Video liegt SYNTHTOPIA (Nutzer, 18.12.2026): kein Raum, keine Bässe, nur trockene Akzente.
    # Geräuschliste aus sfx.json (Cutter, 19.12.2026): nie zwei gleichzeitig, Stille am Höhepunkt.
    liste = json.load(open(f"{OUT}/sfx.json", encoding="utf-8")) if os.path.exists(f"{OUT}/sfx.json") else {"sfx": []}  # vor dem Cutter: nur Stimme
    if liste.get("echt"):  # echte Aufnahmen aus public/geraeusche (25.12.2026)
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import ton_echt
        if os.environ.get("NUR_STIMME"):
            np.save(os.environ["NUR_STIMME"], voice)
        ton_echt.mischen(voice, liste, locals(), OUT, f"{OUT}/../geraeusche")
    else:
        belegt, solo = [], {}
        f0_ = int(0.05 * SR)
        eff = lambda q: np.sqrt(np.convolve(q.astype(np.float64) ** 2, np.ones(f0_) / f0_, mode="same"))
        v0_ = eff(voice)
        ref0 = np.sqrt(np.mean(v0_[v0_ > 0.1 * v0_.max()] ** 2))
        for e in liste["sfx"]:
            x = locals()[e["synth"]](**e.get("args", {}))
            q_ = eff(np.concatenate([np.zeros(f0_), (x - onepole(x, 150)) * 0.36, np.zeros(f0_)]))
            e["gain"] = float(ref0 * 10 ** (e["ziel"] / 20) / (np.percentile(q_, 90) if e.get("bett") else q_.max()))  # Lautstärke folgt dem Zielpegel
            laut = np.where(np.abs(x) > 0.01 * (np.abs(x).max() + 1e-9))[0]
            lo, hi_ = e["t"], e["t"] + (laut[-1] + 1 if len(laut) else len(x)) / SR
            for a_, b_, n_ in ([] if e.get("bett") else belegt):
                if lo < b_ - 0.01 and a_ < hi_ - 0.01:
                    print(f"WARNUNG: {e['was']} ({lo:.2f}) überlappt {n_} ({a_:.2f} bis {b_:.2f})")
            if liste.get("stille") and lo < liste["stille"][1] and hi_ > liste["stille"][0]:
                print(f"WARNUNG: {e['was']} liegt in der Stille")
            if not e.get("bett"):  # leiser Grund (Fahrtwind) darf unter Akzenten liegen
                belegt.append((lo, hi_, e["was"]))
            else:
                solo[e["was"]] = x * e["gain"]
            add(e["t"], x, e["gain"])
        sfx = sfx - onepole(sfx, 150)  # nichts unter 150 Hz, der Synth-Bass gehört dem Song

        if os.environ.get("NUR_STIMME"):
            np.save(os.environ["NUR_STIMME"], voice)
        mix = voice + sfx * 0.36
        mix /= max(1e-6, np.abs(mix).max())
        mix *= 0.93
        # Lautheit in zwei Schritten: loudnorm regelt, danach wird gemessen und genau auf -14 LUFS gestellt (Spitze höchstens -1,2 dB)
        roh = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-14:TP=-1.0:LRA=9",
                              "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], input=mix.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
        aus = np.frombuffer(roh, np.float32).copy()

        def messen(x):
            m = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"],
                               input=x.tobytes(), capture_output=True).stderr.decode().split("Summary:")[1]
            return float(re.search(r"I:\s+(-?[\d.]+)", m).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+)", m).group(1))
        for _ in range(3):
            laut, spitze = messen(aus)
            hub = min(-14.0 - laut, -1.2 - spitze)
            if abs(hub) < 0.05:
                break
            aus *= 10 ** (hub / 20)
        print("Lautheit, True Peak:", *messen(aus))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", f"{OUT}/mix.wav"], input=aus.tobytes(), check=True)

        # Pegelliste: lautestes 50-ms-Fenster jedes Geräuschs gegen den Pegel der Stimme (Effektivwert, Pausen ausgenommen)
        fen = int(0.05 * SR)
        pegel = lambda x: np.sqrt(np.convolve(x.astype(np.float64) ** 2, np.ones(fen) / fen, mode="same"))
        vp = pegel(voice)
        ref = np.sqrt(np.mean(vp[vp > 0.1 * vp.max()] ** 2))
        sp = pegel(sfx * 0.36)
        for e in liste["sfx"]:
            i0 = int(e["t"] * SR)
            i1 = i0 + int((0.4 if not e.get("bett") else 0.6) * SR)
            if e["was"] in solo:  # leiser Grund: allein messen, sonst zählt der Akzent darüber mit. Wert, den er zu 90 % der Zeit nicht übersteigt
                x = solo[e["was"]]
                print(f"PEGEL {round(e['t'] * 30):5d} {20 * np.log10(np.percentile(pegel((x - onepole(x, 150)) * 0.36), 90) / ref + 1e-9):6.1f} dB  {e['was']}")
                continue
            naechst = [int(q["t"] * SR) for q in liste["sfx"] if not q.get("bett") and q["t"] > e["t"] + 0.01]
            i1 = min([i1] + naechst)
            print(f"PEGEL {round(e['t'] * 30):5d} {20 * np.log10(sp[i0:max(i1, i0 + 10)].max() / ref + 1e-9):6.1f} dB  {e['was']}")


json.dump({"duration": round(total, 3), "platzhalter": voice is None, "words": words, "segs": segs,
           "ev": {k: round(v, 3) for k, v in ev.items()}},
          open(f"{OUT}/timeline.json", "w"), ensure_ascii=False, indent=1)
print("Dauer", round(total, 2))
for i, s in enumerate(segs):
    print(f'{i:2} {s["start"]:6.2f} {s["end"]:6.2f} {s["art"]:12} {s["text"]}')
