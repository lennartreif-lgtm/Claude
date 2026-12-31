"""Geräuschliste für Paket 60 (#18, 30.12.2026). Zeiten kommen aus src/Boeller60.tsx (tools/zeiten.mjs). python3 tools/sfx_boeller60.py"""
import json
import subprocess
import types
Z = types.SimpleNamespace(**json.loads(subprocess.run(["node", "tools/zeiten.mjs", "src/Boeller60.tsx", "BOELLER60_ZEITEN"], capture_output=True, text=True, check=True).stdout))
L = []
def g(t, was, ziel, **k): L.append({"t": round(max(0, t), 3), "was": was, "ziel": ziel, **k})
def wusch(t, was, ziel=-15, pan=(-0.4, 0.4)): g(t, was, ziel, probe="389458", pan=list(pan), raum=0.2)
def druck(t, was, ziel=-10, pan=0.0): g(t, was, ziel, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200, pan=pan)
def schlag(t, was, ziel=-9, f0=46, dur=0.7): g(t, was, ziel, synth="boom", args={"dur": dur, "f0": f0})
def karte(t, was, ziel=-11, pan=0.3): g(t, was, ziel, synth="klatscher", raum=0.08, pan=pan)
# Straße
g(Z.FRESSE - 0.02, "Plakette drückt die Karte platt", -6, synth="plakette", raum=0.1); schlag(Z.FRESSE, "Schlag darunter", -8)
wusch(Z.MIT, "Plakette weg", -17, (0.2, 0.0)); g(Z.TROTZ, "Karte springt wieder auf", -13, synth="plopp", pan=0.3)
# Chat
g(Z.REIN - 0.12, "Zündschnur zischt", -15, probe="402238", start=0.12, dur=0.42, weg=0.05, pan=0.3); g(Z.BUMM - 0.01, "Böller knallt, Übergang", 6, probe="422079", dur=0.9, weg=0.7, raum=0.3, hp=45, duck=0); g(Z.BUMM, "derselbe Knall, tiefer und länger", 4, probe="422079", tempo=0.6, dur=0.7, weg=0.5, hp=40, duck=0); g(Z.BUMM, "Druck darunter", 2, synth="boom", args={"dur": 0.45, "f0": 52}, weg=0.25, duck=0); g(Z.NACHR, "Handy vibriert", -9, probe="403565", start=0.22, dur=0.42, weg=0.12); g(Z.NACHR, "Nachricht von ihr", -15, synth="pling", raum=0.1); schlag(Z.NACHR, "Schlag darunter", -14, 50, 0.4)
wusch(Z.RAUS, "Kamera zurück", -21, (0.0, 0.3)); schlag(Z.FREMD, "fremdgeht", -17, 44, 0.5)
karte(Z.KLATSCH, "Schild TRADITION aufs Handy", -8); wusch(Z.TAFEL, "Handy wird Tafel", -19, (0.4, -0.2))
g(Z.BRUCH, "Rohrstock bricht", -6, synth="knack", raum=0.15); g(Z.BRUCH, "Karte reißt", -12, synth="riss"); schlag(Z.BRUCH, "Schlag darunter", -10, 52, 0.5)
# Folgen
g(Z.FALL, "das ganze Bild reißt", -6, synth="riss", raum=0.12); wusch(Z.FALL + 0.05, "Hälften fliegen weg", -13, (0.1, -0.1)); g(Z.KARTE1, "Folgen-Karte springt auf", -14, synth="plopp"); druck(Z.TIPP1, "Tippen auf Folgen"); g(Z.TIPP1 + 0.05, "gefolgt", -16, synth="pling", raum=0.15)
karte(Z.SPASS, "Schild MACHT SPASS", -8, 0.35)
# Klinik, Köln
wusch(Z.WENDE, "Karte wendet sich", -14, (0.3, 0.0)); g(Z.LICHT, "Licht an", -8, treffer=0.714, probe="249931", start=0.68, dur=0.3, raum=0.2)
schlag(Z.MIO, "eine Million", -8, 40, 0.9); wusch(Z.WEIT, "zwölf Fenster", -15, (0.0, 0.0))
for i in range(6): g(Z.WEIT + 0.16 + i * 0.15, f"Licht {i + 2}", -19, treffer=0.714, probe="249931", start=0.68, dur=0.2, pan=[-0.4, 0.4, -0.2, 0.3, 0.0, -0.3][i], raum=0.3)
wusch(Z.FENS, "Kamera zum Fenster", -14, (0.0, 0.0)); wusch(Z.FLUG, "Rückflug über die Stadt", -10, (0.0, -0.4)); g(Z.FEIERN, "Rakete weit weg", -20, probe="394175", dur=1.4, weg=0.6, pan=-0.3, raum=0.3)
schlag(Z.WELLE, "ganz Köln geht an", -9, 38, 1.1); schlag(Z.DRAUF, "scheißt drauf", -11, 46, 0.6)
karte(Z.AUGE, "Schild ICH PASS AUF", -8, 0.35); wusch(Z.LID, "Lidschlag", -15, (0.0, 0.0))
# Gehweg
wusch(Z.ZWEITE, "jeder zweite tritt vor", -17, (-0.3, 0.3)); schlag(Z.STAND, "Schatten", -11, 44, 0.6); schlag(Z.DANEBEN, "daneben", -11, 50, 0.5)
# Firma
g(Z.SIEGEL_V - 0.04, "Stempel ERLAUBT", -6, synth="stempel"); schlag(Z.SIEGEL_V, "Schlag darunter", -9)
g(Z.MUENZE + 0.12, "Stempel wird Münze", -13, synth="pling", raum=0.1); g(Z.GELD + 0.9, "Münzen laufen", -13, synth="muenzen", args={"n": 14}, pan=0.4)
# Kalender: zweimal derselbe Knall, gleich laut
wusch(Z.BLATT, "Münze rollt durchs Bild", -10, (-0.6, 0.6)); schlag(Z.BLATT + 0.05, "Rollen", -10, 40, 0.6); g(Z.BLATT + 0.05, "Klirren", -14, synth="muenzen", args={"n": 6})
for t, w, p in ((Z.KNALL1, "Juli", -0.3), (Z.KNALL2, "Silvester", 0.3)): g(t, f"Böller {w}", -5, probe="422079", dur=1.1, weg=0.7, pan=p, raum=0.12, hp=50, duck=1)
g(Z.ASO, "ASOZIAL", -7, synth="stempel", pan=-0.3); wusch(Z.KLAPP, "Kamera zum 31.12.", -14, (-0.2, 0.4)); g(Z.TRAD, "TRADITION", -7, synth="stempel", pan=0.3)
wusch(Z.DECK, "Bilder liegen übereinander", -15, (0.0, 0.0)); wusch(Z.DOPP - 0.2, "Rot wächst", -13, (0.0, 0.0)); g(Z.DOPP - 0.02, "alles rot", -6, synth="plakette", raum=0.1); schlag(Z.DOPP, "Doppelmoral", -7, 42, 0.9)
# Dunkel
wusch(Z.DUNKEL, "Rot wird Pullover", -15, (0.0, 0.0)); wusch(Z.NAH, "Kamera nah", -18, (0.0, 0.0))
g(Z.FLAMME - 0.03, "Feuerzeug", -7, synth="schalter", pan=0.35); g(Z.FLAMME + 0.02, "Flamme", -16, probe="402238", start=0.12, dur=0.4, weg=0.2, pan=0.35); schlag(Z.LEER + 0.1, "kein Argument", -11, 42, 0.8)
# Schluss
wusch(Z.HELL, "Licht füllt das Bild", -14, (0.3, -0.2)); g(Z.HELL + 0.1, "Zündschnur zischt", -16, probe="402238", start=0.12, dur=round(max(0.2, Z.KNALL3 - Z.HELL - 0.1), 3), weg=0.05, pan=0.3)
g(Z.KNALL3, "Böller verballert das Geld", -5, probe="422079", dur=1.1, weg=0.7, pan=0.3, raum=0.12, hp=50, duck=1); schlag(Z.KNALL3, "Schlag darunter", -11); wusch(Z.KNALL3 + 0.25, "Scheine segeln", -18, (0.3, -0.3)); g(Z.BLUMEN, "der Strauß, den es nicht gibt", -17, synth="plopp", pan=0.3); g(Z.ENDE + 0.35, "neuer Böller", -15, synth="klatscher", pan=0.3)
g(Z.KARTE2, "Folgen-Karte", -17, synth="plopp"); druck(Z.TIPP2, "Tippen auf Folgen", -13)
wusch(Z.SAMMEL + 0.15, "Ausreden weggewischt", -16, (0.0, 0.4)); g(Z.UEBER, "Feuerzeug in die andere Hand", -20, synth="klatscher", pan=-0.1); g(Z.ZUEND, "Feuerzeug", -13, synth="schalter", pan=-0.35)
karte(Z.ZIEHT + 0.35, "zieht wieder NUR EINMAL", -12)
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-boeller/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
