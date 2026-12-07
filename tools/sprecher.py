#!/usr/bin/env python3
"""Sprechtext -> MP3 mit Piper (Thorsten emotional), Ausdruck pro Zeile.

Jede Zeile beginnt mit einer Satzart in eckigen Klammern, z. B.
    [fakt] Neunzehnhundertachtundsiebzig gaben zwei Forscher Studenten eine Wahl.
    [staunen] Viele nahmen freiwillig die Pille, die sie schlechter machen sollte.
Zeilen ohne Markierung gelten als [fakt].

Aufruf:
    python3 sprecher.py text.txt ausgabe.mp3 --voice /pfad/de_DE-thorsten_emotional-medium.onnx \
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
    # satzart: sprecher, tempo (length-scale, >1 = langsamer), variation (noise-scale),
    #          tonhöhe in Halbtönen, pause davor in s, lautstärke in dB
    "fakt":       dict(sprecher=4, tempo=1.00, variation=0.45, ton=-0.5, pause=0.30, laut=0),
    "staunen":    dict(sprecher=6, tempo=1.12, variation=0.80, ton=+1.0, pause=0.65, laut=+1),
    "provokation": dict(sprecher=1, tempo=1.08, variation=0.70, ton=-1.0, pause=0.45, laut=+1),
    "ertappt":    dict(sprecher=7, tempo=1.15, variation=0.60, ton=0.0, pause=0.75, laut=+2),
    "spott":      dict(sprecher=0, tempo=1.05, variation=0.75, ton=+0.5, pause=0.35, laut=0),
    "ekel":       dict(sprecher=2, tempo=1.08, variation=0.70, ton=-0.5, pause=0.40, laut=0),
    "frage":      dict(sprecher=4, tempo=1.05, variation=0.70, ton=+0.5, pause=0.40, laut=0),
}

KLANG = ("highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3500:t=q:w=1.2:g=2.5,"
         "acompressor=threshold=-20dB:ratio=3:attack=5:release=120,"
         "aecho=0.8:0.85:28:0.12,loudnorm=I=-14:TP=-1.5:LRA=9")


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
    ap.add_argument("--voice", required=True)
    ap.add_argument("--piper", required=True, help="Befehl, der Piper startet")
    a = ap.parse_args()

    teile = []
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        for i, (art, satz) in enumerate(zeilen(Path(a.eingabe).read_text(encoding="utf-8"))):
            r = REGELN[art]
            roh = tmp / f"{i}_roh.wav"
            run(shlex.split(a.piper) + [
                "-m", a.voice, "-s", str(r["sprecher"]),
                "--length-scale", str(r["tempo"]), "--noise-scale", str(r["variation"]),
                "--noise-w-scale", "0.9", "-f", str(roh)],
                input=satz.encode("utf-8"), stderr=subprocess.DEVNULL)
            fertig = tmp / f"{i}.wav"
            filt = (f"rubberband=pitch={2 ** (r['ton'] / 12):.4f},volume={r['laut']}dB,"
                    f"adelay={int(r['pause'] * 1000)}")
            run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(roh), "-af", filt,
                 "-ar", "22050", "-ac", "1", str(fertig)])
            teile.append(fertig)
        liste = tmp / "liste.txt"
        liste.write_text("".join(f"file '{p}'\n" for p in teile))
        run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(liste),
             "-af", KLANG + ",apad=pad_dur=0.4", "-ar", "44100", "-b:a", "160k", a.ausgabe])


if __name__ == "__main__":
    main()
