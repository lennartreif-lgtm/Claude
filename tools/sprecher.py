#!/usr/bin/env python3
"""Sprechtext -> MP3 mit Piper (Thorsten high + emotional), Ausdruck pro Zeile.

Jede Zeile beginnt mit einer Satzart in eckigen Klammern, z. B.
    [fakt] Neunzehnhundertachtundsiebzig gaben zwei Forscher Studenten eine Wahl.
    [staunen] Viele nahmen freiwillig die Pille, die sie schlechter machen sollte.
Zeilen ohne Markierung gelten als [fakt].

Aufruf:
    python3 sprecher.py text.txt ausgabe.mp3 --voice-klar /pfad/de_DE-thorsten-high.onnx \
        --voice-emo /pfad/de_DE-thorsten_emotional-medium.onnx \
        --piper "/pfad/zum/venv/bin/python -I -m piper"

Die Regeln unten folgen gängiger Sprechtechnik: eine Hauptbetonung pro Gedanke,
Pause vor der Enthüllung, Fakten ruhig und fallend, Staunen höher und gedehnt,
Provokation tiefer und langsamer, Vertrauliches leise und am langsamsten.
"""
import argparse
import re
import shlex
import subprocess
import tempfile
from pathlib import Path

# Sprecher-IDs der Stimme thorsten_emotional:
# amused 0, angry 1, disgusted 2, drunk 3, neutral 4, sleepy 5, surprised 6, whisper 7
REGELN = {
    # satzart: modell ("klar" = thorsten-high, "emo" = thorsten_emotional), sprecher (nur emo),
    #          tempo (length-scale, >1 = langsamer), variation (noise-scale, kleiner = deutlicher),
    #          tonhöhe in Halbtönen, pause davor in s, lautstärke in dB
    "fakt":        dict(modell="klar", sprecher=None, tempo=1.06, variation=0.30, ton=-0.5, pause=0.30, laut=0),
    "frage":       dict(modell="klar", sprecher=None, tempo=1.10, variation=0.38, ton=+0.5, pause=0.40, laut=0),
    "ertappt":     dict(modell="klar", sprecher=None, tempo=1.15, variation=0.45, ton=-0.7, pause=0.75, laut=-1),
    "staunen":     dict(modell="emo", sprecher=6, tempo=1.10, variation=0.55, ton=+1.0, pause=0.65, laut=+1),
    "provokation": dict(modell="emo", sprecher=1, tempo=1.06, variation=0.50, ton=-1.0, pause=0.45, laut=+1),
    "spott":       dict(modell="emo", sprecher=0, tempo=1.05, variation=0.55, ton=+0.5, pause=0.35, laut=0),
    "ekel":        dict(modell="emo", sprecher=2, tempo=1.08, variation=0.55, ton=-0.5, pause=0.40, laut=0),
}

# Klarheit: Rauschen des Vocoders mindern, Präsenz und Verständlichkeit anheben,
# Zischlaute zähmen, kein Hall (Hall macht Silben unscharf), Lautheit für TikTok.
KLANG = ("highpass=f=80,afftdn=nr=10:nf=-40,equalizer=f=250:t=q:w=1:g=-2,"
         "equalizer=f=2800:t=q:w=1.0:g=3.5,equalizer=f=5500:t=q:w=1.5:g=1.5,deesser=i=0.4,"
         "acompressor=threshold=-22dB:ratio=3:attack=4:release=100,"
         "loudnorm=I=-14:TP=-1.5:LRA=7")


def zeilen(text):
    for roh in text.splitlines():
        roh = roh.strip()
        if not roh:
            continue
        m = re.match(r"\[(\w+)\]\s*(.+)", roh)
        art, satz = (m.group(1).lower(), m.group(2)) if m else ("fakt", roh)
        if art not in REGELN:
            raise SystemExit(f"Unbekannte Satzart [{art}]. Erlaubt: {', '.join(REGELN)}")
        yield art, satz


def run(cmd, **kw):
    subprocess.run(cmd, check=True, **kw)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("eingabe")
    ap.add_argument("ausgabe")
    ap.add_argument("--voice-klar", required=True, help="de_DE-thorsten-high.onnx")
    ap.add_argument("--voice-emo", required=True, help="de_DE-thorsten_emotional-medium.onnx")
    ap.add_argument("--piper", required=True, help="Befehl, der Piper startet")
    a = ap.parse_args()

    teile = []
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        for i, (art, satz) in enumerate(zeilen(Path(a.eingabe).read_text(encoding="utf-8"))):
            r = REGELN[art]
            roh = tmp / f"{i}_roh.wav"
            modell = a.voice_klar if r["modell"] == "klar" else a.voice_emo
            sprecher = [] if r["sprecher"] is None else ["-s", str(r["sprecher"])]
            run(shlex.split(a.piper) + ["-m", modell] + sprecher + [
                "--length-scale", str(r["tempo"]), "--noise-scale", str(r["variation"]),
                "--noise-w-scale", "0.9", "-f", str(roh)],
                input=satz.encode("utf-8"), stderr=subprocess.DEVNULL)
            fertig = tmp / f"{i}.wav"
            filt = (f"rubberband=pitch={2 ** (r['ton'] / 12):.4f},volume={r['laut']}dB,"
                    f"adelay={int(r['pause'] * 1000)}")
            run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(roh), "-af", filt,
                 "-ar", "44100", "-ac", "1", str(fertig)])
            teile.append(fertig)
        liste = tmp / "liste.txt"
        liste.write_text("".join(f"file '{p}'\n" for p in teile))
        run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(liste),
             "-af", KLANG + ",apad=pad_dur=0.4", "-ar", "44100", "-b:a", "160k", a.ausgabe])


if __name__ == "__main__":
    main()
