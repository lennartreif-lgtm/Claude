"""LAVUR: kleine Malmaschine für Tuschewäsche auf Papier (Paket 38, Illustrator, 24.12.2026).
Malt Formen als Lagen aus verdünnter Tusche: unregelmäßiger Rand, dunkler Pigmentsaum, Wolken, Papierkorn, nasse Kanten, trockener Pinsel.
Ergebnis sind fertige Ebenen als WebP mit Alpha, die Remotion nur noch verschiebt. Nur Papier und Tusche, Grau ist verdünnte Tusche.
Einheiten = Bildpunkte im Video. x0, y0 = linke obere Ecke der Ebene in Szenenkoordinaten, s = Auflösung je Bildpunkt.
"""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

PAPIER = np.array([243, 238, 228], np.float32)
TUSCHE = np.array([27, 25, 22], np.float32)
WARM = np.array([24, 14, 2], np.float32)

import os
FLACH = os.environ.get('FLACH') == '1'; FLACH_AB = .34

def _rauschen(h, w, z, rng):
    """weiches Rauschen mit Korngröße z (Pixel), Mittel 0, Streuung 1"""
    gh, gw = int(h / z) + 4, int(w / z) + 4
    n = nd.zoom(rng.standard_normal((gh, gw)).astype(np.float32), z if z > 1 else 1, order=3)[:h, :w]
    return (n - n.mean()) / (n.std() + 1e-6)

def glatt(pts, zu=False, n=14):
    """Catmull-Rom durch die Punkte"""
    p = [np.array(q[:2], float) for q in pts]; m = len(p); out = []
    g = (lambda i: p[i % m]) if zu else (lambda i: p[max(0, min(m - 1, i))])
    for i in range(m if zu else m - 1):
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not zu: out.append(p[-1])
    return [tuple(q) for q in out]

def ell(cx, cy, rx, ry=None, a0=0, a1=360, dreh=0, n=72):
    ry = rx if ry is None else ry; w = np.radians(np.linspace(a0, a1, n)); d = np.radians(dreh)
    x, y = rx * np.cos(w), ry * np.sin(w)
    return [(cx + a * np.cos(d) - b * np.sin(d), cy + a * np.sin(d) + b * np.cos(d)) for a, b in zip(x, y)]

def rect(x, y, w, h, r=0):
    if r <= 0: return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    return ell(x + w - r, y + r, r, a0=-90, a1=0, n=10) + ell(x + w - r, y + h - r, r, a0=0, a1=90, n=10) + ell(x + r, y + h - r, r, a0=90, a1=180, n=10) + ell(x + r, y + r, r, a0=180, a1=270, n=10)

def dreh(pts, w, um=(0, 0), v=(0, 0), s=1):
    c, q = np.cos(np.radians(w)), np.sin(np.radians(w)); ox, oy = um
    return [(ox + v[0] + s * ((x - ox) * c - (y - oy) * q), oy + v[1] + s * ((x - ox) * q + (y - oy) * c)) for x, y, *_ in pts]

def viele(f):
    return f if f and isinstance(f[0], list) else [f]

class Blatt:
    def __init__(self, w, h, x0=0, y0=0, s=1.5, seed=1, papier=False):
        self.s, self.x0, self.y0 = s, x0, y0; self.W, self.H = int(round(w * s)), int(round(h * s)); self.rng = np.random.default_rng(seed)
        self.D = np.zeros((self.H, self.W), np.float32); self.A = np.full((self.H, self.W), 1.0 if papier else 0.0, np.float32); self.M = 1.0  # M = weicher Auslauf der ganzen Ebene
        r = np.random.default_rng(seed + 77); H, W = self.H, self.W
        self.grob = _rauschen(H, W, 150 * s, r) * .75 + _rauschen(H, W, 60 * s, r) * .5
        self.mitt = _rauschen(H, W, 46 * s, r) * .85 + _rauschen(H, W, 19 * s, r) * .45
        self.fein = _rauschen(H, W, 7 * s, r) * .8 + _rauschen(H, W, 3 * s, r) * .35
        k = nd.gaussian_filter(r.standard_normal((H, W)).astype(np.float32), 0.62 * s); k /= k.std()
        self.korn = np.clip(k * .75 + _rauschen(H, W, 3.4 * s, r) * .35, -2.2, 2.2)  # Büttenkorn: Täler sammeln Pigment

    # ---- Masken ----
    def _fenster(self, polys, rand):
        a = np.concatenate([np.asarray([q[:2] for q in p], np.float32) for p in polys]); s = self.s
        x1, y1 = (a.min(0) - [self.x0, self.y0]) * s - rand * s; x2, y2 = (a.max(0) - [self.x0, self.y0]) * s + rand * s
        x1, y1, x2, y2 = max(0, int(x1)), max(0, int(y1)), min(self.W, int(x2) + 1), min(self.H, int(y2) + 1)
        return (slice(y1, y2), slice(x1, x2)) if x2 > x1 + 1 and y2 > y1 + 1 else None
    def maske(self, form, f):
        polys = viele(form); h, w = f[0].stop - f[0].start, f[1].stop - f[1].start
        im = Image.new('L', (w * 2, h * 2)); d = ImageDraw.Draw(im); s = self.s * 2
        for p in polys: d.polygon([((q[0] - self.x0) * s - f[1].start * 2, (q[1] - self.y0) * s - f[0].start * 2) for q in p], fill=255)
        return np.asarray(im.reduce(2), np.float32) / 255
    def abstand(self, form, f):
        m = self.maske(form, f); b = m > .5
        d = nd.distance_transform_edt(b).astype(np.float32) - nd.distance_transform_edt(~b).astype(np.float32)
        d = np.where(np.abs(d) <= 1.01, (m - .5) * 1.4, d - np.sign(d) * .5)
        return d / self.s

    # ---- Malen ----
    def grund(self, form, deck=1.0, weich=0):
        """legt deckendes Papier unter eine Form (verdeckt, was in dieser Ebene dahinter liegt)"""
        f = self._fenster(viele(form), 4)
        if not f: return
        m = self.maske(form, f) * deck
        if weich: m = np.clip(self.abstand(form, f) / weich, 0, 1); m = m * m * (3 - 2 * m) * deck
        self.D[f] *= 1 - m; self.A[f] = np.maximum(self.A[f], m)
    def lage(self, form, ton, rau=2.5, saum=.75, sw=3.2, wolke=.15, korn=.13, weich=0, kante=.3, verlauf=None, nur=None, nicht=None, licht=None, lw=26):
        """eine Wäsche. ton 0..1, rau = Ausfransung, saum = Pigmentrand, weich = nasse Kante in px, kante = wie stark sie ausfranst, nur / nicht = Formen zum Beschneiden,
        licht = (dx, dy): nur der Teil, der vom Licht abgewandt ist (Form minus verschobene Form), lw = Weichheit dieser Schattenkante"""
        if FLACH: return self._flach(form, ton, nur, nicht, licht, weich, rau)
        polys = viele(form); f = self._fenster(polys, 14 + weich * 2 + rau * 2)
        if not f: return self
        d = self.abstand(polys, f) + rau * (.5 * self.mitt[f] + .22 * self.fein[f])
        if weich: a = np.clip((d + weich * (.25 + kante * self.grob[f])) / (2 * weich) + .5, 0, 1); a = a * a * (3 - 2 * a)
        else: a = np.clip(d * self.s * .8 + .5, 0, 1)
        x = 1 + wolke * (1 - .6 * ton) * (.8 * self.grob[f] + .3 * self.mitt[f])
        if not weich:
            x += saum * np.exp(-np.maximum(d, 0) / sw) * np.clip(.75 + .55 * self.mitt[f] + .3 * self.grob[f], 0, 2) - .16 * np.exp(-((d - 4 * sw) / (2.6 * sw)) ** 2)
        if licht:
            e = self.abstand([[(q[0] + licht[0], q[1] + licht[1]) for q in p] for p in polys], f)
            u = np.clip((-e + lw * .22 * (self.grob[f] + .6 * self.mitt[f])) / (2 * lw) + .5, 0, 1); a = a * u * u * (3 - 2 * u)
            if lw < 9: x += saum * .8 * np.exp(-np.abs(e) / sw)
        if verlauf is not None:
            Y, X = np.mgrid[f]; x *= np.clip(verlauf(X / self.s + self.x0, Y / self.s + self.y0, self.grob[f] * .6 + self.mitt[f] * .4), 0, 3)
        t = np.clip(ton * np.maximum(x, .05), 0, .97); t = t * (1 + korn * self.korn[f] * (1.15 - t))
        if nur is not None: a = a * self.maske(nur, f)
        if nicht is not None: a = a * (1 - self.maske(nicht, f))
        self.D[f] = 1 - (1 - self.D[f]) * (1 - np.clip(a * t, 0, .985)); return self
    def _flach(self, form, ton, nur, nicht, licht, weich, rau):
        """FLACH=1: Look der Pakete 35 bis 37. Keine Wäsche, nur glatte Flächen in Papier, Grau und Tusche. Schatten werden Schraffur"""
        polys = viele(form); f = self._fenster(polys, 4)
        if not f: return self
        if licht:
            if ton < .3 or weich: return self
            g = self.maske(polys, f) * (1 - self.maske([[(q[0] + licht[0] * .8, q[1] + licht[1] * .8) for q in p] for p in polys], f)); Y, X = np.mgrid[f]
            t = .9 * np.clip(1.6 - np.abs(((X + Y * .72) / self.s) % 11 - 5.5), 0, 1)
        else:
            if ton < FLACH_AB or weich > 12: return self
            g = self.maske(polys, f); t = .95 if ton > .7 else .5
        if nur is not None: g = g * self.maske(nur, f)
        if nicht is not None: g = g * (1 - self.maske(nicht, f))
        self.D[f] = np.maximum(self.D[f], g * t); return self
    def aussparen(self, form, kraft=1.0, weich=0, rau=2, nur=None):
        """nimmt Tusche weg: Papierlicht"""
        if FLACH and (weich > 12 or kraft < .5): return self
        polys = viele(form); f = self._fenster(polys, 12 + 2 * weich)
        if not f: return self
        d = self.abstand(polys, f) + rau * (.6 * self.mitt[f] + .3 * self.fein[f])
        a = np.clip((d + weich * .4 * self.grob[f]) / (2 * weich) + .5, 0, 1) if weich else np.clip(d * self.s * .8 + .5, 0, 1)
        if nur is not None: a = a * self.maske(nur, f)
        self.D[f] *= 1 - a * kraft; return self
    def zug(self, pts, w=5, a=.25, e=.2, m=.45, ton=.95, rund=True, trocken=0, weiss=False, nur=None, k=None, zu=False, zitter=.12):
        """Pinselstrich mit Druck. a, e = Breite am Anfang und Ende (Anteil), m = dickste Stelle, trocken 0..1 lässt Papier durchblitzen"""
        p = np.asarray(glatt(pts, zu) if rund else [q[:2] for q in pts], float)
        if zu: p = np.vstack([p, p[:2]])
        l = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        if l[-1] < 1: return self
        n = max(6, int(l[-1] / 2.5)); u = np.linspace(0, l[-1], n); q = np.c_[np.interp(u, l, p[:, 0]), np.interp(u, l, p[:, 1])]; u /= l[-1]
        t = np.gradient(q, axis=0); t /= np.hypot(t[:, 0], t[:, 1])[:, None] + 1e-9; nrm = np.c_[-t[:, 1], t[:, 0]]
        b = np.where(u < m, a + (1 - a) * np.sin(np.clip(u / m, 0, 1) * np.pi / 2), e + (1 - e) * np.sin(np.clip((1 - u) / (1 - m + 1e-6), 0, 1) * np.pi / 2))
        if zu: b = .78 + .22 * np.sin(u * 2 * np.pi * 1.5 + 1)
        ru = lambda z: (lambda g: (g / (g.std() + 1e-6))[60:60 + n].clip(-2.2, 2.2))(nd.gaussian_filter1d(self.rng.standard_normal(n + 240), z))
        b = b * (1 + zitter * ru(max(1.5, w * 1.2))) * w / 2; q = q + nrm * (ru(14) * min(.7, w * .12))[:, None]
        poly = np.vstack([q + nrm * b[:, None], (q - nrm * b[:, None])[::-1]])
        teile = [[tuple(z) for z in poly]] + ([ell(q[0][0], q[0][1], b[0], n=12), ell(q[-1][0], q[-1][1], b[-1], n=12)] if w > 2 else [])
        f = self._fenster(teile, 4)
        if not f: return self
        g = self.maske(teile, f)
        if trocken: g = g * np.clip(1.6 - trocken * (1.1 + self.korn[f] * 1.1 + .7 * self.mitt[f]), 0, 1)
        else: g = g * np.clip(1 - .05 * np.maximum(self.korn[f] - .8, 0), 0, 1)
        if nur is not None: g = g * self.maske(nur, f)
        if weiss: self.D[f] *= 1 - g * ton; self.A[f] = np.maximum(self.A[f], g * ton)
        else: self.D[f] = np.maximum(self.D[f], 0) + (1 - self.D[f]) * g * ton
        if k: self.A[f] = np.maximum(self.A[f], g)
        return self
    def umriss(self, form, w=5, teile=1, luecke=0, **o):
        """geschlossene Kontur, dickere Schattenseite rechts unten kommt über zweiten Zug"""
        for p in viele(form): self.zug(p, w, zu=True, rund=False, **o)
        return self
    def spritzer(self, cx, cy, r, n=20, gr=(1, 4), weiss=False, ton=.8):
        for _ in range(n):
            w, l = self.rng.uniform(0, 6.28), r * self.rng.power(1.4); g = self.rng.uniform(*gr) * (1 - .5 * l / r); p = ell(cx + l * np.cos(w), cy + l * np.sin(w), g, g * self.rng.uniform(.7, 1), n=14)
            self.aussparen(p, ton, rau=.4) if weiss else self.lage(p, ton, rau=.4, saum=.2)
        return self
    def schraff(self, form, winkel=55, abstand=9, w=2, ton=.8, locker=.25, laenge=None):
        polys = viele(form); a = np.concatenate([np.asarray([q[:2] for q in p]) for p in polys]); (x1, y1), (x2, y2) = a.min(0), a.max(0)
        c, q = np.cos(np.radians(winkel)), np.sin(np.radians(winkel)); R = np.hypot(x2 - x1, y2 - y1) / 2; mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        for v in np.arange(-R, R, abstand):
            v += self.rng.normal(0, abstand * .13); l = R * (1 - locker * self.rng.random())
            self.zug([(mx - q * v - c * R, my + c * v - q * R), (mx - q * v + c * l, my + c * v + q * l)], w, a=.7, e=.15, m=.3, ton=ton, rund=False, nur=form)
        return self

    # ---- Ausgabe ----
    def bild(self):
        al = self.A + self.D - self.A * self.D; D = self.D[..., None]
        vor = (self.A * (1 - self.D))[..., None] * PAPIER + D * (WARM + (TUSCHE - WARM) * D)  # dünne Wäsche ist wärmer, so trifft sie das CI-Grau
        rgb = np.where(al[..., None] > 1e-3, vor / np.maximum(al, 1e-3)[..., None], TUSCHE)
        return Image.fromarray(np.dstack([rgb, al * self.M * 255]).clip(0, 255).round().astype(np.uint8), 'RGBA')
    def negativ(self):
        """dieselbe Malerei als Licht: Papierfarbe, Deckung = Tuschedichte (Spiegelung, Lichtbahn, Schnee)"""
        return Image.fromarray(np.dstack([np.broadcast_to(PAPIER, (self.H, self.W, 3)), self.D * 255]).clip(0, 255).round().astype(np.uint8), 'RGBA')
    def speichern(self, pfad, q=88, neg=False):
        if neg: self.negativ().save(pfad, 'WEBP', quality=q, alpha_quality=92, method=4); return self
        im = self.bild()
        if np.min(self.A * self.M) > .999: im = im.convert('RGB')
        im.save(pfad, 'WEBP', quality=q, alpha_quality=92, method=4); return self
