"""Geräuschliste für Paket 44. Zeiten kommen aus src/Maenner44.tsx (tools/zeiten.mjs) und timeline.json. python3 tools/sfx_maenner.py"""
import json
import subprocess
import types
TL = json.load(open("public/ep-maenner/timeline.json", encoding="utf-8"))
Z = types.SimpleNamespace(**json.loads(subprocess.run(["node", "tools/zeiten.mjs", "src/Maenner44.tsx", "MAENNER_ZEITEN"], capture_output=True, text=True, check=True).stdout))
W = {}
for w in TL["words"]: W.setdefault(w["line"], []).append(w["start"])
T = lambda z, i: W[z][i]
L = []
def g(t, was, ziel, **k): L.append({"t": round(max(0, t), 3), "was": was, "ziel": ziel, **k})
def wusch(t, was, ziel=-15, pan=(-0.4, 0.4)): g(t, was, ziel, probe="389458", pan=list(pan), raum=0.2)
def nacht(a, b, ziel=-25, lp=700): g(a, "Nachtwind", ziel, synth="wind", args={"dur": round(b - a, 2), "weg": 0.25, "auf": 0.2}, lp=lp, bett=True, breit=True, duck=3)
def schritt(t, ziel, pan): g(t, "Schritt auf der Straße", ziel, synth="holz", args={"f0": 150}, lp=900, pan=pan, raum=0.45)
def bumm(t, was, ziel=-8, f=46): g(t, was, ziel, synth="boom", args={"dur": 0.7, "f0": f})
def reiz(t, wort, ziel=-15, pan=0.0): g(t - 0.04, f"Reizwort {wort}", ziel, probe="402238", start=0.12, dur=0.34, weg=0.15, pan=pan, raum=0.12)
# Haken: Rot knallt auf Fresse
g(Z.FRESSE - 0.02, "Rot auf Fresse", -7, synth="plakette", raum=0.1); bumm(Z.FRESSE, "Schlag unter Fresse", -9)
wusch(Z.MIT - 0.05, "zurück auf Papier", -17)
g(Z.N1 - 0.02, "Punkt fällt", -13, synth="tropfen", args={"f0": 420}); g(Z.N1 + 0.05, "Punkt wächst zur Nacht", -12, probe="208824", start=1.35, dur=0.6, auf=0.1, weg=0.12, raum=0.3)
# Nacht
nacht(Z.N1 + 0.3, Z.TUER_E + 0.2, -22)
for i, t in enumerate((2.15, 2.72, 3.3)): schritt(t, -19 + i, -0.4)
reiz(T(1, 6), "Angst")
g(Z.OMA, "Laterne geht an", -9, probe="249931", raum=0.35, pan=-0.4); g(Z.OMA + 0.1, "Laterne brummt", -23, synth="neon", pan=-0.4)
wusch(Z.TUER, "Nacht wird Türrahmen", -14, (0.3, -0.2))
g(Z.TUER_E - 0.1, "Türklinke", -15, synth="verriegeln", raum=0.3, pan=0.4)
g(T(2, 4) - 0.02, "Schlüssel klirrt", -11, synth="schluessel", args={"art": "holz"}, raum=0.15); g(Z.KOPF - 0.25, "Schlüssel klirrt leise", -17, synth="schluessel", args={"art": "holz", "var": 1}, raum=0.15)
nacht(Z.TUER_E, Z.HB, -30, 420)
for i in range(int((Z.HA - Z.GEHT) / 0.44)): schritt(Z.GEHT + 0.1 + i * 0.44, -14, 0.5 - i * 0.25)
# Hand deckt zu: alles weg
wusch(Z.HA + 0.02, "Hand kommt", -11, (0.4, 0)); g(Z.HB - 0.02, "Hand deckt zu", -8, synth="klatscher", raum=0.05)
wusch(Z.ZURUECK, "Kamera zurück", -15, (0, 0.3))
g(Z.TEIL + 0.02, "Bildhälfte schiebt sich herein", -13, synth="wisch", pan=-0.4); bumm(Z.UND, "Rot auf Und", -9)
wusch(Z.RAUS, "sie wird hinausgeschoben", -12, (0.2, -0.8))
# Frage: still, nur Herzschlag, dann ins Auge
g(T(6, 0) - 0.42, "Herzschlag", -17, synth="herz", lp=220); g(T(6, 3) + 0.24, "Herzschlag", -15, synth="herz", lp=220)
g(Z.AUGE, "Sog ins Auge", -12, probe="208824", start=1.3, dur=0.62, auf=0.15, weg=0.04, raum=0.3)
g(Z.AUGE_E + 0.36, "Pupille setzt sich", -13, synth="plopp")
g(Z.RUF, "Ruf bläht sich auf", -9, synth="boom", args={"dur": 0.8, "f0": 52}); reiz(Z.RUF + 0.05, "Ruf", -13)
g(Z.SIE + 0.02, "sie, winzig", -17, synth="pick", pan=0.5)
wusch(Z.S8 + 0.05, "Kreis löst sich", -17, (0, -0.3))
# Kopfstreicheln
for i in range(5): g(T(8, 3) - 0.02 + i * 0.42, "Hand streicht übers Haar", -18, synth="stoff", args={"dur": 0.3}, pan=-0.3)
reiz(T(8, 6), "Schatz", -16)
g(Z.BLICK + 0.05, "Uhr tickt in die Stille", -19, probe="418896", start=0.0, dur=0.75, raum=0.2, weg=0.1)
wusch(Z.GEH + 0.1, "Kamera folgt ihr", -14, (-0.4, 0.5)); nacht(Z.GEH + 0.2, Z.N3 + 0.3, -21)
t = Z.GEH_E - 0.1; i = 0
while t < Z.HAND9: schritt(t, -15, -0.35); t += 0.56 / 1; i += 1
g(Z.HAND9 + 0.35, "er hebt die Hände", -19, synth="stoff", args={"dur": 0.4})
g(Z.N3 - 0.02, "Punkt fällt", -12, synth="tropfen", args={"f0": 420}); g(Z.N3 + 0.05, "Punkt wächst rot", -11, probe="208824", start=1.35, dur=0.6, auf=0.1, weg=0.12, raum=0.3); bumm(Z.N3_E - 0.1, "Rot ist voll", -11)
# Frage
reiz(T(10, 5), "angegriffen", -14)
g(Z.DAMPF, "Dampf aus den Ohren", -14, probe="405756", start=1.9, dur=1.5, hp=1500, auf=0.08, weg=0.5, breit=True)
g(Z.PAP, "Ja", -9, synth="stempel"); g(T(10, 8) - 0.04, "nein", -10, synth="stempel", pan=0.4)
g(Z.FL + 0.05, "Fahne geht hoch", -13, synth="stoff", args={"dur": 0.6}, raum=0.1); g(T(11, 1) + 0.1, "Fahne flattert", -20, synth="flaps", args={"n": 9, "dt": 0.09}, lp=1500)
g(T(11, 6), "Fahne flattert", -21, synth="flaps", args={"n": 8, "dt": 0.1}, lp=1500)
g(Z.WEH, "Tuch weht durchs Bild", -10, synth="stoff", args={"dur": 0.7}, raum=0.1); wusch(Z.WEH + 0.05, "Tuch zieht vorbei", -15, (-0.6, 0.6))
g(Z.KARTE, "Karte springt auf", -16, synth="plopp"); g(Z.TIPP, "Tippen auf Folgen", -10, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200); g(Z.TIPP + 0.05, "gefolgt", -18, synth="pling", raum=0.15)
wusch(Z.LT - 0.32, "Satz springt zurück", -16, (-0.2, 0.2))
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-maenner/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
