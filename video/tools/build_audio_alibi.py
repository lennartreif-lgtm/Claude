"""Alibi-Video. Schneidet die TTS-Aufnahme neu (Pausen gestrafft), legt Wort-Zeitstempel an
und baut Musik + Soundeffekte. Ausgabe: public/ep-alibi/{mix.wav,timeline.json}"""
import json, subprocess, sys, numpy as np

SRC = sys.argv[1]
OUT = 'public/ep-alibi'
SR = 48000
TEMPO = 1.08  # etwas zügiger, ohne Tonhöhe zu ändern

# (Quell-Start, Quell-Ende, Wörter, Pause danach in s, vor dem Tempo)
SEGS = [
 (0.00, 1.32, 'Du bist nicht faul.', 0.14),
 (2.25, 3.88, 'Du baust dir ein Alibi.', 0.45),
 (4.20, 5.15, 'Vor der Prüfung:', 0.08),
 (5.43, 6.77, 'Ich hab eh nichts gelernt.', 0.28),
 (7.13, 8.38, 'Vor der Präsentation:', 0.08),
 (8.68, 11.10, 'Hab ich heute Nacht schnell zusammengeschustert.', 0.35),
 (11.40, 13.17, 'Und du sagst es immer vorher.', 0.40),
 (14.13, 14.57, 'Laut.', 0.40),
 (15.51, 16.84, 'Damit es alle hören.', 0.40),
 (17.07, 17.73, 'Geht es schief,', 0.08),
 (18.08, 19.18, 'lag es an der Zeit.', 0.22),
 (19.54, 20.14, 'Klappt es,', 0.08),
 (20.47, 21.80, 'bist du ein Naturtalent.', 0.40),
 (22.10, 24.38, 'Psychologen nennen das Self-Handicapping.', 0.45),
 (24.65, 25.96, 'Du sabotierst dich selbst,', 0.10),
 (26.42, 27.84, 'bevor jemand messen kann,', 0.06),
 (28.09, 29.21, 'was du wirklich kannst.', 0.40),
 (29.45, 32.55, 'Neunzehnhundertachtundsiebzig griffen Versuchspersonen,', 0.10),
 (32.83, 34.54, 'die an ihrem Erfolg zweifelten,', 0.10),
 (34.77, 35.99, 'lieber zu einer Pille,', 0.10),
 (36.31, 38.50, 'die ihre Leistung angeblich verschlechtert.', 0.40),
 (38.79, 40.48, 'Du schützt also nicht deinen Ruf.', 0.30),
 (41.48, 42.94, 'Du schützt deine Ausrede.', 0.60),
 (43.22, 44.39, 'Die Frage ist nicht,', 0.06),
 (44.65, 45.48, 'wie gut du bist.', 0.65),
 (45.75, 47.92, 'Sondern warum du es nie rausfinden willst.', 0.45),
 (48.21, 49.00, 'Also nochmal,', 0.06),
 (49.19, 50.06, 'ganz langsam:', 0.0),
]
LEAD = 0.0
TAIL = 0.35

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

ev = {k: segstart(p) for k, p in [
 ('faul','Du bist'),('alibi','Du baust'),('pruef','Vor der Prüfung'),('praes','Vor der Präsentation'),
 ('vorher','Und du sagst'),('laut','Laut'),('alle','Damit'),('schief','Geht es'),('klappt','Klappt'),
 ('term','Psychologen'),('sabo','Du sabotierst'),('y1978','Neunzehn'),('pille','lieber zu'),('verschl','die ihre'),
 ('ruf','Du schützt also'),('ausrede','Du schützt deine'),('frage','Die Frage'),('sondern','Sondern'),('nochmal','Also nochmal')]}
ev['end'] = total

# ---------- Musik und Effekte ----------
N = len(voice); tt = np.arange(N) / SR
rng = np.random.default_rng(11)
def env(a, b, attack=0.02, release=0.3):
    e = np.zeros(N, np.float32); i0, i1 = int(a * SR), min(N, int(b * SR))
    if i1 <= i0: return e
    seg = np.ones(i1 - i0, np.float32); na = min(i1-i0, max(1, int(attack * SR))); nr = min(i1-i0, max(1, int(release * SR)))
    seg[:na] *= np.linspace(0, 1, na); seg[-nr:] *= np.linspace(1, 0, nr)
    e[i0:i1] = seg; return e
from scipy.signal import lfilter
from math import exp, pi
def onepole(x, cutoff):
    a = exp(-2 * pi * cutoff / SR); return lfilter([1 - a], [1, -a], x).astype(np.float32)
music = np.zeros(N, np.float32)
# d-Moll-Fläche
for f, amp in [(36.71, .5), (73.42, .35), (87.31, .2), (110.0, .14), (146.83, .07), (174.61, .04)]:
    music += amp * np.sin(2 * np.pi * f * tt + rng.uniform(0, 6)) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.09 * tt + f))
music *= 0.15
beat = 60 / 72
def kick(at, gain=1.0, f0=50):
    i = int(at * SR); n = int(0.5 * SR)
    if i >= N: return
    n = min(n, N - i); x = np.arange(n) / SR
    music[i:i + n] += gain * 0.55 * np.sin(2 * np.pi * np.cumsum(f0 + 100 * np.exp(-x * 30)) / SR) * np.exp(-x * 7)
# Herzschlag in der Wiedererkennung (alibi bis schief), leise
b = ev['alibi']
while b < ev['term'] - 0.3:
    kick(b, 0.45); kick(b + 0.24, 0.25); b += beat
# Twist: tieferer, dichterer Puls ab Begriff bis Ausrede
b = ev['term'] + 0.2
while b < ev['frage'] - 0.3:
    kick(b, 0.85, 42); kick(b + beat/2, 0.35, 60); b += beat
pad2 = np.sin(2*np.pi*58.27*tt)*0.5 + np.sin(2*np.pi*116.54*tt)*0.25  # Bb tief, dunkler
music += 0.12 * env(ev['term'], ev['frage'], 0.6, 0.4) * pad2
# Ticken bei 1978
tk = np.zeros(N, np.float32)
music *= 1 - 0.92 * env(ev['frage'] - 0.1, ev['end'] + 1, 0.15, 0.01)  # Stille am Ende
music *= 1 - 0.8 * env(ev['laut'] - 0.35, ev['laut'] + 0.5, 0.05, 0.2)
music += 0.10 * env(ev['nochmal'], ev['end'], 0.8, 0.02) * np.sin(2*np.pi*36.71*tt)  # Anschwellen in den Loop
sfx = np.zeros(N, np.float32)
def add(at, x, gain=1.0):
    i = int(at * SR)
    if i < 0 or i >= N: return
    n = min(len(x), N - i); sfx[i:i + n] += gain * x[:n]
def boom(dur=1.2, f0=48):
    x = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * np.pi * np.cumsum(f0 + 120 * np.exp(-x * 18)) / SR) * np.exp(-x * 4.5)).astype(np.float32)
def whoosh(dur=0.45):
    n = int(dur * SR); x = rng.standard_normal(n).astype(np.float32)
    x = onepole(x, 3000) - onepole(x, 300); e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return (x * e / (np.abs(x).max() + 1e-6)).astype(np.float32)
def glitch():
    n = int(0.22 * SR); x = rng.standard_normal(n) * (np.sign(np.sin(2*np.pi*37*np.arange(n)/SR))+1)/2
    return (x * np.exp(-np.arange(n)/SR*6) * 0.6).astype(np.float32)
def tick():
    n = int(0.05 * SR); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2400 * x) * np.exp(-x * 120)).astype(np.float32)
def brick():
    n = int(0.25 * SR); x = np.arange(n)/SR
    return (onepole(rng.standard_normal(n).astype(np.float32), 900) * 3 * np.exp(-x*30) + np.sin(2*np.pi*120*x)*np.exp(-x*25)*0.5).astype(np.float32)
add(0.0, boom(1.4, 44), 0.9)
add(ev['alibi'] - 0.08, glitch(), 0.6)
add(ev['alibi'] + 0.5, brick(), 0.5); add(ev['alibi'] + 0.85, brick(), 0.5)
add(ev['pruef'] - 0.25, whoosh(0.45), 0.4)
add(ev['praes'] - 0.25, whoosh(0.45), 0.45)
add(ev['vorher'] - 0.1, whoosh(0.3), 0.25)
add(ev['laut'] - 0.02, boom(1.0, 40), 0.95)
add(ev['alle'] - 0.15, whoosh(0.35), 0.3)
add(ev['schief'] - 0.05, boom(0.7, 70), 0.4)
add(ev['klappt'] - 0.2, whoosh(0.35), 0.35)
add(ev['term'] - 0.4, whoosh(0.6), 0.5); add(ev['term'] + 0.1, boom(1.6, 36), 1.0)
add(ev['sabo'] - 0.2, whoosh(0.4), 0.3)
t0 = ev['y1978']
while t0 < ev['ruf'] - 0.2: add(t0, tick(), 0.35); t0 += 0.5
add(ev['pille'] + 0.3, glitch(), 0.3)
add(ev['ruf'] - 0.2, whoosh(0.4), 0.35)
add(ev['ausrede'] + 0.55, boom(1.4, 38), 1.0)
for i in range(5): add(ev['ausrede'] - 0.1 + i*0.12, brick(), 0.35)
add(ev['nochmal'] - 0.2, whoosh(0.9), 0.35)
vol = onepole(np.abs(voice), 8); duck = 1 - 0.5 * np.clip(vol / (vol.max() * 0.35 + 1e-6), 0, 1)
mix = voice + music * duck * 0.9 + sfx * 0.55
mix /= max(1e-6, np.abs(mix).max()); mix *= 0.93
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), '-ac', '2', f'{OUT}/mix.wav'],
               input=mix.astype(np.float32).tobytes(), check=True)
json.dump({'duration': total, 'words': words, 'ev': ev, 'segs': seg_times}, open(f'{OUT}/timeline.json', 'w'), ensure_ascii=False, indent=1)
print('Dauer', round(total, 2), {k_: round(v, 2) for k_, v in ev.items()})
