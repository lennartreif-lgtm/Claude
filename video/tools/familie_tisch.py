"""GESCHIRR UND SPEISEN. Teller Mitte (500, 1100), 360 x 110. Ovale im Verhältnis 0,305. Lose Teile (Gabel, Messer, Kloß, Kelle) um (0, 0)."""
from familie_malen import *
Q = .305
def kloss(b, x, y, r):
    p = glatt([(x + r * np.cos(w) * (1 + b.rng.normal(0, .025)), y + r * .88 * np.sin(w) * (1 + b.rng.normal(0, .025))) for w in np.linspace(0, 6.28, 9)[:-1]], zu=True)
    b.grund(p); b.lage(p, .05, rau=.8); b.lage(p, .3, licht=(-r * .4, -r * .45), lw=r * .26, rau=1); b.lage(p, .36, licht=(-r * .13, -r * .17), lw=5, rau=1); b.zug(p[8:58], 3.4, a=.4, e=.2); b.zug(p[60:104], 2.3, a=.2, e=.3)
def schuessel(b, x, y, R, tief, inhalt, dunkel=False, fuss=.42, punkte=True):
    """(x, y) = Mitte des Randovals, Fuß bei y + tief"""
    ry = R * Q; b.lage(ell(x + R * .22, y + tief + 5, R * .92, R * .2), .5, weich=R * .07); b.lage(ell(x + 4, y + tief + 7, R * fuss * 1.15, R * .11), .85, rau=1); o = ell(x, y, R, ry); b.grund(o); b.lage(o, .42 if not dunkel else .8); b.zug(o, 4, zu=True, rund=False); inhalt()
    li = glatt([(x - R, y), (x - R * .93, y + tief * .45), (x - R * .66, y + tief * .84), (x - R * fuss, y + tief)]); re = glatt([(x + R * fuss, y + tief), (x + R * .66, y + tief * .84), (x + R * .93, y + tief * .45), (x + R, y)]); p = li + bogen(x, y + tief, R * fuss, R * .11, 180, 0) + re + bogen(x, y, R, ry, 0, 180); b.grund(p)
    if dunkel: b.lage(p, .6); b.lage(p, .5, licht=(-R * .5, -8), lw=16); b.lage(p, .55, licht=(-R * .16, -6), lw=6); b.zug(glatt([(x - R * .8, y + tief * .42), (x - R * .68, y + tief * .64), (x - R * .52, y + tief * .8)]), 9, weiss=True, ton=.75, trocken=.35)
    else: b.lage(p, .05); b.lage(p, .24, licht=(-R * .55, -10), lw=18); b.lage(p, .36, licht=(-R * .18, -8), lw=6)
    if punkte:
        for a in range(16, 170, 13):
            c = np.radians(a); e = ell(x + R * .95 * np.cos(c), y + tief * .3 + ry * .95 * np.sin(c), 4.2, 4.6); b.aussparen(e, .85, rau=.3) if dunkel else b.lage(e, .7, rau=.4)
    b.zug(li, 5, a=.6, e=.8); b.zug(re, 6.6, a=.8, e=.6); b.zug(bogen(x, y, R, ry, 180, 0), 5.5, a=.7, e=.7); b.zug(bogen(x, y + tief, R * fuss, R * .11, 176, 4), 5, a=.5, e=.6)
@ebene('kloesse', 560, 860, 330, 300, 2.4, 21)
def _(b):
    x, y = 700, 992; schuessel(b, x, y, 112, 74, lambda: [kloss(b, x + a, y + c, r) for a, c, r in ((-42, -40, 31), (12, -51, 33), (58, -34, 29), (-70, -8, 27), (-20, -15, 33), (34, -9, 33), (75, -1, 25))])
@ebene('rotkohl', 790, 890, 250, 240, 2.4, 22)
def _(b):
    x, y = 902, 990
    def drin():
        o = [(x - 78, y + 6), (x - 62, y - 26), (x - 22, y - 44), (x + 26, y - 42), (x + 62, y - 24), (x + 78, y + 6)]; p = glatt(o + [(x, y + 24)], zu=True); b.grund(p); b.lage(p, .78, rau=3)
        for i in range(46):
            a, r = b.rng.uniform(0, 6.28), 74 * b.rng.random() ** .6; cx, cy = x + r * np.cos(a), y - 12 + r * .34 * np.sin(a); l = b.rng.uniform(10, 22); w = b.rng.uniform(-.9, .9); h = i % 5 < 2
            b.zug([(cx - l * np.cos(w), cy - l * .5 * np.sin(w)), (cx, cy - b.rng.uniform(3, 9)), (cx + l * np.cos(w), cy + l * .5 * np.sin(w))], b.rng.uniform(2, 4), weiss=h, ton=.62 if h else .95)
        b.zug(glatt(o), 4)
    schuessel(b, x, y, 92, 70, drin)
@ebene('braten', -60, 870, 400, 280, 2.4, 23)
def _(b):
    x, y = 134, 1058; b.lage(ell(x + 24, y + 22, 172, 42), .45, weich=11); o = ell(x, y, 164, 48); b.grund(o); b.lage(o, .06); b.lage(o, .3, licht=(-16, -12), lw=8); b.zug(o, 5, zu=True, rund=False); i = ell(x, y - 3, 132, 35); b.lage(i, .2); b.zug(i, 2.4, zu=True, rund=False, ton=.7); b.zug(bogen(x, y + 7, 164, 48, 168, 12), 4)
    for sx in (-1, 1):
        for k in range(5): b.zug([(x + sx * (98 + k * 7), y + 6 - k * 2), (x + sx * (110 + k * 8), y - 9 - k * 2)], 3.6, a=.5, e=.3)
    k0 = .8; T = lambda q: [(x + 6 + a * k0, y - 4 + c * k0) for a, c in q]
    p = glatt(T([(-74, 8), (-88, -50), (-40, -104), (40, -112), (112, -86), (146, -30), (120, 14), (20, 26)]), zu=True); b.grund(p); b.lage(p, .46, rau=2.2); b.lage(p, .5, licht=(-30, -30), lw=17); b.lage(p, .62, licht=(-11, -12), lw=6)
    for k in range(5):
        cx = -24 + k * 33; q = glatt(T([(cx - 6, -110 + abs(k - 1.4) * 7), (cx + 15, -62), (cx + 12, -8), (cx - 6, 22)])); b.zug(q, 7, ton=.55, a=.6, e=.6); b.zug([(a - 2, c - 2) for a, c in q], 3, weiss=True, ton=.88, a=.6, e=.6)
    b.zug(glatt(T([(-44, -76), (-10, -95), (44, -98)])), 13, weiss=True, ton=.66, trocken=.5)
    for i in range(24): b.lage(ell(x + b.rng.uniform(-22, 94), y - 40 + b.rng.uniform(-34, 34), b.rng.uniform(.9, 2.2)), .8, rau=.3, nur=p)
    b.zug(p, 5.2, zu=True, rund=False)
    for (cx, cy, w) in ((x - 50, y - 18, -12), (x - 78, y - 5, -26)):
        s = dreh(ell(cx, cy, 30, 42), w, (cx, cy)); d = [(a - 8, c + 4) for a, c in s]; b.lage([(a - 10, c + 11) for a, c in s], .4, weich=5); b.grund(d); b.lage(d, .72); b.zug(d, 3.6, zu=True, rund=False); b.grund(s); b.lage(s, .14); b.lage(s, .3, licht=(-8, -13), lw=7); b.zug(s, 4, zu=True, rund=False)
        for j in range(4): b.zug(dreh([(cx - 19, cy - 19 + j * 12), (cx - 2, cy - 22 + j * 12), (cx + 19, cy - 17 + j * 11)], w, (cx, cy)), 2.2, ton=.6)
@ebene('sosse', 210, 940, 220, 170, 2.6, 24)
def _(b):
    x, y = 322, 1008; T = lambda q: [(x + a * .82, y + c * .82) for a, c in q]; b.lage(ell(x + 14, y + 54, 70, 15), .5, weich=6); u = ell(x, y + 48, 63, 18); b.grund(u); b.lage(u, .07); b.lage(u, .3, licht=(-10, -6), lw=6); b.zug(u, 4, zu=True, rund=False)
    h = glatt(T([(58, -4), (98, -26), (100, 14), (52, 34)])); b.zug(h, 10, a=.8, e=.8); b.zug(h, 3.6, weiss=True, a=.8, e=.8)
    p = glatt(T([(-98, -20), (-66, 20), (-34, 48), (0, 54), (36, 46), (62, 14), (66, -10)])) + glatt(T([(66, -10), (10, 2), (-50, 0), (-98, -20)])); o = glatt(T([(-98, -20), (-40, -27), (20, -29), (66, -10), (10, 3), (-50, 1)]), zu=True); b.grund(o); b.lage(o, .84); b.zug(T([(-40, -14), (0, -17), (30, -13)]), 3.6, weiss=True, ton=.7, trocken=.2)
    b.grund(p); b.lage(p, .05); b.lage(p, .26, licht=(-25, -9), lw=11); b.lage(p, .34, licht=(-9, -8), lw=5); b.zug(p, 4.6, zu=True, rund=False); b.zug(o, 3.4, zu=True, rund=False)
@ebene('bohnen', -20, 1040, 260, 200, 2.4, 32)
def _(b):
    x, y = 94, 1112
    def drin():
        p = glatt([(x - 76, y + 4), (x - 50, y - 26), (x, y - 36), (x + 52, y - 26), (x + 76, y + 4), (x, y + 22)], zu=True); b.grund(p); b.lage(p, .5)
        for i in range(26):
            cx, cy = x + b.rng.uniform(-54, 54), y - 10 + b.rng.uniform(-18, 12); l = b.rng.uniform(16, 28); w = b.rng.uniform(-.6, .6); q = [(cx - l * np.cos(w), cy - l * .5 * np.sin(w)), (cx, cy - 4), (cx + l * np.cos(w), cy + l * .5 * np.sin(w))]; b.zug(q, 8, a=.6, e=.6); b.zug([(a - .5, c - 1) for a, c in q], 4.4, weiss=True, a=.6, e=.5, ton=.4 + .45 * (i % 3) / 2)
    schuessel(b, x, y, 88, 56, drin, dunkel=True)
@ebene('kerze', -60, 800, 200, 280, 2.4, 25)
def _(b):
    x, y = 26, 1040; b.lage(ell(x + 30, y + 6, 72, 19), .45, weich=7); koerper(b, ell(x, y, 60, 18), .5, .4, 0, (-12, -8), 6, 4.5); b.zug(bogen(x, y + 6, 60, 18, 170, 10), 4); koerper(b, rect(x - 24, y - 40, 48, 38, 7), .55, .4, 0, (-20, -3), 7, 4)
    ko = glatt([(x - 19, y - 186), (x - 12, y - 193), (x + 4, y - 188), (x + 19, y - 194)]); p = [(x - 19, y - 34)] + ko + [(x + 19, y - 34)]; b.grund(p); b.lage(p, .05); b.lage(p, .3, licht=(-20, 0), lw=8); b.lage(p, .3, licht=(-8, 0), lw=4); b.zug([(x - 19, y - 34), (x - 19, y - 186)], 4, a=.8, e=.8); b.zug([(x + 19, y - 34), (x + 19, y - 192)], 5, a=.8, e=.8); b.zug(ko, 4)
    t = glatt([(x - 20, y - 182), (x - 24, y - 150), (x - 19, y - 126), (x - 14, y - 150), (x - 12, y - 182)]); b.grund(t); b.lage(t, .1); b.zug(t, 3); b.zug([(x, y - 190), (x + 1, y - 203), (x, y - 213)], 4.5, a=1, e=.7)
@ebene('zweig', 900, 1090, 330, 130, 2.4, 26)
def _(b):
    st = glatt([(1206, 1150), (1120, 1164), (1030, 1158), (926, 1122)]); b.lage([(a, c + 10) for a, c in st] + [(a, c + 26) for a, c in st[::-1]], .3, weich=8)
    def nadeln(q, l):
        for i in list(range(2, len(q) - 1)) * 2:
            w = np.arctan2(q[i + 1][1] - q[i - 1][1], q[i + 1][0] - q[i - 1][0])
            for sx in (-1, 1): v = w + sx * b.rng.uniform(.5, .95); m = l * b.rng.uniform(.7, 1.1) * (1 - .45 * i / len(q)); b.zug([q[i], (q[i][0] + m * np.cos(v), q[i][1] + m * .55 * np.sin(v))], b.rng.uniform(2, 3.8), a=.9, e=.2, m=.1, ton=b.rng.choice([.6, .85, .95, .95]))
    for q in (glatt([(1120, 1164), (1070, 1184), (1016, 1192)]), glatt([(1090, 1162), (1050, 1136), (1004, 1120)])): nadeln(q, 27); b.zug(q, 4, e=.3)
    nadeln(st, 33); b.zug(st, 5.5, a=.9, e=.3)
    for cx, cy in ((1140, 1184), (1162, 1188), (1152, 1170)): koerper(b, ell(cx, cy, 10), .75, .4, 0, (-5, -5), 4, 3); b.aussparen(ell(cx - 4, cy - 4, 2.6), 1, rau=.2)
TE = (500, 1100)
@ebene('teller', 290, 1020, 440, 170, 3, 27)
def _(b):
    x, y = TE; R, r = 180, 55; b.lage(ell(x + 20, y + 13, R * 1.02, r * 1.03), .36, weich=9); o = ell(x, y, R, r); u = [(a, c + 8) for a, c in o]; b.grund(u); b.lage(u, .5); b.zug(bogen(x, y + 8, R, r, 176, 4), 5.4); b.grund(o); b.lage(o, .035); b.lage(o, .22, licht=(-17, -10), lw=8)
    i = ell(x, y + 2, R * .72, r * .69); b.lage(i, .10); b.lage(bogen(x, y + 2, R * .72, r * .69, 180, 360) + bogen(x + 6, y + 10, R * .69, r * .62, 360, 180), .26, rau=1); b.zug(i, 2.6, zu=True, rund=False, ton=.75); b.zug(ell(x, y, R * .95, r * .94), 1.8, zu=True, rund=False, ton=.4); b.zug(o, 4.8, zu=True, rund=False)
@ebene('essen', 350, 1020, 300, 140, 3.2, 30)
def _(b):
    x, y = TE; T = lambda q: [(x + a, y + c) for a, c in q]; so = glatt(T([(-112, 14), (-84, -8), (0, -20), (84, -8), (112, 12), (62, 30), (-40, 33)]), zu=True); b.lage(so, .62); b.zug(T([(-80, 22), (0, 28), (60, 23)]), 3, weiss=True, ton=.7, trocken=.2)
    for i in range(38):
        cx, cy = x + 68 + b.rng.normal(0, 18), y - 12 + b.rng.normal(0, 9); l = b.rng.uniform(7, 15); h = i > 29; b.zug([(cx - l, cy + b.rng.uniform(-5, 5)), (cx, cy - b.rng.uniform(4, 8)), (cx + l, cy + b.rng.uniform(-4, 5))], b.rng.uniform(2.5, 4.6), weiss=h, ton=.6 if h else .92)
    kloss(b, x - 66, y - 20, 29); kloss(b, x - 14, y - 29, 31)
    for cx, cy, w in ((x + 26, y - 2, -10), (x - 8, y + 10, 8)):
        s = dreh(ell(cx, cy, 47, 19), w, (cx, cy)); d = [(a, c + 9) for a, c in s]; b.grund(d); b.lage(d, .75); b.zug(d, 3.6, zu=True, rund=False); b.grund(s); b.lage(s, .2); b.lage(s, .3, licht=(-8, -6), lw=5); b.zug(s, 3.8, zu=True, rund=False); b.zug(dreh([(cx - 28, cy), (cx, cy - 5), (cx + 28, cy + 1)], w, (cx, cy)), 2.2, ton=.6)
    b.zug(glatt(T([(-60, -40), (-24, -52), (6, -46)])), 5, ton=.6, trocken=.3)
@ebene('gabel', -40, -80, 80, 160, 4, 33)
def _(b):
    # Silhouette als Form: vier Zinken, Hals, Griff nach vorn breiter
    li = [(-15, -68), (-15, -36), (-11, -24), (-3, -16), (-4, 4), (-9, 58), (-7, 66), (0, 69)]; g = glatt(li) + [(-q[0], q[1]) for q in glatt(li)[::-1]]
    g = [q for q in g if q[1] > -44]; z = [rect(k - 2.6, -70, 5.2, 34, 2.4) for k in (-12, -4, 4, 12)]
    b.lage([(a + 7, c + 5) for a, c in g], .34, weich=4); al = [g] + z
    for q in al: b.grund(q); b.lage(q, .16, rau=.4)
    b.lage(g, .42, licht=(-5, -3), lw=3, rau=.4)
    for q in z: b.zug(q, 2.2, zu=True, rund=False)
    b.zug([q for q in g if q[0] < 0 and q[1] > -42] , 3, a=.8, e=.8, rund=False); b.zug([q for q in g if q[0] >= 0 and q[1] > -42], 3.8, a=.8, e=.8, rund=False); b.zug([(-4, 16), (-5, 52)], 2.4, weiss=True)
@ebene('messer', -40, -80, 80, 160, 4, 34)
def _(b):
    kl = glatt([(-8, -2), (-9, -40), (-7, -64), (0, -70), (7, -58), (8, -30), (6, -2)]); gr = glatt([(-6, -4), (-7, 30), (-9, 60), (0, 68), (9, 60), (7, 30), (6, -4)]); b.lage([(a + 7, c + 5) for a, c in kl + gr], .34, weich=4)
    b.grund(kl); b.lage(kl, .08, rau=.4); b.lage(kl, .34, licht=(-7, 0), lw=2, rau=.4); b.zug(kl, 3, zu=True, rund=False); b.grund(gr); b.lage(gr, .62, rau=.4); b.lage(gr, .5, licht=(-6, -2), lw=3, rau=.4); b.zug(gr, 3.4, zu=True, rund=False); b.zug([(-3, 8), (-4, 50)], 2.6, weiss=True, ton=.8)
@ebene('glas', 940, 960, 130, 210, 2.8, 31)
def _(b):
    x, y = 1008, 1148; b.lage(ell(x + 14, y + 3, 40, 11), .34, weich=5); f = ell(x, y, 32, 10); b.grund(f); b.lage(f, .1); b.zug(f, 3.2, zu=True, rund=False); b.zug([(x - 1, y - 2), (x, y - 58)], 6, a=.9, e=.7); b.zug([(x - 1, y - 8), (x - 1, y - 50)], 2, weiss=True)
    li = glatt([(x - 30, y - 158), (x - 38, y - 116), (x - 28, y - 74), (x, y - 58)]); re = glatt([(x, y - 58), (x + 28, y - 74), (x + 38, y - 116), (x + 30, y - 158)]); b.lage(li + re, .1); w = glatt([(x - 37, y - 112), (x - 28, y - 74), (x, y - 59), (x + 28, y - 74), (x + 37, y - 112)]) + bogen(x, y - 112, 37, 9, 0, -180); b.lage(w, .7); b.lage(ell(x, y - 112, 37, 9), .3); b.zug(ell(x, y - 112, 37, 9), 2.2, zu=True, rund=False, ton=.8)
    b.zug(li, 3.4); b.zug(re, 4); b.zug(ell(x, y - 158, 30, 8), 2.8, zu=True, rund=False); b.zug([(x - 25, y - 140), (x - 29, y - 112), (x - 22, y - 84)], 5, weiss=True, ton=.8, trocken=.2)
@ebene('kloss', -60, -60, 120, 120, 4, 35)
def _(b): kloss(b, 0, 0, 44)
@ebene('kelle', -110, -560, 420, 640, 2, 36)
def _(b):
    # Ursprung = Mitte des Kellenrunds, Stiel nach oben rechts
    st = [(52, -26), (130, -230), (226, -500)]; b.zug(st, 24, a=.8, e=1, m=.9); b.zug([(a - 3, c - 1) for a, c in st], 13, weiss=True, a=.8, e=1, m=.9, ton=.92); b.zug([(a + 4, c + 2) for a, c in st], 5, ton=.5, a=.6, e=1)
    o = ell(0, -8, 82, 26); b.grund(o); b.lage(o, .55); b.zug(o, 4.6, zu=True, rund=False)
@ebene('kelle_vorn', -110, -40, 220, 130, 3, 37)
def _(b):
    p = bogen(0, -8, 82, 26, 0, 180) + glatt([(-82, -8), (-70, 34), (-36, 62), (0, 68), (36, 62), (70, 34), (82, -8)]); b.grund(p); b.lage(p, .2); b.lage(p, .4, licht=(-40, -12), lw=14); b.lage(p, .5, licht=(-14, -9), lw=6); b.zug(glatt([(-62, 20), (-46, 42), (-24, 54)]), 9, weiss=True, ton=.85, trocken=.2); b.zug(p, 5.4, zu=True, rund=False)
@ebene('dampf', 0, 0, 220, 720, 1, 38)
def _(b):
    # ein Schwaden, in y nahtlos (Periode 720): drei schmale, verschlungene Bänder, die an- und abschwellen
    y = np.linspace(-60, 780, 90); w = 2 * np.pi * y / 720
    for v, (am, br, t, ph) in enumerate(((30, 11, .36, 0), (24, 8, .30, 2.2), (38, 6, .26, 4.1))):
        cx = 110 + (v - 1) * 26 + am * np.sin(2 * w + ph) + 10 * np.sin(3 * w + ph * 2); d = br * (1 + .75 * np.sin(2 * w + ph * 1.7 + 1)); p = list(zip(cx - d * 1.25, y)) + list(zip(cx + d * 1.25, y))[::-1]; b.grund(p, .62, weich=9); b.lage(p, t * .62, weich=5, wolke=0, korn=.05, saum=0, kante=0); b.aussparen(list(zip(cx - d * .62, y)) + list(zip(cx + d * .62, y))[::-1], .8, weich=4, rau=0)
