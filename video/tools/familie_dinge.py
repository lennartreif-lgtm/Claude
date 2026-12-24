"""DINGE. Autoschlüssel (Ursprung = Ringloch, zeigt nach rechts, 230 lang), Zündung (Schloss bei 330/1060), Blinkerpfeile, Kacheln der Lavur, Flut."""
from familie_malen import *
@ebene('schluessel', -30, -60, 270, 120, 5, 71)
def _(b):
    # Bart: gefräste Bahn, Spitze. Kopf: dunkler Funkschlüssel mit drei Tasten, kein Zeichen einer Marke
    ba = [(96, -13), (208, -13), (219, -5), (219, 5), (208, 13), (96, 13)]; b.lage([(a + 5, c + 12) for a, c in ba], .4, weich=5); b.grund(ba); b.lage(ba, .24, rau=.4); b.lage(ba, .4, licht=(0, -9), lw=4, rau=.4)
    ba2 = [(112, 0), (128, 6), (142, -5), (156, 5), (170, -4), (184, 5), (200, 0)]; b.zug(ba2, 6.5, ton=.55, a=.7, e=.5); b.zug([(x, y - 1.5) for x, y in ba2], 2, ton=.95, a=.7, e=.5); b.zug(ba, 4.8, zu=True, rund=False)
    for x in (134, 152, 178): b.grund([(x - 6, 15), (x, 8), (x + 6, 15)]); loch3(b, [(x - 6, 16.5), (x, 7), (x + 6, 16.5)]); b.zug([(x - 6, 13), (x, 7), (x + 6, 13)], 3, a=.8, e=.8, rund=False)
    ko = glatt([(-16, 0), (-12, -20), (6, -31), (50, -36), (88, -30), (101, -16), (102, 16), (88, 30), (50, 36), (6, 31), (-12, 20)], zu=True); b.lage([(a + 5, c + 13) for a, c in ko], .5, weich=6); b.grund(ko); b.lage(ko, .74, rau=.6); b.lage(ko, .6, licht=(-8, -12), lw=6, rau=.6)
    b.zug(glatt([(-8, -14), (8, -25), (50, -30), (84, -24)]), 5, weiss=True, ton=.72, trocken=.2); b.zug(ko, 4.6, zu=True, rund=False); b.zug(glatt([(-4, 0), (0, -14), (14, -22), (50, -26), (80, -22), (90, -10), (90, 10), (80, 22), (50, 26), (14, 22), (0, 14)], zu=True), 1.8, zu=True, weiss=True, ton=.4)
    lo = ell(0, 0, 8.5); loch3(b, lo); b.zug(ell(0, 0, 9.5), 3, zu=True, rund=False)
    for i, x in enumerate((26, 50, 74)):
        t = rect(x - 9.5, -14, 19, 28, 7); b.grund(t); b.lage(t, .14, rau=.3); b.lage(t, .3, licht=(-3, -5), lw=3, rau=.3); b.zug(t, 2, zu=True, rund=False)
        if i < 2: b.lage(rect(x - 5, -1, 10, 8, 1.5), .95, rau=.1, saum=0); b.zug(ell(x + (3 if i else 0), -2.5, 3.6, 5, 180, 360, n=16), 1.8, a=.9, e=.9, m=.5)
        else: b.zug([(x - 6, 5), (x - 5, -2), (x + 1, -4), (x + 6, 1), (x + 6, 5)], 1.8, zu=True, rund=False)
def loch3(b, form):
    f = b._fenster(viele(form), 2); m = b.maske(form, f); b.D[f] *= 1 - m; b.A[f] *= 1 - m
@ebene('ring', -40, -40, 80, 80, 5, 72)
def _(b):
    o = ell(0, 0, 27); b.zug(o, 7.5, zu=True, rund=False, zitter=.03); b.zug(ell(0, 0, 27, a0=170, a1=290), 2.8, weiss=True, ton=.85); b.zug(ell(0, 0, 23, a0=20, a1=100), 1.6, weiss=True, ton=.5)
@ebene('anhaenger', -50, -10, 100, 150, 5, 73)
def _(b):
    # Kettchen und kleines Haus aus Metall. Hängt von (0, 0) nach unten
    for i in range(4): b.zug(ell(0, 6 + i * 11, 3.4 if i % 2 else 5, 7), 2.4, zu=True, rund=False)
    h = [(-30, 82), (0, 50), (30, 82), (30, 86), (23, 86), (23, 124), (-23, 124), (-23, 86), (-30, 86)]; b.lage([(a + 5, c + 7) for a, c in h], .4, weich=4); b.grund(h); b.lage(h, .26, rau=.5); b.lage(h, .4, licht=(-8, -8), lw=5, rau=.5); b.zug(h, 4, zu=True, rund=False); t = rect(-7, 98, 14, 26); b.grund(t); b.zug(t, 2.6, zu=True, rund=False); b.zug([(-20, 80), (-2, 62)], 3, weiss=True, ton=.8); b.zug(ell(0, 55, 3), 1.8, zu=True, rund=False)
LO = (330, 1060)
@ebene('zuendung', -60, -60, 1200, 2040, 1.3, 74, True)
def _(b):
    # Nah unter dem Lenkrad, noch hell: Verkleidung der Lenksäule, Kranz oben, Schloss. Fläche um (600, 640) ruhig, dort bleibt die Tür trocken
    a = rect(-60, -60, 1200, 2040); b.lage(a, .10); b.lage(a, .16, weich=90, wolke=.08, verlauf=lambda X, Y, n: np.clip((np.hypot(X - 620, (Y - 640) * .8) - 420) / 620 + .1 * n, 0, 1.4))
    # Armaturenbrett: Kante und Zierleiste
    b.lage([(-60, 214), (1140, 150), (1140, 250), (-60, 330)], .16, weich=20); b.zug([(-60, 212), (500, 176), (1140, 150)], 5, a=.9, e=.9, ton=.85); b.zug([(-60, 326), (500, 276), (1140, 246)], 3, a=.9, e=.9, ton=.55)
    # Säule: runde Verkleidung von links unten
    s = glatt([(-60, 760), (120, 742), (330, 778), (500, 880), (566, 1050), (536, 1230), (400, 1360), (180, 1420), (-60, 1430)]) + [(-60, 760)]; b.lage([(p + 34, q + 30) for p, q in s], .3, weich=26); b.grund(s); b.lage(s, .16); b.lage(s, .3, licht=(-70, -60), lw=40); b.lage(s, .3, licht=(-20, -20), lw=12); b.zug(s[:-1], 7); b.zug(glatt([(-60, 800), (120, 782), (310, 814), (440, 886)]), 11, weiss=True, ton=.9, trocken=.3); b.zug(glatt([(-60, 1150), (60, 1168), (190, 1140)]), 2.6, ton=.5)
    # Lenkradkranz oben links angeschnitten
    o = glatt([(-60, 640), (150, 610), (340, 500), (450, 330), (490, 120), (480, -60)]); i = glatt([(388, -60), (396, 110), (360, 290), (270, 430), (120, 520), (-60, 548)]); p = o + i; b.lage([(q + 22, r + 34) for q, r in p], .28, weich=18); b.grund(p); b.lage(p, .5); b.lage(p, .5, licht=(-22, -22), lw=16); b.zug(o, 8); b.zug(i, 6); b.zug(glatt([(-60, 576), (110, 548), (270, 462), (376, 310), (416, 120)]), 13, weiss=True, ton=.75, trocken=.35)
    # Schlossring mit Stellungen
    x, y = LO; b.lage(ell(x + 14, y + 16, 128), .4, weich=14); r = ell(x, y, 122); b.grund(r); b.lage(r, .3); b.lage(r, .4, licht=(-24, -22), lw=14); b.zug(r, 7, zu=True, rund=False); r = ell(x, y, 80); b.grund(r); b.lage(r, .12); b.lage(r, .4, licht=(18, 16), lw=10); b.zug(r, 5.5, zu=True, rund=False); b.zug(ell(x, y, 112, a0=190, a1=265), 7, weiss=True, ton=.85, trocken=.2)
    for w, n in ((-90, 1), (-45, 2), (0, 3)):
        c = np.radians(w); b.zug([(x + 87 * np.cos(c), y + 87 * np.sin(c)), (x + 97 * np.cos(c), y + 97 * np.sin(c))], 5, a=1, e=1)
        for k in range(n): d = np.radians(w + (k - (n - 1) / 2) * 7); b.zug([(x + 102 * np.cos(d), y + 102 * np.sin(d)), (x + 112 * np.cos(d), y + 112 * np.sin(d))], 4, a=1, e=1)
@ebene('kern', -70, -70, 140, 140, 4, 75)
def _(b):
    # drehender Zylinder, Schlitz senkrecht
    r = ell(0, 0, 62); b.grund(r); b.lage(r, .22); b.lage(r, .3, licht=(-12, -10), lw=8); b.zug(r, 5, zu=True, rund=False); s = rect(-7, -36, 14, 72, 5); b.lage(s, .97, rau=.3); b.zug(ell(0, 0, 54, a0=195, a1=260), 4, weiss=True, ton=.8)
@ebene('steckt', -60, -150, 120, 300, 4, 76)
def _(b):
    # Schlüsselkopf von hinten, steckt im Schloss, hochkant. Ring und Anhänger hängen bei (0, 104)
    b.lage(rect(-10, -100, 60, 222, 24), .5, weich=9); k = rect(-30, -112, 60, 224, 24); b.grund(k); b.lage(k, .72, rau=.8); b.lage(k, .55, licht=(-13, -10), lw=7, rau=.8); b.zug(k, 5.6, zu=True, rund=False); b.zug([(0, -104), (1, 0), (0, 104)], 2.6, ton=.95, a=.8, e=.8); b.zug([(4, -100), (5, 0), (4, 74)], 1.8, weiss=True, ton=.5, a=.8, e=.8); b.zug(glatt([(-21, 80), (-22, -60), (-16, -96), (4, -103)]), 6, weiss=True, ton=.75, trocken=.2); q = rect(-9, 78, 18, 18, 6); b.lage(q, .95); b.zug(q, 2.4, weiss=True, ton=.5, zu=True, rund=False)
PF = [(-64, 0), (-8, -44), (-8, -20), (62, -20), (62, 20), (-8, 20), (-8, 44)]
@ebene('pfeil_an', -90, -70, 180, 140, 3, 77, False, 90, True)
def _(b): b.lage(PF, .3, weich=16); b.lage(PF, .96, rau=1.2, saum=0, wolke=0, korn=.05); b.zug(PF, 5, zu=True, rund=False)
@ebene('pfeil_aus', -90, -70, 180, 140, 3, 78, False, 90, True)
def _(b): b.lage(PF, .10, rau=1); b.zug(PF, 3.4, zu=True, rund=False, ton=.42)

# ---------- Kacheln für den Baustein Lavur (nahtlos, 512) ----------
def _kachel():
    from PIL import Image
    n = 512; r = np.random.default_rng(5); k = np.hypot(*np.meshgrid(np.fft.fftfreq(n), np.fft.fftfreq(n)))
    def ra(z): q = np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((n, n))) * np.exp(-(k * z * 2.2) ** 2))); return q / q.std()
    wo, ko = ra(70) * .7 + ra(24) * .4, np.clip(ra(1.5) * .75 + ra(5) * .35, -2.2, 2.2)
    for i, t in ((1, .16), (2, .40), (3, .82)):
        D = np.clip(t * (1 + .15 * (1 - .6 * t) * wo) * (1 + .13 * ko * (1.15 - t)), 0, .985); c = WARM + (TUSCHE - WARM) * D[..., None]
        Image.fromarray(np.dstack([c, D * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{ZIEL}/lavur-{i}.webp', 'WEBP', quality=88, method=4)
    D = np.clip(.5 + .3 * wo + .16 * ko, 0, 1); Image.fromarray(np.dstack([np.broadcast_to(TUSCHE, (n, n, 3)), D * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{ZIEL}/rand.webp', 'WEBP', quality=86, method=4)
    return [0, 0, n, n]
MALER['kacheln'] = _kachel

# ---------- Flut: Tusche läuft aus dem Zündschloss über das helle Bild, die Haustür bleibt trocken ----------
FLUT_N = 30
def _flut():
    from PIL import Image
    import lavur as L
    W, H, s = 720, 1280, 2 / 3; r = np.random.default_rng(9); Y, X = np.mgrid[0:H, 0:W]; X = X / s; Y = Y / s; R = lambda z: L._rauschen(H, W, z, r)
    dx, dy = X - LO[0], Y - LO[1]; d = np.hypot(dx, dy); w = np.arctan2(dy, dx); zu = 34 + .085 * d
    finger = .55 * np.sin(5 * w + 1) + .4 * np.sin(9 * w + 2.4 + d / 260) + .3 * np.sin(17 * w + d / 140); basis = R(120) * .9 + R(46) * .5 + R(16) * .16 + finger * .8; Dm = 1560
    # Tür: Abstand zum trockenen Rechteck, Rand leicht unruhig
    q = np.maximum(np.abs(X - 600) - 150, np.abs(Y - 640) - 310); qr = q + R(26) * 1.6 + R(7) * .9
    korn, wo = np.clip(R(1.3) * .7 + R(3) * .35, -2.2, 2.2), R(110) * .6 + R(40) * .4
    def rad(k): t = np.clip(k / 21, 0, 1); return 0 if k <= 0 else 60 + Dm * (1 - (1 - t) ** 1.25) * (.35 + .65 * t)
    for k in range(FLUT_N):
        D = np.zeros((H, W)); m3 = None
        for j, (v, ton) in enumerate(((0, .26), (4, .5), (8, 0))):
            ra = rad(k - v); e = ra - d + zu * basis * (1 - .12 * j) * min(1, ra / 500 + .25); e = np.minimum(e, qr); a = np.clip(e * s * .9 + .5, 0, 1) if ra else np.zeros((H, W))
            if j == 2: m3 = a
            x = 1 + .16 * wo + 1.0 * np.exp(-np.maximum(e, 0) / 9) * np.clip(.8 + .4 * wo, 0, 2); t = np.clip((ton or .55) * x, 0, .96) * (1 + .13 * korn)
            if j == 2: t = t * np.exp(-np.maximum(e, 0) / 16)
            D = 1 - (1 - D) * (1 - np.clip(a * t, 0, .985))
        # wo die dritte Stufe liegt, zeigt die Maske schon die Nacht: Ton dort nur noch als Rand
        saum = np.clip(D, 0, 1) * (1 - m3) + m3 * np.clip(.9 * np.exp(-np.maximum(np.minimum(rad(k - 8) - d + zu * basis * .76 * min(1, rad(k - 8) / 500 + .25), qr), 0) / 14), 0, 1) * (qr > -3) * np.clip((FLUT_N - 1 - k) / 5, 0, 1)
        c = L.WARM + (L.TUSCHE - L.WARM) * saum[..., None]; Image.fromarray(np.dstack([c, saum * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{ZIEL}/flut-{k:02d}.webp', 'WEBP', quality=80, alpha_quality=80, method=4)
        # Türfeld: öffnet sich wie eine Tür, der Spalt wächst von rechts nach links (Bild 13 bis 20)
        u = np.clip((k - 13) / 7, 0, 1); u = u * u * (3 - 2 * u); tuer = np.clip((X - (756 - 316 * u)) * .25 + .5, 0, 1) * (qr <= .6) if u > 0 else 0; m = np.maximum(m3, tuer); 
        if k == FLUT_N - 1: m = np.ones((H, W))
        Image.fromarray(np.dstack([np.zeros((H, W, 3)), m * 255]).astype(np.uint8), 'RGBA').save(f'{ZIEL}/flutmaske-{k:02d}.webp', 'WEBP', quality=60, alpha_quality=85, method=4)
    return [0, 0, 1080, 1920]
MALER['flut'] = _flut
