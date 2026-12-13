"""Schneidet die TTS-Aufnahme neu (Pausen gestrafft), legt Wort-Zeitstempel an
und baut Musik + Soundeffekte. Ausgabe: public/ep-mitlaeufer/{mix.wav,timeline.json}"""
import json, subprocess, sys, numpy as np

SRC = sys.argv[1]
OUT = 'public/ep-mitlaeufer'
SR = 48000
TEMPO = 1.07  # etwas zügiger, ohne Tonhöhe zu ändern

# (Quell-Start, Quell-Ende, Wörter, Pause danach in s, vor dem Tempo)
SEGS = [
 (0.00, 1.07, 'Bürgergeld kürzen,', 0.10),
 (1.21, 2.96, 'wenn jemand einen Job ablehnt?', 0.18),
 (3.93, 5.12, 'Dafür oder dagegen?', 0.10),
 (6.13, 6.79, "Merk's dir.", 1.05),
 (7.83, 11.06, 'In einem Experiment lasen Menschen genau so einen Vorschlag.', 0.22),
 (12.02, 13.18, 'Alle denselben Text.', 0.25),
 (13.88, 14.70, 'Anders war nur,', 0.12),
 (14.88, 17.00, 'welche Seite ihn angeblich unterstützt.', 0.30),
 (17.97, 19.21, 'Von der eigenen Seite:', 0.12),
 (19.46, 19.89, 'dafür.', 0.28),
 (20.93, 21.81, 'Von der anderen:', 0.12),
 (22.00, 22.45, 'dagegen.', 0.35),
 (23.49, 23.83, 'Egal,', 0.12),
 (24.05, 24.91, 'was drinstand.', 0.55),
 (25.87, 27.02, 'Und fast alle sagten:', 0.20),
 (27.23, 29.11, 'Mich hat nur der Inhalt überzeugt.', 0.35),
 (30.12, 31.49, 'Die anderen sind die Mitläufer.', 0.70),
 (32.49, 32.99, 'Und du?', 0.55),
 (34.22, 34.77, 'Prüfst du,', 0.08),
 (34.99, 35.99, 'was gesagt wird?', 0.22),
 (36.97, 38.02, 'Oder wer es sagt?', 0.40),
 (39.01, 41.18, 'Ist dir die Meinung wichtiger oder die Seite?', 0.60),
 (42.22, 42.87, 'Du dachtest,', 0.10),
 (43.07, 43.78, 'du denkst selbst.', 0.55),
 (43.81, 44.40, 'Ertappt.', 0.0),
]
LEAD = 0.0
TAIL = 1.6

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

src = load(SRC)
pad = int(0.03 * SR)
parts, words, t = [], [], LEAD
seg_times = []
for a, b, text, gap in SEGS:
    s = src[max(0, int(a * SR) - pad): int(b * SR) + pad].copy()
    f = int(0.015 * SR); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    start = t; parts.append((start, s)); dur = len(s) / SR
    seg_times.append((start, start + dur, text))
    # Wörter nach Zeichenzahl verteilen (plus fester Anteil je Wort)
    ws = text.split(); wts = np.array([len(w) + 2 for w in ws], float); wts /= wts.sum()
    inner_a, inner_b = start + pad / SR, start + dur - pad / SR
    c = inner_a
    for w, frac in zip(ws, wts):
        d = (inner_b - inner_a) * frac
        words.append({'text': w, 'start': c, 'end': c + d}); c += d
    t = start + dur + gap
total = t + TAIL
voice = np.zeros(int(total * SR) + SR, np.float32)
for start, s in parts:
    i = int(start * SR); voice[i:i + len(s)] += s

# Tempo anpassen (ffmpeg atempo), Zeitstempel skalieren
def ff_tempo(x):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={TEMPO}',
                        '-f', 'f32le', '-'], input=x.tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()
voice = ff_tempo(voice)
k = 1 / TEMPO
for w in words: w['start'] *= k; w['end'] *= k
seg_times = [(a * k, b * k, txt) for a, b, txt in seg_times]
total *= k
voice = voice[: int(total * SR)]
voice /= max(1e-6, np.abs(voice).max()); voice *= 0.89

def segstart(prefix):
    return next(a for a, b, txt in seg_times if txt.startswith(prefix))
def segend(prefix):
    return next(b for a, b, txt in seg_times if txt.startswith(prefix))

ev = {
 'q': segstart('Bürgergeld'), 'buttons': segstart('Dafür oder'), 'merk': segstart("Merk's"),
 'countEnd': segstart('In einem'), 'paper': segstart('In einem'), 'dup': segstart('Alle denselben'),
 'tags': segstart('welche Seite'), 'yes': segstart('dafür.'), 'no': segstart('dagegen.'),
 'egal': segstart('Egal'), 'sagten': segstart('Und fast'), 'bubble': segstart('Mich hat'),
 'crowd': segstart('Die anderen'), 'unddu': segstart('Und du'), 'q1': segstart('Prüfst'),
 'q2': segstart('Oder wer'), 'q3': segstart('Ist dir'), 'dachtest': segstart('Du dachtest'),
 'stamp': segstart('Ertappt'), 'end': total,
}

# ---------- Musik und Effekte ----------
N = len(voice); tt = np.arange(N) / SR
rng = np.random.default_rng(7)
def env(a, b, attack=0.02, release=0.3):
    e = np.zeros(N, np.float32); i0, i1 = int(a * SR), min(N, int(b * SR))
    if i1 <= i0: return e
    seg = np.ones(i1 - i0, np.float32); na = max(1, int(attack * SR)); nr = max(1, int(release * SR))
    seg[:na] *= np.linspace(0, 1, min(na, len(seg)))[: len(seg[:na])]
    seg[-nr:] *= np.linspace(1, 0, min(nr, len(seg)))[-len(seg[-nr:]):]
    e[i0:i1] = seg; return e
def lp(x, a):  # einfacher Tiefpass
    y = np.empty_like(x); acc = 0.0
    for i in range(0, len(x), 1): pass
    return x
def onepole(x, cutoff):
    from math import exp, pi
    a = exp(-2 * pi * cutoff / SR)
    # vektorisiert über lfilter-Ersatz mit cumsum ist instabil; nutze scipy falls vorhanden
    try:
        from scipy.signal import lfilter
        return lfilter([1 - a], [1, -a], x).astype(np.float32)
    except ImportError:
        y = np.zeros_like(x); p = 0.0
        for i, v in enumerate(x): p = (1 - a) * v + a * p; y[i] = p
        return y

music = np.zeros(N, np.float32)
# Drone: D-Moll-Fläche, tief, langsam atmend
for f, amp in [(36.71, .5), (73.42, .35), (87.31, .18), (110.0, .14), (146.83, .07)]:
    music += amp * np.sin(2 * np.pi * f * tt + rng.uniform(0, 6)) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * tt + f))
music *= 0.16
# Puls ab den Buttons: tiefer Herzschlag, 92 bpm, bis zum Schweigen bei "Und du?"
bpm = 92; beat = 60 / bpm
def kick(at, gain=1.0, f0=55):
    i = int(at * SR); n = int(0.45 * SR)
    if i >= N: return
    n = min(n, N - i); x = np.arange(n) / SR
    freq = f0 + 90 * np.exp(-x * 30)
    music[i:i + n] += gain * 0.55 * np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-x * 7)
b = ev['buttons']
while b < ev['unddu'] - 0.2:
    kick(b, 0.8); kick(b + 0.22, 0.45); b += beat
# Spannung steigt ab den Fragen: hoher Ton schwillt an
rise = env(ev['q1'], ev['stamp'], attack=4.0, release=0.05)
music += 0.05 * rise * np.sin(2 * np.pi * 293.66 * tt) * (1 + 0.5 * np.sin(2 * np.pi * 6 * tt))
music *= 1 - 0.85 * env(ev['unddu'] - 0.05, ev['unddu'] + 0.9, 0.05, 0.4)  # Stille bei "Und du?"

sfx = np.zeros(N, np.float32)
def add(at, x, gain=1.0):
    i = int(at * SR)
    if i < 0 or i >= N: return
    n = min(len(x), N - i); sfx[i:i + n] += gain * x[:n]
def boom(dur=1.2, f0=48):
    x = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * np.pi * np.cumsum(f0 + 120 * np.exp(-x * 18)) / SR) * np.exp(-x * 4.5)).astype(np.float32)
def whoosh(dur=0.45, up=True):
    n = int(dur * SR); x = rng.standard_normal(n).astype(np.float32)
    x = onepole(x, 2500) - onepole(x, 300)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return (x * e / (np.abs(x).max() + 1e-6)).astype(np.float32)
def tick():
    n = int(0.05 * SR); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2200 * x) * np.exp(-x * 120)).astype(np.float32)
def stamp():
    x = np.arange(int(1.6 * SR)) / SR
    thud = np.sin(2 * np.pi * np.cumsum(40 + 160 * np.exp(-x * 25)) / SR) * np.exp(-x * 5)
    metal = sum(np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, d in [(523, 3), (787, 4), (1244, 6), (1661, 8)]) * 0.12
    noise = rng.standard_normal(len(x)) * np.exp(-x * 40) * 0.5
    return (thud + metal + noise).astype(np.float32)
def pop():
    n = int(0.12 * SR); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * (600 - 300 * x / 0.12) * x) * np.exp(-x * 40)).astype(np.float32)

add(0.0, boom(1.4), 0.7)
add(ev['buttons'] - 0.05, boom(1.0, 44), 0.8)
for i in range(3): add(ev['merk'] + 0.35 + i * (ev['countEnd'] - ev['merk'] - 0.35) / 3, tick(), 0.5)
add(ev['paper'] - 0.25, whoosh(0.5), 0.35)
add(ev['dup'] - 0.15, whoosh(0.35), 0.3)
add(ev['tags'], pop(), 0.35); add(ev['tags'] + 0.25, pop(), 0.35)
add(ev['yes'], pop(), 0.45); add(ev['no'], boom(0.6, 70), 0.45)
add(ev['egal'] - 0.05, boom(0.9, 40), 0.75)
add(ev['bubble'] - 0.2, whoosh(0.35), 0.25)
add(ev['crowd'] - 0.25, whoosh(0.6), 0.4)
add(ev['unddu'] - 0.02, boom(1.6, 36), 0.9)
for k_ in ['q1', 'q2', 'q3']: add(ev[k_] - 0.05, whoosh(0.3), 0.25)
add(ev['stamp'] - 0.02, stamp(), 1.0)

# Musik unter der Stimme absenken
vol = onepole(np.abs(voice), 8); duck = 1 - 0.55 * np.clip(vol / (vol.max() * 0.35 + 1e-6), 0, 1)
mix = voice * 1.0 + music * duck * 0.9 + sfx * 0.55
mix *= np.minimum(1, env(0, total, 0.001, 0.8) + 0)  # Ausblenden
mix /= max(1e-6, np.abs(mix).max()); mix *= 0.93
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), '-ac', '2', f'{OUT}/mix.wav'],
               input=mix.astype(np.float32).tobytes(), check=True)
json.dump({'duration': total, 'words': words, 'ev': ev, 'segs': seg_times}, open(f'{OUT}/timeline.json', 'w'), ensure_ascii=False, indent=1)
print('Dauer', round(total, 2), {k_: round(v, 2) for k_, v in ev.items()})
