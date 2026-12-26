"""Geräuschliste für Paket 43. Zeiten kommen aus src/Drogen43.tsx (tools/zeiten.mjs) und timeline.json. python3 tools/sfx_drogen.py"""
import json
import subprocess
import types
import re
ALT = [0, 1, 2, 8, 3, 4, 5, 6, 7, 9, 10]  # neue Zeile -> Nummer, mit der der Film gebaut ist
E = {re.sub(r"\d+$", lambda m: str(ALT[int(m.group())]), k): v for k, v in json.load(open("public/ep-drogen/timeline.json", encoding="utf-8"))["ev"].items()}
Z = types.SimpleNamespace(**json.loads(subprocess.run(["node", "tools/zeiten.mjs", "src/Drogen43.tsx", "DROGEN_ZEITEN"], capture_output=True, text=True, check=True).stdout))
ENDE = E["end"]
L = []
def g(t, was, ziel, **k): L.append({"t": round(max(0, t), 3), "was": was, "ziel": ziel, **k})
def party(a, b, ziel, start, nr="266191", **k): g(a, "Partygemurmel", ziel + 5, probe=nr, start=start, dur=round(b - a, 3), bett=True, breit=True, **{"auf": 0.3, "weg": 0.3, "duck": 6, **k})
def wusch(t, was, ziel=-17, pan=(-0.4, 0.4)): g(t, was, ziel, probe="389458", pan=list(pan), raum=0.2)
def rakete(t, ziel=-20, pan=0.3): g(t, "Rakete draußen, dumpf durchs Fenster", ziel, synth="boom", args={"dur": 0.7, "f0": 62}, lp=700, pan=pan, raum=0.5)
def stift(t, d, start, pan=(-0.4, 0.4)): g(t, "Rotstift", -14, probe="387927", start=start, dur=d, hp=300, pan=list(pan), weg=0.06)
def reissen(t, d, ziel): g(t, "Aufkleber wird abgezogen", ziel, synth="abziehen", args={"dur": d}, raum=0.1)
# Haken: Party läuft schon, Schild knallt, Bier schwappt
party(0, Z.REIN + 0.2, -19, 0.5, auf=0.03, weg=0.12)
g(Z.FRESSE - 0.04, "Schild fällt", -7, synth="plakette", raum=0.12)
g(Z.FRESSE + 0.08, "Bier schwappt über", -15, synth="tropfen", args={"f0": 620}, pan=0.2)
wusch(E["mit0"], "Schild fliegt weg", -14, (0, 0.3))
rakete(1.45)
for t, p in ((Z.EINS, -0.4), (Z.ZWEI, -0.2), (Z.DREI, 0.2)): g(t, "Zahl auf dem Krug", -13 if t < Z.DREI else -9, probe="272022", start=0.17, dur=0.3, treffer=0.19, tempo=1.0 if t < Z.DREI else 0.86, pan=p, raum=0.15)
wusch(Z.PAAR + 0.05, "Kamera zu euch beiden", -17, (0.3, -0.3))
for t, p in ((Z.KLEB1, -0.35), (Z.KLEB2, 0.1)): g(t, "Aufkleber drauf", -7, synth="klatscher", pan=p, raum=0.1)
rakete(Z.KLEB1 + 0.6, -21, -0.3); rakete(Z.KLEB2 + 0.35, -21, 0.2)
# ins Bier: alles wird dumpf
g(Z.REIN - 0.05, "Eintauchen", -9, synth="gurr", args={"dur": 0.6}, lp=1400)
party(Z.REIN + 0.1, Z.RAUS_E, -25, 4.0, lp=380, auf=0.3, weg=0.2)
g(Z.TOD, "120 gehen aus", -17, synth="ticks", args={"n": 24, "dt": round((Z.TOD_E - Z.TOD) / 24, 4), "f": 900}, lp=2200)
g(E["hundertzwanzig3"], "Die Zahl schlägt an", -9, synth="boom", args={"dur": 0.9, "f0": 48})
g(Z.TAG, "Jeden Tag: alles wieder voll", -9, synth="boom", args={"dur": 0.8, "f0": 44})
wusch(Z.RAUS, "Auftauchen", -14, (0, 0.2))
party(Z.RAUS + 0.3, Z.LOCH + 0.15, -17, 8.0, auf=0.25, weg=0.08)
g(Z.PROST, "Anstoßen", -7, treffer=0.14, probe="404477", dur=0.6, pan=0.2, raum=0.3)
rakete(Z.PROST + 0.45, -18, 0.3); g(Z.PROST + 0.3, "jemand lacht", -17, probe="433921", start=0.3, dur=0.95, pan=0.5, raum=0.3, auf=0.05, weg=0.2)
# Krugloch: fast still
g(Z.LOCH, "Sog ins Glas", -11, probe="208824", start=1.4, dur=0.6, auf=0.15, weg=0.05, raum=0.3)
party(Z.LOCH_E, Z.KOPF + 0.2, -32, 1.0, "266192", lp=260, auf=0.4)
wusch(Z.KOPF, "Kamera zieht raus", -17)
party(Z.KOPF + 0.1, Z.GRAU + 0.3, -21, 3.0, auf=0.2, weg=0.9)
stift(Z.KOPF_E - 0.1, 0.6, 1.8)
g(Z.WASSER + 0.12, "Glas Wasser", -15, synth="glas", raum=0.2, pan=0.2)
g(E["langweilig6"] - 0.03, "Schild LANGWEILIG?", -11, synth="klatscher", raum=0.1)
wusch(Z.WAND - 0.05, "Krug schiebt sich davor", -13, (0.6, -0.1))
g(Z.FEIERN, "FEIERN schlägt auf das Etikett", -7, synth="klatscher", raum=0.12)
reissen(Z.ZIEH, round(Z.DROGE - Z.ZIEH, 3), -8)
g(Z.DROGE, "DROGE", -8, synth="boom", args={"dur": 0.9, "f0": 46})
wusch(Z.HER, "zurück in die Hand", -16, (-0.2, 0.3))
party(Z.HER + 0.1, Z.T9 + 0.6, -21, 6.0, auf=0.5, weg=0.5)
rakete(E["silvester8"], -20, 0.4)
g(Z.JA_F, "JA früh", -14, synth="plopp", pan=-0.3); g(Z.NEIN_F, "NEIN früh", -14, synth="plopp", pan=0.3); g(E["ehrlich8"] - 0.05, "Schild mit der Frage", -13, synth="plakette", raum=0.15)
g(Z.JA, "JA", -16, synth="plopp", pan=-0.3); g(Z.NEIN, "NEIN", -16, synth="plopp", pan=0.3)
g(Z.KREIS, "Stift kreist beides ein", -11, probe="46629", start=0.1, dur=0.5, pan=[-0.5, 0.5], weg=0.08)
g(Z.T9, "Bild wird Video im Handy", -16, probe="402238", start=0.1, dur=0.7, weg=0.4)
g(Z.TAP, "Tippen auf Folgen", -9, treffer=3.12, probe="428634", start=3.05, dur=0.22, hp=200)
g(Z.TAP + 0.05, "gefolgt", -17, synth="pling", raum=0.2)
g(E["dran9"] + 0.3, "Schluck", -15, synth="gurr", args={"dur": 0.4})
g(Z.TLA, "Video wird Bild", -16, probe="402238", start=0.1, dur=0.7, weg=0.4)
party(Z.T9 + 0.5, ENDE, -19, 10.2, auf=0.5, weg=0.03)
g(Z.MAL, "Blase springt auf", -14, synth="plopp")
json.dump({"echt": True, "sfx": sorted(L, key=lambda e: e["t"])}, open("public/ep-drogen/sfx.json", "w"), ensure_ascii=False, indent=1)
print(len(L), "Geräusche")
