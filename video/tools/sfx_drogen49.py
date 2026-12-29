"""Geräuschliste für Paket 49 (#16, Fassung vom 27.12.2026). Zeiten kommen aus src/Drogen49.tsx (tools/zeiten.mjs). python3 tools/sfx_drogen49.py"""
import json
import subprocess
import types
Z = types.SimpleNamespace(**json.loads(subprocess.run(["node", "tools/zeiten.mjs", "src/Drogen49.tsx", "DROGEN49_ZEITEN"], capture_output=True, text=True, check=True).stdout))
L = []
def g(t, was, ziel, **k): L.append({"t": round(max(0, t), 3), "was": was, "ziel": ziel, **k})
def wusch(t, was, ziel=-15, pan=(-0.4, 0.4)): g(t, was, ziel, probe="389458", pan=list(pan), raum=0.2)
def reiz(t, wort, ziel=-17, pan=0.0): g(t - 0.04, f"Reizwort {wort}", ziel, probe="402238", start=0.12, dur=0.34, weg=0.15, pan=pan, raum=0.12)
def druck(t, was, ziel=-10, pan=0.0): g(t, was, ziel, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200, pan=pan)
def schlag(t, was, ziel=-9, f0=46, dur=0.7): g(t, was, ziel, synth="boom", args={"dur": dur, "f0": f0})
# Satz
g(Z.FRESSE - 0.02, "Rot auf Fresse", -7, synth="plakette", raum=0.1); schlag(Z.FRESSE, "Schlag unter Fresse")
wusch(Z.MIT - 0.05, "zurück auf Papier", -18)
# Balkon
schlag(Z.BALK + 0.04, "Rakete platzt", -8, 52, 0.6); wusch(Z.BALK, "die Nacht geht auf", -13)
for i, t in enumerate(Z.LEER): g(t + 0.2, "leerer Krug aufs Geländer", -13, synth="holz", args={"f0": 420 - 40 * i}, pan=-0.1 + 0.12 * i, raum=0.15)
g(Z.APFEL, "Etikett Apfelsaft klatscht auf den Krug", -6, synth="klatscher", raum=0.1, pan=-0.2); schlag(Z.APFEL + 0.01, "Schlag darunter", -11, 52, 0.5)
g(Z.PROB, "Schild PROBLEM", -6, synth="stempel", pan=0.3); schlag(Z.PROB + 0.02, "Schlag darunter", -11)
reiz(Z.CHIPS, "Chips", -17, 0.3)
wusch(Z.EX, "Handy schiebt sich hoch", -12, (0.0, 0.0))
for i, t in enumerate(Z.EXN):
    g(t, f"Nachricht {i + 1} an die Ex", -14, synth="plopp", raum=0.05)
    if i: [g(t - 0.3 + k * 0.09, "du tippst", -17, probe="428634", start=3.05, dur=0.1, hp=600) for k in range(3)]
schlag(Z.EXN[2], "bin nich betrunkn", -14, 46, 0.6); wusch(Z.EX_E, "Handy fällt weg", -16, (0.0, 0.0))
g(Z.KARTE1, "Karte springt auf", -14, synth="plopp"); druck(Z.TIPP1, "Tippen auf Folgen"); g(Z.TIPP1 + 0.05, "gefolgt", -16, synth="pling", raum=0.15)
# Im Bier
wusch(Z.EINER, 'aus einem werden 120', -13, (0.0, 0.0))
wusch(Z.ZOOM + 0.03, "Fahrt in den Krug", -10, (-0.6, 0.0)); schlag(Z.TOD, "120", -8, 40, 0.9); schlag(Z.TAG, "jeden Tag", -8, 42, 0.8)
wusch(Z.ABFL + 0.03, "Bier läuft ab", -14, (0.2, -0.2)); g(Z.PROB2, "Schild sitzt", -9, synth="stempel")
g(Z.DOPP - 0.02, "Bild wird rot", -7, synth="plakette", raum=0.1); schlag(Z.WORT, "Doppelmoral", -7, 42, 0.8)
# Wand
wusch(Z.HELL, "es wird hell", -12, (-0.5, 0.5)); g(Z.NORM, "GANZ NORMAL", -8, synth="stempel"); g(Z.PAPA + 0.3, "Bild Papa hängt", -11, synth="holz", args={"f0": 240}, pan=-0.35, raum=0.15); g(Z.OMA + 0.3, "Bild Oma hängt", -11, synth="holz", args={"f0": 270}, pan=0.35, raum=0.15)
g(Z.KEIN1, "KEIN PROBLEM", -8, synth="stempel", pan=-0.35); g(Z.KEIN2, "KEIN PROBLEM", -8, synth="stempel", pan=0.35)
wusch(Z.FREMD + 0.03, "Schwenk zum Fremden", -14, (0.6, 0.0)); g(Z.SUCHT, "SÜCHTIG", -6, synth="stempel"); schlag(Z.SUCHT + 0.02, "Schlag darunter", -10)
wusch(Z.NAH + 0.03, "Fahrt an den Kiffer", -12, (0, 0)); schlag(Z.GRINS, "grins nicht", -11, 48, 0.5); g(Z.UNGES, "AUCH NICHT GESUND", -7, synth="stempel")
wusch(Z.REIN, "Fahrt zu Papa", -16, (0.0, -0.3)); wusch(Z.OMAF, "Schwenk zu Oma", -17, (-0.3, 0.3)); wusch(Z.RAUS, "zurück auf beide", -17, (0.3, 0.0))
for i in range(4): g(Z.JEDEN - 0.04 + i * 0.12 + 0.16, "leerer Krug", -14, synth="holz", args={"f0": 430 - 35 * i}, raum=0.12)
# Wahl
wusch(Z.WAHL + 0.03, "beide nebeneinander", -14, (-0.5, 0.3)); g(Z.FELDA, "Feld BEKIFFT", -16, synth="plopp", pan=0.3); g(Z.FELDA + 0.1, "Feld BESOFFEN", -16, synth="plopp", pan=-0.3)
druck(Z.BEK, "BEKIFFT gedrückt", -9, 0.3); druck(Z.BES, "BESOFFEN gedrückt", -9, -0.3)
# Schluss
wusch(Z.ENDE + 0.1, "zurück ins erste Bild", -19); g(Z.KARTE, "Karte springt auf", -17, synth="plopp"); druck(Z.TIPP, "Tippen auf Folgen", -13); wusch(Z.HEIM, "Karte geht", -20, (0, 0.6))
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-drogen/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
