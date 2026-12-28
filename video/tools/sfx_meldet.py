"""Geräuschliste für Paket 51. Zeiten kommen aus src/Meldet51.tsx (tools/zeiten.mjs) und timeline.json. python3 tools/sfx_meldet.py"""
import json
import subprocess
import types
TL = json.load(open("public/ep-meldet/timeline.json", encoding="utf-8"))
Z = types.SimpleNamespace(**json.loads(subprocess.run(["node", "tools/zeiten.mjs", "src/Meldet51.tsx", "MELDET_ZEITEN"], capture_output=True, text=True, check=True).stdout))
W = {}
for w in TL["words"]: W.setdefault(w["line"], []).append(w["start"])
T = lambda z, i: W[z][i]
L = []
def g(t, was, ziel, **k): L.append({"t": round(max(0, t), 3), "was": was, "ziel": ziel, **k})
def wusch(t, was, ziel=-15, pan=(-0.4, 0.4)): g(t, was, ziel, probe="389458", pan=list(pan), raum=0.2)
def reiz(t, wort, ziel=-16, pan=0.0): g(t - 0.04, f"Reizwort {wort}", ziel, probe="402238", start=0.12, dur=0.34, weg=0.15, pan=pan, raum=0.12)
def halten(t, was, ziel=-14, pan=0.0): g(t, was, ziel, synth="holz", args={"f0": 150}, pan=pan, raum=0.15)
def drueck(t, was, ziel=-11, pan=0.0): g(t, was, ziel, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200, pan=pan)
def stange(t, d, was, ziel=-12): g(t, was, ziel, probe="208824", start=1.35, dur=d, auf=0.1, weg=0.05, raum=0.25)
# Haken: Story mit "Gesehen von"
g(0.04, "Jonas hat geguckt", -11, synth="pling", raum=0.15, pan=0.2); g(0.02, "Zeile springt", -13, synth="plopp", pan=0.2)
g(Z.FRESSE - 0.02, "Rot auf Fresse", -7, synth="plakette", raum=0.1); g(Z.FRESSE, "Schlag unter Fresse", -9, synth="boom", args={"dur": 0.7, "f0": 46}); wusch(Z.MIT - 0.05, "zurück auf Papier", -18); reiz(T(0, 7), "meldet")
for q in Z.ROLL: g(q + 0.05, "noch jemand guckt", -19, synth="plopp", pan=0.3)
wusch(Z.KNIPS - 0.42, "Handy hoch", -17, (-0.4, -0.5))
for q, z in ((0.0, -6), (0.07, -9)): g(Z.KNIPS + q, "Auslöser der Kamera", z, probe="428634", start=3.05, dur=0.12, hp=1200, pan=-0.2)
wusch(Z.KNIPS, "Blitz zischt", -17, (-0.2, 0.0)); wusch(Z.LISTE, "Liste geht auf", -16, (0.3, 0.3))
for i in range(5): g(Z.LISTE + 0.16 + i * 0.1, "jemand guckt", -21, synth="plopp", pan=0.3)
g(Z.JONAS + 0.03, "Jonas guckt", -10, synth="pling", raum=0.2, pan=0.2); g(Z.JONAS + 0.03, "Zeile springt rein", -12, synth="plopp", pan=0.2)
# Selfies und leerer Chat
wusch(Z.SELF + 0.03, "Schwenk", -16, (0.5, -0.5)); D = Z.ZAEHL_E - Z.ZAEHL
for i in range(13): g(Z.ZAEHL + D * ((i + 0.5) / 13) ** 0.8, "Selfie", -16 + (i % 3), probe="428634", start=3.05, dur=0.08, hp=1200, pan=(i % 5 - 2) * 0.25)
wusch(Z.CHAT + 0.03, "Schwenk zum Chat", -16, (0, 0))
for i in range(3): g(Z.TIPPA + 0.03 + i * 0.1, "du tippst", -17, probe="428634", start=3.05, dur=0.1, hp=600)
for i in range(3): g(Z.WEGA + 0.03 + i * 0.09, "wieder gelöscht", -16, probe="428634", start=3.05, dur=0.1, hp=300)
g(Z.KARTE1, "Karte springt auf", -14, synth="plopp"); drueck(Z.TIPP1, "Tippen auf Folgen", -10); g(Z.TIPP1 + 0.05, "gefolgt", -16, synth="pling", raum=0.15)
# Studie
wusch(Z.STUD + 0.03, "Schwenk", -16, (0.5, -0.5)); g(Z.HEY1, "ihr Hey", -13, synth="plopp", pan=-0.4)
for i in range(4): g(Z.HEYS + i * 0.13, "sein Hey", -13 + i * 0.7, synth="plopp", pan=0.4)
# Schild
wusch(Z.GLEICH + 0.03, "Schwenk", -16, (0.5, -0.5)); wusch(Z.HEBT, "Schild geht hoch", -13, (-0.2, -0.2)); halten(Z.HEBT + 0.34, "Schild steht", -12, -0.2)
g(Z.STERN, "Außer beim Hey klatscht drauf", -6, synth="klatscher", raum=0.1); g(Z.STERN + 0.01, "Schlag darunter", -10, synth="boom", args={"dur": 0.5, "f0": 50})
# Turm
wusch(Z.TURM + 0.03, "Schwenk nach unten", -16, (0, 0)); g(Z.KEIN + 0.08, "Stempel kein Interesse", -7, synth="stempel", pan=-0.3); wusch(Z.DU6, "Stempel fällt weg", -15, (-0.2, -0.8))
g(Z.HELM + 0.1, "Helm sitzt", -8, synth="holz", args={"f0": 260}, pan=-0.3, raum=0.2); g(Z.HELM + 0.12, "Helm klingt", -14, synth="pling", raum=0.3, pan=-0.3); wusch(Z.HELM + 0.04, "Schwert gezogen", -10, (-0.4, 0.1)); g(Z.HELM + 0.3, "Schwert klingt", -13, synth="pling", raum=0.4)
g(Z.ROT, "Rot auf Doppelmoral", -7, synth="plakette", raum=0.1); g(Z.ROT, "Schlag darunter", -8, synth="boom", args={"dur": 0.7, "f0": 44})
# Warum: ruhig
wusch(Z.WARUM + 0.03, "Schwenk zu dir", -17, (0.5, -0.2)); g(Z.WARUM_E + 0.35, "Hut rutscht", -18, synth="abziehen", args={"dur": 0.2}, pan=-0.1)
# Abfuhr
wusch(Z.ANGST + 0.03, "Schwenk nach unten", -17, (0, 0)); g(Z.ZETTEL, "Zettel fällt herunter", -14, synth="plopp", pan=-0.2); wusch(Z.WIRFT, "du wirfst ihn rüber", -10, (-0.5, 0.5)); g(Z.KLEBT, "klatscht auf seine Stirn", -6, synth="klatscher", raum=0.1, pan=0.3); g(Z.KLEBT, "Schlag darunter", -12, synth="boom", args={"dur": 0.4, "f0": 54})
# Zehn Nachrichten
wusch(Z.ZEHN + 0.03, "Schwenk", -16, (0.5, -0.5))
for i in range(10): g(Z.ZEHN_E - 0.2 + i * 0.05, "Hey", -19, synth="plopp", pan=(i % 5 - 2) * 0.2)
for i in range(8): g(Z.GRAU + i * 0.07, "gelesen, keine Antwort", -17, synth="holz", args={"f0": 190 - i * 9}, pan=(i % 5 - 2) * 0.2)
g(Z.TROTZ, "Zettel löst sich", -14, synth="abziehen", args={"dur": 0.18}); wusch(Z.TROTZ + 0.1, "fällt", -17, (0, 0.1)); g(Z.SENDET, "er schreibt", -9, synth="plopp", pan=0.2); g(Z.SENDET + 0.04, "Ton der Nachricht", -13, synth="pling", raum=0.15)
# Schluss
stange(Z.ENDE, 0.45, "Stange wischt hoch", -13)
g(Z.FELDER, "Feld Feigling", -17, synth="plopp", pan=0.3); g(Z.FELDER + 0.08, "Feld Prinzessin", -17, synth="plopp", pan=-0.3)
g(Z.F1, "Hahnenkamm klatscht drauf", -6, synth="klatscher", raum=0.1, pan=0.3); g(Z.F1 + 0.01, "Schlag darunter", -9, synth="boom", args={"dur": 0.6, "f0": 48}); drueck(Z.F1, "Feigling", -13, 0.3); drueck(Z.F2, "Prinzessin", -9, -0.3); g(Z.F2 + 0.05, "Krönchen klingt", -14, synth="pling", raum=0.35, pan=-0.3)
wusch(Z.SCHL, "er geht", -15, (0.2, 0.9)); wusch(Z.SCHL + 0.25, "Hut fliegt weg", -18, (-0.3, -0.3)); g(Z.KARTE, "Karte springt auf", -17, synth="plopp"); drueck(Z.TIPP, "Tippen auf Folgen", -13)
wusch(Z.HEIM, "Story kommt zurück", -18, (0.6, 0.2)); halten(Z.HEIM_E - 0.1, "steht", -17, 0.3)
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-meldet/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
