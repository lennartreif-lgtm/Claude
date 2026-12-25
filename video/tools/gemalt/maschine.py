"""Kamera mit echter Tiefe, Zustände, Tuscheübergänge, Schnee, Dampf und Licht für gemalte Bilder. Alles auf 1080 x 1920, Werte 0..1, Kanäle vorn."""
import numpy as np, torch, torch.nn.functional as F, math, os
from PIL import Image, ImageDraw, ImageFilter
W, H = 1080, 1920
P = torch.tensor([243, 238, 228.])[:, None, None] / 255; K = torch.tensor([27, 25, 22.])[:, None, None] / 255
cl = lambda x: max(0., min(1., x)); mix = lambda a, b, u: a + (b - a) * u
def seg(t, a, b, e=None): u = cl((t - a) / max(1e-6, b - a)); return (e or sanft)(u)
lin = lambda u: u; sanft = lambda u: u * u * (3 - 2 * u); aus = lambda u: 1 - (1 - u) ** 3; ein = lambda u: u ** 3
sehr = lambda u: u ** 3 * (u * (u * 6 - 15) + 10)
yy, xx = torch.meshgrid(torch.arange(H).float() + .5, torch.arange(W).float() + .5, indexing='ij')
def lade(p): return torch.from_numpy(np.asarray(Image.open(p).convert('RGB')).copy()).float().permute(2, 0, 1) / 255
def probe(b, x, y, art='bilinear'):  # b: C,h,w  x,y in Bildpunkten
    h, w = b.shape[1:]; g = torch.stack((x * 2 / w - 1, y * 2 / h - 1), -1)[None]
    return F.grid_sample(b[None], g, mode=art, padding_mode='reflection', align_corners=False)[0]

class Bild:
    """Gemaltes Bild mit Tiefe und Zuständen"""
    def __init__(s, ordner, name, karten):
        s.b = lade(f'{ordner}/{name}.png'); s.b[1:] = torch.minimum(s.b[1:], s.b[:1]); d = torch.from_numpy(np.asarray(Image.open(f'{karten}/{name}.png').convert('L')).copy()).float()[None] / 255
        s.d = F.interpolate(d[None], size=s.b.shape[1:], mode='bilinear', align_corners=False)[0]; s.z = {}
        for f in os.listdir(ordner):
            if f.startswith(name + '_') and f.endswith('.npz'):
                q = np.load(f'{ordner}/{f}'); s.z[f[len(name) + 1:-4]] = (rr := torch.from_numpy(q['r']).float().permute(0, 3, 1, 2) / 255, *map(int, q['o'])); rr[:, 1:] = torch.minimum(rr[:, 1:], rr[:, :1])
    def mit(s, **st):
        """st: zustand = 0..1. Mehrere Stellen gleichzeitig möglich. Reihenfolge: letzter gewinnt"""
        b = s.b.clone()
        for n, u in st.items():
            if u <= 0 or n not in s.z: continue
            r, x, y = s.z[n]; k = cl(u) * (len(r) - 1); i = min(int(k), len(r) - 2); a = k - i
            b[:, y:y + r.shape[2], x:x + r.shape[3]] = r[i] * (1 - a) + r[i + 1] * a if a > .02 else r[i]
        return b

def kamera(tex, d, z=1.06, c=(540, 960), ziel=None, par=(0., 0.), dolly=0., d0=.35, atem=0., dreh=0., extra=None):
    """z Zoom um Bildpunkt c, der im Ausgabebild bei ziel liegt. par: Verschiebung von nah gegen fern in Punkten. dolly: Nahes wächst stärker."""
    zx, zy = ziel or c; X, Y = xx - zx, yy - zy
    if dreh: r = math.radians(-dreh); X, Y = X * math.cos(r) - Y * math.sin(r), X * math.sin(r) + Y * math.cos(r)
    qx, qy = c[0] + X / z, c[1] + Y / z
    if par != (0., 0.) or dolly or atem:
        bx, by = qx, qy
        for _ in range(3):
            v = probe(d, bx, by)[0] - d0; k = z * (1 + dolly * v)
            bx, by = c[0] + X / k - par[0] * v, c[1] + Y / k - par[1] * v - atem * (v + d0).clamp(0, .6)
        qx, qy = bx, by
    if extra is not None: qx, qy = extra(qx, qy)
    return probe(tex, qx, qy, 'bicubic').clamp(0, 1)

def rauschen(saat, zellen, okt=4):
    g = torch.Generator().manual_seed(saat); a = torch.zeros(1, 1, H, W); s = 0
    for o in range(okt):
        n = zellen * 2 ** o; q = .55 ** o; s += q
        a += q * F.interpolate(torch.rand(1, 1, n * 2 + 3, n + 3, generator=g), size=(H, W), mode='bicubic', align_corners=False)
    a = a[0, 0] / s; return (a - a.min()) / (a.max() - a.min())
NA, NB = rauschen(3, 5), rauschen(9, 26, 3)
def tusche(alt, neu, u, von=(540, 960), dunkel=.55, weite=None):
    """Nasser Tuscheübergang: neu läuft aus von über alt, mit Pigmentrand"""
    if u <= 0: return alt
    if u >= 1: return neu
    r = torch.sqrt((xx - von[0]) ** 2 + ((yy - von[1]) * .8) ** 2); m = weite or float(r.max())
    f = r / m + .34 * (NA - .5) + .07 * (NB - .5); lo, hi = float(f.min()), float(f.max()); k = lo - .12 + (hi - lo + .24) * u
    a = ((k - f) / .02).clamp(0, 1); a = a * a * (3 - 2 * a)
    rand = torch.exp(-((f - k + .012) / .02) ** 2) * .9 + torch.exp(-((f - k + .05) / .06) ** 2) * .35
    b = alt * (1 - a) + neu * a; s = (rand * dunkel * math.sin(math.pi * min(1, u * 1.15 + .05)) ** .5 if u < .82 else rand * dunkel * (1 - u) / .18 * .8).clamp(0, 1)
    return b * (1 - s) + K * s

class Schnee:
    def __init__(s, n=90, saat=1, gross=1.):
        r = np.random.default_rng(saat); s.p = r.random((n, 6)); s.g = gross
    def __call__(s, b, t, zug=0., staerke=1., maske=None, wind=18):
        """zug 0 = fällt senkrecht, 1 = kommt schnell auf die Scheibe zu. t ist die (weggerechnete) Zeit"""
        im = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(im)
        for a, q, tf, ph, gr, _ in s.p:
            ti = .25 + .75 * tf; v = 90 + 260 * ti; y = (q * (H + 200) + v * t) % (H + 200) - 100; x = (a * (W + 200) + wind * ti * math.sin(t * .9 + ph * 6.3) + wind * .7 * t * ti) % (W + 200) - 100
            rad = (2.2 + 6.5 * ti * ti * (.5 + gr)) * s.g; o = int(255 * (.35 + .6 * ti))
            if zug > .02:
                dx, dy = x - 540, y - 700; L = math.hypot(dx, dy) + 1; l = zug * (18 + 120 * ti); ex, ey = x + dx / L * l, y + dy / L * l
                dr.line((x, y, ex, ey), fill=o, width=max(2, int(rad * 1.3)))
                dr.ellipse((ex - rad * .7, ey - rad * .7, ex + rad * .7, ey + rad * .7), fill=o)
            else: dr.ellipse((x - rad, y - rad, x + rad, y + rad), fill=o)
        m = torch.from_numpy(np.asarray(im.filter(ImageFilter.GaussianBlur(1.6))).copy()).float() / 255 * staerke
        if maske is not None: m = m * maske
        return b * (1 - m) + P * m

DN = rauschen(21, 7, 4)
def dampf(b, t, x, y, h=420, br=70, st=.5, hell=False):
    """Dampffahne über (x, y): Rauschen steigt auf. hell: Papier auf dunkel, sonst Grau auf hell"""
    x0, x1, y0, y1 = max(0, int(x - br * 2.6)), min(W, int(x + br * 2.6)), max(0, int(y - h)), min(H, int(y))
    X, Y = xx[y0:y1, x0:x1], yy[y0:y1, x0:x1]; v = (y - Y) / h; mx = x + br * .8 * torch.sin(v * 5 + t * 1.1) * v
    n = probe(DN[None], X * 1.3 + 40 * torch.sin(v * 4 + t), (Y * .9 + t * 170) % H)[0]
    f = torch.exp(-((X - mx) / (br * (.35 + .9 * v))) ** 2) * (v * 7).clamp(0, 1) * (1 - v).clamp(0, 1) * ((n - .38) * 3.2).clamp(0, 1) * st
    z = P if hell else torch.tensor([150, 143, 133.])[:, None, None] / 255; b = b.clone(); q = b[:, y0:y1, x0:x1]; f = f * (1 - .8 * ((q[0] - q[1]) / .3).clamp(0, 1))  # auf dem roten Pullover sähe Dampf wie ein Fleck aus
    b[:, y0:y1, x0:x1] = q * (1 - f) + z * f; return b
def lichtfleck(b, x, y, r, st, farbe=P):
    f = torch.exp(-(((xx - x) / r) ** 2 + ((yy - y) / r) ** 2)) * st; return b * (1 - f) + farbe * f
def licht(b, st):  # multiplikativ, warm bleibt Papier
    return (b * st).clamp(0, 1)
def blinz(t, *ab, d=.2): return max([math.sin(math.pi * cl((t - a) / d)) for a in ab] + [0])
def rausschnitt(voll, leer, box, schwelle=.045, fuell=False):
    """Gegenstand aus zwei Bildern (mit und ohne) als Bild + Maske"""
    x, y, w, h = box; a, b = voll[:, y:y + h, x:x + w], leer[:, y:y + h, x:x + w]; m = ((a - b).abs().amax(0)[None, None] - schwelle).clamp(0, .05) / .05
    m = -F.max_pool2d(-F.max_pool2d(m, 9, 1, 4), 7, 1, 3); m = F.avg_pool2d(m, 5, 1, 2)[0]
    if fuell:
        from scipy import ndimage as nd
        v = np.pad(m[0].numpy() > .5, 1, constant_values=False); v[:, -1] = x + w >= W; v = nd.binary_fill_holes(nd.binary_closing(v, iterations=5))[1:-1, 1:-1]; lab, n = nd.label(v); v = lab == 1 + np.argmax(nd.sum(v, lab, range(1, n + 1))); m = torch.from_numpy(nd.gaussian_filter(v.astype(np.float32), 1.2))[None]
    ra = lambda n, a0, b0: torch.minimum(torch.arange(n).float() / 14 if a0 else torch.ones(n), torch.arange(n).flip(0).float() / 14 if b0 else torch.ones(n)).clamp(0, 1)
    return a, m * ra(h, y > 0, y + h < H)[:, None] * ra(w, x > 0, x + w < W)[None], (x, y)
def lege(b, g, dx=0., dy=0., dreh=0., um=None, s=1., o=1., schatten=0.):
    """Gegenstand aus rausschnitt versetzt, gedreht (um Punkt im Bild) auflegen"""
    a, m, (x, y) = g; h, w = a.shape[1:]; ux, uy = um or (x + w / 2, y + h / 2); r = math.radians(-dreh)
    X, Y = xx - dx - ux, yy - dy - uy; X, Y = (X * math.cos(r) - Y * math.sin(r)) / s, (X * math.sin(r) + Y * math.cos(r)) / s
    gx, gy = X + ux - x, Y + uy - y; g2 = torch.stack((gx * 2 / w - 1, gy * 2 / h - 1), -1)[None]
    q = lambda c: F.grid_sample(c[None], g2, mode='bilinear', padding_mode='zeros', align_corners=False)[0]
    mm = q(m) * o; bb = q(a * m) / q(m).clamp(min=1e-3)
    if schatten: b = b * (1 - schatten * q(torch.roll(m, (14, 10), (1, 2))) * (1 - mm))
    return b * (1 - mm) + bb * mm
def saum(b, oben=0., unten=0.):  # dunkle oder helle Ruhezone unter dem Untertitel nur bei Bedarf
    f = ((yy - 1180) / 160).clamp(0, 1) * unten; return b * (1 - f)
