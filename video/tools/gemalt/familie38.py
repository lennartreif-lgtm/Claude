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
def zwei(mit, ohne, box, schwelle=.045, fuell=False):
    k = (mit, ohne, box)
    if k not in G_: G_[k] = rausschnitt(B(mit).b, B(ohne).b, box, schwelle, fuell)
    return G_[k]
def fed(t, d=9, w=30): return math.exp(-d * t) * math.cos(w * t) if t >= 0 else 0
atem = lambda t, p=0: 3 * math.sin(2 * math.pi * (t / LT * 9 + p))  # neun Atemzüge, damit Anfang und Ende passen
SW, SK = Schnee(70, 4), Schnee(46, 8, .5)

# ---- Zeile 0 und Loop: Esstisch ----
def s1(t, loop=False):
    b = B('A0'); bl = max(blinz(t, 1.62, 2.86), 0); T = b.mit(seite=max(seg(t, E['alles0'] - .12, E['alles0'] + .1) * (1 - seg(t, 2.86, 2.96)), seg(t, .52, .62) * (1 - seg(t, 1.05, 1.2))) if not loop else 0)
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
    return dampf(K_, t - LT if loop else t, 455, 1440, 330, 80, .42)
# ---- Zeile 1: Kellner und Mutter ----
def s2(t):
    b = B('B0'); u = seg(t, 3.0, 6.1, lin); s = fed(t - 4.033, 10, 26) * (t > 4.033)
    return dampf(kamera(b.b, b.d, z=mix(1.2, 1.07, aus(u)), c=(540, 900), ziel=(540, 765), par=(mix(20, -16, u), 0.), dolly=mix(.07, 0, u), atem=atem(t, .3) + 5 * s), t, 540, 1100, 230, 60, .4)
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
    b = B('De'); la = seg(t, 9.0, 9.36); T = b.mit(unten=1 - la) if la < 1 else b.b.clone(); boxen = [(0, 1100, 336, 330), (318, 1050, 462, 390), (770, 1010, 310, 200), (762, 1160, 318, 280)]
    for i, bx in enumerate(boxen):
        q = t - SCH[i]
        if q > -.1: T = lege(T, gegenstand('De', 'voll', bx, schwelle=.05), dy=-150 * (1 - cl((q + .1) / .1)) ** 1.5 - 9 * abs(fed(q, 12, 22)) * (q > 0), schatten=.12)
    tag = max(blinz(t, 8.86, d=.3), blinz(t, 9.28, d=.32))  # Fenster: Nacht, Tag, Nacht, Tag
    if tag > 0:
        m = ((.40 - T.mean(0)) / .16).clamp(0, 1) * ((.16 - b.d[0]) / .06).clamp(0, 1) * (yy < 840).float()
        m = F.avg_pool2d(m[None, None], 5, 1, 2)[0, 0] * tag ** .5; T = T * (1 - m) + (P * .985 - .05 * NA) * m; T = T * (1 + .05 * tag)
    T = T.clamp(0, 1)
    u = seg(t, 8.2, 10, lin); X = kamera(T, b.d, z=mix(1.07, 1.12, u), c=(540, 1000), par=(mix(-16, 14, u), 0.), dolly=.04, atem=atem(t))
    for i, x in ((0, 180), (1, 560), (3, 900)): X = dampf(X, t + i, x, 1190, 330, 70, .4 * seg(t, SCH[i], SCH[i] + .3))
    return X
def s4b(t):
    b = B('E0'); g = zwei('E0', 'E0o', (440, 0, 640, 1300)); T = B('E0o').b.clone()
    q = t - 10.1; p = cl((t - 9.9) / .2); weg = 1 - p ** 2
    T = lege(T, g, dx=430 * weg, dy=-520 * weg - 5 * abs(fed(q, 12, 22)) * (q > 0), dreh=-9 * weg, um=(1080, 0), schatten=.16 * p)
    u = seg(t, 9.8, 12, lin); return kamera(T, b.d, z=mix(1.07, 1.2, sanft(u)), c=(620, 900), ziel=(620, mix(735, 690, sanft(u))), par=(mix(18, -18, u), 0.), dolly=.05, dreh=mix(-1.2, .6, u))
# ---- Zeile 4, 5: Gesicht, dann zwölf ----
AF = (346, 850)
def gesicht(t):
    b = B('F0'); u = 1 - seg(t, 11.99, 12.3)
    z = max(blinz(t, 12.72), seg(t, 13.5, 13.86)); return b.mit(zu=z) if z > 0 else b.mit(runter=u)
def s5(t):
    b = B('F0'); u = seg(t, 11.4, 14.4, lin); T = gesicht(t)
    return kamera(T, b.d, z=mix(1.13, 1.2, sanft(u)), c=(500, 800), par=(mix(-16, 14, u), 0.), dolly=.05, atem=atem(t))
HAND = [(250, 520), (258, 508), (295, 510), (330, 533), (354, 570), (371, 606), (386, 575), (392, 480), (402, 380), (412, 335), (430, 311), (458, 309), (480, 325), (478, 380), (472, 470), (470, 512), (480, 470), (488, 390), (498, 340), (516, 311), (545, 311), (561, 330), (557, 385), (578, 358), (600, 353), (616, 370), (608, 430), (592, 500), (577, 562), (598, 535), (638, 465), (660, 443), (683, 450), (688, 478), (662, 552), (613, 632), (608, 680), (592, 750), (574, 806), (592, 816), (592, 920), (368, 920), (366, 806), (342, 770), (317, 722), (304, 655), (283, 582)]  # Umriss der winkenden Hand in H1, Vierfachmaß ab (620, 540)
def flaeche(p, form, ab):
    from PIL import ImageDraw
    m = Image.new('L', (form[1] * 4, form[0] * 4), 0); ImageDraw.Draw(m).polygon([(X + (620 - ab[0]) * 4, Y + (540 - ab[1]) * 4) for X, Y in p], fill=255)
    return np.asarray(m.resize((form[1], form[0]), Image.BOX)) > 100
def schulter(b, weg, ab):
    """malt die Schulterkontur dort weiter, wo die Hand sie verdeckt hat"""
    from PIL import ImageDraw
    h, w = weg.shape[1:]; q = lambda P_: [(X + (620 - ab[0]) * 4, Y + (540 - ab[1]) * 4) for X, Y in P_]
    L_ = [(270, 672), (290, 693), (308, 717), (324, 748), (342, 788), (358, 830), (372, 872), (384, 916)]; f = Image.new('L', (w * 4, h * 4), 0); l = f.copy()
    ImageDraw.Draw(f).polygon(q(L_ + [(300, 916), (270, 800)]), fill=255); ImageDraw.Draw(l).line(q(L_[2:]), fill=255, width=7, joint='curve')
    f, l = (torch.from_numpy(np.asarray(z.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255)[None] for z in (f, l))
    s = (slice(None), slice(ab[1], ab[1] + h), slice(ab[0], ab[0] + w)); t = b[s]; t = t * (1 - f * weg) + torch.tensor([.70, .69, .655])[:, None, None] * f * weg; b[s] = t * (1 - .93 * l) + K * .93 * l
    return b
def handschnitt(name, box, um, unten):
    """Hand vor hellem Grund ausschneiden: Umriss füllen, Grund darunter Papier. box in Bildpunkten, unten = Schnittkante am Bündchen"""
    k = ('hand', name)
    if k not in G_:
        from scipy import ndimage as nd
        x, y, w, h = box; a = B(name).b[:, y:y + h, x:x + w]; L = a.mean(0).numpy(); L0 = np.percentile(L, 92); v = L < L0 - .07; v &= flaeche(HAND, a.shape[1:], (x, y)); v[unten - y - 2:unten - y] |= (np.abs(np.arange(w) - (um[0] - x)) < 46)[None]
        v = nd.binary_fill_holes(nd.binary_closing(v, iterations=2)); v[unten - y:] = False; lab, n = nd.label(v); v = lab == (1 + np.argmax(nd.sum(v, lab, range(1, n + 1)))); v = nd.binary_dilation(v, iterations=2)
        m = torch.from_numpy(nd.gaussian_filter(v.astype(np.float32), 1.1))[None]; weg = torch.from_numpy(nd.gaussian_filter(nd.binary_dilation(v, iterations=4).astype(np.float32), 1.6))[None]
        weg[:, unten - y - 6:] *= 0; grund = torch.quantile(a.reshape(3, -1), .9, 1)[:, None, None]; leer = B(name).b.clone(); leer[:, y:y + h, x:x + w] = a * (1 - weg) + grund * weg; leer = schulter(leer, weg, (x, y)); G_[k] = ((a, m, (x, y)), leer)
    return G_[k]
def winke(um, hand, r, w):
    """dreht nur die Hand um das Gelenk, der Rand läuft weich aus"""
    c, n = math.cos(math.radians(w)), math.sin(math.radians(w))
    def f(x, y):
        g = torch.exp(-(torch.sqrt((x - hand[0]) ** 2 + (y - hand[1]) ** 2) / r) ** 4); dx, dy = x - um[0], y - um[1]
        return x + g * (dx * c + dy * n - dx), y + g * (-dx * n + dy * c - dy)
    return f
# ---- Zeile 5 Ende und 6: der Junge ----
def maske(punkte, o, weich=.9):
    m = Image.new('L', (W * 2, H * 2), 0); ImageDraw.Draw(m).polygon([((x + o[0]) * 3, (y + o[1]) * 3) for x, y in punkte], 255)
    return torch.from_numpy(np.asarray(m.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(weich))).copy()).float()[None] / 255
KLOSS = [(142.1, 975.7), (145, 965.7), (151.4, 957), (161.4, 950), (174.3, 943.6), (190, 940), (204.3, 940.7), (218.6, 945.7), (230, 953.6), (238.6, 964.3), (245, 974.3), (247.5, 987), (249, 997), (254.6, 1007), (256.6, 1014.3), (253, 1021.4), (240, 1025), (225.7, 1028.8), (215.7, 1033.8), (201.4, 1035.9), (185.7, 1033.8), (170, 1026), (158.4, 1015.9), (150.5, 1005.7), (149, 993), (144, 985.9)]
RIM = [(352, 789), (369, 790.5), (389, 786.5), (407, 779), (421, 771), (440, 756), (444, 764), (428, 786), (401, 800), (384, 804), (360, 801)]
KELLE = [(323, 752), (323.6, 737), (327, 723.5), (333, 712.5), (345, 700.4), (359.5, 690.4), (371, 687.6), (385.7, 686), (407, 686), (423, 688), (433, 690.5), (440, 686), (462, 683), (449, 672), (447, 650), (462, 624), (487, 603), (515, 601), (534, 604), (540, 592), (640, 552), (724, 514), (724, 668), (640, 694), (563, 719), (553, 692), (524, 704), (500, 706), (478, 697), (453, 706), (449, 735), (441, 766), (427, 785), (401, 800), (384, 804.5), (360, 800.5), (338, 787.5), (328, 776), (324, 764)]
def s6(t):
    b = B('G0')
    if 'arm' not in G_:  # Umriss von Hand nachgezogen, Punkte im Malbild 720 x 1280
        q = KELLE
        m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(x * 1.5, y * 1.5) for x, y in q], 255); G_['arm'] = (B('G1').b, torch.from_numpy(np.asarray(m.filter(ImageFilter.GaussianBlur(1.6))).copy()).float()[None] / 255, (0, 0))
    auf = 1 - seg(t, 14.5, 14.72); z0 = max(auf, blinz(t, 15.62, 16.98)); T = b.mit(zu=z0) if z0 > 0 else b.b.clone()
    arm = seg(t, 15.5, 16.05, aus) * (1 - seg(t, 16.8, 17.25, ein))
    if 'kloss' not in G_:
        v = B('G0').b; G_['kloss'] = (v, maske(KLOSS, (0, 0), 1.1), (0, 0)); G_['rand'] = (B('G1l').b, maske(RIM, (0, 0), 1.), (0, 0)); G_['arm'] = (B('G1l').b, G_['arm'][1], (0, 0))
    tief = blinz(t, 16.16, 16.46, d=.24); kx, ky = 640 * (1 - arm), -300 * (1 - arm) + 44 * tief; w = -5 * tief
    rr = math.radians(w); px, py = 572 - 1080, 1104 - 300; KX, KY = 1080 + px * math.cos(rr) - py * math.sin(rr) + kx, 300 + px * math.sin(rr) + py * math.cos(rr) + ky  # Mitte der Kelle
    def kloss(T, n, frei, land, ziel, dr):
        q = (t - frei) / (land - frei)
        if q <= 0:
            if arm <= 0: return T
            return lege(T, G_['kloss'], um=(298, 1482), dx=KX + n[0] - 298, dy=KY + n[1] - 1482, dreh=dr, s=1.02)
        e = cl(q); x, y = mix(KX + n[0], ziel[0], e), mix(1104 + 40 + n[1], ziel[1], e * e); st = fed(t - land, 11, 30) * (t > land)
        return lege(T, G_['kloss'], um=(298, 1482), dx=x - 298, dy=y - 1482 + 8 * abs(st), dreh=dr + 14 * e + 4 * st, s=1.02, schatten=.3 * e)
    def beide(T, liegt):  # erst was auf dem Teller liegt oder fällt, dann der Arm, dann was noch in der Kelle liegt
        for n, frei, land, ziel, dr in (((8, -26), 16.46, 16.60, (664, 1268), 62), ((-6, 6), 16.16, 16.30, (420, 1290), 0)):
            if (t > frei) == liegt: T = kloss(T, n, frei, land, ziel, dr)
        return T
    T = beide(T, True)
    if arm > 0:
        T = lege(T, G_['arm'], dx=kx, dy=ky, dreh=w, um=(1080, 300)); T = beide(T, False); T = lege(T, G_['rand'], dx=kx, dy=ky, dreh=w, um=(1080, 300))
    ru = seg(t, 14.3, 15.3, sehr); rein = seg(t, 16.75, 17.4, sehr); z = mix(2.36, 1.08, ru); c = (mix(545, 540, ru), mix(691, 960, ru)); zi = (mix(580, 540, ru), mix(812, 960, ru))
    if rein > 0: z = 1.08 * (2.25 / 1.08) ** rein; c = (545, mix(960, 691, rein)); zi = (mix(545, 555, rein), mix(960, 787, rein))
    s = fed(t - 14.633, 2.2, 11) * (t > 14.633) * 9
    X = kamera(T, b.d, z=z, c=c, ziel=zi, par=(mix(-22, 18, seg(t, 14.3, 17.4, lin)), 0.), dolly=.05, atem=atem(t), extra=winke((950, 108), (950, 270), 170, s) if abs(s) > .05 else None)
    return dampf(X, t, 540, 1220, 420, 110, .5 * ru * (1 - rein))
def s6b(t):
    b = B('F0'); h = seg(t, 17.55, 17.86) * (1 - seg(t, 18.32, 18.5)); T = b.mit(hoch=h) if h > 0 else b.b
    u = seg(t, 17.3, 18.9, lin); return kamera(T, b.d, z=mix(1.16, 1.1, u), c=(547, 787), ziel=(555, 787), par=(mix(-12, 12, u), 0.), dolly=.05, atem=atem(t), extra=(lambda x, y: (x - 6 * h * torch.exp(-(((x - 655) / 30) ** 2 + ((y - 773) / 24) ** 2) ** 2), y)) if h > 0 else None)
# ---- Zeile 7: Zündung, die Tür ----
def s7a(t):
    b = B('Z1x'); u = seg(t, 18.3, 19.8, lin); q = fed(t - 18.95, 7, 60) * (t > 18.95) * 2.5
    return kamera(b.b, b.d, z=mix(1.2, 1.36, u), c=(560, 930), ziel=(540 + q, 940 + q), par=(mix(-20, 20, u), 0.), dolly=.06)
WK = lambda t: 15 * math.sin(2 * math.pi * 1.55 * t)
def tuer(t, w, z, c=(557, 940), ziel=None, par=(0., 0.), dolly=0.):
    b = B('H1'); g, leer = handschnitt('H1', (676, 590, 122, 190), (745, 768), 768); T = lege(leer, g, dreh=w, um=(745, 768)); gl = torch.exp(-((((xx - 740) / 125) ** 2 + ((yy - 690) / 125) ** 2) ** 3)); d = b.d * (1 - gl) + float(b.d[0, 740, 745]) * gl  # die Tiefe folgt der Hand nicht, also hier flach
    return kamera(T, d, z=z, c=c, ziel=ziel, par=par, dolly=dolly, atem=atem(t))
def s7(t):
    u = seg(t, 19.0, 22.2, lin); X = tuer(t, WK(t) * seg(t, 20.0, 20.3), mix(1.34, 1.07, aus(u)), par=(mix(14, -10, u), 0.), dolly=mix(.05, 0, u))
    return SW(X, t - 19, .15 * u)
# ---- Zeile 8: Heimweg ----
STR = [22.84, 23.62, 24.4]
def s8(t):
    b = B('I0'); k = blinz(t, 22.62, 23.82, d=.14); T = b.mit(zu=k) if k > 0 else b.b.clone(); u = seg(t, 21.6, 24.6, lin)
    T = T * (.5 + .5 * ((yy - 60) / 260).clamp(0, 1))
    X = kamera(T, b.d, z=mix(1.1, 1.17, u), c=(540, 860), par=(mix(-16, 16, u) + 2 * math.sin(t * 9), 1.6 * math.sin(t * 13)), dolly=.05, atem=atem(t))
    for a in [22.06] + STR:  # Laternen
        q = (t - a) / .62
        if -.2 < q < 1.2: X = (X * (1 + .5 * torch.exp(-(((yy + .25 * xx) - (-200 + 2300 * q)) / 300) ** 2))).clamp(0, 1)
    g = seg(t, 22.84, 23.4)
    if g > 0:
        m = B('I1').b; s = .62; r = probe(m, (xx - (-105 + 14 * u)) / s, (yy - 110) / s) * ((xx - (-105 + 14 * u)) / s < 1080).float() * ((yy - 110) / s < 1900).float()
        v = ((-200 + 2300 * (t - 22.84) / .62 + 200 - (yy + .25 * xx)) / 260).clamp(0, 1); r = ((r - .115) / .885).clamp(0, 1) * v * (.72 + .04 * math.sin(t * 3)) * ((548 - xx) / 190).clamp(0, 1) * ((1240 - yy) / 160).clamp(0, 1); X = 1 - (1 - X) * (1 - r)
    kopf = torch.exp(-(torch.sqrt(((xx - 545) / 215) ** 2 + ((yy - 640) / 330) ** 2)) ** 6)
    return SW(X, t - 15, .85, 1 - kopf)
# ---- Zeile 9: wie früher ----
KH = [(6.5, 59), (9, 56.5), (13, 56), (18, 58), (23, 64), (28, 73), (32, 66), (34, 59), (34, 48), (33, 38), (32.6, 28), (34, 22.5), (38, 20.5), (41, 21), (43, 26), (43, 36), (44.5, 46), (47, 51), (49.5, 47), (52.5, 33), (56, 19), (59, 13), (62.5, 11.8), (66, 14), (67, 20), (65.5, 32), (63.5, 42), (63, 52), (65.5, 51), (71, 37), (75.5, 25), (78, 18), (81, 17), (84.5, 21), (84.5, 25), (81.5, 37), (79, 45), (80, 45.5), (85, 35), (87.5, 30), (90, 28.5), (93.5, 31), (93, 36), (90.5, 46), (85, 59), (82.5, 68), (81, 80), (79, 90), (75.5, 98.5), (70, 107), (62, 106), (33, 104), (33, 100.5), (27, 97.5), (19.5, 90), (15.5, 79), (11, 66)]
KB = [(33, 101), (40, 97.5), (50, 96.5), (58, 98.5), (65, 102.5), (71, 108), (75.5, 114), (75.5, 122), (72, 137), (28, 124), (30.5, 106)]
def s9(t):
    """die Kinderhand liegt als eigenes Stück unter dem Bündchen und winkt um das Handgelenk"""
    b = B('J1y'); u = seg(t, 24.1, 26.8, lin); w = 14 * math.sin(2 * math.pi * 1.5 * (t - 25.0)) * seg(t, 24.7, 25.1)
    if 'kh' not in G_: v = B('J1x').b; G_['kh'] = (v, maske(KH, (508, 410)), (0, 0)); G_['kb'] = (v, maske(KB, (508, 410)), (0, 0))
    T = lege(b.b.clone(), G_['kh'], dreh=w, um=(840, 775)); T = lege(T, G_['kb'])
    X = kamera(T, b.d, z=mix(1.14, 1.55, sanft(u)), c=(760, 640), ziel=(mix(760, 700, sanft(u)), mix(640, 720, sanft(u))), par=(mix(8, -8, u), 0.), dolly=.02, atem=atem(t))
    L = X.mean(0); ro = ((X[0] - X[1]) / .3).clamp(0, 1); return X * (1 - .34 * (1 - ((L - .55) / .3).clamp(0, 1)) * (1 - .55 * ro))  # Nacht im Auto, Tür und Schnee bleiben hell
# ---- Zeile 10, 11: Rückspiegel ----
_sp = Image.new('L', (720, 1280), 0); ImageDraw.Draw(_sp).polygon([(112, 360), (400, 354), (608, 368), (643, 387), (660, 422), (676, 640), (678, 692), (671, 744), (650, 772), (608, 783), (330, 771), (130, 757), (94, 741), (79, 702), (77, 640), (83, 480), (91, 402), (100, 372)], 255)
SPM = torch.from_numpy(np.asarray(_sp.resize((W, H), Image.LANCZOS).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2.5))).copy()).float() / 255
SPR = (1 - F.avg_pool2d(SPM[None, None], 81, 1, 40)[0, 0]).clamp(0, 1)  # Schatten am Spiegelrand
def hof_breit(w, z, cx, cy):
    """Türbild kleiner als der Spiegel: außerhalb laufen die Ziegel versetzt weiter, damit nichts gespiegelt aussieht"""
    g, leer = handschnitt('H1', (676, 590, 122, 190), (745, 768), 768); T = lege(leer, g, dreh=w, um=(745, 768)); u, v = 557 + (xx - cx) / z, 940 + (yy - cy) / z
    v = torch.where(u < 12, v + 372, torch.where(u > 1068, v - 330, v)); aussen = (u < 12) | (u > 1068); v = torch.where(aussen & (v > 1500), v - 700, torch.where(aussen & (v < 60), v + 700, v)); u = torch.where(u < 12, 24 - u, torch.where(u > 1068, 2136 - u, u))
    weg = ((((xx - cx) / z).abs() - 330) / 190).clamp(0, 1); weg = weg * weg * (3 - 2 * weg)  # das Türlicht reicht nur bis kurz hinter den Rahmen
    return probe(T, u, v, 'bicubic').clamp(0, 1) * (1 - .93 * weg)
def spiegel(t, auge=0., tw=0.):
    b = B('K2'); cx = mix(566, 852, auge); hof = hof_breit(tw, mix(.62, .44, auge), cx, mix(895, 862, auge)); hof = hof * (.34 + .66 * torch.exp(-(((xx - cx) / mix(230, 190, auge)) ** 4)))
    if auge > 0:
        n = B('F0'); k = blinz(t, 30.86, 32.75, 34.9); g = n.mit(zu=k) if k > 0 else n.mit(runter=1 - seg(t, 30.0, 30.32))  # erst weggeschaut, bei "du" trifft er uns
        vx = -900 * (1 - auge); sk = 1.18; q = probe(g, 547 + (xx - 426 - vx) / sk, 787 + (yy - 835) / sk)
        q = (q ** 1.25) * (.34 + .5 * torch.exp(-(((xx - 560 - vx) / 400) ** 2 + ((yy - 860) / 330) ** 2)))[None]  # Licht kommt von der Tür rechts
        kante = 712 + vx + 5 * (NB - .5); m = ((kante - xx) / 2.5).clamp(0, 1); hof = hof * (1 - .75 * torch.exp(-((xx - kante).clamp(min=0) / 16))); q = q * (1 - .8 * torch.exp(-((kante - xx).clamp(min=0) / 10))); hof = hof * (1 - m) + q * m
    i = torch.maximum(hof * (1 - .75 * SPR), K * .82); return b.b * (1 - SPM) + i * SPM
def s10(t):
    b = B('K2'); hoch = seg(t, 28.7, 29.6, sehr); auge = seg(t, 29.12, 29.75, sehr); halt = 1 - seg(t, 26.7, 27.4); ruck = 7 * math.exp(-6 * max(0, t - 26.85)) * math.sin(22 * (t - 26.85)) * (t > 26.85)
    T = spiegel(t, auge, WK(t) * (1 - seg(t, 27.1, 27.95)))
    X = kamera(T, b.d, z=mix(mix(1.16, 1.08, seg(t, 26.3, 27.5)), 1.1, hoch), c=(560, 850), ziel=(540, mix(850, 610, hoch) + ruck), par=(mix(10, -10, seg(t, 26.3, 34, lin)), 0.))
    ru = ((yy - 985) / 90).clamp(0, 1) * seg(t, 31.7, 32.25); X = X * (1 - .9 * ru) + K * .9 * ru  # ruhige Fläche für JA und NEIN
    X = X * (1 - .6 * ((yy - 1560) / 240).clamp(0, 1)) + K * .6 * ((yy - 1560) / 240).clamp(0, 1)
    return SK(X, 30 + t - .9 * halt, .55 * halt, .8, (1 - .85 * maske_sp(hoch)) * (1 - ru))
def maske_sp(h): return F.grid_sample(SPM[None, None], torch.stack(((560 + (xx - 540) / 1.1) * 2 / W - 1, (850 + (yy - mix(850, 610, h)) / 1.1) * 2 / H - 1), -1)[None], align_corners=False)[0, 0]
# ---- Zeile 12, 13: Wende, Tür, zurück an den Tisch ----
WE = E['warum12']; TL = (500, 730)
def s12(t, hin=0.):
    b = B('L1'); z = 1.08 * (9 / 1.08) ** hin; X = kamera(b.b, b.d, z=z, c=TL, ziel=(mix(500, 540, hin), mix(730, 900, hin)), par=(mix(12, -8, seg(t, 36, 38, lin)), 0.), dolly=.1 * (1 - hin), extra=winke((602, 786), (604, 758), 34, WK(t)))
    return SW(X, t - 24, .12 + .5 * hin, 1 - hin)
def szene(t):
    T = [(3.02, 3.36, s1, s2, (560, 1640)), (5.72, 6.10, s2, s3a, (200, 900)), (7.02, 7.40, s3a, s3b, (900, 900)), (8.30, 8.68, s3b, s4, (540, 420)), (9.70, 9.98, s4, s4b, (430, 1500)), (11.55, 11.95, s4b, s5, (900, 300)),
         (13.98, 14.22, s5, s6, (545, 330)), (17.36, 17.58, s6, s6b, (555, 790)), (18.50, 18.78, s6b, s7a, (700, 1500)), (19.0, 19.75, s7a, s7, (545, 560)), (21.62, 22.05, s7, s8, (557, 900)), (24.12, 24.55, s8, s9, (300, 800)), (26.28, 26.66, s9, s10, (850, 600))]
    v = s1
    for a, e, alt, neu, von in T:
        if t < a: return alt(t)
        if t < e: return tusche(alt(t), neu(t), seg(t, a, e, lin), von, .55 if t < 19 else .8)
        v = neu
    if t < WE: return s10(t) if t < E['mir12'] else (s10(t) * (1 + .12 * seg(t, E['mir12'], E['mir12'] + .1))).clamp(0, 1)
    if t < WE + .9:  # die Wende: Reißschwenk mit Bewegungsunschärfe
        n = 27; X = 0; A_, B_ = s10(t) * 1.12, s12(t); u = lambda q: sehr(cl((q - WE) / .9))
        for i in range(n):
            x = 1080 * 1.25 * u(t + (i / n - .5) / 30); q = xx + x; X = X + torch.where(q < 1080, probe(A_, q.clamp(max=1079), yy), torch.where(q > 1350, probe(B_, (q - 1350).clamp(min=0), yy), K * 1.5 + .05 * probe(NA[None], (q * .3) % W, yy)))
        return (X / n).clamp(0, 1)
    if t < 37.3: return s12(t)
    if t < 38.45:
        h = seg(t, 37.3, 38.15, ein); X = s12(t, h) if t < 38.15 else P.expand(3, H, W); X = X * (1 - (w := seg(t, 37.7, 38.0))) + P * w
        return tusche(X, s1(t, True), seg(t, 37.86, 38.4, lin), (560, 1000), .35)
    return s1(t, True) if t < LT - 1e-4 else s1(0)
if __name__ == '__main__':
    torch.set_grad_enabled(False)
    if A.bilder:
        zs = [float(x) for x in A.bilder.split(',')]; os.makedirs(A.aus, exist_ok=True); L = []
        for t in zs:
            b = szene(t); L.append(F.interpolate(b[None], size=(640, 360), mode='area')[0])
            if len(zs) < 4: Image.fromarray((b.permute(1, 2, 0).numpy() * 255).round().astype('uint8')).save(f'{A.aus}/{t:06.2f}.png')
        n = 6; L += [torch.zeros(3, 640, 360)] * (-len(L) % n); r = torch.cat([torch.cat(L[i:i + n], 2) for i in range(0, len(L), n)], 1)
        Image.fromarray((r.permute(1, 2, 0).numpy() * 255).round().astype('uint8')).save(f'{A.aus}/bogen.png')
    else:
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '9', '-g', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', A.aus], stdin=subprocess.PIPE)
        for f in range(A.von, A.bis): p.stdin.write((szene(f / 30).permute(1, 2, 0) * 255).round().byte().numpy().tobytes())
        p.stdin.close(); print('ffmpeg', p.wait())
