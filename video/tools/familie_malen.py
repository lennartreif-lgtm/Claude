"""Malt die Ebenen für Paket 38 (Familie). Aufruf aus video/: OMP_NUM_THREADS=1 nice -n 19 python3 tools/familie_malen.py [name ...]
Schreibt public/ep-familie/welt/<name>.webp und src/components/familieEbenen.json (Lage jeder Ebene in Szenenkoordinaten).
Motive: familie_stube.py (Esszimmer), familie_tisch.py (Geschirr), familie_nacht.py (Hof, Auto), familie_dinge.py (Schlüssel, Lavur, Flut)."""
import json, os, sys, time, importlib
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from lavur import *
V = os.path.join(HIER, '..'); ZIEL = os.path.join(V, 'public/ep-familie/' + ('flach' if FLACH else 'welt')); os.makedirs(ZIEL, exist_ok=True)
JS = os.path.join(V, 'src/components/familieEbenen.json')
MALER = {}
def ebene(name, x, y, w, h, s=1.5, seed=1, papier=False, q=88, neg=False):
    def dek(fn):
        def los():
            t = time.time(); b = Blatt(w, h, x, y, s, seed, papier); fn(b); b.speichern(f'{ZIEL}/{name}.webp', q, neg)
            print(f'{name:14s} {time.time() - t:5.1f} s  {os.path.getsize(f"{ZIEL}/{name}.webp") // 1024} KB', flush=True); return [x, y, w, h]
        MALER[name] = los; return fn
    return dek
# ---------- Werkzeug ----------
bogen = lambda cx, cy, rx, ry, a0, a1, n=30: ell(cx, cy, rx, ry, a0, a1, n=n)
def koerper(b, p, t0=.07, t1=.28, t2=.42, licht=(-30, -24), lw=14, w=5, rau=1.4):
    """Papier drunter, dünne Wäsche, Halbton mit nasser Kante, Kernschatten mit härterer Kante, Kontur"""
    b.grund(p); b.lage(p, t0, rau=rau)
    if t1: b.lage(p, t1, licht=licht, lw=lw, rau=rau)
    if t2: b.lage(p, t2, licht=(licht[0] * .42, licht[1] * .42), lw=6, rau=rau)
    if w: b.zug(p, w, zu=True, rund=False)
if __name__ == '__main__':
    sys.modules['familie_malen'] = sys.modules['__main__']; nur = sys.argv[1:]
    for teil in ('familie_stube', 'familie_tisch', 'familie_nacht', 'familie_dinge'):
        if os.path.exists(f'{HIER}/{teil}.py'):
            vor = set(MALER); importlib.import_module(teil)
            for i, n in enumerate(nur):
                if n == teil: nur[i:i + 1] = [m for m in MALER if m not in vor]
    for n in (nur or list(MALER)):
        l = MALER[n]()
        if FLACH: continue
        d = json.load(open(JS)) if os.path.exists(JS) else {}; d[n] = l; json.dump(d, open(JS, 'w'), indent=0)
