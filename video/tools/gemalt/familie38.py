"""Paket 38 "Familie geht über alles": Bildspur aus gemalten Bildern. python familie38.py mat karten aus [--bilder s1,s2,…] | [--von f --bis f]
Schrift, Handy und Folgen-Szene legt src/Familie38Gemalt.tsx darüber."""
import sys, json, argparse, subprocess, time
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from maschine import *
a = argparse.ArgumentParser(); [a.add_argument(k) for k in ('mat', 'karten', 'aus')]; a.add_argument('--bilder'); a.add_argument('--von', type=int, default=0); a.add_argument('--bis', type=int, default=1174); a.add_argument('--kerne', type=int, default=4); A = a.parse_args()
torch.set_num_threads(A.kerne)
E = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/ep-familie/timeline.json')))['ev']
LT = 1173 / 30; _B = {}
def B(n):
    if n not in _B: _B[n] = Bild(A.mat, n, A.karten)
    return _B[n]
G_ = {}
def gegenstand(name, zustand, box=None, umg=False, schwelle=.045):
    """box in Bildpunkten 1080. umg: Grundbild enthält den Gegenstand (sonst der Zustand)"""
    k = (name, zustand, box)
    if k not in G_:
        b = B(name); v = b.mit(**{zustand: 1}); G_[k] = rausschnitt(b.b if umg else v, v if umg else b.b, box, schwelle)
    return G_[k]
def fed(t, d=9, w=30): return math.exp(-d * t) * math.cos(w * t) if t >= 0 else 0
atem = lambda t, p=0: 3 * math.sin(2 * math.pi * (t / LT * 9 + p))  # neun Atemzüge, damit Anfang und Ende passen
SW, SK = Schnee(70, 4), Schnee(46, 8, .5)

# ---- Zeile 0 und Loop: Esstisch ----
def s1(t, loop=False):
    b = B('A0'); bl = max(blinz(t, 1.62, 2.86), 0); T = b.mit(seite=seg(t, E['alles0'] - .12, E['alles0'] + .1) * (1 - seg(t, 2.86, 2.96)) if not loop else 0)
    if bl > 0: T = b.mit(zu=bl)
    m = blinz(t, .95, 2.3, d=.24)
    if m > 0: r, x, y = b.z['mzu']; T[:, y:y + r.shape[2], x:x + r.shape[3]] = b.mit(mzu=m)[:, y:y + r.shape[2], x:x + r.shape[3]]
    r, x, y = b.z['ohne']; T[:, y:y + r.shape[2], x:x + r.shape[3]] = r[-1]
    g = gegenstand('A0', 'ohne', (690, 1420, 320, 230), umg=True); f0 = t if not loop else t - LT
    if loop: h = -1 if f0 > -1 / 60 else None; dy = -470 * (min(1, max(0, -f0 / .2))) ** 1.6; T = lege(T, g, dy=dy, dx=60 * (dy / -470) if dy else 0, dreh=26 * (dy / -470), schatten=.22 * (1 + dy / 470)) if f0 > -.2 else T
    else: T = lege(T, g, dy=-7 * abs(fed(f0, 11, 24)) * (f0 > 0), dreh=3.2 * fed(f0, 8, 26) * (f0 > 0), um=(812, 1540), schatten=.2)
    for k in (0, .24):  # Scheinwerfer draußen, zweimal
        s = blinz(t, E['alles0'] + k, d=.17) if not loop else 0
        if s > 0: T = lichtfleck(lichtfleck(T, 662, 900, 46, .95 * s), 690, 890, 150, .5 * s)
    u = seg(t, 0, 3.4, lin) if not loop else 0
    z = mix(1.075, 1.135, sanft(u)); px = mix(-14, 16, u)
    K_ = kamera(T, b.d, z=z, c=(520, 1000), ziel=(520, 1070), par=(px, 0.), dolly=mix(0, .05, u), atem=atem(t))
    return dampf(K_, t + (LT if False else 0), 455, 1440, 330, 80, .42)
# ---- Zeile 1: Kellner und Mutter ----
def s2(t):
    b = B('B0'); u = seg(t, 3.0, 6.1, lin); s = fed(t - 4.033, 10, 26) * (t > 4.033)
    return dampf(kamera(b.b, b.d, z=mix(1.2, 1.07, aus(u)), c=(540, 900), par=(mix(20, -16, u), 0.), dolly=mix(.07, 0, u), atem=atem(t, .3) + 5 * s), t, 540, 1240, 260, 60, .4)
# ---- Zeile 2 ----
def s3a(t):
    b = B('C0x'); u = seg(t, 5.8, 7.3, lin)
    return kamera(b.mit(zu=blinz(t, 6.86)), b.d, z=mix(1.07, 1.12, u), c=(600, 900), par=(mix(-24, 14, u), 0.), dolly=.03, atem=atem(t))
def s3b(t):
    b = B('C1'); u = seg(t, 7.0, 8.7, lin); T = b.mit(mr=seg(t, E['jaja2'] + .1, E['jaja2'] + .55))
    k = blinz(t, 7.42)
    if k: r, x, y = b.z['zu']; T[:, y:y + r.shape[2], x:x + r.shape[3]] = b.mit(zu=k)[:, y:y + r.shape[2], x:x + r.shape[3]]
    return dampf(kamera(T, b.d, z=mix(1.07, 1.13, u), c=(640, 800), par=(mix(20, -18, u), 0.), dolly=.03, atem=atem(t)), t, 930, 1090, 260, 60, .45)
# ---- Zeile 3: zwei Tage, fünf Töne ----
SCH = [8.70, 8.867, 9.033, 9.2, 9.367]
def s4(t):
    b = B('De'); T = b.mit(mild=1) if 'mild' in b.z else b.b.clone(); boxen = [(0, 1100, 336, 330), (336, 1080, 400, 280), (770, 1020, 300, 170), (770, 1180, 290, 240)]
    for i, bx in enumerate(boxen):
        q = t - SCH[i]
        if q > -.1: T = lege(T, gegenstand('De', 'voll', bx, schwelle=.05), dy=-150 * (1 - cl((q + .1) / .1)) ** 1.5 - 9 * abs(fed(q, 12, 22)) * (q > 0), schatten=.12)
    tag = max(blinz(t, 8.86, d=.3), blinz(t, 9.28, d=.32))  # Fenster: Nacht, Tag, Nacht, Tag
    if tag > 0:
        m = ((.34 - T.mean(0)) / .2).clamp(0, 1) * ((xx < 640 + 420) & (yy < 800)).float(); g = ((xx > 360) & (xx < 730) & (yy > 180)).float()
        m = F.avg_pool2d((m * (1 - g))[None, None], 5, 1, 2)[0, 0] * tag ** .5; T = T * (1 - m) + P * .97 * m; T = T * (1 + .05 * tag)
    T = T.clamp(0, 1)
    u = seg(t, 8.2, 10, lin); X = kamera(T, b.d, z=mix(1.07, 1.12, u), c=(540, 1000), par=(mix(-16, 14, u), 0.), dolly=.04, atem=atem(t))
    for i, x in ((0, 180), (1, 560), (3, 900)): X = dampf(X, t + i, x, 1190, 330, 70, .4 * seg(t, SCH[i], SCH[i] + .3))
    return X
def s4b(t):
    b = B('E0'); g = gegenstand('E0', 'leer', (440, 0, 640, 1300), umg=True); T = b.mit(leer=1); r, x, y = b.z['leer']
    q = t - 10.1; p = cl((t - 9.9) / .2); weg = 1 - p ** 2
    T = lege(T, g, dx=430 * weg, dy=-520 * weg - 5 * abs(fed(q, 12, 22)) * (q > 0), dreh=-9 * weg, um=(1080, 0), schatten=.16 * p)
    u = seg(t, 9.8, 12, lin); return kamera(T, b.d, z=mix(1.07, 1.24, sanft(u)), c=(620, 900), par=(mix(18, -18, u), 0.), dolly=.05, dreh=mix(-1.2, .6, u))
# ---- Zeile 4, 5: Gesicht, dann zwölf ----
AF = (346, 850)
def gesicht(t):
    b = B('F0'); u = 1 - seg(t, 11.99, 12.3)
    z = max(blinz(t, 12.72), seg(t, 13.5, 13.86)); return b.mit(zu=z) if z > 0 else b.mit(runter=u)
def s5(t):
    b = B('F0'); u = seg(t, 11.4, 14.4, lin); T = gesicht(t); s = seg(t, 13.84, 14.32, sehr)
    if s > 0:  # der Mann wird zum Jungen: Tusche läuft aus der Haartolle über das Gesicht
        T = tusche(T, B('F0j').b, s, (520, 420), .4)
    return kamera(T, b.d, z=mix(1.13, 1.2, sanft(u)), c=(500, 800), par=(mix(-16, 14, u), 0.), dolly=.05, atem=atem(t))
