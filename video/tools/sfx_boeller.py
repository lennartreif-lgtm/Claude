"""Geräuschliste für Paket 45. Zeiten kommen aus src/Boeller45.tsx (tools/zeiten.mjs) und timeline.json. python3 tools/sfx_boeller.py"""
import json
import subprocess
import types
TL = json.load(open("public/ep-boeller/timeline.json", encoding="utf-8"))
Z = types.SimpleNamespace(**json.loads(subprocess.run(["node", "tools/zeiten.mjs", "src/Boeller45.tsx", "BOELLER_ZEITEN"], capture_output=True, text=True, check=True).stdout))
W = {}
for w in TL["words"]: W.setdefault(w["line"], []).append(w["start"])
T = lambda z, i: W[z][i]
L = []
def g(t, was, ziel, **k): L.append({"t": round(max(0, t), 3), "was": was, "ziel": ziel, **k})
def wusch(t, was, ziel=-15, pan=(-0.4, 0.4)): g(t, was, ziel, probe="389458", pan=list(pan), raum=0.2)
def schnur(a, b, ziel=-22, start=1.0, weg=0.03, auf=0.03, pan=-0.3): g(a, "Zündschnur zischt", ziel, probe="45650", start=start, dur=round(b - a, 3), auf=auf, weg=weg, hp=700, pan=pan, bett=True, duck=2)
def knall(t, was, ziel=-7, **k): g(t, was, ziel, probe="394174", start=0.0, dur=0.9, weg=0.4, **k)
def feuerwerk(a, b, ziel, start=0.2, **k): g(a, "Feuerwerk über der Stadt", ziel, probe="394175", start=start, dur=round(b - a, 3), bett=True, breit=True, **{"auf": 0.25, "weg": 0.3, "duck": 4, **k})
def reiz(t, wort, ziel=-16, pan=0.0): g(t - 0.04, f"Reizwort {wort}", ziel, probe="402238", start=0.12, dur=0.34, weg=0.15, pan=pan, raum=0.12)
def winseln(t, ziel=-17, start=0.3, dur=0.95, **k): g(t, "Hund winselt", ziel, probe="118969", start=start, dur=dur, auf=0.05, weg=0.15, **k)
# Haken: die Schnur brennt vom ersten Bild an
schnur(0, Z.BUM, -19, 1.0)
g(Z.FRESSE - 0.02, "Rot auf Fresse", -7, synth="plakette", raum=0.1); g(Z.FRESSE, "Schlag unter Fresse", -9, synth="boom", args={"dur": 0.7, "f0": 46})
wusch(Z.MIT - 0.05, "zurück auf Papier", -17)
knall(Z.BUM - 0.01, "Böller knallt", -4); g(Z.BUM, "Druckwelle", -7, synth="boom", args={"dur": 0.8, "f0": 40}); reiz(T(1, 2), "böllerst", -15)
# Nacht
wusch(Z.NA + 0.02, "Stern reißt die Nacht auf", -14)
feuerwerk(Z.NA + 0.1, Z.REIN + 0.35, -17, 0.2)
schnur(Z.GLUT, Z.REIN + 0.1, -20, 3.0)
g(Z.REIN, "Flug ins Fenster", -12, probe="208824", start=1.3, dur=0.72, auf=0.12, weg=0.06, raum=0.3)
# Zimmer: alles dumpf, der Hund
for i, k in enumerate((Z.KN0, Z.KN1, Z.KN2, Z.KN3, Z.KN4)): knall(k, "Knall, dumpf durchs Fenster", -14, lp=520, raum=0.35, pan=(-0.3, 0.3, 0, 0.35, -0.2)[i])
feuerwerk(Z.REIN_E, Z.FRAGE + 0.3, -26, 3.0, lp=420)
winseln(T(3, 5) + 0.12, -19, 0.3, 0.8)
wusch(Z.WAND + 0.05, "durch die Wand zum Nachbarn", -15, (0.4, -0.4)); g(Z.WAND + 0.3, "Wand", -17, synth="holz", args={"f0": 120})
# Kalender
g(Z.KAL, "Blatt fällt vor das Bild", -11, probe="344644", start=0.3, dur=0.4, weg=0.1, breit=True); g(Z.KAL_E - 0.03, "Blatt sitzt", -13, synth="klatscher")
wusch(Z.HUNDK + 0.05, "du gehst, der Hund kommt", -17, (-0.2, 0.5)); g(Z.FRAG, "Fragezeichen", -15, synth="plopp")
g(Z.JULI, "Blatt wird abgerissen", -10, synth="abziehen", args={"dur": 0.4}, raum=0.1)
# Juli gegen Silvester
g(Z.JULI + 0.15, "Vögel im Juli", -24, probe="414710", start=0.8, dur=round(Z.SILV - Z.JULI - 0.15, 3), bett=True, breit=True, auf=0.2, weg=0.03, duck=2)
knall(Z.KNALL1, "Knall im Juli", -9, pan=0.1); winseln(Z.KNALL1 + 0.45, -21, 1.5, 0.7, pan=0.4)
g(Z.STEMPEL + 0.08, "Stempel Tierquäler", -8, synth="stempel")
g(Z.SILV, "Tag kippt in Nacht", -9, synth="plakette", raum=0.1); feuerwerk(Z.SILV, Z.NAH + 0.5, -19, 5.2, auf=0.02, weg=0.6)
knall(Z.KNALL2, "derselbe Knall an Silvester", -9, pan=0.1); reiz(Z.TRAD, "Tradition", -15)
# Handy
wusch(Z.NAH + 0.05, "Kamera zu dir", -17, (0.3, 0))
feuerwerk(Z.NAH + 0.5, Z.SPALT + 0.2, -28, 8.0, lp=700)
for i, m in enumerate((Z.M1, Z.M2, Z.M3)): g(m, "Handy vibriert", -17, probe="403565", start=0.1, dur=0.32, weg=0.08, pan=(-0.2, 0.2, 0)[i]); g(m + 0.02, "Meldung", -18, synth="plopp")
# Angst gegen Angst
g(Z.SPALT, "Rot schiebt sich hoch", -11, probe="208824", start=1.35, dur=0.5, auf=0.1, weg=0.05, raum=0.3); g(Z.SPALT_E - 0.02, "Rot sitzt", -11, synth="holz", args={"f0": 110})
g(Z.GEW, "gewinnt: Hund wird weggedrückt", -9, synth="boom", args={"dur": 0.7, "f0": 44})
winseln(Z.SEINE + 0.72, -15, 0.3, 0.95, raum=0.3)
# Frage
wusch(Z.FRAGE + 0.02, "Felder kommen", -14, (-0.5, 0.5)); reiz(T(4, 4), "Böllern", -16)
g(Z.JA, "JA", -13, synth="plopp", pan=-0.3); g(Z.NEIN, "NEIN", -13, synth="plopp", pan=0.3)
for t, w, p in ((Z.JA2, "JA", -0.3), (Z.NEIN2, "NEIN", 0.3)): g(t, w + " noch einmal", -15, synth="plopp", pan=p)
wusch(Z.ENDE + 0.02, "Tür schiebt sich vor den Hund", -15, (0.5, -0.5)); g(Z.ENDE_E - 0.1, "Tür zu", -12, synth="holz", args={"f0": 105})
g(Z.KARTE, "Karte springt auf", -16, synth="plopp"); g(Z.TIPP, "Tippen auf Folgen", -10, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200); g(Z.TIPP + 0.05, "gefolgt", -18, synth="pling", raum=0.15)
g(Z.HEIM_E - 0.1, "Böller steht wieder da", -15, synth="holz", args={"f0": 170}, pan=-0.4)
schnur(Z.LT - 0.3, Z.LT + 0.03, -19, 0.6, weg=0.01, auf=0.05)
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-boeller/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
