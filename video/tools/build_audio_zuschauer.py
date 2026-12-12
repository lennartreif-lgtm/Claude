#!/usr/bin/env python3
"""Paket 25 "Zuschauer" (Verantwortungsdiffusion): Stimme + Effekte, ohne Musik
(der Nutzer legt "Dreamers" in TikTok darunter), Wortzeiten per Whisper.

Anders als bei den Chatterbox-Videos bleibt die Stimme am Stück: Qwen3-TTS spricht ganze Absätze
mit natürlichen Pausen, darum wird nichts mehr pro Zeile ausgeschnitten.

Aufruf (im Qwen-venv mit faster-whisper und scipy):
    HF_HUB_DISABLE_XET=1 python build_audio_zuschauer.py stimme.mp3 ../public/ep-zuschauer/sprechtext.txt ../public/ep-zuschauer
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
TEMPO = 1.07
LEAD_IN = 0.06   # Stimme setzt fast sofort ein: "Halt deine Fresse" in Sekunde 0
TAIL = 0.7       # Nachlauf für den Loop


def norm(w):
    w = w.lower().replace("ß", "ss").replace("ä", "ae").replace("ö", "oe").replace("ü", "ue")
    return re.sub(r"[^a-z0-9]", "", w)


raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-af", f"atempo={TEMPO}", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
voice = np.frombuffer(raw, np.float32).copy()
# Stille am Anfang auf LEAD_IN kürzen
lv = np.where(np.abs(voice) > 0.02 * np.abs(voice).max())[0]
voice = np.concatenate([np.zeros(int(LEAD_IN * SR), np.float32), voice[max(0, lv[0] - int(0.01 * SR)):]])
# Stille am Ende kürzen
lv = np.where(np.abs(voice) > 0.02 * np.abs(voice).max())[0]
voice = np.concatenate([voice[: lv[-1] + int(0.12 * SR)], np.zeros(int(TAIL * SR), np.float32)])
# Einstieg straffen: die Pause nach "Halt deine Fresse." (etwa 0,6 bis 2,2 s) auf 0,12 s kürzen
env = np.convolve(np.abs(voice), np.ones(int(0.02 * SR)) / int(0.02 * SR), mode="same")
quiet = env < 0.015 * np.abs(voice).max()
a0, a1 = int(0.6 * SR), int(2.2 * SR)
best, run, start = (0, 0), 0, a0
for i in range(a0, a1):
    if quiet[i]:
        if run == 0:
            start = i
        run += 1
        if run > best[1] - best[0]:
            best = (start, i + 1)
    else:
        run = 0
keep = int(0.12 * SR)
if best[1] - best[0] > keep:
    mid = (best[0] + best[1]) // 2
    cut0, cut1 = mid - (best[1] - best[0] - keep) // 2, mid + (best[1] - best[0] - keep + 1) // 2
    print("Pause im Einstieg gekürzt um", round((cut1 - cut0) / SR, 2), "s")
    voice = np.concatenate([voice[:cut0], voice[cut1:]])
N = len(voice)
total = N / SR

# ---------- Wortzeiten: Whisper hören, auf den Skripttext ausrichten ----------
lines = []
for l in open(TEXT, encoding="utf-8"):
    l = l.strip()
    if l:
        m = re.match(r"\[(\w+)\]\s*(.+)", l)
        art, s = (m.group(1), m.group(2)) if m else ("fakt", l)
        lines.append((art, s.split("||")[0].strip().replace("U-S-Studie", "US-Studie")))
script = [(w, li) for li, (_, s) in enumerate(lines) for w in s.split()]

from faster_whisper import WhisperModel
ohr = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
from scipy.signal import resample_poly
v16 = resample_poly(voice, 1, SR // 16000).astype(np.float32)
heard = [w for seg in ohr.transcribe(v16, language="de", word_timestamps=True)[0] for w in seg.words]
a = [norm(w) for w, _ in script]
from num2words import num2words


def wort(w):
    z = re.sub(r"[^0-9]", "", w)
    if z and len(z) == len(re.sub(r"[^0-9a-zA-Z]", "", w)):
        try:
            return num2words(int(z), lang="de", to="year" if len(z) == 4 else "cardinal")
        except Exception:
            return w
    return w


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

# ---------- Pausen straffen: jede Lücke zwischen Wörtern höchstens GAPMAX, vor der Auflösung eine Spannungspause ----------
GAPMAX = 0.26
SPANNUNG = {"einunddreissig": 0.95}
env2 = np.convolve(np.abs(voice), np.ones(int(0.01 * SR)) / int(0.01 * SR), mode="same")
ruhig = env2 < 0.02 * np.abs(voice).max()
schnitte = []  # (Position in Samples, entfernen > 0 / einfügen < 0)
for i in range(1, len(words)):
    a_, b_ = words[i - 1]["end"], words[i]["start"]
    soll = SPANNUNG.get(norm(words[i]["text"]), GAPMAX)
    gap = b_ - a_
    if gap > soll + 0.02:
        weg = int((gap - soll) * SR)
        mitte = int((a_ + b_) / 2 * SR)
        lo, hi = mitte - weg // 2, mitte + weg - weg // 2
        # nur stille Samples entfernen: Block verkleinern, bis er ganz ruhig ist
        while hi - lo > int(0.02 * SR) and not ruhig[lo:hi].all():
            lo += int(0.005 * SR)
            hi -= int(0.005 * SR)
        if hi - lo > int(0.02 * SR):
            schnitte.append((lo, hi - lo))
    elif gap < soll - 0.05 and norm(words[i]["text"]) in SPANNUNG:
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
N = len(voice)
total = N / SR
print("Pausen gestrafft, neue Dauer", round(total, 2))
segs = []
for li, (art, s) in enumerate(lines):
    ws = [w for w in words if w["line"] == li]
    segs.append({"art": art, "text": s, "start": ws[0]["start"], "end": ws[-1]["end"]})


def ev_of(key, line=None, last=False):
    hits = [w["start"] for w in words if norm(w["text"]).startswith(key) and (line is None or w["line"] == line)]
    if not hits:
        raise SystemExit(f"Ereignis {key} nicht gefunden")
    return hits[-1] if last else hits[0]


# ---------- Effekte (alles selbst erzeugt) ----------
rng = np.random.default_rng(25)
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


def boom(dur=1.2, f0=48):
    x = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * pi * np.cumsum(f0 + 120 * np.exp(-x * 18)) / SR) * np.exp(-x * 4.5)).astype(np.float32)


def whoosh(dur=0.5):
    n = int(dur * SR)
    x = rng.standard_normal(n).astype(np.float32)
    x = onepole(x, 4000) - onepole(x, 250)
    e = np.linspace(0, 1, n) ** 2.2
    e[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
    return (x * e / (np.abs(x).max() + 1e-6)).astype(np.float32)


def klick():
    n = int(0.09 * SR)
    x = np.arange(n) / SR
    a_ = rng.standard_normal(n) * np.exp(-x * 160)
    b2 = rng.standard_normal(n) * np.exp(-np.maximum(0, x - 0.045) * 220) * (x > 0.045)
    return (onepole(a_ + 0.7 * b2, 6000) * 1.6).astype(np.float32)


def zipper(dur=0.45):
    # Reißverschluss: schnelle, kurz gefilterte Klicks mit steigender Dichte
    n = int(dur * SR)
    y = np.zeros(n, np.float32)
    t = 0.0
    while t < dur - 0.01:
        i = int(t * SR)
        m = min(int(0.006 * SR), n - i)
        y[i:i + m] += rng.standard_normal(m).astype(np.float32) * np.exp(-np.arange(m) / SR * 900)
        t += 0.012 - 0.007 * (t / dur)
    return onepole(y, 7000) - onepole(y, 900)


def regen(dur):
    n = int(dur * SR)
    x = rng.standard_normal(n).astype(np.float32)
    x = onepole(x, 6000) - onepole(x, 1500)
    drops = (rng.random(n) > 0.9993).astype(np.float32) * 6
    d = onepole(drops * rng.standard_normal(n).astype(np.float32), 3000)
    e = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.3 * SR))
    return ((x * 0.25 + d) * e).astype(np.float32)


def scratch():
    # Plattenkratzer beim Aufgeben
    n = int(0.42 * SR)
    x = np.arange(n) / SR
    f = 900 * np.exp(-x * 5) + 120
    y = np.sign(np.sin(2 * pi * np.cumsum(f) / SR)) * 0.3 + rng.standard_normal(n) * 0.25
    return onepole((y * np.exp(-x * 4)).astype(np.float32), 3500)


def tick():
    n = int(0.05 * SR)
    x = np.arange(n) / SR
    return (np.sin(2 * pi * 2400 * x) * np.exp(-x * 120)).astype(np.float32)


def kick(f0=42):
    n = int(0.5 * SR)
    x = np.arange(n) / SR
    return (0.55 * np.sin(2 * pi * np.cumsum(f0 + 100 * np.exp(-x * 30)) / SR) * np.exp(-x * 7)).astype(np.float32)


def coin():
    n = int(0.35 * SR)
    x = np.arange(n) / SR
    return ((np.sin(2 * pi * 2093 * x) + 0.6 * np.sin(2 * pi * 3136 * x)) * np.exp(-x * 14)).astype(np.float32)


def piep(f=1000, dur=0.16):
    x = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * pi * f * x) * np.minimum(1, x / 0.005) * np.exp(-x * 12)).astype(np.float32)


def funkeln(dur=1.0):
    # aufsteigendes Glitzern aus kurzen hohen Tönen
    y = np.zeros(int(dur * SR), np.float32)
    for k in range(14):
        f = 1800 * 2 ** (k / 7 + rng.random() * 0.1)
        add_at = int(k / 14 * (dur - 0.25) * SR)
        x = np.arange(int(0.25 * SR)) / SR
        y[add_at:add_at + len(x)] += (np.sin(2 * pi * f * x) * np.exp(-x * 18) * 0.35).astype(np.float32)
    return y


def plopp():
    n = int(0.12 * SR)
    x = np.arange(n) / SR
    return (np.sin(2 * pi * np.cumsum(300 + 900 * np.exp(-x * 40)) / SR) * np.exp(-x * 30)).astype(np.float32)


def schritt():
    n = int(0.14 * SR)
    x = np.arange(n) / SR
    return onepole((rng.standard_normal(n) * np.exp(-x * 45) + np.sin(2 * pi * 90 * x) * np.exp(-x * 30)).astype(np.float32), 1800)


def klirr():
    x = np.arange(int(0.9 * SR)) / SR
    y = sum(a * np.sin(2 * pi * f * x) * np.exp(-x * d) for f, a, d in [(2637, 1, 5), (3951, 0.6, 7), (5274, 0.35, 9), (1760, 0.3, 4)])
    return (y * np.minimum(1, x / 0.002) * 0.5).astype(np.float32)


def glitch():
    n = int(0.22 * SR)
    x = rng.standard_normal(n) * (np.sign(np.sin(2 * pi * 37 * np.arange(n) / SR)) + 1) / 2
    return (x * np.exp(-np.arange(n) / SR * 6) * 0.6).astype(np.float32)



def rewind(dur=0.7):
    # Bandrücklauf: schnelles, fallendes Zirpen mit Rauschen
    n = int(dur * SR)
    x = np.arange(n) / SR
    f = 2600 * np.exp(-x * 2.2) + 300
    y = np.sign(np.sin(2 * pi * np.cumsum(f) / SR)) * 0.25 + rng.standard_normal(n) * 0.2
    y *= (0.6 + 0.4 * np.sign(np.sin(2 * pi * 23 * x)))
    return onepole((y * np.minimum(1, x / 0.03) * np.exp(-x * 1.5)).astype(np.float32), 5000)


def tapestop(dur=0.8):
    # Band bleibt stehen: Ton fällt in der Höhe und erstirbt
    n = int(dur * SR)
    x = np.arange(n) / SR
    f = 220 * (1 - x / dur) ** 2 + 20
    y = np.sin(2 * pi * np.cumsum(f) / SR) * 0.5 + np.sin(2 * pi * np.cumsum(f * 2.01) / SR) * 0.25
    return (y * (1 - x / dur)).astype(np.float32)


def zug(dur=1.1):
    # Zug fährt durch: Rauschen, das an- und abschwillt, mit tiefem Rumpeln und Doppler-Pfiff
    n = int(dur * SR)
    x = np.arange(n) / SR
    no = rng.standard_normal(n).astype(np.float32)
    body = onepole(no, 1200) - onepole(no, 80)
    e = np.exp(-((x - dur * 0.45) / (dur * 0.22)) ** 2)
    rum = np.sin(2 * pi * np.cumsum(55 + 8 * np.sin(2 * pi * 11 * x)) / SR)
    f = 880 * (1 + 0.06 * np.tanh((dur * 0.45 - x) * 8))
    pf = np.sin(2 * pi * np.cumsum(f) / SR) * 0.15
    y = (body / (np.abs(body).max() + 1e-6) + 0.4 * rum + pf) * e
    return y.astype(np.float32)


ev = {
    "fresse": ev_of("fresse", 0), "du1": ev_of("du", 1), "zuge": ev_of("zugeschaut", 1),
    "mehr": ev_of("mehr", 2), "laenger": ev_of("laenger", 2), "wartest": ev_of("wartest", 2),
    "kennst": ev_of("kennst", 3), "bahnsteig": ev_of("bahnsteig", 4), "boden": ev_of("boden", 4),
    "zwanzig": ev_of("zwanzig", 5), "vorbei": ev_of("vorbei", 5),
    "jeder": ev_of("jeder", 6), "kuemmert": ev_of("kuemmert", 6), "wer6": ev_of("wer", 6, last=True),
    "new": ev_of("new", 7), "jahr": ev_of("neunzehn", 7),
    "allein": ev_of("allein", 8), "kabine": ev_of("kabine", 8), "sprech": ev_of("sprechanlage", 8), "anderen8": ev_of("anderen", 8),
    "ploetzlich": ev_of("ploetzlich", 9), "anfall9": ev_of("anfall", 9),
    "stottert": ev_of("stottert", 10), "luft": ev_of("luft", 10), "hilfe": ev_of("hilfe", 10),
    "nie": ev_of("nie", 11), "tonband": ev_of("tonband", 11),
    "einziger": ev_of("einziger", 12), "sprang": ev_of("sprang", 12),
    "fuenfund": ev_of("fuenfundachtzig", 13), "vorbei13": ev_of("vorbei", 13),
    "vier": ev_of("vier", 14), "rate": ev_of("rate", 15), "aha": ev_of("einunddreissig", 16),
    "sitzen": ev_of("sitzen", 17), "haenden": ev_of("haenden", 17), "geht": ev_of("geht", 17),
    "kalt": ev_of("kalt", 18), "keiner": ev_of("keiner", 18),
    "forscher19": ev_of("forscher", 19), "verantwortung": ev_of("verantwortung", 19), "fuenf": ev_of("fuenf", 19),
    "nichts": ev_of("nichts", 19),
    "ausrede": ev_of("ausrede", 20), "letzte": ev_of("letzte", 20),
    "zweihundert": ev_of("zweihundertneunzehn", 21), "ueberwachung": ev_of("ueberwachungsvideos", 21),
    "lancaster": ev_of("lancaster", 22), "amsterdam": ev_of("amsterdam", 22), "kapstadt": ev_of("kapstadt", 22),
    "neun": ev_of("neun", 23), "dazwischen": ev_of("dazwischen", 23),
    "irgendwer24": ev_of("irgendwer", 24), "immer": ev_of("immer", 24),
    "irgendwer25": ev_of("irgendwer", 25), "du25": ev_of("du", 25),
    "ehrlich26": ev_of("ehrlich", 26), "erster": ev_of("erster", 26), "zwanzig26": ev_of("zwanzig", 26),
    "ja27": ev_of("ja", 27), "nein": ev_of("nein", 27), "kommentare": ev_of("kommentare", 27),
    "bis28": ev_of("bis", 28), "ja28": ev_of("ja", 28),
    "fresse2": ev_of("fresse", 29), "du2": ev_of("du", 30), "zuge2": ev_of("zugeschaut", 30),
    "end": total,
}
for i, s in enumerate(segs):
    ev[f"z{i}"] = s["start"]

# Hook: Schlag, Handy-Auslöser ab Frame 1, Knall auf "Fresse", Plattenkratzer beim Standbild
add(0.0, boom(1.1, 44), 0.9)
for k, tt in enumerate([0.0, 0.18, 0.41, 0.63, 0.9]):
    add(tt, klick(), 0.55 - k * 0.05)
add(ev["fresse"], boom(0.8, 60), 0.6)
add(ev["du1"] - 0.08, scratch(), 0.6)
add(ev["zuge"], boom(0.6, 70), 0.35)
# Szenenwechsel
for i in (2, 3, 5, 6, 8, 9, 12, 14, 17, 19, 20, 21, 23, 25, 26, 28):
    add(ev[f"z{i}"] - 0.28, whoosh(0.28), 0.3)
add(ev["mehr"], plopp(), 0.45)
for k in range(5):
    add(ev["mehr"] + 0.12 + k * 0.11, plopp(), 0.3)
t = ev["laenger"]
while t < ev["z3"] - 0.1:
    add(t, tick(), 0.35)
    t += 0.25
add(ev["kennst"], klick(), 0.5)
add(ev["z4"] - 0.55, zug(1.2), 0.7)
add(ev["boden"], boom(0.6, 55), 0.45)
t = ev["zwanzig"] - 0.05
while t < ev["z6"] - 0.15:
    add(t, schritt(), 0.45)
    t += 0.13
for k in range(9):
    add(ev["jeder"] + 0.15 + k * 0.17, plopp(), 0.32)
add(ev["new"] - 0.35, rewind(0.75), 0.55)
add(ev["jahr"] + 0.2, boom(0.7, 60), 0.4)
add(ev["kabine"], klick(), 0.6)
add(ev["sprech"], piep(1320, 0.12), 0.25)
add(ev["sprech"] + 0.16, piep(1320, 0.12), 0.25)
add(ev["ploetzlich"] - 0.03, boom(1.0, 46), 0.8)
add(ev["ploetzlich"], glitch(), 0.45)
for key in ("stottert", "luft", "hilfe"):
    add(ev[key], glitch(), 0.3)
add(ev["nie"] - 0.05, tapestop(0.8), 0.55)
add(ev["tonband"], klick(), 0.8)
add(ev["sprang"], boom(0.6, 70), 0.5)
add(ev["sprang"], plopp(), 0.5)
add(ev["fuenfund"] - 0.1, funkeln(1.0), 0.45)
for k in range(4):
    add(ev["vier"] + k * 0.12, piep(990 + k * 120, 0.1), 0.22)
# Rate-Moment: Ticken und Herzschlag bis zur Auflösung
t = ev["rate"]
while t < ev["aha"] - 0.15:
    add(t, tick(), 0.32)
    t += 0.5
hb = ev["rate"] + 0.25
while hb < ev["aha"] - 0.3:
    add(hb, kick(40), 0.8)
    add(hb + 0.22, kick(44), 0.4)
    hb += 0.78
add(ev["aha"] - 0.03, boom(1.3, 40), 1.0)
add(ev["aha"] - 0.03, glitch(), 0.3)
hb = ev["sitzen"]
while hb < ev["kalt"] - 0.4:
    add(hb, kick(38), 0.55)
    add(hb + 0.2, kick(42), 0.28)
    hb += 0.85
add(ev["kalt"], piep(440, 0.5), 0.2)
add(ev["verantwortung"] - 0.05, boom(1.1, 40), 0.75)
add(ev["fuenf"], klirr(), 0.45)
add(ev["nichts"], plopp(), 0.4)
add(ev["ausrede"] - 0.05, zipper(0.45), 0.7)
add(ev["ausrede"] + 0.3, scratch(), 0.3)
add(ev["z21"] - 0.1, piep(15000, 0.3), 0.08)
add(ev["z21"] - 0.1, klick(), 0.6)
t = ev["zweihundert"]
while t < ev["zweihundert"] + 0.9:
    add(t, tick(), 0.25)
    t += 0.08
for key in ("lancaster", "amsterdam", "kapstadt"):
    add(ev[key], klick(), 0.55)
add(ev["neun"], plopp(), 0.5)
add(ev["dazwischen"], boom(0.7, 55), 0.5)
add(ev["irgendwer24"], funkeln(0.8), 0.35)
add(ev["irgendwer25"] - 0.2, whoosh(0.5), 0.45)
add(ev["du25"], boom(0.8, 48), 0.6)
add(ev["erster"], plopp(), 0.4)
add(ev["ja27"], plopp(), 0.6)
add(ev["nein"], plopp(), 0.6)
add(ev["kommentare"], klick(), 0.6)
add(ev["bis28"] - 0.1, whoosh(0.4), 0.4)
add(ev["fresse2"], boom(0.8, 60), 0.55)
add(ev["du2"] - 0.08, scratch(), 0.5)
add(total - 0.55, whoosh(0.55), 0.5)

mix = voice + sfx * 0.5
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
