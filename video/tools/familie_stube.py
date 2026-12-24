"""ESSZIMMER. Augen "du" (430, 790), Tisch hinten y 1010, vorn y 1190, Fenster x 620..830 y 610..900. Welt x -320..1400, y -360..2500."""
from familie_malen import *
X0, Y0, BW = -320, -360, 1720
@ebene('wand', X0, Y0, BW, 1700, 1.15, 11, True)
def _(b):
    fern = lambda X, Y, n: np.clip((np.hypot((X - 500) * .95, (Y - 640) * .9) - 330) / 620 + .09 * n, 0, 1.7)
    al = rect(X0, Y0, BW, 1700); b.lage(al, .15, weich=80, wolke=.1, verlauf=fern); b.lage(al, .17, weich=60, wolke=.1, verlauf=lambda X, Y, n: np.clip((fern(X, Y, n) - .6) * 2.4, 0, 1.4))
    # Täfelung
    b.lage(rect(X0, 934, BW, 420), .15); b.lage(rect(X0, 950, BW, 14), .2, weich=5); b.zug([(X0, 934), (540, 932), (1400, 935)], 3.4, a=.9, e=.9, ton=.62); b.zug([(X0, 951), (1400, 952)], 2, a=.9, e=.9, ton=.5)
    for x in range(-280, 1400, 122): b.zug([(x, 962), (x + 1, 1100)], 2.2, ton=.42); b.lage(rect(x + 2, 960, 9, 160), .16, rau=1)
    # Familienfotos links
    for (x, y, w, h, n) in ((72, 600, 96, 118, 2), (-52, 652, 88, 74, 1), (-40, 752, 74, 92, 0)):
        b.lage(rect(x + 9, y + 10, w, h), .34, weich=8); koerper(b, rect(x, y, w, h), .42, 0, .3, (-8, -8), w=3.6); i = rect(x + 11, y + 11, w - 22, h - 22); b.grund(i); b.lage(i, .1); b.zug(i, 2.2, zu=True, rund=False)
        for j in range(n + 1):
            cx = x + w / 2 + (j - n / 2) * 19; kl = j == n and n > 1; cy = y + h * (.42 if not kl else .56); q = 8 if not kl else 6
            b.lage(glatt([(cx - q * 1.6, y + h - 13), (cx - q * 1.3, cy + q * 2.2), (cx, cy + q * 1.3), (cx + q * 1.3, cy + q * 2.2), (cx + q * 1.6, y + h - 13)]), .5 + .25 * (j % 2), nur=i, rau=.6); b.lage(ell(cx, cy, q * .82, q), .45, rau=.5, nur=i)
    # Durchgang zur Küche ganz rechts (erst in der Halbtotale zu sehen)
    tx, ty = 1096, 500; b.lage(rect(tx - 40, ty - 34, 400, 640), .2, weich=20); r = rect(tx - 30, ty - 30, 330, 800); b.grund(r); b.lage(r, .06); o = rect(tx, ty, 270, 800); b.lage(o, .3); b.lage([(tx, ty), (tx + 90, ty), (tx + 44, 1300), (tx, 1300)], .4, weich=28, nur=o)
    b.aussparen(rect(tx + 120, 590, 96, 130), .85, nur=o); b.zug(rect(tx + 120, 590, 96, 130), 2.6, zu=True, rund=False, ton=.8); b.zug([(tx + 168, 590), (tx + 168, 720)], 2.4, ton=.8)
    b.lage(rect(tx + 60, 872, 210, 300), .3, nur=o); b.zug([(tx + 56, 872), (tx + 270, 872)], 4, ton=.9); koerper(b, rect(tx + 104, 812, 88, 58, 6), .4, .3, 0, (-20, -8), 8, 3.2); b.zug([(tx + 94, 812), (tx + 202, 812)], 5)
    b.zug([(tx, 1300), (tx, ty), (tx + 270, ty), (tx + 270, 1300)], 5, rund=False); b.zug([(tx - 30, 1300), (tx - 30, ty - 30), (tx + 300, ty - 30), (tx + 300, 1300)], 4, rund=False)
    b.aussparen(ell(480, 700, 300, 330), .5, weich=100)
FE = (620, 610, 210, 290)
def draussen(b, tag):
    x, y, w, h = FE; g = rect(x - 6, y - 6, w + 12, h + 12); b.grund(g); r = x + w + 6; l = x - 6
    if tag: b.lage(g, .10); b.lage(g, .16, weich=40, verlauf=lambda X, Y, n: np.clip((760 - Y) / 160 + .4 * n, 0, 1.2)); b.lage(glatt([(l, 800), (680, 770), (760, 786), (r, 762)]) + [(r, 830), (l, 830)], .3, weich=6)
    else: b.lage(g, .66, rau=1); b.lage(g, .6, weich=40, verlauf=lambda X, Y, n: np.clip((770 - Y) / 150 + .3 * n, 0, 1.3)); b.lage(glatt([(l, 790), (680, 748), (760, 770), (r, 742)]) + [(r, 830), (l, 830)], .6, weich=5)
    for k in range(4): b.zug([(652 + k * 3, 812), (650 + k * 7, 740 - k * 8), (636 + k * 17, 676 - 9 * abs(k - 2))], 5 - k * .6, a=1, e=.1, m=.05, ton=.88 if not tag else .7)
    s = glatt([(l, 812), (690, 800), (770, 808), (r, 798)]) + [(r, 910), (l, 910)]; b.aussparen(s, .95 if tag else .72, rau=2); b.lage(glatt([(l, 868), (720, 850), (r, 864)]) + [(r, 910), (l, 910)], .14 if tag else .3, weich=7)
@ebene('fenster_nacht', 612, 602, 226, 306, 2.4, 12)
def _(b): draussen(b, False)
@ebene('fenster_tag', 612, 602, 226, 306, 2.4, 12)
def _(b): draussen(b, True)
@ebene('fenster_auto', 656, 740, 180, 130, 3.2, 13)
def _(b):
    # dein Auto von vorn im Hof, Breite 104; Scheinwerfer setzt die Komponente bei AUTO_LICHT
    x, y = 752, 850; b.lage(ell(x + 4, y + 2, 66, 9), .75, weich=3)
    for sx in (-1, 1): r = rect(x + sx * 40 - 9, y - 18, 18, 22, 4); b.grund(r); b.lage(r, .95, rau=.3)
    dach = [(x - 40, y - 48)] + glatt([(x - 40, y - 48), (x - 30, y - 76), (x - 20, y - 81), (x + 20, y - 81), (x + 30, y - 76), (x + 40, y - 48)]); b.grund(dach); b.lage(dach, .45, rau=.5); sch = [(x - 32, y - 50), (x - 25, y - 72), (x + 25, y - 72), (x + 32, y - 50)]; b.lage(sch, .75, rau=.4); b.zug([(x - 22, y - 54), (x - 12, y - 69)], 4, weiss=True, ton=.6); b.zug(dach, 2.6, zu=True, rund=False)
    ko = glatt([(x - 52, y - 8), (x - 53, y - 34), (x - 42, y - 49), (x, y - 52), (x + 42, y - 49), (x + 53, y - 34), (x + 52, y - 8), (x, y - 5)], zu=True); b.grund(ko); b.lage(ko, .5, rau=.6); b.lage(ko, .5, licht=(-7, -13), lw=6); b.zug(ko, 3, zu=True, rund=False); b.zug([(x - 26, y - 47), (x - 32, y - 32)], 1.8); b.zug([(x + 26, y - 47), (x + 32, y - 32)], 1.8)
    b.lage(rect(x - 20, y - 31, 40, 9, 3), .92, rau=.3); r = rect(x - 13, y - 18, 26, 7); b.grund(r); b.zug(r, 1.3, zu=True, rund=False)
    for sx in (-1, 1): r = ell(x + sx * 37, y - 29, 8.5, 7); b.grund(r); b.lage(r, .25, rau=.2); b.zug(r, 2, zu=True, rund=False); b.zug([(x + sx * 40, y - 52), (x + sx * 50, y - 55)], 5)
    b.zug(glatt([(x - 27, y - 81), (x, y - 85), (x + 27, y - 81)]), 6, weiss=True, a=.5, e=.5)
@ebene('fenster', 500, 540, 460, 440, 2, 14)
def _(b):
    x, y, w, h = FE; loch = rect(x, y, w, h); b.lage(rect(x - 20, y - 18, w + 62, h + 62), .3, weich=14, nicht=loch); r = rect(x - 20, y - 20, w + 40, h + 40)
    f = b._fenster([r], 4); m = b.maske(r, f) * (1 - b.maske(loch, f)); b.D[f] *= 1 - m; b.A[f] = np.maximum(b.A[f], m); b.lage(r, .06, nicht=loch); b.lage(r, .3, licht=(-9, -9), lw=5, nicht=loch); b.lage([(x, y), (x + w, y), (x + w, y + 13), (x + 13, y + 13), (x + 13, y + h), (x, y + h)], .45, rau=1)
    for q in (rect(x + w / 2 - 6, y, 12, h), rect(x, y + 104, w, 10)): b.grund(q); b.lage(q, .08); b.zug(q, 2.8, zu=True, rund=False, ton=.85)
    b.zug(loch, 4.2, zu=True, rund=False); b.zug(r, 4, zu=True, rund=False, ton=.88); koerper(b, rect(x - 36, y + h + 18, w + 72, 22), .05, .24, 0, (0, -12), 5, 4); b.lage([(x - 30, y + h + 40), (x + w + 36, y + h + 40), (x + w + 30, y + h + 62), (x - 18, y + h + 58)], .36, weich=6)
    for sx in (-1, 1): # leichter Vorhang
        k = x - 22 if sx < 0 else x + w + 22; au = k + sx * 58; p = glatt([(au, 562), (au + sx * 5, 720), (au - sx * 4, 860), (au + sx * 4, 950)]) + glatt([(k - sx * 2, 952), (k + sx * 10, 830), (k - sx * 4, 700), (k - sx * 36, 562)]); b.grund(p); b.lage(p, .09)
        for j in range(3): u = .16 + j * .3; xa = k - sx * 32 + sx * 88 * u; xb = k + sx * 4 + sx * 56 * u; b.lage(glatt([(xa, 566), (xb + sx * 4, 740), (xb, 948)]) + glatt([(xb + sx * 11, 948), (xb + sx * 13, 740), (xa + sx * 8, 566)]), .34, nur=p, rau=1.6); b.zug([(xa, 568), (xb + sx * 4, 740), (xb, 944)], 2.4, a=.6, e=.2, ton=.8)
        b.zug(glatt([(au, 562), (au + sx * 5, 720), (au - sx * 4, 860), (au + sx * 4, 950)]), 4); b.zug(glatt([(k - sx * 36, 562), (k - sx * 4, 700), (k + sx * 10, 830), (k - sx * 2, 952)]), 3.6)
    b.zug([(518, 558), (725, 556), (936, 559)], 9, a=.9, e=.9, ton=.92)
@ebene('anrichte', -330, 780, 480, 420, 1.5, 15)
def _(b):
    p = rect(-330, 892, 420, 300); b.lage(rect(-330, 900, 456, 300), .3, weich=12); b.grund(p); b.lage(p, .36); b.lage(rect(20, 892, 70, 300), .32, rau=2); koerper(b, rect(-330, 874, 436, 24), .16, .22, 0, (0, -12), 5, 5); b.lage(rect(-330, 899, 420, 18), .4, weich=5)
    for x in (-240, -80): b.zug(rect(x, 932, 144, 230), 3, zu=True, rund=False); b.lage(ell(x + 72, 962, 9), .8, rau=.5)
    b.zug([(90, 898), (90, 1200)], 6)
    for dx in (-130,):
        koerper(b, rect(-90 + dx, 796, 134, 78, 12), .3, .35, 0, (-24, -14), 10, 4.5); g = rect(-78 + dx, 811, 64, 48, 6); b.grund(g); b.lage(g, .2)
        for y in range(817, 856, 8): b.zug([(-76 + dx, y), (-16 + dx, y)], 2.4, ton=.8)
        b.grund(ell(15 + dx, 824, 14)); b.zug(ell(15 + dx, 824, 14), 3, zu=True, rund=False); b.zug([(15 + dx, 824), (23 + dx, 817)], 2.6); b.lage(ell(8 + dx, 855, 5), .9, rau=.3); b.lage(ell(23 + dx, 855, 5), .9, rau=.3)
@ebene('haken', 690, 300, 220, 160, 3, 16)
def _(b):
    b.lage(rect(712, 338, 184, 44), .34, weich=8); koerper(b, rect(704, 330, 184, 40, 4), .3, .3, .3, (0, -20), 8, 4.5)
    for x in (722, 750, 850): b.zug([(x - 12, 344), (x + 20, 342), (x + 30, 345)], 1.8, ton=.5)
    b.lage(ell(800, 352, 13), .9, rau=.4); b.zug([(800, 352), (801, 390), (812, 402), (824, 396), (826, 384)], 8, a=.9, e=.8); b.zug([(798, 358), (799, 386)], 2.4, weiss=True); b.zug(ell(800, 352, 15), 3, zu=True, rund=False)
@ebene('lehne', 80, 600, 700, 480, 1.6, 17)
def _(b):
    # GROSSE Lehne (Zeile 6), Ursprung (430, 1060). Erwachsen: 0,62-fach
    au = glatt([(124, 1080), (112, 860), (132, 720), (210, 650), (430, 622), (650, 650), (728, 720), (748, 860), (736, 1080)]); inn = glatt([(690, 1080), (702, 862), (684, 740), (620, 692), (430, 668), (240, 692), (176, 740), (158, 862), (170, 1080)])
    for x in (240, 335, 430, 525, 620):
        k = abs(x - 430) / 190; r = rect(x - 13, 674 + 26 * k, 26, 420); b.lage([(a + 14, c) for a, c in r], .16, weich=6); b.grund(r); b.lage(r, .34); b.lage(rect(x + 2, 674 + 26 * k, 11, 420), .42, rau=1); b.zug([(x - 13, 676 + 24 * k), (x - 13, 1080)], 3.4); b.zug([(x + 13, 676 + 24 * k), (x + 13, 1080)], 4.6)
    p = au + inn; b.grund(p); b.lage(p, .36); b.lage(p, .44, licht=(-15, -13), lw=7); b.zug(au, 7.5, a=.85, e=.85); b.zug(inn, 5, a=.8, e=.8); b.zug(glatt([(136, 830), (152, 732), (222, 668), (400, 640)]), 7, weiss=True, ton=.75, trocken=.35)
    for q in ([(220, 662), (330, 648), (420, 644)], [(500, 646), (620, 668), (700, 716)], [(722, 800), (724, 900), (716, 1020)]): b.zug(q, 2.2, ton=.55)
@ebene('lampe', 300, -360, 400, 640, 2, 18)
def _(b):
    x, y = 500, 214; b.zug([(x, -360), (x + 1, y - 150)], 6, a=.9, e=.9)
    li = glatt([(x - 172, y), (x - 152, y - 62), (x - 92, y - 112), (x - 34, y - 132)]); re = glatt([(x + 34, y - 132), (x + 92, y - 112), (x + 152, y - 62), (x + 172, y)]); o = ell(x, y, 172, 36)
    b.grund(o); b.lage(o, .10); b.lage(bogen(x, y, 172, 36, 180, 360) + bogen(x, y + 10, 158, 30, 360, 180), .36, rau=1); bi = ell(x, y + 8, 38, 25); b.aussparen(bi, 1); b.zug(bi, 2.4, zu=True, rund=False, ton=.6); b.zug(bogen(x, y, 172, 36, 0, 180), 5.5, a=.7, e=.7)
    ob = li + re + bogen(x, y, 172, 36, 0, -180); b.grund(ob); b.lage(ob, .6); b.lage(ob, .5, licht=(-80, -20), lw=26); b.lage(ob, .55, licht=(-28, -10), lw=7); b.zug(glatt([(x - 132, y - 34), (x - 110, y - 76), (x - 64, y - 105)]), 15, weiss=True, ton=.72, trocken=.5); b.zug(ob, 5, zu=True, rund=False)
    koerper(b, rect(x - 32, y - 160, 64, 33, 8), .6, .4, 0, (-20, -6), 8, 4)
# Tisch in zwei Teilen: Platte (y 1010..1190) und Tuch davor. Beide wachsen getrennt.
@ebene('platte', X0, 1000, BW, 200, 1.6, 19)
def _(b):
    top = rect(X0, 1010, BW, 184); b.grund(top); rand = lambda X, Y, n: np.clip((np.hypot(X - 500, (Y - 1090) * 2.6) - 430) / 430 + .16 * n, 0, 1.5)
    b.lage(top, .16, verlauf=rand, saum=0); b.lage(top, .17, verlauf=lambda X, Y, n: np.clip((rand(X, Y, n) - .6) * 3, 0, 1.2), saum=0); b.lage(rect(X0, 1010, BW, 12), .2, weich=7, nur=top)
    for xa, xb in ((214, 150), (790, 866), (-120, -260), (1130, 1270)): b.lage([(xa, 1012), (xb, 1192), (xb + 13, 1192), (xa + 6, 1012)], .11, rau=1); b.zug([(xa, 1013), ((xa + xb) / 2, 1090), (xb, 1190)], 2.2, a=.3, e=.3, ton=.32)
    b.lage([(X0, 1088), (1400, 1090), (1400, 1097), (X0, 1096)], .07, rau=1); b.zug([(X0, 1010), (300, 1009), (800, 1011), (1400, 1010)], 4.6, a=.9, e=.9, ton=.92)
@ebene('tuch', X0, 1180, BW, 1320, 1.2, 20)
def _(b):
    fall = rect(X0, 1188, BW, 1312); b.grund(fall); b.lage(fall, .07, saum=0, wolke=.08); b.lage(fall, .15, weich=60, wolke=.06, verlauf=lambda X, Y, n: np.clip(.08 * n + np.abs(X - 500) / 700 - .3, 0, 1.3)); b.lage(fall, .13, weich=70, wolke=.06, verlauf=lambda X, Y, n: np.clip((Y - 1560) / 460 + .08 * n, 0, 1.4))
    # Falten: links weich ansteigend, rechts klare Lavurkante. Keine Linie, hier liegen die Untertitel
    for x, br, t in ((-270, 90, .26), (-120, 74, .22), (22, 96, .24), (178, 70, .15), (356, 84, .10), (560, 76, .09), (742, 92, .13), (900, 78, .19), (1040, 100, .25), (1200, 84, .24), (1340, 80, .26)):
        sw = b.rng.uniform(-14, 14); Yk = np.linspace(1194, 2500, 30); m = x + sw * ((Yk - 1194) / 700) ** 1.2 + 5 * np.sin(Yk / 190 + x); d = br * (.16 + .84 * np.clip((Yk - 1194) / 520, 0, 1.25) ** .8)
        form = list(zip(m, Yk)) + list(zip(m - d, Yk))[::-1]; b.lage(form, t, rau=2.2, wolke=.08, saum=.5, sw=5, verlauf=lambda X, Y, n: np.clip(1 - (np.interp(Y, Yk, m) - X) / np.maximum(np.interp(Y, Yk, d), 1), 0, 1) ** 1.3)
        b.lage(list(zip(m + 2, Yk)) + list(zip(m + d * .4, Yk))[::-1], t * .22, weich=12, wolke=0, kante=.05)
    b.lage(rect(X0, 1192, BW, 18), .17, weich=7, wolke=.1, kante=.1); b.zug([(X0, 1190), (240, 1192), (760, 1189), (1400, 1191)], 4, a=.9, e=.9, ton=.74)
