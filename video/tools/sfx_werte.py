"""Geräuschliste für Paket 50. Zeiten kommen aus src/Werte50.tsx (tools/zeiten.mjs) und timeline.json. python3 tools/sfx_werte.py"""
import json
import subprocess
import types
TL = json.load(open("public/ep-werte/timeline.json", encoding="utf-8"))
Z = types.SimpleNamespace(**json.loads(subprocess.run(["node", "tools/zeiten.mjs", "src/Werte50.tsx", "WERTE_ZEITEN"], capture_output=True, text=True, check=True).stdout))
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
# Haken: Blitz des Profilfotos, dann Tinder-Karten
for q, z in ((0.05, -8), (0.12, -11)): g(q, "Auslöser der Kamera", z, probe="428634", start=3.05, dur=0.12, hp=1200, pan=0.2)
wusch(0.05, "Blitz zischt", -17, (0.2, 0.0))
for i, q in enumerate(Z.WISCHE): i and g(q - 0.14, "NOPE", -14 + i % 2, synth="klatscher", pan=0.2); wusch(q + 0.02, "Karte weggewischt", -14, (0.3, -0.8))
g(Z.FRESSE - 0.02, "Rot auf Fresse", -7, synth="plakette", raum=0.1); g(Z.FRESSE, "Schlag unter Fresse", -9, synth="boom", args={"dur": 0.7, "f0": 46})
wusch(Z.MIT - 0.05, "zurück auf Papier", -18); reiz(T(0, 5), "Doppelmoral")
g(Z.LIKE - 0.28, "LIKE", -12, synth="klatscher", pan=0.2); g(Z.LIKE - 0.24, "LIKE klingt", -18, synth="pling", raum=0.15)
# Chat
stange(Z.CHAT, 0.5, "Chat fährt hoch"); halten(Z.CHAT_E - 0.08, "sitzt")
g(Z.WIEGT, "seine Frage", -13, synth="plopp", pan=0.2); g(Z.WIEGT + 0.03, "Ton der Nachricht", -18, synth="pling", raum=0.1)
g(Z.ROTT, "Bild wird rot", -7, synth="plakette", raum=0.1); g(Z.ROTT, "Schlag darunter", -9, synth="boom", args={"dur": 0.7, "f0": 44})
wusch(Z.NEU, "der Nächste", -10, (0.7, -0.6)); g(Z.NEU_E - 0.2, "seine Nachricht", -17, synth="plopp", pan=0.2)
g(Z.GROSS, "deine Frage", -13, synth="plopp", pan=-0.2)
for i in range(3): g(Z.GROSS + 0.4 + i * 0.13, "er tippt", -23, probe="428634", start=3.05, dur=0.1, hp=600, pan=0.3)
g(Z.KLEIN, "seine Antwort", -16, synth="plopp", pan=0.2); g(Z.LOESCH - 0.12, "NOPE", -8, synth="stempel", pan=0.3); wusch(Z.LOESCH, "er wird weggewischt", -9, (0.4, -0.8))
g(Z.KARTE1, "Karte springt auf", -14, synth="plopp"); drueck(Z.TIPP2, "Tippen auf Folgen", -10); g(Z.TIPP2 + 0.05, "gefolgt", -16, synth="pling", raum=0.15)
# Studie
stange(Z.STUD, 0.5, "Bild geht auf"); halten(Z.STUD_E - 0.06, "Stange sitzt", -12)
for i in range(7): g(T(4, 4) + i * 0.09, "Zahl läuft hoch", -23 + i * 0.5, synth="klatscher", pan=0.0)
for q, p in ((Z.HOCH, -0.4), (Z.HOCH + 0.1, 0.3)): wusch(q, "Schild geht hoch", -17, (p, p)); halten(q + 0.32, "Schild steht", -14, p)
wusch(Z.MANN + 0.03, "Männer rücken nach", -13, (0.6, -0.4)); halten(Z.MANN_E - 0.06, "stehen", -17)
for i in range(4): g(Z.MANN_E + i * 0.09, "Zahl läuft", -23, synth="klatscher")
wusch(Z.EINER, "ein Schild geht hoch", -17, (0, 0)); halten(Z.EINER + 0.32, "Schild steht", -14)
# Filter
wusch(Z.FILT + 0.03, "Schwenk nach unten", -16, (0, 0)); g(Z.FILT + 0.24, "Filter springt auf", -15, synth="plopp", pan=0.3)
for i in range(6): g(Z.REGLER + 0.05 + i * 0.09, "Regler rastet", -19 + i, probe="428634", start=3.05, dur=0.07, hp=900, pan=0.3)
drueck(Z.TOGGLE, "Innere Werte aus", -7, 0.3); g(Z.TOGGLE + 0.02, "Schlag darunter", -13, synth="boom", args={"dur": 0.5, "f0": 50})
# Schwein und Standards
wusch(Z.ZWEI + 0.03, "Schwenk", -16, (0.5, -0.5)); wusch(Z.WISCHA, "er wischt", -10, (0.4, -0.8))
g(Z.SCHWEIN, "Schweinsnase klatscht drauf", -6, synth="klatscher", raum=0.1); g(Z.SCHWEIN + 0.01, "Schlag darunter", -8, synth="boom", args={"dur": 0.7, "f0": 46})
stange(Z.RUNTER, 0.45, "dein Feld kommt", -14); halten(Z.RUNTER_E - 0.06, "Stange sitzt"); wusch(Z.WISCHB, "du wischst", -10, (0.4, -0.8))
g(Z.KRONE + 0.06, "Krone sitzt", -11, synth="pling", raum=0.3); g(Z.KRONE + 0.16, "Krone klingt nach", -14, synth="pling", raum=0.35, pan=0.1); halten(Z.KRONE + 0.08, "setzt auf", -14, -0.2)
# Warum: ruhig, die Krone rutscht
wusch(Z.WARUM + 0.03, "Schwenk zu dir", -16, (0.5, -0.2)); g(Z.RUTSCH + 0.05, "Krone rutscht", -15, synth="abziehen", args={"dur": 0.2}, pan=-0.1)
# Freundinnen
wusch(Z.FREUND + 0.03, "Schwenk nach unten", -17, (0, 0)); g(Z.SCHAM - 0.35, "Süß. So klein.", -16, synth="plopp", pan=0.4); g(Z.SCHAM - 0.15, "Freundinnen lachen", -15, probe="351170", pan=0.4, raum=0.15, weg=0.1); g(Z.KLEINER + 0.05, "Maß", -14, synth="klatscher", pan=-0.1)
# Männer
wusch(Z.MAEN + 0.03, "Schwenk", -16, (0.5, -0.5)); reiz(T(10, 3), "oberflächlich")
for i in range(3): wusch(Z.ARME + i * 0.06, "Arm hoch", -17 + i, (i * 0.4 - 0.4, i * 0.4 - 0.4))
g(Z.ARME + 0.5, "Ja. Und?", -13, synth="plopp", pan=-0.2)
# Schluss
stange(Z.ENDE, 0.45, "Stange wischt hoch", -13)
g(Z.FELDER, "Feld Gewicht", -17, synth="plopp", pan=0.3); g(Z.FELDER + 0.08, "Feld Größe", -17, synth="plopp", pan=-0.3); drueck(Z.F1, "Gewicht", -10, 0.3); drueck(Z.F2, "Größe", -10, -0.3)
wusch(Z.SCHL, "er geht", -15, (0.2, 0.9)); g(Z.SCHL + 0.3, "Krone fliegt weg", -18, synth="pling", raum=0.3)
g(Z.KARTE, "Karte springt auf", -17, synth="plopp"); drueck(Z.TIPP, "Tippen auf Folgen", -13)
wusch(Z.HEIM, "Tinder-Karte kommt zurück", -18, (0.6, 0.2)); halten(Z.HEIM_E - 0.1, "steht", -17, 0.3)
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-werte/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
