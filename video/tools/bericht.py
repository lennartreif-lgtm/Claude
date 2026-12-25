#!/usr/bin/env python3
"""Zahlen der Videos vergleichbar machen. Aufruf in video/:
  python3 tools/bericht.py                 alle Videos, Stand am nächsten an 24 h, Werte je 1.000 Aufrufe
  python3 tools/bericht.py vergleich 8 9   zwei Videos: Ist der Unterschied größer als Zufall?
Daten: auswertung/videos.json"""
import json, math, sys
V = {v["nr"]: v for v in json.load(open("auswertung/videos.json", encoding="utf-8"))["videos"]}
Q = [("likes", "Likes"), ("kommentare", "Komm."), ("geteilt", "Teilen"), ("gemerkt", "Merken"), ("follower", "Follower")]
def stand(v): return min(v["staende"], key=lambda s: abs(s["h"] - 24)) if v["staende"] else None
de = lambda x, n=1: "fehlt" if x is None else f"{x:,.{n}f}".replace(",", "_").replace(".", ",").replace("_", ".")
def je(s, k): return None if s.get(k) is None else s[k] / s["aufrufe"] * 1000
def z(p1, n1, p2, n2):
    p = (p1 * n1 + p2 * n2) / (n1 + n2); f = math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2))
    return abs(p1 - p2) / f if f else 0.0
if len(sys.argv) > 3 and sys.argv[1] == "vergleich":
    a, b = V[int(sys.argv[2])], V[int(sys.argv[3])]; s, t = stand(a), stand(b)
    if not s or not t: sys.exit("Für eines der Videos fehlen die Zahlen.")
    print(f"#{a['nr']} nach {de(s['h'])} h ({de(s['aufrufe'], 0)} Aufrufe) gegen #{b['nr']} nach {de(t['h'])} h ({de(t['aufrufe'], 0)} Aufrufe)")
    zeilen = [("ganz gesehen", s.get("ganz"), t.get("ganz"), 100)] + [(n, je(s, k), je(t, k), 1000) for k, n in Q]
    for name, x, y, basis in zeilen:
        if x is None or y is None: print(f"  {name:13} fehlt"); continue
        klein = min(x / basis * s["aufrufe"], y / basis * t["aufrufe"]) < 5 and max(x / basis * s["aufrufe"], y / basis * t["aufrufe"]) < 10
        w = z(x / basis, s["aufrufe"], y / basis, t["aufrufe"])
        print(f"  {name:13} {de(x, 1):>7} zu {de(y, 1):>7}  {'zu wenige Fälle' if klein else 'deutlich' if w > 2.6 else 'Hinweis' if w > 1.96 else 'kann Zufall sein'}")
    if abs(s["h"] - t["h"]) > 8: print("  Achtung: Die Stände liegen weit auseinander. Quoten steigen bei uns mit der Zeit.")
else:
    print("Nr  Stand    Aufrufe  Schnitt  ganz %  " + "  ".join(f"{n:>8}" for _, n in Q) + "   1 s  3 s  5 s   Titel")
    for v in V.values():
        s = stand(v)
        if not s: print(f"{v['nr']:<3} keine Einzelzahlen{'':63} {v['titel']}"); continue
        bi = next((q["bindung"] for q in v["staende"] if q.get("bindung")), {})
        print(f"{v['nr']:<3} {de(s['h']):>5} h {de(s['aufrufe'], 0):>8} {de(s.get('schnitt')):>7}s {de(s.get('ganz')):>7}  " + "  ".join(f"{de(je(s, k)):>8}" for k, _ in Q) + "  " + " ".join(f"{str(bi.get(k, '?')):>4}" for k in "135") + f"   {v['titel']}")
    print("Likes bis Follower je 1.000 Aufrufe. ? = Kurve fehlt.")
