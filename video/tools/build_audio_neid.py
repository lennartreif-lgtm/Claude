#!/usr/bin/env python3
"""Paket 24 "Welt A oder Welt B" (Neid aufs Gehalt): Stimme + Effekte, ohne Musik
(der Nutzer legt "Dreamers" in TikTok darunter), Wortzeiten per Whisper.

Anders als bei den Chatterbox-Videos bleibt die Stimme am Stück: Qwen3-TTS spricht ganze Absätze
mit natürlichen Pausen, darum wird nichts mehr pro Zeile ausgeschnitten.

Aufruf (im Qwen-venv mit faster-whisper und scipy):
    HF_HUB_DISABLE_XET=1 python build_audio_neid.py stimme.mp3 ../public/ep-neid/sprechtext.txt ../public/ep-neid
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
TEMPO = 1.0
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
# Einstieg straffen: die Pause zwischen Satz 1 und 2 (etwa 2,4 bis 3,4 s) auf 0,18 s kürzen
env = np.convolve(np.abs(voice), np.ones(int(0.02 * SR)) / int(0.02 * SR), mode="same")
quiet = env < 0.015 * np.abs(voice).max()
a0, a1 = int(2.3 * SR), int(3.4 * SR)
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
keep = int(0.18 * SR)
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
b = [norm(w.word) for w in heard]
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
rng = np.random.default_rng(24)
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



ev = {
    "fresse": ev_of("fresse"), "mit": ev_of("mit", 0), "goenn": ev_of("goenns"),
    "mehr": ev_of("mehr", 1), "anderen": ev_of("anderen", 1),
    "harvard": ev_of("harvard"), "wahl": ev_of("wahl"),
    "a3": ev_of("a", 3), "fuenfzig": ev_of("fuenfzigtausend"), "fuenfundzwanzig": ev_of("fuenfundzwanzigtausend"),
    "b4": ev_of("b", 4), "hundert": ev_of("hunderttausend", 4), "zweihundert": ev_of("zweihunderttausend"),
    "preise": ev_of("preise"), "gleich": ev_of("gleich", 5),
    "rate": ev_of("rate"), "aha": ev_of("rund", 7), "haelfte": ev_of("haelfte", 7),
    "halb": ev_of("halb", 8), "hauptsache": ev_of("hauptsache", 8),
    "urlaub": ev_of("urlaub"), "umgekehrt": ev_of("umgekehrt"),
    "wochen": ev_of("wochen"), "egal": ev_of("egal", 10),
    "freizeit": ev_of("freizeit"), "geld11": ev_of("geld", 11), "jeder": ev_of("jeder", 11),
    "kostet": ev_of("kostet"),
    "kalifornien": ev_of("kalifornien"), "gehaelter": ev_of("gehaelter", 13),
    "unteren": ev_of("unteren"), "unzufrieden": ev_of("unzufriedener"), "job": ev_of("job", 14),
    "oben": ev_of("oben", 15), "kein": ev_of("kein", 15), "gluecklicher": ev_of("gluecklicher", 15),
    "okay": ev_of("okay"), "kollege": ev_of("kollege", 16), "kriegt": ev_of("kriegt", 16),
    "welta17": ev_of("welt", 17), "weltb17": ev_of("welt", 17, last=True), "kommentare": ev_of("kommentare"),
    "schick": ev_of("schick"), "verdienst18": ev_of("verdienst", 18),
    "denkzettel": ev_of("denkzettel"), "fresse2": ev_of("fresse", 20), "goenn2": ev_of("goenns", 20),
    "end": total,
}
for i, s in enumerate(segs):
    ev[f"z{i}"] = s["start"]
ev["crack"] = [w["start"] for w in words if w["line"] == 0][-1] + 0.05
ev["crack2"] = [w["start"] for w in words if w["line"] == len(segs) - 1][-1] + 0.05

# Hook: Schlag und Klick ab Frame 1, Knall auf "Fresse", Sprechblase platzt am Ende der Zeile
add(0.0, boom(1.1, 44), 0.9)
add(0.0, klick(), 0.7)
add(0.0, coin(), 0.35)
add(ev["fresse"], boom(0.8, 60), 0.6)
add(ev["goenn"] - 0.05, plopp(), 0.7)
add(ev["crack"], scratch(), 0.55)
add(ev["crack"], glitch(), 0.35)
# Übergänge: leises Wusch vor jedem Szenenwechsel
for i in range(2, len(segs)):
    if i not in (7, 19, 20):
        add(ev[f"z{i}"] - 0.3, whoosh(0.3), 0.32)
add(ev["mehr"], plopp(), 0.5)
add(ev["anderen"], boom(0.6, 70), 0.45)
add(ev["harvard"], klick(), 0.6)
add(ev["wahl"], boom(0.5, 80), 0.35)
for k in range(6):
    add(ev["fuenfzig"] + k * 0.07, coin(), 0.22)
add(ev["fuenfundzwanzig"], plopp(), 0.5)
for k in range(10):
    add(ev["hundert"] + k * 0.06, coin(), 0.2)
add(ev["zweihundert"], boom(0.6, 60), 0.45)
add(ev["gleich"], klick(), 0.6)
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
add(ev["haelfte"], klick(), 0.5)
add(ev["halb"], scratch(), 0.45)
add(ev["hauptsache"], coin(), 0.45)
add(ev["urlaub"] - 0.2, funkeln(1.1), 0.45)
add(ev["wochen"], plopp(), 0.5)
add(ev["freizeit"], plopp(), 0.6)
add(ev["geld11"], coin(), 0.5)
add(ev["jeder"], boom(0.6, 70), 0.4)
add(ev["kostet"], boom(0.9, 46), 0.65)
add(ev["kostet"] + 0.1, coin(), 0.3)
add(ev["gehaelter"], klick(), 0.7)
add(ev["unteren"], glitch(), 0.35)
add(ev["job"], plopp(), 0.5)
add(ev["oben"], plopp(), 0.4)
add(ev["kein"], piep(440, 0.5), 0.22)
add(ev["okay"], plopp(), 0.5)
add(ev["kollege"] - 0.1, whoosh(0.4), 0.4)
add(ev["kriegt"], boom(0.8, 50), 0.6)
add(ev["kriegt"] + 0.05, glitch(), 0.35)
add(ev["welta17"], plopp(), 0.6)
add(ev["weltb17"], plopp(), 0.6)
add(ev["schick"] - 0.1, whoosh(0.5), 0.5)
add(ev["denkzettel"] - 0.05, klick(), 0.8)
add(ev["denkzettel"], boom(0.9, 46), 0.6)
add(ev["fresse2"], boom(0.8, 60), 0.55)
add(ev["goenn2"] - 0.05, plopp(), 0.6)
add(ev["crack2"], scratch(), 0.45)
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

