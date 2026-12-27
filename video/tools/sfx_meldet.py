"""Geräuschliste für Paket 48. Zeiten kommen aus src/Meldet48.tsx (tools/zeiten.mjs) und timeline.json. python3 tools/sfx_meldet.py"""
import json
import subprocess
import types
TL = json.load(open("public/ep-meldet/timeline.json", encoding="utf-8"))
Z = types.SimpleNamespace(**json.loads(subprocess.run(["node", "tools/zeiten.mjs", "src/Meldet48.tsx", "MELDET_ZEITEN"], capture_output=True, text=True, check=True).stdout))
W = {}
for w in TL["words"]: W.setdefault(w["line"], []).append(w["start"])
T = lambda z, i: W[z][i]
L = []
def g(t, was, ziel, **k): L.append({"t": round(max(0, t), 3), "was": was, "ziel": ziel, **k})
def wusch(t, was, ziel=-15, pan=(-0.4, 0.4)): g(t, was, ziel, probe="389458", pan=list(pan), raum=0.2)
def reiz(t, wort, ziel=-17, pan=0.0): g(t - 0.04, f"Reizwort {wort}", ziel, probe="402238", start=0.12, dur=0.34, weg=0.15, pan=pan, raum=0.12)
def taste(t, was, ziel=-20, pan=0.0): g(t, was, ziel, probe="428634", start=3.05, dur=0.1, hp=600, pan=pan)
def druck(t, was, ziel=-10, pan=0.0): g(t, was, ziel, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200, pan=pan)
def schlag(t, was, ziel=-9, f0=46, dur=0.7): g(t, was, ziel, synth="boom", args={"dur": dur, "f0": f0})
# Satz: er tippt und löscht im Hintergrund
g(Z.FRESSE - 0.02, "Rot auf Fresse", -7, synth="plakette", raum=0.1); schlag(Z.FRESSE, "Schlag unter Fresse")
wusch(Z.MIT - 0.05, "zurück auf Papier", -18)
for i in range(3): taste(Z.HEYA + i * 0.13, "er tippt", -22, 0.5)
wusch(Z.REIN + 0.05, "Fahrt ins Handy", -10, (-0.6, 0.0)); schlag(Z.REIN_E - 0.08, "Chat steht", -13, 50, 0.5)
# Chat
n = 11
for i in range(n): taste(Z.TIPPA + (Z.TIPPB - Z.TIPPA) * i / n, "du tippst", -17 - i % 2, 0.1)
for i in range(6): taste(Z.WEGA + (Z.WEGB - Z.WEGA) * i / 6, "du löschst", -15 - i % 2, -0.1)
g(Z.WEGB + 0.02, "leer", -16, synth="plopp")
wusch(Z.HOCH, "du schiebst dich davor", -17, (0, 0)); g(Z.ONLINE, "er ist online", -12, synth="pling", raum=0.2)
# Tisch
wusch(Z.TISCH + 0.02, "Schwenk", -17, (0, 0)); g(Z.TISCH_E + 0.04, "Handy auf den Tisch", -9, synth="holz", args={"f0": 170}, pan=0.3, raum=0.15)
k = 8
for i in range(k): g(Z.UHR + (Z.UHR_E - Z.UHR) * i / k, "Uhr läuft", -19 + i * 0.5, synth="holz", args={"f0": 900 if i % 2 else 760}, pan=0.4)
# Frage
wusch(Z.FRAG + 0.03, "Schwenk zur Frage", -16, (0.5, -0.5)); g(Z.FELDA, "Feld JA", -17, synth="plopp", pan=-0.3); g(Z.FELDA + 0.1, "Feld NEIN", -17, synth="plopp", pan=0.3)
g(Z.JA, "JA", -13, synth="plopp", pan=-0.3); g(Z.NEIN, "NEIN", -13, synth="plopp", pan=0.3); druck(Z.JA2, "JA gedrückt", -10, -0.3)
g(Z.KOMM, "Kommentarfeld geht auf", -14, synth="plopp")
for i in range(6): taste(Z.WEIL + 0.1 + i * 0.1, "du tippst", -17)
# Zwei Urteile
wusch(Z.ER6 + 0.03, "Schwenk zu ihm", -16, (0.5, -0.3)); g(Z.ST1 + 0.08, "Urteil", -13, synth="stempel")
wusch(Z.TEIL, "deine Hälfte kommt", -13, (0, 0)); g(Z.ST2 + 0.08, "Stempel", -6, synth="stempel"); schlag(Z.ST2 + 0.1, "Schlag darunter", -11)
g(Z.DOPP - 0.02, "Bild wird rot", -7, synth="plakette", raum=0.1); schlag(Z.WORT7, "Doppelmoral", -7, 42, 0.8)
# Korb
wusch(Z.KORB - 0.24, "Korb fällt", -12, (0, 0)); g(Z.KORB - 0.01, "Korb sitzt", -6, synth="holz", args={"f0": 130}, raum=0.15); schlag(Z.KORB, "Schlag unter Korb", -8, 48); g(Z.KORB + 0.16, "Korb wackelt", -15, synth="holz", args={"f0": 210})
reiz(Z.PEIN, "peinlich")
wusch(Z.AUCH + 0.05, "Schwenk zu ihm", -14, (-0.4, 0.5)); g(Z.AUCH_E - 0.05, "sein Korb", -11, synth="holz", args={"f0": 150}, pan=0.4, raum=0.15)
wusch(Z.HELL, "Körbe fliegen weg", -9, (-0.5, 0.5))
g(Z.HEY, "deine Nachricht", -11, synth="plopp", pan=-0.3); g(Z.HEY + 0.04, "seine Nachricht", -11, synth="pling", raum=0.2, pan=0.3); g(Z.BEIDE - 0.02, "Blasen stoßen an", -14, synth="plopp")
# Schluss
wusch(Z.ENDE + 0.1, "zurück ins erste Bild", -19)
g(Z.KARTE, "Karte springt auf", -16, synth="plopp"); druck(Z.TIPP, "Tippen auf Folgen"); g(Z.TIPP + 0.05, "gefolgt", -18, synth="pling", raum=0.15)
g(Z.JA13 + 0.06, "JA noch einmal", -18, synth="plopp", pan=-0.2); g(Z.JA13 + 0.19, "NEIN noch einmal", -18, synth="plopp", pan=0.2); wusch(Z.HEIM, "Frage geht", -19, (0, 0.6))
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-meldet/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
