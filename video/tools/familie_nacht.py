"""NACHT. Hof: Ursprung = Mitte der Haustür, Tür 300 x 620 (300 px = 1 m), Schwelle y 310, Horizont y -44 (Auge 1,2 m).
Auto: Bildkoordinaten 1080 x 1920. Fahrer von vorn, Rückbank nach hinten, Spiegel, Blick nach vorn. Licht ist ausgespartes Papier."""
from familie_malen import *
def loch(b, form):
    f = b._fenster(viele(form), 4); m = b.maske(form, f); b.D[f] *= 1 - m; b.A[f] *= 1 - m
@ebene('himmel', -200, -200, 1480, 1500, 1, 41, True, 84)
def _(b):
    a = rect(-200, -200, 1480, 1500); b.lage(a, .8, wolke=.05, korn=.2); b.lage(a, .5, weich=120, wolke=.2, verlauf=lambda X, Y, n: np.clip((330 - Y) / 480 + .38 * n, 0, 1.3))
    for p in (glatt([(-200, 420), (120, 360), (420, 400), (760, 330), (1280, 380), (1280, 470), (800, 440), (420, 500), (-200, 510)], zu=True), glatt([(200, 200), (560, 150), (900, 190), (1280, 140), (1280, 220), (860, 262), (420, 260)], zu=True)): b.aussparen(p, .16, weich=46, rau=14)
def tanne(b, x, y, h, t=.93, schnee=.5):
    b.grund([(x, y - h), (x + h * .13, y - h * .1), (x - h * .13, y - h * .1)]); b.lage([(x, y - h), (x + h * .13, y - h * .1), (x - h * .13, y - h * .1)], t)
    for k in range(5, -1, -1):
        yy = y - h + h * .138 * k; w = h * (.05 + .055 * k); p = glatt([(x - w, yy + h * .2), (x - w * .5, yy + h * .13), (x, yy), (x + w * .5, yy + h * .13), (x + w, yy + h * .21), (x + w * .3, yy + h * .175), (x - w * .35, yy + h * .178)], zu=True)
        b.grund(p); b.lage(p, t, rau=h * .008 + 1); b.lage([(x - w, yy + h * .2), (x + w, yy + h * .2), (x + w * .5, yy + h * .13), (x - w * .5, yy + h * .13)], .4, weich=4, nur=p)
        if schnee: b.zug([(x - w * .1, yy + h * .035), (x - w * .5, yy + h * .125), (x - w * .92, yy + h * .185)], h * .02 + 1.5, weiss=True, ton=schnee, trocken=.3, a=.3, e=.3)
def kahl(b, x, y, h, w=-90, d=0, t=.95, dick=None):
    dick = dick or h * .05; c = np.radians(w); e = (x + h * np.cos(c), y + h * np.sin(c)); m = ((x + e[0]) / 2 + h * .05 * b.rng.normal(), (y + e[1]) / 2)
    b.zug([(x, y), m, e], dick, a=1, e=.55, m=.02, ton=t)
    if d < 4:
        for u, s in ((.55, -1), (.78, 1), (1, -1), (1, 1)): kahl(b, x + (e[0] - x) * u, y + (e[1] - y) * u, h * b.rng.uniform(.42, .62), w + s * b.rng.uniform(18, 42), d + 1, t, dick * .56)
@ebene('waldrand', -1300, -330, 2600, 420, .8, 42)
def _(b):
    b.lage(glatt([(-1300, -60), (-900, -120), (-420, -70), (100, -130), (640, -80), (1300, -130)]) + [(1300, 60), (-1300, 60)], .55, weich=22)
    for x in np.arange(-1280, 1300, 74): x += b.rng.uniform(-26, 26); tanne(b, x, 20 + b.rng.uniform(-6, 8), b.rng.uniform(120, 290), .9, .32)
    b.lage(rect(-1300, -8, 2600, 30), .5, weich=10)
@ebene('tanne', -200, -560, 400, 590, 1.5, 43)
def _(b): b.lage(ell(16, 2, 150, 16), .7, weich=8); b.lage(rect(-13, -60, 26, 62), .95); tanne(b, 0, -16, 520, .93, .8)
@ebene('kahlbaum', -330, -640, 660, 670, 1.4, 44)
def _(b):
    b.lage(ell(20, 2, 120, 14), .7, weich=8); kahl(b, 0, 0, 270, dick=30)
    b.zug([(-10, -20), (-9, -130), (-4, -250)], 7, weiss=True, ton=.6, trocken=.5)
@ebene('boden', -200, 0, 1480, 1400, 1.1, 45, True, 86)
def _(b):
    # Schnee im Dunkeln, Reifenspuren laufen in den Fluchtpunkt (540, 0). y = Bild-y minus Horizont
    a = rect(-200, 0, 1480, 1400); b.lage(a, .55, wolke=.07); b.lage(a, .45, weich=70, wolke=.08, verlauf=lambda X, Y, n: np.clip((Y - 380) / 620 + .12 * n, 0, 1.25)); b.lage(rect(-200, 0, 1480, 44), .4, weich=22)
    F = lambda x, y: (540 + x * y, y)
    for x0, br in ((-.72, .2), (.52, .2)):
        li = [F(x0, y) for y in (16, 120, 400, 1400)]; re = [F(x0 + br, y) for y in (1400, 400, 120, 16)]; b.lage(li + re, .26, rau=6, wolke=.12, saum=.4); b.zug(li, 7, a=.1, e=1, m=.95, ton=.5, trocken=.5, rund=False); b.zug([F(x0 + br + .012, y) for y in (30, 120, 400, 1400)], 9, a=.05, e=1, m=.95, weiss=True, ton=.4, trocken=.4, rund=False)
        y = 60
        while y < 1400: b.zug([F(x0 + .02, y), F(x0 + br * .5, y - y * .02), F(x0 + br - .02, y)], 1 + y * .006, ton=.3, a=.3, e=.3, trocken=.3); y *= 1.05
    for s in (-1, 1): b.lage(glatt([F(s * 1.15, 14), F(s * 1.25, 200), F(s * 1.2, 700), F(s * 1.3, 1400)]) + [F(s * 3, 1400), F(s * 3, 14)], .22, rau=8, weich=26)
    for i in range(46): u = b.rng.random() ** 2; y = 30 + 1300 * u; x = b.rng.uniform(-1.6, 1.6); b.zug([F(x, y), F(x + .05, y - 1), F(x + .1, y + 1)], 1 + y * .003, weiss=True, ton=.22, trocken=.5)

# ---------- Haus ----------
@ebene('haus', -1600, -1960, 2860, 2320, .8, 46)
def _(b):
    w = [(-1480, -560), (-160, -1800), (1130, -560), (1130, 330), (-1480, 330)]; b.lage([(a + 40, c + 10) for a, c in w], .5, weich=40); b.grund(w); b.lage(w, .74, wolke=.09, rau=3); b.lage(w, .42, weich=90, verlauf=lambda X, Y, n: np.clip((np.hypot(X * .8, Y) - 420) / 900 + .15 * n, 0, 1.3), nur=w)
    # Giebel: Bretter
    for x in range(-1400, 1130, 92): b.zug([(x, -560), (x + 1, max(-1760, -560 - 1240 * (1 - abs(x + 160) / 1300)))], 4, ton=.5)
    b.lage(rect(-1480, -580, 2610, 34), .6); b.zug([(-1480, -562), (1130, -560)], 7, a=.9, e=.9)
    for i, y in enumerate(range(-502, 316, 58)):
        b.zug([(-1480, y), (0, y + 1), (1130, y)], 3.2, ton=.42)
        for x in range(-1450 + 62 * (i % 2), 1120, 124): b.zug([(x, y), (x, y + 58)], 2.8, ton=.38)
    # Dach mit Schneelast
    for s, e in ((-1, -1590), (1, 1240)):
        o = [(-160, -1900), (e, -555), (e - s * 20, -470), (-160, -1790)]; b.grund(o); b.lage(o, .5, wolke=.06, rau=5); b.lage([(-160, -1822), (e - s * 6, -520), (e - s * 20, -470), (-160, -1790)], .7); b.zug([(-160, -1900), (e, -555)], 9, weiss=True, ton=.35, trocken=.35, rund=False)
    for x in (-1530, -1400, 1000, 1130, 1190): b.zug([(x, -500), (x + 2, -440)], 7, weiss=True, ton=.45, a=1, e=.05, m=.05)
    # dunkle Fenster, spiegeln nur den Schnee
    for x, y, fw, fh in ((-1160, -300, 420, 420), (560, -300, 360, 420), (-330, -1230, 330, 400)):
        r = rect(x - 26, y - 26, fw + 52, fh + 52); b.grund(r); b.lage(r, .58); g = rect(x, y, fw, fh); b.lage(g, .82); b.lage([(x, y + fh), (x + fw * .5, y), (x + fw * .7, y), (x + fw * .2, y + fh)], 0); b.aussparen([(x + fw * .12, y + fh), (x + fw * .55, y), (x + fw * .72, y), (x + fw * .3, y + fh)], .16, weich=8, nur=g)
        for q in (rect(x + fw / 2 - 9, y, 18, fh), rect(x, y + fh * .34, fw, 16)): b.grund(q); b.lage(q, .55); b.zug(q, 4, zu=True, rund=False)
        b.zug(g, 6, zu=True, rund=False); s = glatt([(x - 40, y + fh + 34), (x - 20, y + fh + 4), (x + fw * .4, y + fh - 8), (x + fw + 26, y + fh + 6), (x + fw + 40, y + fh + 34)]); b.grund(s); b.lage(s, .34, rau=2)
    b.lage(rect(-1480, 250, 2610, 80), .5, weich=20); s = glatt([(-1590, 330), (-1300, 262), (-700, 284), (-300, 306), (0, 318), (420, 300), (800, 276), (1250, 330)]) + [(1250, 360), (-1590, 360)]; b.grund(s); b.lage(s, .56, wolke=.06, saum=0)
    Y = np.mgrid[:b.H, :b.W][0] / b.s + b.y0; u = np.clip((Y - 318) / 34 + .12 * b.mitt, 0, 1)[...]; u = np.where(Y > 312, u, 0); b.M = 1 - u  # läuft weich in den Hof
@ebene('haustuer', -520, -620, 1040, 1010, 1.6, 47)
def _(b):
    # Nahstück um die Tür, liegt genau auf 'haus'. Die Öffnung bleibt frei (Loch), darin liegt tuer_licht
    nah = rect(-520, -620, 1040, 940); b.grund(nah); b.lage(nah, .74, wolke=.06, saum=0)
    for i, y in enumerate(range(-502, 300, 58)):
        b.zug([(-440, y), (0, y + 1), (440, y)], 3.2, ton=.42, a=.1, e=.1)
        for x in range(-458 + 62 * (i % 2), 440, 124): b.zug([(x, y), (x, y + 58)], 2.8, ton=.4)
    m = np.clip((b.abstand(rect(-500, -548, 1000, 880, 60), (slice(0, b.H), slice(0, b.W))) + 14 * b.mitt) / 90, 0, 1); m = m * m * (3 - 2 * m); b.M = m  # geht weich in die Hauswand über
    # Streiflicht an der Laibung: Licht spült auf die Steine neben der Tür
    for s in (-1, 1): b.aussparen([(s * 176, -330), (s * 214, -300), (s * 236, 40), (s * 262, 316), (s * 176, 316)], .3, weich=16, rau=6)
    r = rect(-186, -352, 372, 668); b.grund(r); b.lage(r, .5, rau=2); b.lage(r, .5, licht=(10, 0), lw=5); b.zug(r, 6, zu=True, rund=False); b.zug(rect(-163, -323, 326, 640), 3.4, zu=True, rund=False)
    # Vordach mit Schnee
    d = [(-270, -392), (270, -392), (238, -360), (-238, -360)]; b.grund(d); b.lage(d, .86); b.zug(d, 5, zu=True, rund=False); s = glatt([(-284, -390), (-262, -424), (-120, -440), (60, -434), (230, -426), (286, -390)]); b.grund(s); b.lage(s, .36, rau=2); b.lage(s, .3, licht=(0, -14), lw=8); b.zug(s, 4)
    for x, l in ((-240, 34), (-214, 22), (-120, 26), (96, 30), (190, 20), (236, 40)): b.zug([(x, -390), (x + 1, -390 + l)], 8, weiss=True, a=1, e=.05, m=.05, ton=.75)
    # Klingel, Briefkasten, Laterne aus
    koerper(b, rect(262, -86, 96, 62, 6), .62, .5, 0, (-20, -10), 8, 4.5); b.zug([(276, -66), (344, -67)], 4); s = glatt([(258, -86), (274, -102), (330, -104), (362, -86)]); b.grund(s); b.lage(s, .32); b.zug(s, 3)
    b.zug([(-262, -196), (-262, -164)], 5); koerper(b, [(-284, -164), (-240, -164), (-250, -96), (-274, -96)], .55, .4, 0, (-10, -8), 6, 4.5); s = glatt([(-290, -164), (-262, -186), (-234, -164)]); b.grund(s); b.lage(s, .32); b.zug(s, 3)
    # Schwelle und Stufe im Schnee
    st = rect(-232, 310, 464, 34); b.grund(st); b.lage(st, .30, rau=2); b.aussparen(rect(-150, 310, 300, 16), 1, rau=1); b.zug(st, 4.6, zu=True, rund=False)
    loch(b, rect(-150, -310, 300, 620))
@ebene('tuer_licht', -150, -310, 300, 620, 2, 48, True)
def _(b):
    # Flur im Gegenlicht: fast nur Papier. Links steht die offene Türkante, rechts Haken mit einem Mantel
    b.lage([(-150, 196), (150, 196), (150, 310), (-150, 310)], .07); b.zug([(-120, 197), (60, 195), (150, 196)], 2.2, ton=.3); b.lage(rect(96, -310, 54, 508), .06)
    t = [(-150, -310), (-104, -286), (-104, 216), (-150, 310)]; b.lage(t, .2, rau=1); b.zug([(-104, -286), (-104, 216)], 3, ton=.6); b.lage(ell(-114, -8, 5, 7), .8, rau=.3); b.zug([(-138, -230), (-116, -214), (-116, -60), (-138, -52)], 2, ton=.4, rund=False)
    b.zug([(100, -200), (150, -201)], 5, ton=.6, a=.9, e=.9); m = glatt([(134, -186), (118, -168), (108, -120), (103, 10), (106, 52), (150, 58)]) + [(150, -186)]; b.lage(m, .26); b.lage(m, .24, licht=(-12, 0), lw=6); b.zug(m[:-1], 3, ton=.65); b.zug([(140, -150), (136, -60), (138, 40)], 2, ton=.5); b.zug([(136, -200), (137, -186)], 4, ton=.7)
@ebene('lichtbahn', -900, 300, 1800, 1200, .8, 49, False, 86, True)
def _(b):
    # Licht auf dem Schnee als drei Papierstufen (negativ gemalt). Endet bei y 960, damit Untertitel auf dunkler Lavur stehen
    for k, (u, t) in enumerate(((1, .30), (.70, .42), (.40, .7))):
        z = 326 + 600 * u; p = [(-150, 326), (150, 326), (150 + 330 * u * (1 - .1 * k), z), (-150 - 330 * u * (1 - .1 * k), z)]; b.lage(p, t, weich=26 - 6 * k, rau=10, wolke=.12, kante=.4, verlauf=lambda X, Y, n, z=z: np.clip((z - Y) / (z - 326) * 1.7 + .22 * n, 0, 1))
    for i in range(20): y = 340 + 460 * b.rng.random() ** 1.5; x = b.rng.uniform(-1, 1) * (110 + (y - 326) * .4); l = 14 + (y - 326) * .05; b.zug([(x - l, y), (x, y - 1.5), (x + l * 1.3, y + 1)], 2 + (y - 300) * .003, ton=.45, trocken=.6)

# ---------- Fahrer von vorn (Zeile 9) ----------
HS = rect(240, 530, 300, 120, 34)
@ebene('auto_innen', -80, -80, 1240, 2080, 1.2, 51, True)
def _(b):
    a = rect(-80, -80, 1240, 2080); b.lage(a, .86, wolke=.06); b.lage(a, .4, weich=90, verlauf=lambda X, Y, n: np.clip((np.hypot((X - 470) * .8, Y - 640) - 330) / 420 + .15 * n, 0, 1.3))
    # Dachhimmel und Holme laufen auf die Heckscheibe zu
    b.aussparen([(20, 250), (1040, 250), (580, 500), (206, 500)], .13, weich=14, rau=5); b.zug([(20, 250), (206, 500)], 5); b.zug([(1040, 250), (580, 500)], 5)
    for p in ([(20, 260), (196, 506), (180, 700), (20, 900)], [(1060, 260), (590, 506), (606, 700), (1060, 900)]): b.aussparen(p, .10, weich=10, rau=4)
    r = rect(216, 506, 348, 168, 46); b.grund(r); b.lage(r, .74); b.zug(r, 5, zu=True, rund=False)
    # Rückbank
    p = glatt([(180, 860), (190, 706), (240, 676), (560, 676), (600, 706), (620, 860)]) + [(620, 1100), (180, 1100)]; b.grund(p); b.lage(p, .78); b.zug(glatt([(180, 860), (190, 706), (240, 676), (560, 676), (600, 706), (620, 860)]), 4.5); b.zug([(200, 700), (300, 682), (420, 681)], 7, weiss=True, ton=.3, trocken=.4)
    for x in (300, 480): q = rect(x - 40, 630, 80, 56, 20); b.grund(q); b.lage(q, .76); b.lage(q, .4, licht=(-12, -10), lw=7); b.zug(q, 4.4, zu=True, rund=False); b.zug([(x - 28, 640), (x + 20, 638)], 5, weiss=True, ton=.32, trocken=.3)
    # Vordersitze: links Beifahrer leer, rechts hinter dem Fahrer
    for x, br in ((130, 150), (650, 196)):
        le = glatt([(x - br, 1240), (x - br * .98, 930), (x - br * .74, 772), (x - br * .3, 738), (x + br * .3, 738), (x + br * .74, 772), (x + br * .98, 930), (x + br, 1240)]); b.grund(le); b.lage(le, .7, wolke=.06); b.lage(le, .5, licht=(-46, -26), lw=26); b.zug(le, 6); b.zug(glatt([(x - br * .7, 1220), (x - br * .66, 950), (x - br * .46, 812), (x, 796), (x + br * .46, 812), (x + br * .66, 950), (x + br * .7, 1220)]), 3.4, ton=.85); b.zug(glatt([(x - br * .9, 930), (x - br * .68, 784), (x - br * .3, 752)]), 9, weiss=True, ton=.36, trocken=.4)
        for s in (-1, 1): b.zug([(x + s * br * .2, 746), (x + s * br * .2, 690)], 7)
        k = rect(x - br * .52, 556, br * 1.04, 146, 40); b.grund(k); b.lage(k, .68); b.lage(k, .5, licht=(-28, -20), lw=14); b.zug(k, 5.4, zu=True, rund=False); b.zug(glatt([(x - br * .42, 610), (x - br * .32, 572), (x, 566)]), 8, weiss=True, ton=.36, trocken=.35)
    loch(b, HS)
@ebene('lenkrad', -250, -400, 500, 500, 2.2, 52)
def _(b):
    # Maße der Figur DuSteuer: Ursprung = ihr Bezugspunkt, Kranzmitte (0, -150), 206 x 214, Kranz 40 dick. Hände bei (-206, -336) und (208, -350)
    x, y, rx, ry = 0, -150, 226, 234; a = ell(x, y, rx, ry); i = ell(x, y, rx - 40, ry - 40); p = a + a[:1] + i[::-1] + i[-1:]
    sp = [(-190, -176), (-70, -190), (70, -190), (190, -176), (188, -138), (76, -112), (34, 48), (-34, 48), (-76, -112), (-188, -138)]; b.grund(sp); b.lage(sp, .8); b.lage(sp, .5, licht=(-10, -10), lw=7); b.zug(sp, 4.6, zu=True, rund=False); n = rect(-82, -212, 164, 124, 48); b.grund(n); b.lage(n, .74); b.lage(n, .5, licht=(-22, -18), lw=12); b.zug(n, 5, zu=True, rund=False); b.zug(glatt([(-66, -150), (-58, -186), (-20, -198), (30, -199)]), 6, weiss=True, ton=.45, trocken=.3)
    b.grund(p); b.lage(p, .78, rau=1); b.zug(a, 6.4, zu=True, rund=False); b.zug(i, 5, zu=True, rund=False); b.zug(ell(x, y, rx - 15, ry - 15, 190, 292), 9, weiss=True, ton=.55, trocken=.35)
    for w in range(0, 360, 12): c = np.radians(w); b.zug([(x + (rx - 9) * np.cos(c), y + (ry - 9) * np.sin(c)), (x + (rx - 32) * np.cos(c + .03), y + (ry - 32) * np.sin(c + .03))], 2.2, ton=.9)
@ebene('auto_vorn', -80, -80, 1240, 2080, 1.3, 53)
def _(b):
    # Von außen gesehen: Dach, A-Säulen, Armaturenbrett hinter der Scheibe, Scheibenwischer, Haube
    da = [(-80, 1130), (120, 1112)] + glatt([(120, 1112), (400, 1122), (470, 1150), (660, 1168), (840, 1150), (900, 1120), (1000, 1112)]) + [(1160, 1130), (1160, 1330), (-80, 1330)]; b.grund(da); b.lage(da, .88); b.zug(glatt([(120, 1112), (400, 1122), (470, 1150), (660, 1168), (840, 1150), (900, 1120), (1000, 1112)]), 5); b.zug([(150, 1124), (280, 1122), (400, 1134)], 6, weiss=True, ton=.35, trocken=.4)
    gl = glatt([(52, 1180), (120, 420), (178, 262), (260, 224), (540, 210), (820, 224), (902, 262), (960, 420), (1028, 1180)]) + glatt([(1028, 1180), (780, 1214), (540, 1222), (300, 1214), (52, 1180)])
    ra = [(-80, -80), (1160, -80), (1160, 2000), (-80, 2000)]; f = b._fenster([ra], 2); m = b.maske(ra, f) * (1 - b.maske(gl, f)); b.D[f] *= 1 - m; b.A[f] = np.maximum(b.A[f], m)
    b.lage(ra, .84, nicht=gl, wolke=.06); b.lage(ra, .45, weich=60, nicht=gl, verlauf=lambda X, Y, n: np.clip((Y - 1420) / 300 + .12 * n, 0, 1.2)); b.lage([(-80, -80), (1160, -80), (1160, 130), (-80, 130)], .5, weich=30)
    b.zug(gl, 13, zu=True, rund=False, zitter=.06); g2 = [(540 + (a - 540) * 1.045, 720 + (c - 720) * 1.035) for a, c in gl]; b.zug(g2, 4, zu=True, rund=False, weiss=True, ton=.3, trocken=.45)
    # Schneerest auf Dach und Wischerbucht
    for p in (glatt([(150, 176), (190, 136), (330, 104), (560, 92), (790, 104), (900, 138), (940, 176), (800, 158), (540, 150), (300, 158)], zu=True), glatt([(24, 1236), (120, 1222), (300, 1234), (540, 1241), (780, 1234), (960, 1222), (1056, 1236), (1000, 1249), (700, 1251), (540, 1255), (360, 1251), (80, 1249)], zu=True)): b.aussparen(p, .6, rau=2); b.lage(p, .3, licht=(0, -16), lw=9); b.zug(p, 2.6, zu=True, rund=False, ton=.8)
    for x0, y0, x1, y1 in ((300, 1236, 610, 1186), (700, 1238, 960, 1150)): b.zug([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 - 8), (x1, y1)], 11, a=.9, e=.5); b.zug([(x0 + 8, y0 - 6), ((x0 + x1) / 2, (y0 + y1) / 2 - 12), (x1 - 6, y1 - 3)], 2.4, weiss=True, ton=.45); b.lage(ell(x0, y0 + 2, 15, 11), .95)
    # Haube: weiche Lichtkanten, unten ruhig für die Untertitel
    b.lage(glatt([(200, 1300), (270, 1480), (300, 1920)]) + glatt([(330, 1920), (292, 1480), (226, 1300)]), .22, weich=18); b.lage(glatt([(880, 1300), (810, 1480), (780, 1920)]) + glatt([(750, 1920), (788, 1480), (854, 1300)]), .22, weich=18)
    # Innenspiegel von hinten, an der Scheibe
    b.zug([(352, 236), (346, 292)], 12, a=.9, e=.9); q = rect(250, 286, 190, 62, 26); b.grund(q); b.lage(q, .88); b.zug(q, 5, zu=True, rund=False); b.zug([(272, 300), (340, 294), (410, 298)], 5, weiss=True, ton=.4, trocken=.3)
@ebene('spiegelung', 60, 250, 900, 980, 1.6, 54, False, 88, True)
def _(b):
    # Das Esszimmer als Licht auf der Scheibe. Tisch, Lampe, Schüsseln. Rechts oben (Gesicht) frei, links hinter dem Tisch Platz für die Mutter (300, 760)
    x, y = 300, 452; b.zug([(x, 362), (x, y - 82)], 4); s = glatt([(x - 104, y), (x - 90, y - 40), (x - 52, y - 70), (x, y - 80), (x + 52, y - 70), (x + 90, y - 40), (x + 104, y)]) + bogen(x, y, 104, 22, 0, 180); b.lage(s, .34); b.zug(s, 5, zu=True, rund=False); b.lage(ell(x, y + 6, 40, 15), .95, rau=1); b.lage([(x - 92, y + 16), (x + 92, y + 16), (x + 250, 820), (x - 200, 820)], .15, weich=24, verlauf=lambda X, Y, n: np.clip((800 - Y) / 260, 0, 1))
    t = [(96, 884), (900, 884), (950, 1010), (60, 1010)]; b.lage(t, .42, wolke=.12, rau=4); b.zug([(80, 884), (400, 882), (910, 885)], 5); b.zug([(60, 1010), (500, 1013), (950, 1009)], 5); b.lage([(60, 1012), (950, 1012), (950, 1180), (60, 1180)], .2, weich=20, verlauf=lambda X, Y, n: np.clip((1160 - Y) / 130, 0, 1))
    def sch(x, y, R, h, dinge):
        for a, c, r in dinge: b.lage(ell(x + a, y + c, r, r * .9), .5, rau=1); b.zug(bogen(x + a, y + c, r, r * .9, 170, 380), 3.4)
        p = bogen(x, y, R, R * .22, 0, 180) + glatt([(x - R, y), (x - R * .86, y + h * .55), (x - R * .4, y + h), (x + R * .4, y + h), (x + R * .86, y + h * .55), (x + R, y)]); b.lage(p, .6, rau=1.5); b.zug(p, 4.6, zu=True, rund=False)
    sch(174, 862, 72, 56, [(-34, -12, 24), (6, -22, 26), (40, -10, 22)]); sch(470, 868, 62, 50, [(-20, -8, 24), (18, -10, 24)]); sch(838, 880, 66, 54, [(-28, -12, 24), (14, -16, 27), (42, -6, 18)])
    for cx, cy, R in ((320, 958, 92), (640, 952, 88)): b.lage(ell(cx, cy, R, R * .27), .6, rau=1.4); b.zug(ell(cx, cy, R, R * .27), 4.4, zu=True, rund=False); b.zug(ell(cx, cy + 1, R * .66, R * .17), 2.6, zu=True, rund=False)
    b.zug([(738, 878), (738, 806)], 13, a=.9, e=.9, ton=.8); b.lage(glatt([(738, 800), (729, 782), (738, 756), (747, 782)], zu=True), .95, rau=.5)
@ebene('lichtstreif', -200, 0, 1480, 620, .8, 55, False, 86, True)
def _(b):
    # Laternenlicht: oben weich, unten harte Lavurkante, leicht schräg
    p = glatt([(-200, 470), (180, 520), (540, 540), (900, 512), (1280, 452)]); b.lage(p + [(1280, 60), (-200, 60)], .5, rau=9, saum=.9, sw=8, wolke=.16, verlauf=lambda X, Y, n: np.clip((Y - 60) / 430, 0, 1) ** 1.8)
    b.lage([(a, c - 60) for a, c in p] + [(1280, 260), (-200, 260)], .34, rau=12, saum=.4, verlauf=lambda X, Y, n: np.clip((Y - 260) / 210, 0, 1) ** 1.4)

# ---------- Rückbank, Blick nach hinten (Zeile 10) ----------
SB = glatt([(150, 860), (140, 740), (196, 520), (250, 474), (540, 462), (830, 474), (884, 520), (940, 740), (930, 860), (850, 878), (540, 884), (230, 878)], zu=True)
@ebene('rueck_hinten', -80, -80, 1240, 2080, 1.3, 56, True)
def _(b):
    a = rect(-80, -80, 1240, 2080); b.lage(a, .84, wolke=.06); b.lage(a, .45, weich=80, verlauf=lambda X, Y, n: np.clip((np.hypot((X - 540) * .8, (Y - 700) * .8) - 380) / 420 + .12 * n, 0, 1.3))
    b.aussparen([(60, 200), (1020, 200), (846, 448), (234, 448)], .15, weich=16, rau=5); b.zug([(30, 170), (214, 452)], 6); b.zug([(1050, 170), (866, 452)], 6)
    b.zug([(300, 300), (540, 292), (780, 300)], 3, ton=.7); r = rect(486, 318, 108, 36, 14); b.lage(r, .5); b.zug(r, 3.4, zu=True, rund=False)
    for s in (-1, 1): b.aussparen([(540 + s * 330, 452), (540 + s * 520, 180), (540 + s * 620, 700), (540 + s * 430, 884)], .11, weich=12, rau=5); b.zug([(540 + s * 424, 560), (540 + s * 520, 420), (540 + s * 620, 380)], 4, ton=.8)
    g = [(540 + (x - 540) * 1.06, 672 + (y - 672) * 1.09) for x, y in SB]; b.grund(g); b.lage(g, .82); b.zug(g, 6, zu=True, rund=False); b.zug([(180, 890), (540, 916), (900, 890)], 5, weiss=True, ton=.35, trocken=.4)
    hu = glatt([(40, 1010), (140, 936), (540, 924), (940, 936), (1040, 1010)]); b.grund(hu + [(1040, 1060), (40, 1060)]); b.lage(hu + [(1040, 1060), (40, 1060)], .7); b.zug(hu, 4)
    # Lehne der Rückbank, drei Teile mit Naht, Oberkante y 990: dort liegen die Hände
    le = glatt([(-20, 1960), (-6, 1180), (30, 1040), (120, 992), (540, 984), (960, 992), (1050, 1040), (1086, 1180), (1100, 1960)]); b.grund(le); b.lage(le, .66, wolke=.06); b.lage(le, .45, weich=60, verlauf=lambda X, Y, n: np.clip((Y - 1130) / 260 + .1 * n, 0, 1.4)); b.zug(le, 7)
    for x in (366, 714): b.lage(rect(x - 2, 1000, 24, 940), .4, weich=8); b.zug([(x, 996), (x - 4, 1300), (x, 1900)], 4.6)
    for x0, x1 in ((40, 346), (386, 694), (734, 1040)): b.zug([(x0 + 14, 1024), ((x0 + x1) / 2, 1012), (x1 - 14, 1022)], 11, weiss=True, ton=.36, trocken=.4); b.zug([(x0 + 20, 1100), ((x0 + x1) / 2, 1110), (x1 - 20, 1098)], 3, ton=.8)
    for x in (770, ): # Kopfstütze rechts, links kniet der Junge
        for s in (-1, 1): b.zug([(x + 26 + s * 34, 1000), (x + 26 + s * 34, 950)], 7)
        k = rect(x - 60, 838, 172, 122, 40); b.grund(k); b.lage(k, .68); b.lage(k, .5, licht=(-28, -18), lw=14); b.zug(k, 6, zu=True, rund=False); b.zug(glatt([(x - 44, 890), (x - 34, 856), (x + 30, 850)]), 8, weiss=True, ton=.42, trocken=.35)
    loch(b, SB)
@ebene('scheibe_hinten', 120, 440, 850, 460, 1.6, 57, False, 88, True)
def _(b):
    # Beschlag am Rand und Heizdrähte, negativ gemalt
    i = ell(560, 650, 330, 150); b.lage(SB, .30, wolke=.14, saum=0, verlauf=lambda X, Y, n: np.clip((np.hypot((X - 560) / 330, (Y - 640) / 165) - .82) * 2 + .16 * n, 0, 1.2))
    for y in range(512, 870, 46): w = 330 + (y - 512) * .16; b.zug([(540 - w, y + 5), (540, y), (540 + w, y + 5)], 1.7, ton=.22, a=.9, e=.9, nur=SB)
    b.spritzer(300, 800, 150, 40, (1, 3), ton=.5); b.spritzer(800, 830, 120, 30, (1, 3), ton=.5)
@ebene('rueck_vorn', -80, 700, 1240, 1300, 1.2, 58)
def _(b):
    for x, s in ((-10, 1), (1096, -1)): # Vordersitze im Anschnitt
        le = glatt([(x - 250, 2000), (x - 246, 1420), (x - 200, 1250), (x - 90, 1200), (x + 90, 1200), (x + 200, 1250), (x + 246, 1420), (x + 250, 2000)]); b.grund(le); b.lage(le, .9); b.lage(le, .6, licht=(-30 * s, -20), lw=20); b.zug(le, 9); b.zug(glatt([(x + s * 226, 1440), (x + s * 184, 1272), (x + s * 80, 1220)]), 12, weiss=True, ton=.35, trocken=.45)
        for t in (-50, 50): b.zug([(x + t, 1206), (x + t, 1130)], 13)
        k = rect(x - 150, 900, 300, 240, 80); b.grund(k); b.lage(k, .9); b.lage(k, .5, licht=(-34 * s, -26), lw=16); b.zug(k, 8, zu=True, rund=False); b.zug(glatt([(x + s * 132, 1010), (x + s * 116, 942), (x + s * 40, 918)]), 11, weiss=True, ton=.42, trocken=.4)
    u = rect(-80, 1370, 1240, 640); b.lage(u, .96, weich=95, saum=0, kante=.15)  # Sitzfläche liegt im Dunkeln, darin verschwindet der Junge

# ---------- Blick nach vorn, Rückspiegel (Zeile 11 bis 13) ----------
SP = (540, 680, 900, 400)
@ebene('spiegel', 20, -80, 1040, 1010, 1.8, 59)
def _(b):
    x, y, w, h = SP; b.zug([(540, -80), (546, 200), (540, 440)], 46, a=.9, e=.9, m=.5); b.zug([(530, -60), (535, 200), (530, 430)], 7, weiss=True, ton=.35, trocken=.4); koerper(b, ell(540, 446, 52, 34), .85, .5, 0, (-16, -12), 9, 6)
    a = rect(x - w / 2 - 30, y - h / 2 - 30, w + 60, h + 62, 118); b.grund(a); b.lage(a, .9); b.lage(a, .5, licht=(-26, -26), lw=12); b.zug(a, 9, zu=True, rund=False, zitter=.05); i = rect(x - w / 2, y - h / 2, w, h, 92)
    b.zug(glatt([(78, 700), (82, 560), (120, 490), (200, 462), (400, 458)]), 9, weiss=True, ton=.62, trocken=.4); b.zug([(620, 460), (800, 463), (880, 470)], 6, weiss=True, ton=.42, trocken=.45); b.zug(i, 13, zu=True, rund=False, zitter=.04); loch(b, i); b.zug(rect(x - w / 2 + 9, y - h / 2 + 9, w - 18, h - 18, 84), 3, weiss=True, ton=.4, zu=True, rund=False, trocken=.3)
@ebene('spiegel_innen', 60, 460, 960, 440, 1.8, 60)
def _(b):
    # Inhalt des Spiegels: Heckscheibenrahmen, leere Rückbank. Die Scheibe ist frei, dahinter der Hof (Tür 170 x 350 in der Mitte)
    a = rect(60, 460, 960, 440); g = glatt([(170, 838), (164, 700), (206, 520), (250, 492), (540, 484), (830, 492), (874, 520), (916, 700), (910, 838), (540, 848)], zu=True); b.grund(a); b.lage(a, .88); b.lage([(540 + (p - 540) * 1.05, 670 + (q - 670) * 1.07) for p, q in g], .5, saum=1.2, sw=5); b.zug([(60, 560), (200, 500)], 4); loch(b, g); b.zug(g, 5, zu=True, rund=False)
    l = glatt([(60, 880), (110, 850), (300, 842), (540, 840), (780, 842), (970, 850), (1020, 880)]) + [(1020, 900), (60, 900)]; b.grund(l); b.lage(l, .74); b.zug(l[:80], 4)
    for x in (264, 812): k = rect(x - 58, 772, 116, 84, 28); b.grund(k); b.lage(k, .74); b.lage(k, .5, licht=(-18, -12), lw=9); b.zug(k, 5, zu=True, rund=False); b.zug(glatt([(x - 46, 806), (x - 38, 784), (x + 6, 780)]), 6, weiss=True, ton=.4, trocken=.3)
@ebene('cockpit', -80, 1000, 1240, 1000, 1.2, 61)
def _(b):
    # Armaturenbrett von innen mit Lenkradbogen, unten dunkel und ruhig
    d = glatt([(-80, 1200), (120, 1168), (420, 1166), (560, 1150), (700, 1166), (1160, 1178)]) + [(1160, 2000), (-80, 2000)]; b.grund(d); b.lage(d, .88, wolke=.05); b.lage(d, .5, weich=60, verlauf=lambda X, Y, n: np.clip((Y - 1240) / 200, 0, 1.2)); b.zug(glatt([(-80, 1200), (120, 1168), (420, 1166), (560, 1150), (700, 1166), (1160, 1178)]), 6); b.zug([(-60, 1212), (160, 1180), (420, 1178)], 8, weiss=True, ton=.35, trocken=.45); b.zug([(720, 1178), (900, 1184), (1120, 1190)], 8, weiss=True, ton=.3, trocken=.45)
    o = ell(540, 1860, 480, 470, 164, 376, n=70); i = ell(540, 1866, 430, 420, 376, 164, n=70); p = o + i; b.grund(p); b.lage(p, .9); b.zug(o, 8, a=.9, e=.9); b.zug(i, 6, a=.9, e=.9); b.zug(ell(540, 1862, 462, 452, 205, 262), 10, weiss=True, ton=.42, trocken=.4)
@ebene('kegel', -200, 0, 1480, 760, .9, 62, False, 86, True)
def _(b):
    # Scheinwerferlicht auf der Straße, y = Bild-y minus Horizont: unten breit, läuft zum Horizont zusammen, drei Papierstufen
    for k, (u, t) in enumerate(((1, .34), (.72, .36), (.44, .42))):
        p = [(540 - 150 * u, 40 + 26 * k), (540 + 150 * u, 40 + 26 * k)] + glatt([(540 + 230 * u, 130), (540 + 470 * u, 330), (540 + 780 * u, 720)]) + glatt([(540 - 780 * u, 720), (540 - 470 * u, 330), (540 - 230 * u, 130)]); b.lage(p, t, weich=24 - 5 * k, rau=10, kante=.3, wolke=.10, verlauf=lambda X, Y, n: np.clip(.35 + (Y - 40) / 260 + .1 * n, 0, 1.1))
@ebene('nachtgrund', -200, -200, 1480, 2320, .8, 63, True, 84)
def _(b): a = rect(-200, -200, 1480, 2320); b.lage(a, .84, wolke=.05); b.lage(a, .5, weich=160, wolke=.14, verlauf=lambda X, Y, n: np.clip((np.hypot((X - 540) * .9, (Y - 760) * .6) - 330) / 560 + .22 * n, 0, 1.2))
