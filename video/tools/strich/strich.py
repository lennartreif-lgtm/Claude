"""Handzeichnung in Bewegung: macht aus einem Tuschebild einen Fineliner-Strich mit Schraffur und Buntstift-Rot
und bewegt ihn wie Zeichentrick. Ein Blatt hat vier Schichten: 0 Linie, 1 Schraffur, 2 Rot, 3 Dunkel auf Rot."""
import math, numpy as np, torch, torch.nn.functional as F
from PIL import Image
from scipy import ndimage as nd
W, H = 1080, 1920
f3 = lambda r, g, b: torch.tensor([r, g, b]).float()[:, None, None] / 255
P, K, R = f3(243, 238, 228), f3(27, 25, 22), f3(200, 55, 45)
yy, xx = torch.meshgrid(torch.arange(H).float() + .5, torch.arange(W).float() + .5, indexing='ij')
cl = lambda x: max(0., min(1., x)); mix = lambda a, b, u: a + (b - a) * u
sanft = lambda u: u * u * (3 - 2 * u); aus = lambda u: 1 - (1 - u) ** 3; ein = lambda u: u ** 3; lin = lambda u: u
def seg(t, a, b, e=sanft): return e(cl((t - a) / max(1e-6, b - a)))
def feder(x, w=16, d=7): return 0. if x <= 0 else math.exp(-d * x) * math.sin(w * x)   # Nachschwingen ab 0
def ueber(t, a, b, p=1.7):  # läuft über das Ziel hinaus und setzt sich
    u = cl((t - a) / (b - a)) - 1; return 0. if t <= a else u * u * ((p + 1) * u + p) + 1
takt = lambda t, n=12: math.floor(t * n + 1e-4) / n   # Zeichentrick auf Zweier: 12 Zeichnungen je Sekunde

def _weich(n, s, saat): r = nd.gaussian_filter(np.random.default_rng(saat).standard_normal(n), s); return (r / r.std()).astype(np.float32)
def schraffur(h, w, winkel, abst, dicke, saat, laenge=70):
    """parallele Striche mit Zittern, Druck und Lücken"""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); a = math.radians(winkel); u = x * math.cos(a) + y * math.sin(a); v = -x * math.sin(a) + y * math.cos(a)
    q = _weich((h // 4 + 1, w // 4 + 1), 14, saat).repeat(4, 0).repeat(4, 1)[:h, :w]; v = v + q * abst * .32; n = np.floor(v / abst).astype(int); d = np.abs(v / abst - n - .5) * abst
    j = np.random.default_rng(saat + 5).random(4001)[n % 4001]; dr = .75 + .5 * np.random.default_rng(saat + 6).random(4001)[n % 4001]; ph = (u / laenge + j) % 1
    return np.clip(dicke * dr * np.clip(np.minimum(ph, 1 - ph) * 9, 0, 1) ** .5 - d + .5, 0, 1).astype(np.float32)
def blatt(datei, groesse=(W, H), schraff=1., ausschnitt=None):
    im = Image.open(datei).convert('RGB')
    if ausschnitt: im = im.crop(ausschnitt)
    w, h = groesse; a = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32); L = a.mean(2) / 255
    rot = np.clip((a[..., 0] - np.maximum(a[..., 1], a[..., 2]) - 14) / 80, 0, 1); lr, n = nd.label(rot > .4); gr = nd.sum(np.ones_like(L), lr, range(n + 1)); rot = rot * ((gr[lr] > 2500) & (lr > 0))  # kleine rote Flecken sind kein Pullover
    if (rot > .5).any():  # Löcher im Rot (Spritzer, Körnung) schließen
        zu = nd.binary_closing(rot > .3, iterations=3); lo, n = nd.label(~zu); gl = nd.sum(np.ones_like(L), lo, range(n + 1)); zu = zu | ((gl[lo] < 1500) & (lo > 0)); rot = np.maximum(rot, zu * (L > .16) * .9 + zu * .0)
    Lk = np.where(rot > .3, a[..., 0] / 255 * 1.05, L); G = nd.gaussian_filter; g1 = G(Lk, 1.1)
    linie = np.clip((.97 * G(Lk, 5.5) - g1 - .022) / .05, 0, 1); linie = np.maximum(linie, np.clip((.27 - g1) / .07, 0, 1) * (G(Lk, 3) < .3))
    lab, n = nd.label(linie > .35); gr = nd.sum(np.ones_like(L), lab, range(n + 1)); linie = linie * ((gr[lab] > 60) | (linie <= .35)) * np.clip(linie * 3 - .4, 0, 1)
    im_rot = nd.binary_erosion(rot > .35, iterations=2); la, n = nd.label(linie > .3); gr = nd.sum(np.ones_like(L), la, range(n + 1)); inn = nd.mean(im_rot, la, range(n + 1)); linie = np.where((gr[la] < 420) & (inn[la] > .8) & (la > 0), 0, linie)
    ton = G(Lk, 7); kein = rot < .3; s = np.maximum.reduce([schraffur(h, w, -52, 11, 1.15, 1) * (ton < .70), schraffur(h, w, -60, 8.5, 1.35, 2) * (ton < .50), schraffur(h, w, 28, 10, 1.2, 3) * (ton < .36)]) * kein * .8 * schraff
    rm = G((rot > .35).astype(np.float32), 1.5); dunkel = G(a[..., 0] / 255, 6) < .66
    r = np.maximum(schraffur(h, w, -38, 9, 4.6, 4, 260), .35) * np.clip(1.05 + .13 * _weich((h, w), .8, 9), 0, 1); r = np.maximum(r, schraffur(h, w, -30, 8, 4.2, 6, 200) * dunkel) * rm
    return torch.from_numpy(np.stack([linie, s, r, schraffur(h, w, -66, 9, 1.6, 7) * dunkel * rm * .75]).astype(np.float32))
def farbe(b, grund=P):
    """Schichten auf Papier. grund: Farbe oder fertiges Bild"""
    o = grund.expand(3, *b.shape[1:]); o = o * (1 - b[2:3]) + R * b[2:3]; o = o * (1 - b[3:4]) + (K * .6 + R * .3) * b[3:4]; o = o * (1 - b[1:2]) + K * b[1:2]; return o * (1 - b[:1]) + K * b[:1]
def probe(b, x, y, rand='zeros'):
    h, w = b.shape[1:]; return F.grid_sample(b[None], torch.stack((x * 2 / w - 1, y * 2 / h - 1), -1)[None], mode='bilinear', padding_mode=rand, align_corners=False)[0]

# ---- Bewegung: rückwärts gerechnete Abbildungen, werden nacheinander auf x, y angewandt ----
_z = [torch.from_numpy(np.stack([np.kron(_weich((H // 8, W // 8), 4.5, 40 + 2 * i + k), np.ones((8, 8), np.float32)) for k in (0, 1)])) for i in range(4)]
_z = [F.avg_pool2d(z[None], 9, 1, 4)[0] for z in _z]
def zittern(x, y, t, st=1.3, n=8):
    """jede neue Zeichnung sitzt einen Hauch anders"""
    z = _z[(int(t * n + 1e-4) * 7) % 4]; return x + z[0] * st, y + z[1] * st
def gelenk(x, y, um, r, dreh=0., dx=0., dy=0., s=1., hart=2., rx=None):
    """dreht, schiebt und streckt alles im Umkreis r (weich auslaufend) um den Punkt um. mitte: (x, y) des bewegten Teils"""
    (px, py), (mx, my) = um if isinstance(um[0], tuple) else (um, um)
    g = torch.exp(-(((x - mx - dx) / (rx or r)) ** 2 + ((y - my - dy) / r) ** 2) ** hart); a = math.radians(-dreh); c, n = math.cos(a), math.sin(a); X, Y = x - px - dx, y - py - dy
    return x + g * ((X * c - Y * n) / s + px - x), y + g * ((X * n + Y * c) / s + py - y)
def kamera(x, y, z=1., c=(540, 960), dreh=0., dx=0., dy=0.):
    a = math.radians(-dreh); X, Y = (x - 540 - dx) / z, (y - 960 - dy) / z; return c[0] + X * math.cos(a) - Y * math.sin(a), c[1] + X * math.sin(a) + Y * math.cos(a)

# ---- Zeichnen: der Stift fährt einen Weg ab, die Linien erscheinen hinter ihm ----
class Weg:
    def __init__(s, punkte, schritte=260):
        p = np.array(punkte, float); q = np.concatenate([2 * p[:1] - p[1:2], p, 2 * p[-1:] - p[-2:-1]]); o = []
        for i in range(1, len(q) - 2):
            for u in np.linspace(0, 1, 24, endpoint=False): o.append(.5 * ((2 * q[i]) + (-q[i - 1] + q[i + 1]) * u + (2 * q[i - 1] - 5 * q[i] + 4 * q[i + 1] - q[i + 2]) * u * u + (-q[i - 1] + 3 * q[i] - 3 * q[i + 1] + q[i + 2]) * u ** 3))
        o = np.array(o + [p[-1]]); l = np.r_[0, np.cumsum(np.hypot(*np.diff(o, axis=0).T))]; s.l = l / l[-1]; s.p = o; s.n = schritte; s.k = None
    def ort(s, u): return float(np.interp(u, s.l, s.p[:, 0])), float(np.interp(u, s.l, s.p[:, 1]))
    def karte(s, weit=1.):
        """je Bildpunkt: wann der Stift am nächsten vorbeikommt (früh zählt mehr), auf 1/8 gerechnet"""
        if s.k is None:
            y, x = np.mgrid[0:H // 8, 0:W // 8].astype(np.float32) * 8 + 4; best = np.full(x.shape, 1e9, np.float32); wann = np.zeros_like(x)
            for i in range(s.n + 1):
                u = i / s.n; a, b = s.ort(u); d = np.hypot(x - a, y - b) + 40 * u; m = d < best; best[m] = d[m]; wann[m] = u
            wann = nd.gaussian_filter(wann, 1.2) + _weich(wann.shape, 1.5, 77) * .012; s.k = F.interpolate(torch.from_numpy(wann)[None, None], size=(H, W), mode='bilinear')[0, 0]; s.d = F.interpolate(torch.from_numpy(best)[None, None], size=(H, W), mode='bilinear')[0, 0]
        return s.k
    def maske(s, u): return torch.ones(H, W) if u >= 1 else ((u * 1.03 - s.karte()) / .012).clamp(0, 1) if u > 0 else torch.zeros(H, W)
def kritzel(x0, y0, x1, y1, n, schraeg=.35, saat=0):
    """Zickzack zum Ausmalen"""
    r = np.random.default_rng(saat); o = []
    for i in range(n + 1):
        v = i / n; y = mix(y0, y1, v); j = r.normal(0, 14, 2); o.append(((x0 if i % 2 else x1) + j[0], y + (schraeg * (x1 - x0) * (.5 if i % 2 else -.5)) * .5 + j[1]))
    return o
