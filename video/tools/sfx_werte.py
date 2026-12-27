"""Geräuschliste für Paket 47. Zeiten kommen aus src/Werte47.tsx (tools/zeiten.mjs) und timeline.json. python3 tools/sfx_werte.py"""
import json
import subprocess
import types
TL = json.load(open("public/ep-werte/timeline.json", encoding="utf-8"))
Z = types.SimpleNamespace(**json.loads(subprocess.run(["node", "tools/zeiten.mjs", "src/Werte47.tsx", "WERTE_ZEITEN"], capture_output=True, text=True, check=True).stdout))
W = {}
for w in TL["words"]: W.setdefault(w["line"], []).append(w["start"])
T = lambda z, i: W[z][i]
L = []
def g(t, was, ziel, **k): L.append({"t": round(max(0, t), 3), "was": was, "ziel": ziel, **k})
def wusch(t, was, ziel=-15, pan=(-0.4, 0.4)): g(t, was, ziel, probe="389458", pan=list(pan), raum=0.2)
def reiz(t, wort, ziel=-16, pan=0.0): g(t - 0.04, f"Reizwort {wort}", ziel, probe="402238", start=0.12, dur=0.34, weg=0.15, pan=pan, raum=0.12)
def schranke(t, was, ziel=-6, pan=0.2): g(t - 0.01, was, ziel, synth="holz", args={"f0": 150}, pan=pan, raum=0.15); g(t + 0.17, was + ", federt nach", ziel - 9, synth="holz", args={"f0": 190}, pan=pan, raum=0.15)
def stange(t, d, was, ziel=-12): g(t, was, ziel, probe="208824", start=1.35, dur=d, auf=0.1, weg=0.05, raum=0.25)
# Haken: Blitz des Profilfotos, dann Tinder-Karten
for q, z in ((0.05, -8), (0.12, -11)): g(q, "Auslöser der Kamera", z, probe="428634", start=3.05, dur=0.12, hp=1200, pan=0.2)
wusch(0.05, "Blitz zischt", -17, (0.2, 0.0))
for i, q in enumerate(Z.WISCHE): g(q - 0.14, "NOPE", -14 + i % 2, synth="klatscher", pan=0.2); wusch(q + 0.02, "Karte weggewischt", -14, (0.3, -0.8))
g(Z.FRESSE - 0.02, "Rot auf Fresse", -7, synth="plakette", raum=0.1); g(Z.FRESSE, "Schlag unter Fresse", -9, synth="boom", args={"dur": 0.7, "f0": 46})
wusch(Z.MIT - 0.05, "zurück auf Papier", -18)
g(Z.LIKE - 0.28, "LIKE", -11, synth="klatscher", pan=0.2); g(Z.LIKE - 0.24, "LIKE klingt", -17, synth="pling", raum=0.15); wusch(Z.LIKE + 0.02, "Karte nach rechts", -13, (0.2, 0.9))
# Chat
stange(Z.CHAT, 0.5, "Chat fährt hoch"); g(Z.CHAT_E - 0.08, "sitzt", -13, synth="holz", args={"f0": 130})
g(Z.MATCH, "Match", -14, synth="pling", raum=0.2); g(Z.MATCH + 0.1, "Match, zweiter Ton", -13, synth="pling", raum=0.25, pan=0.1)
g(Z.WITZ, "seine Nachricht", -15, synth="plopp", pan=0.2); g(Z.WITZ + 0.03, "Ton der Nachricht", -20, synth="pling", raum=0.1)
g(Z.LACH + 0.12, "sie lacht", -17, probe="351170", pan=-0.3, raum=0.15, weg=0.1)
for i in range(4): g(Z.TIPP1 + 0.08 + i * 0.12, "er tippt", -22, probe="428634", start=3.05, dur=0.1, hp=600, pan=0.3)
g(Z.WIEGT, "seine Frage", -13, synth="plopp", pan=0.2); g(Z.WIEGT + 0.03, "Ton der Nachricht", -18, synth="pling", raum=0.1)
g(Z.ROTT, "Bild wird rot", -7, synth="plakette", raum=0.1); g(Z.ROTT, "Schlag darunter", -9, synth="boom", args={"dur": 0.7, "f0": 44})
g(Z.OBER, "ihre Antwort", -16, synth="plopp", pan=-0.2); g(Z.KNOPF, "Knopf Match auflösen", -18, synth="plopp", pan=-0.2)
g(Z.LOESCH - 0.1, "Match aufgelöst", -8, probe="428634", start=3.05, dur=0.22, hp=200, pan=-0.2); wusch(Z.LOESCH, "er wird weggewischt", -9, (0.4, -0.8)); g(Z.LOESCH_E - 0.05, "leer", -13, synth="boom", args={"dur": 0.5, "f0": 50})
g(Z.KARTE1, "Karte springt auf", -14, synth="plopp"); g(Z.TIPP2, "Tippen auf Folgen", -10, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200); g(Z.TIPP2 + 0.05, "gefolgt", -16, synth="pling", raum=0.15)
# Messlatte
stange(Z.LATTE, 0.5, "Bild geht auf"); g(Z.LATTE + 0.3, "Schranke geht hoch", -16, synth="holz", args={"f0": 180}, pan=0.3)
for q in (Z.RAST2, Z.RAST3): g(q + 0.08, "Schranke rastet tiefer", -15, synth="holz", args={"f0": 210}, pan=0.3)
schranke(Z.ZU, "Schranke knallt zu"); g(Z.ZU, "Schlag auf eins achtzig", -7, synth="boom", args={"dur": 0.8, "f0": 42}); g(Z.KNICK + 0.1, "Rose knickt", -17, synth="abziehen", args={"dur": 0.18}, pan=0.1)
g(Z.MARKE + 0.05, "Marke 1,74", -14, synth="klatscher", pan=0.3); g(Z.WEG - 0.26, "NOPE", -9, synth="stempel", pan=0.2); wusch(Z.WEG, "er wird weggewischt", -8, (0.1, 0.9))
# Warum: ruhig
wusch(Z.WARUM + 0.03, "Schwenk zu dir", -16, (0.5, -0.2))
# Absätze
wusch(Z.SCHUH + 0.03, "Schwenk nach unten", -17, (0, 0)); g(Z.HOCH1 + 0.08, "Absatz klackt", -12, synth="klatscher", pan=-0.2, raum=0.25); g(Z.HOCH + 0.1, "Absatz klackt höher", -8, synth="klatscher", pan=-0.1, raum=0.25)
stange(Z.FAHRT, 0.6, "Fahrt nach oben", -13)
# Zweimal dieselbe Geste
wusch(Z.GES + 0.03, "Schwenk", -17, (0.5, -0.5)); wusch(Z.WISCH1, "sie wischt", -10, (0.4, -0.8)); reiz(T(7, 4), "Geschmack", -18)
stange(Z.IHM, 0.45, "sein Feld kommt", -14); g(Z.IHM_E - 0.06, "Schranke sitzt", -14, synth="holz", args={"f0": 130})
wusch(Z.WISCH2, "er wischt", -10, (0.4, -0.8)); g(Z.STEMPEL + 0.08, "Stempel oberflächlich", -6, synth="stempel"); g(Z.STEMPEL + 0.1, "Schlag darunter", -10, synth="boom", args={"dur": 0.6, "f0": 46})
# Schluss
stange(Z.ENDE, 0.45, "Schranke wischt hoch", -13)
g(Z.FELDA, "Feld JA", -17, synth="plopp", pan=-0.3); g(Z.FELDA + 0.1, "Feld NEIN", -17, synth="plopp", pan=0.3); g(Z.JA, "JA", -13, synth="plopp", pan=-0.3); g(Z.NEIN, "NEIN", -13, synth="plopp", pan=0.3)
for q, p in ((Z.JA2, -0.3), (Z.NEIN2, 0.3)): g(q, "Antwort gedrückt", -10, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200, pan=p)
g(Z.FRECH, "seine Frage", -12, synth="plopp", pan=0.3); g(Z.FRECH + 0.04, "Ton der Nachricht", -17, synth="pling", raum=0.15); g(Z.KAFFEE, "deine Nachricht", -11, synth="plopp", pan=-0.3); g(Z.KAFFEE + 0.04, "Ton der Nachricht", -14, synth="pling", raum=0.2)
g(Z.KARTE, "Karte springt auf", -17, synth="plopp"); g(Z.TIPP, "Tippen auf Folgen", -13, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200)
wusch(Z.HEIM, "Tinder-Karte kommt zurück", -18, (0.6, 0.2)); g(Z.HEIM_E - 0.1, "steht", -17, synth="holz", args={"f0": 150}, pan=0.3)
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-werte/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
