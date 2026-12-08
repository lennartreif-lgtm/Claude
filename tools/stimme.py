#!/usr/bin/env python3
"""Sprechtext -> MP3 mit Chatterbox Multilingual (MIT, Resemble AI), geprüft mit Whisper.

Jede Zeile wird einzeln erzeugt, von Whisper abgehört und bei Abweichungen neu erzeugt
(bis zu --versuche Mal). Behalten wird der Versuch mit der besten Wortübereinstimmung.

Markierungen wie bei sprecher.py ([fakt], [frage], [staunen], [provokation], [ertappt],
[spott], [ekel]) steuern nur Pause davor und eine leichte Ausdrucksstärke. Der Nutzer will
klare Verständlichkeit vor Gefühl, darum bleibt die Spanne klein.

Aufruf (im venv mit chatterbox-tts und faster-whisper):
    HF_HUB_DISABLE_XET=1 python stimme.py text.txt ausgabe.mp3 --referenz thorsten_ref.wav
Die Referenz ist eine saubere Sprachaufnahme (10 bis 16 s). Bisher: Thorsten-Voice
Datensatz TV-44kHz-Full, Teil Neutral (CC0), drei Sätze mit Rode-Podcaster-Mikrofon.
"""
import argparse
import difflib
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

# ausdruck = exaggeration von Chatterbox (0.5 ist Standard), pause davor in s
REGELN = {
    "fakt":        dict(ausdruck=0.35, pause=0.30),
    "frage":       dict(ausdruck=0.40, pause=0.40),
    "ertappt":     dict(ausdruck=0.40, pause=0.60),
    "staunen":     dict(ausdruck=0.55, pause=0.55),
    "provokation": dict(ausdruck=0.50, pause=0.40),
    "spott":       dict(ausdruck=0.50, pause=0.35),
    "ekel":        dict(ausdruck=0.50, pause=0.40),
}

KLANG = "highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=9"


def stumm_weg(wav, sr, schwelle_db=-42, rand=0.04):
    """Stille am Anfang und Ende einer Zeile abschneiden (Chatterbox hängt oft bis zu 2 s an)."""
    fen = int(0.02 * sr)
    n = len(wav) // fen
    if n == 0:
        return wav
    rms = np.sqrt((wav[: n * fen].reshape(n, fen) ** 2).mean(axis=1) + 1e-12)
    laut = np.where(20 * np.log10(rms / (rms.max() + 1e-12)) > schwelle_db)[0]
    if len(laut) == 0:
        return wav
    a = max(0, laut[0] * fen - int(rand * sr))
    b = min(len(wav), (laut[-1] + 1) * fen + int(rand * sr))
    return wav[a:b]


def woerter(s):
    s = s.lower().replace("ß", "ss")
    return re.findall(r"[a-zäöü0-9]+", s)


def treffer(soll, ist):
    return difflib.SequenceMatcher(None, woerter(soll), woerter(ist)).ratio()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("eingabe")
    ap.add_argument("ausgabe")
    ap.add_argument("--referenz", required=True)
    ap.add_argument("--versuche", type=int, default=3)
    ap.add_argument("--whisper", default="small")
    ap.add_argument("--neu", default="", help="Zeilennummern (1-basiert), die trotz Zwischenspeicher neu erzeugt werden, z. B. 2,5")
    a = ap.parse_args()

    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel

    torch.set_num_threads(4)
    tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    ohr = WhisperModel(a.whisper, device="cpu", compute_type="int8")

    zeilen = []
    for roh in Path(a.eingabe).read_text(encoding="utf-8").splitlines():
        roh = roh.strip()
        if roh:
            m = re.match(r"\[(\w+)\]\s*(.+)", roh)
            art, text = (m.group(1).lower(), m.group(2)) if m else ("fakt", roh)
            # "Text || Aussprache 1 || Aussprache 2": geprüft wird gegen Text, gesprochen reihum
            formen = [f.strip() for f in text.split("||")]
            zeilen.append((art, formen))

    neu = {int(x) for x in a.neu.split(",") if x.strip()}
    cache = Path(a.ausgabe).with_suffix("")
    cache = cache.parent / (cache.name + "_teile")
    cache.mkdir(exist_ok=True)
    teile = []
    with tempfile.TemporaryDirectory() as tmp:
        for i, (art, formen) in enumerate(zeilen):
            r = REGELN.get(art, REGELN["fakt"])
            satz = formen[0]
            gespeichert = cache / f"{i + 1:02d}.wav"
            if gespeichert.exists() and (i + 1) not in neu:
                wav, _ = sf.read(gespeichert, dtype="float32")
                teile += [np.zeros(int(r["pause"] * tts.sr), dtype=np.float32), wav]
                print(f"Zeile {i + 1}: aus Zwischenspeicher", flush=True)
                continue
            bester = (-1.0, None, "")
            for v in range(a.versuche):
                torch.manual_seed(1000 * i + v)
                sprich = formen[v % len(formen)]
                wav = tts.generate(sprich, language_id="de", audio_prompt_path=a.referenz,
                                   exaggeration=r["ausdruck"], cfg_weight=0.5, temperature=0.6)
                wav = stumm_weg(wav.squeeze(0).numpy(), tts.sr)
                pfad = Path(tmp) / f"{i}_{v}.wav"
                sf.write(pfad, wav, tts.sr)
                gehoert = " ".join(s.text for s in ohr.transcribe(str(pfad), language="de")[0])
                q = treffer(satz, gehoert)
                print(f"Zeile {i + 1} Versuch {v + 1}: {q:.2f}  {gehoert.strip()}", flush=True)
                if q > bester[0]:
                    bester = (q, wav, gehoert)
                if q >= 0.999:
                    break
            sf.write(gespeichert, bester[1], tts.sr)
            teile += [np.zeros(int(r["pause"] * tts.sr), dtype=np.float32), bester[1]]
        teile.append(np.zeros(int(0.4 * tts.sr), dtype=np.float32))
        roh = Path(tmp) / "gesamt.wav"
        sf.write(roh, np.concatenate(teile), tts.sr)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(roh), "-af", KLANG,
                        "-ar", "44100", "-b:a", "192k", a.ausgabe], check=True)


if __name__ == "__main__":
    main()
