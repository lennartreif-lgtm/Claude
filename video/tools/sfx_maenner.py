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
# Nacht, dann Club
nacht(Z.N1 + 0.3, Z.CLUB + 0.4, -22)
reiz(T(1, 6), "Angst")
g(Z.OMA, "Laterne geht an", -9, probe="249931", raum=0.35, pan=-0.4); g(Z.OMA + 0.1, "Laterne brummt", -23, synth="neon", pan=-0.4)
wusch(Z.CLUB + 0.05, "Häuser sinken, Kugel kommt", -15, (-0.2, 0.3))
g(Z.CLUB + 0.3, "Stimmen im Club", -23, probe="266191", start=1.0, dur=round(Z.TAG_E - Z.CLUB - 0.3, 2), auf=0.3, weg=0.3, lp=1800, bett=True, breit=True, duck=3)
g(Z.GRAB + 0.4, "Hand auf der Schulter", -12, synth="stoff", args={"dur": 0.22}, pan=-0.3)
wusch(Z.TAG + 0.02, "Kugel geht auf", -14, (0.4, -0.2))
g(Z.PFIFF - 0.02, "Pfiff", -11, synth="pfiff", pan=-0.55, raum=0.25)
# Hundert
g(Z.RAST, "Kamera fährt zurück", -13, probe="208824", start=1.35, dur=0.6, auf=0.1, weg=0.15, raum=0.3)
g(Z.ACHT, "98", -9, synth="stempel"); g(Z.ACHT + 0.1, "Reihen werden rot", -17, synth="ticks", args={"n": 10, "dt": 0.055, "f": 2200}); reiz(T(4, 12), "Männer", -15)
g(Z.ZOOM, "Fahrt ins Rot", -12, probe="208824", start=1.3, dur=0.6, auf=0.12, weg=0.05, raum=0.3)
# Tür
g(Z.TUER_E - 0.05, "Tür sitzt", -14, synth="holz", args={"f0": 180}); g(Z.OFFEN - 0.02, "Türklinke", -13, synth="verriegeln", raum=0.3, pan=0.3); g(Z.OFFEN + 0.12, "Tür geht auf", -21, synth="knarren", args={"dur": 0.6}, pan=0.3, raum=0.2)
nacht(Z.OFFEN + 0.1, Z.HB, -24, 600); g(Z.EINER, "einer", -17, synth="boom", args={"dur": 0.9, "f0": 44})
# Hand deckt zu: alles weg
wusch(Z.HA + 0.02, "Hand kommt", -11, (0.4, 0)); g(Z.HB - 0.02, "Hand deckt zu", -8, synth="klatscher", raum=0.05)
wusch(Z.ZURUECK, "Kamera zurück", -15, (0, 0.3))
bumm(Z.WARUM, "Rot auf Warum", -10)
g(T(8, 3) + 0.24, "Herzschlag", -15, synth="herz", lp=220)
g(Z.AUGE, "Sog ins Auge", -12, probe="208824", start=1.3, dur=0.56, auf=0.15, weg=0.04, raum=0.3)
g(Z.AUGE_E + 0.36, "Pupille setzt sich", -13, synth="plopp"); reiz(T(9, 2), "unsicher", -14)
wusch(Z.GROSS + 0.05, "Kamera kommt näher", -15, (0, 0))
reiz(Z.GEG, "gegrapscht", -15, -0.2); reiz(Z.GEP, "gepfiffen", -15, 0.2)
g(Z.ANG - 0.02, "Rot auf fühlt", -9, synth="plakette", raum=0.1); bumm(Z.ANG, "Schlag unter Rot", -11)
g(Z.DAMPF, "Dampf aus den Ohren", -14, probe="405756", start=1.9, dur=round(max(0.6, Z.WOLKE_E + 0.1 - Z.DAMPF), 2), hp=1500, auf=0.08, weg=0.3, breit=True)
wusch(Z.WOLKE + 0.05, "Dampf füllt das Bild", -16, (-0.3, 0.3))
# Trost und Frage
g(Z.TROST + 0.3, "Decke legt sich um sie", -13, synth="stoff", args={"dur": 0.5}, pan=0.2); g(T(10, 7) - 0.02, "nicht du", -13, synth="holz", args={"f0": 150}, pan=-0.3)
wusch(Z.NAH + 0.05, "Kamera zu ihr", -17, (0.3, 0))
g(Z.FELD, "Kommentarfeld", -16, synth="plopp"); g(Z.PFIFF2 + 0.02, "Pfiff von fern", -17, synth="pfiff", pan=-0.6, raum=0.5)
g(Z.WEH, "Tuch weht durchs Bild", -10, synth="stoff", args={"dur": 0.7}, raum=0.1); wusch(Z.WEH + 0.05, "Tuch zieht vorbei", -15, (-0.6, 0.6))
g(T(12, 3), "Fahne flattert", -22, synth="flaps", args={"n": 6, "dt": 0.12}, lp=1500)
g(Z.SENK + 0.05, "Fahne sinkt", -15, synth="stoff", args={"dur": 0.5}, pan=-0.2)
g(Z.KARTE, "Karte springt auf", -16, synth="plopp"); g(Z.TIPP, "Tippen auf Folgen", -10, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200); g(Z.TIPP + 0.05, "gefolgt", -18, synth="pling", raum=0.15)
wusch(Z.LT - 0.32, "Satz springt zurück", -16, (-0.2, 0.2))
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-maenner/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
