"""Paket 38 als bewegte Handzeichnung. python linie38.py mat posen aus [--bilder t1,t2] | [--von f --bis f] [--kerne n]
mat: vorbereitete Tuschebilder, posen: Ordner mit zusätzlichen Haltungen (720 x 1280) und der Zeichenhand"""
import sys, os, json, argparse, subprocess
from PIL import ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from strich import *
a = argparse.ArgumentParser(); [a.add_argument(k) for k in ('mat', 'posen', 'aus')]; a.add_argument('--bilder'); a.add_argument('--von', type=int, default=0); a.add_argument('--bis', type=int, default=258); a.add_argument('--kerne', type=int, default=4); A = a.parse_args()
torch.set_num_threads(A.kerne); torch.set_grad_enabled(False)
E = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/ep-familie/timeline.json')))['ev']; _B = {}
def B(n, leer=()):
    """Blatt laden, leer: Rechtecke ohne Zeichnung (Krümel weg)"""
    if n not in _B:
        o = A.mat if os.path.exists(f'{A.mat}/{n}.png') else A.posen; c = f'{A.mat}/../blatt/{n}.pt'; q = f'{o}/{n}.png'
        if os.path.exists(c) and os.path.getmtime(c) > max(os.path.getmtime(q), os.path.getmtime(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'strich.py'))): b = torch.load(c).float() / 255
        else: b = blatt(q); os.makedirs(os.path.dirname(c), exist_ok=True); torch.save((b * 255).round().byte(), c)
        for x0, y0, x1, y1 in leer: b[:, y0:y1, x0:x1] = 0
        _B[n] = b
    return _B[n]
def da(n): return os.path.exists(f'{A.posen}/{n}.png')
def pose(n, grund, box, leer=()):
    """zweite Haltung: nur im Rechteck box aus dem Posenbild, der Rest bleibt die Grundzeichnung"""
    k = n + '*'
    if k not in _B:
        b = B(grund, leer).clone(); x0, y0, x1, y1 = box; b[:, y0:y1, x0:x1] = B(n)[:, y0:y1, x0:x1]
        if grund == 'A0': b[:2, y1:1374, 545:655] = B(n)[:2, y1:1374, 545:655]; b[2:, y1:1374, 545:655] = 0
        if n == 'A0_schreck':  # beide Hände sind oben, die alte linke Hand am Teller muss weg
            m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(0, 1330), (455, 1330), (440, 1370), (335, 1386), (303, 1432), (232, 1452), (0, 1452)], fill=255); b = torch.where(torch.from_numpy(np.asarray(m) > 0)[None], B(n), b)
        _B[k] = b
    return _B[k]
def striche(linien, breite=6, zack=True):
    """freie Tuschestriche: Liste von Punktlisten, an den Enden spitz"""
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for p in linien:
        p = np.array(p, float); n = 26; l = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; l /= max(l[-1], 1e-6); u = np.linspace(0, 1, n); x, y = np.interp(u, l, p[:, 0]), np.interp(u, l, p[:, 1])
        for i in range(n - 1):
            b = breite * (math.sin(math.pi * (u[i] * .86 + .07)) ** .6 if zack else 1); d.line([x[i], y[i], x[i + 1], y[i + 1]], fill=255, width=max(1, round(b)))
    return torch.from_numpy(np.asarray(m).astype(np.float32) / 255)[None]
def tinte(X, m, f=K): return X * (1 - m) + f * m
def dampf(t, x, y, h=230):
    """gezeichnete Dampfkringel"""
    o = []; q = takt(t, 12)
    for i, dx in enumerate((-70, 0, 62)):
        ph = (q * .55 + i * .37) % 1; y0 = y - ph * 90; hh = h * (.55 + .45 * math.sin(math.pi * ph)); o.append([(x + dx + 17 * math.sin(v * 7 + i * 2 - q * 5) * v ** .5, y0 - v * hh) for v in np.linspace(0, 1, 14)])
    return striche(o, 5)
def schreck(x, y, r, u, n=9, saat=1):
    """Schreckstriche rund um einen Kopf"""
    if not 0 < u < 1: return None
    z = np.random.default_rng(saat); a = r * (1 + .28 * aus(u)); b = a + 95 * math.sin(math.pi * min(1, u * 1.2 + .15)); o = []
    for i in range(n): w = math.radians(-165 + 150 * i / (n - 1) + z.normal(0, 4)); k = b + z.normal(0, 14); o.append([(x + a * math.cos(w), y + a * math.sin(w)), (x + k * math.cos(w), y + k * math.sin(w))])
    return striche(o, 9)
# ---- Teile ausschneiden ----
_T = {}
def teil(name, b, poly, neu=(), breite=5):
    """schneidet ein Teil entlang des Vielecks aus: (Teil mit Deckung, Blatt ohne Teil). neu: Linien, die dahinter weiterlaufen"""
    if name not in _T:
        m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([tuple(p) for p in poly], fill=255); m = torch.from_numpy(nd.gaussian_filter(np.asarray(m).astype(np.float32) / 255, .8))[None]; o = b * (1 - m)
        if neu: o = torch.cat((torch.maximum(o[:1], striche(neu, breite, False) * m), o[1:]))
        _T[name] = (torch.cat((b * m, m)), o)
    return _T[name]
def auf(b, g, x, y):
    """legt ein bewegtes Teil deckend auf das Blatt"""
    q = probe(g, x, y); return b * (1 - q[4:]) + q[:4]
def dreh(x, y, um, w=0., dx=0., dy=0., s=1.):
    a = math.radians(-w); X, Y = (x - um[0] - dx) / s, (y - um[1] - dy) / s; return um[0] + X * math.cos(a) - Y * math.sin(a), um[1] + X * math.sin(a) + Y * math.cos(a)
# ---- Zeichenhand ----
_h = {}
def hand(X, x, y, dreh=0., s=1., rot=False):
    """legt die Hand mit dem Stift so auf, dass die Spitze bei x, y steht"""
    if 'b' not in _h:
        q = np.load(f'{A.posen}/hand.npz'); _h['b'] = torch.from_numpy(q['b']).float() / 255; _h['s'] = tuple(map(float, q['spitze'])); _h['e'] = (1022., 459.)
    b = _h['b']; a = math.radians(-dreh); sx, sy = _h['s']; u, v = (xx - x) / s, (yy - y) / s; q = probe(b, sx + u * math.cos(a) - v * math.sin(a), sy + u * math.sin(a) + v * math.cos(a)); schatten = probe(b[3:], sx + (u - 26) * math.cos(a) - (v - 34) * math.sin(a), sy + (u - 26) * math.sin(a) + (v - 34) * math.cos(a))
    if rot: g = 1 - q[:3].mean(0, keepdim=True) / q[3:].clamp(min=.05); w = rotstift(sx + u * math.cos(a) - v * math.sin(a), sy + u * math.sin(a) + v * math.cos(a)); q = torch.cat((torch.where((w > .5) & (g > .45), R * q[3:], q[:3]), q[3:]))
    X = X * (1 - .13 * schatten); return X * (1 - q[3:]) + q[:3]
def rotstift(x, y):
    """Streifen, in dem der Stift liegt"""
    (sx, sy), (ex, ey) = _h['s'], _h['e']; d = ((x - sx) * (ey - sy) - (y - sy) * (ex - sx)) / math.hypot(ex - sx, ey - sy); l = ((x - sx) * (ex - sx) + (y - sy) * (ey - sy)) / math.hypot(ex - sx, ey - sy); return ((d.abs() < 21) & ((l < 128) | (l > 262))).float()[None]
# ---- Zeile 1: Familie geht über alles ----
A0W = [(0, 1650, W, H)]; F0 = E['fresse0']
LAMPE = [(520, 0), (537, 0), (538, 104), (556, 118), (570, 158), (625, 178), (660, 215), (682, 272), (668, 300), (600, 318), (530, 324), (450, 316), (398, 294), (383, 270), (400, 225), (440, 180), (494, 158), (504, 118), (521, 104)]
LNEU = [[(380, 170), (447, 193)], [(447, 193), (640, 134)], [(447, 193), (447, 330)], [(497, 322), (690, 268)], [(530, 335), (545, 312)], [(570, 330), (570, 305)], [(605, 330), (606, 296)]]
ARM = [(618, 1092), (640, 1030), (655, 1003), (638, 930), (652, 893), (666, 878), (676, 790), (690, 764), (706, 780), (705, 858), (728, 862), (760, 905), (752, 960), (737, 1008), (738, 1060), (730, 1150), (738, 1182), (692, 1272), (650, 1310), (606, 1294), (600, 1180)]
SCHLUESSEL = [(718, 1440), (800, 1440), (830, 1485), (890, 1510), (970, 1590), (965, 1618), (900, 1600), (830, 1590), (775, 1640), (745, 1625), (775, 1570), (762, 1535), (718, 1505)]
def blatt1(t):
    q = takt(t); st = F0; k = t - st                     # k: Zeit seit dem Knall
    schock = seg(q, st - .02, st + .06, lin) * (1 - seg(q, 1.18, 1.36)); redet = q > 1.36 and q < 2.92
    b = B('A0', A0W); n_ = 'ruhe'; box = (0, 470, 770, 1330)
    if schock > .5 and da('A0_schreck'): b = pose('A0_schreck', 'A0', box, A0W); n_ = 'schreck'
    elif redet and da('A0_rede'): b = pose('A0_rede', 'A0', box, A0W); n_ = 'rede'
    ruck = feder(k, 24, 6); x, y = zittern(xx, yy, t)
    s = 1 + .035 * seg(t, .1, 2.9) + .05 * max(0, ruck); x, y = kamera(x, y, s, (540, 960), dreh=1.3 * ruck, dx=14 * ruck, dy=20 * ruck); x0, y0 = x, y
    gl, b = teil('lampe' + n_, b, LAMPE, LNEU); gs, b = teil('schl' + n_, b, SCHLUESSEL)
    sil = [E.get(n, 9) for n in ('familie0', 'geht0', 'ueber0', 'alles0')]; nick = sum(math.sin(math.pi * cl((q - s) / .26)) for s in sil)
    if n_ == 'rede':  # Mund geht mit den Silben auf und zu, der Finger pocht
        x, y = gelenk(x, y, (404, 846), 46, s=1.12 if nick > .35 else .62, hart=2)
    neu_ = max(math.sin(math.pi * cl((t - a) / .13)) for a in (F0, 1.36, 2.92)); x, y = gelenk(x, y, ((340, 1330), (340, 1000)), 520, s=1 + .05 * neu_, dy=-18 * neu_, rx=420, hart=3)  # Schwung beim Wechsel der Haltung
    x, y = gelenk(x, y, ((340, 900), (355, 735)), 215, dreh=-9 * ruck + 3.2 * math.sin(q * 2.1) * (1 - schock) + 3.5 * nick, dy=-26 * max(0, ruck) + 9 * nick, dx=6 * math.sin(q * 1.7))
    x, y = gelenk(x, y, ((890, 1000), (880, 665)), 235, dreh=7 * ruck + 3 * math.sin(q * 1.3 + 1) - 5 * seg(t, 1.5, 2.0) + 6 * seg(t, 2.5, 2.9), dy=-18 * max(0, ruck) + 10 * seg(t, 1.5, 2.0))
    if k > 0: x, y = gelenk(x, y, (470, 1450), 230, dy=-46 * abs(math.sin(9 * k)) * math.exp(-5 * k), dreh=5 * feder(k, 17, 5), hart=3)
    if n_ == 'rede':
        if 'arm' not in _T:
            m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(ARM, fill=255); m = torch.from_numpy(nd.gaussian_filter(np.asarray(m).astype(np.float32) / 255, .8))[None]; o = m * ((1075 - yy) / 12).clamp(0, 1); _T['arm'] = (torch.cat((b * m, m)), b * (1 - o) + B('A0', A0W) * o)
        ga, b = _T['arm']
    b = probe(b, x, y); kk = max(0, k); hp = abs(math.sin(7.5 * kk)) * math.exp(-2.6 * kk)
    if n_ == 'rede': b = auf(b, ga, *dreh(x0, y0, (650, 1285), -7 * nick + 3 * math.sin(q * 11) + 3))
    b = auf(b, gs, *dreh(x0, y0, (840, 1540), 360 * seg(kk, 0, .42, lin) + 16 * feder(kk - .42, 14, 5) if kk > 0 else 0, dy=-190 * hp))
    b = auf(b, gl, *dreh(x0, y0, (528, -60), 2.2 * math.sin(q * 2.6) + 17 * feder(kk, 6.5, .9)))
    X = farbe(b); X = tinte(X, dampf(t, 480, 1330) * .8)
    if (m := schreck(365, 720, 235, k / .42)) is not None: X = tinte(X, m)
    return X
# ---- Zeile 2: Der Stift zeichnet den Kellner ----
B0W = [(0, 1375, W, H)]
W2 = Weg([(300, 420), (180, 560), (330, 640), (60, 720), (20, 1000), (240, 1190), (330, 800), (470, 760), (560, 690), (640, 850), (540, 960), (400, 1340), (760, 1330), (700, 640), (820, 510), (960, 640), (760, 760), (1050, 900), (880, 1180), (1060, 1310)]); R2 = Weg(kritzel(290, 930, 830, 1330, 11, saat=3)); T2 = 3.16
def blatt2(t):
    q = takt(t); b = pose('B0_wink', 'B0', (0, 380, 1080, 1375), B0W) if da('B0_wink') and q > 4.55 else B('B0', B0W); x, y = zittern(xx, yy, t)
    vor = seg(q, 4.25, 4.75) - .35 * seg(q, 5.0, 5.4); n = math.sin(math.pi * cl((q - 4.55) / .45)) + math.sin(math.pi * cl((q - 5.2) / .4))
    x, y = gelenk(x, y, ((270, 690), (320, 540)), 205, dreh=9 * vor + 4 * n, dy=16 * vor)                                # Kellner verbeugt sich
    x, y = gelenk(x, y, ((40, 1010), (235, 1180)), 170, dreh=-7 * vor + 5 * math.sin(q * 5) * vor, dy=10 * vor)              # und legt vor
    x, y = gelenk(x, y, ((545, 965), (545, 830)), 175, dreh=-7 * seg(q, 4.3, 4.6) - 3 * n, dy=8 * n)                       # der Mann nickt ihm zu
    m = seg(q, 4.7, 5.3); x, y = gelenk(x, y, ((980, 1000), (760, 1180)), 190, dx=-46 * m + 80 * seg(q, 5.35, 5.7), dreh=3 * math.sin(q * 6) * m); x, y = gelenk(x, y, ((850, 800), (825, 640)), 200, dreh=6 * m - 12 * seg(q, 5.35, 5.7), dy=14 * seg(q, 5.35, 5.7))  # sie hält ihren Teller hin und zieht ihn zurück
    u = seg(t, 3.0, 5.95); x, y = kamera(x, y, mix(1.0, 1.1, sanft(u)), (540, 900), dy=mix(40, 0, u)); b = probe(b, x, y)
    ul, ur = seg(t, T2, 3.98, lin), seg(t, 3.92, 4.34, lin)
    if ur < 1: b = torch.cat((b[:2] * W2.maske(ul), b[2:] * kritzelmaske(R2, ur, 34 + 14 * ur)))
    X = farbe(b)
    if t < 4.5 and os.path.exists(f'{A.posen}/hand.npz'):
        p = R2.ort(ur) if ur > 0 else W2.ort(ul); rein = seg(t, 3.02, T2, aus); weg = seg(t, 4.32, 4.5, ein); X = hand(X, p[0] + 700 * (1 - rein) + 800 * weg, p[1] + 900 * (1 - rein) + 900 * weg, dreh=30 + 4 * math.sin(t * 31), s=1.05, rot=ur > 0)
    return X
def kritzelmaske(w, u, r):
    """alles im Umkreis r um den schon gefahrenen Zickzackweg"""
    if u >= 1: return torch.ones(H, W)
    if u <= 0: return torch.zeros(H, W)
    m = Image.new('L', (W // 4, H // 4), 0); d = ImageDraw.Draw(m); p = [w.ort(v) for v in np.linspace(0, u, 220)]; d.line([(a / 4, b / 4) for a, b in p], fill=255, width=round(r / 2), joint='curve'); m = m.resize((W, H), Image.BICUBIC); return ((torch.from_numpy(np.asarray(m).astype(np.float32) / 255) - .5) * 4 + .5).clamp(0, 1)
def abziehen(alt, neu, u):
    """das Blatt wird nach links oben vom Block gezogen"""
    if u <= 0: return alt
    if u >= 1: return neu
    v = ein(u); a = math.radians(9 * v); X, Y = xx - 540 + 1500 * v, yy - 1900 + 500 * v; x, y = 540 + X * math.cos(a) - Y * math.sin(a), 1900 + X * math.sin(a) + Y * math.cos(a); d = lambda r: ((x.clamp(0, W) - x).abs() + (y.clamp(0, H) - y).abs())
    aussen = d(0); m = (1 - aussen).clamp(0, 1); s = torch.exp(-aussen / 55) * .32 * (1 - m); return (neu * (1 - s)) * (1 - m) + probe(alt, x, y, 'border') * m
# ---- Zeile 3: ein langes Blatt, links der Kellner, rechts die Mutter ----
C0W = [(0, 1585, W, H), (870, 0, 975, 345)]; C1W = [(0, 1585, W, H)]; D_, J_ = E['danke2'], E['jaja2']; PA, PE = 7.02, 7.36
def kellner(t, x, y):
    q = takt(t); g = seg(q, 6.0, 6.5); n = math.sin(math.pi * cl((q - D_) / .3)) + .7 * math.sin(math.pi * cl((q - D_ - .32) / .28))
    x, y = gelenk(x, y, ((60, 1000), (400, 1120)), 215, dx=70 * ueber(q, 6.0, 6.45) - 18, dreh=-3 * g, dy=8 * math.sin(q * 6) * (1 - g), rx=300)      # der Teller kommt
    x, y = gelenk(x, y, ((70, 480), (110, 260)), 215, dreh=7 * n + 4 * g, dy=12 * n)
    x, y = gelenk(x, y, ((830, 975), (800, 790)), 205, dreh=-10 * n - 4 * g + 2 * math.sin(q * 9) * (q > D_), dy=14 * n)            # er strahlt und nickt
    x, y = gelenk(x, y, ((800, 1500), (800, 1150)), 330, dreh=-2.2 * g - 2 * n, hart=1.5)
    return probe(pose('C0x_nimm', 'C0x', (0, 0, 1080, 1585), C0W) if da('C0x_nimm') and q >= 6.4 else B('C0x', C0W), x, y)
def mutter(t, x, y):
    q = takt(t); hin = ueber(q, 7.3, 7.65); weg = seg(q, J_ + .12, J_ + .5); wisch = math.sin(q * 22) * (q < J_ or q > J_ + .3)
    x, y = gelenk(x, y, ((900, 1100), (735, 1170)), 200, dx=-52 * hin + 62 * weg, dy=34 * weg, dreh=-3 * hin + 4 * weg, rx=250)      # sie hält ihm den Teller hin
    x, y = gelenk(x, y, ((860, 720), (815, 505)), 225, dreh=-6 * hin + 13 * weg, dy=-6 * hin + 26 * weg)
    x, y = gelenk(x, y, (405, 1240), 120, dy=4 * wisch, dreh=2.5 * wisch); k = math.sin(math.pi * cl((q - J_) / .5))
    x, y = gelenk(x, y, ((250, 980), (330, 800)), 205, dreh=5 * math.sin(math.pi * 2 * cl((q - J_) / .42)) + 2 * seg(q, 8.1, 8.4), dy=8 * k, dx=-10 * k)  # Jaja: er schaut nicht hoch
    return probe(pose('C1_ab', 'C1', (0, 560, 640, 1480), C1W) if da('C1_ab') and J_ - .05 <= q < 8.42 else B('C1', C1W), x, y)
def blatt3(t):
    o = 1080 * seg(t, PA, PE, lambda u: ueber(u, 0, 1, 1.1)); z = mix(1.02, 1.1, seg(t, 5.9, PA)) if t < PA else mix(1.1, 1.0, seg(t, PA, PE)) + .08 * seg(t, PE, 8.6); x, y = zittern(xx, yy, t); x, y = kamera(x, y, z, (540, 960), dreh=-1.2 * math.sin(math.pi * cl((t - PA) / (PE - PA)))); x = x + o; b = torch.zeros(4, H, W)
    if o < 1080: b = b + kellner(t, x, y)
    if o > 0: b = b + mutter(t, x - 1080, y)
    X = farbe(b); v = math.sin(math.pi * cl((t - PA) / (PE - PA)))
    if v > .25:  # Tempostriche beim Schwenk
        r = np.random.default_rng(int(t * 30)); X = tinte(X, striche([[(a, h), (a + 260 + 420 * v, h + 6)] for a, h in zip(r.uniform(-300, 900, 9), r.uniform(120, 1750, 9))], 5) * .8)
    if D_ < t < D_ + .5 and (m := schreck(800, 760, 245, (t - D_) / .5, 8, 4)) is not None: X = tinte(X, m)
    if J_ > t > 7.3 or t > J_ + .3: X = tinte(X, dampf(t, 1700 - o + 0 if o > 0 else 420, 1060, 150) * .8) if o >= 1000 else X
    return X
def szene(t):
    if t < 3.0: return blatt1(t)
    if t < 3.27: return abziehen(blatt1(t), P.expand(3, H, W), (t - 3.0) / .27) if t < T2 else abziehen(blatt1(t), blatt2(t), (t - 3.0) / .27)
    if t < 5.72: return blatt2(t)
    if t < 5.99: return abziehen(blatt2(t), blatt3(t), (t - 5.72) / .27)
    return blatt3(t)
if __name__ == '__main__':
    if A.bilder:
        zs = [float(x) for x in A.bilder.split(',')]; os.makedirs(A.aus, exist_ok=True); L = []
        for t in zs:
            b = szene(t); L.append(F.interpolate(b[None], size=(768, 432), mode='area')[0]); Image.fromarray((b.clamp(0, 1).permute(1, 2, 0).numpy() * 255).round().astype('uint8')).save(f'{A.aus}/{t:06.2f}.png')
        n = 5; L += [torch.zeros(3, 768, 432)] * (-len(L) % n); r = torch.cat([torch.cat(L[i:i + n], 2) for i in range(0, len(L), n)], 1); Image.fromarray((r.clamp(0, 1).permute(1, 2, 0).numpy() * 255).round().astype('uint8')).save(f'{A.aus}/bogen.png')
    else:
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '9', '-g', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', A.aus], stdin=subprocess.PIPE)
        for f in range(A.von, A.bis): p.stdin.write((szene(f / 30).clamp(0, 1).permute(1, 2, 0) * 255).round().byte().numpy().tobytes())
        p.stdin.close(); print('ffmpeg', p.wait())
