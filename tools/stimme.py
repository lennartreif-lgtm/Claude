#!/usr/bin/env python3
"""Sprechtext -> MP3 mit VoxCPM2 (Apache 2.0, OpenBMB), Absatz für Absatz, geprüft mit Whisper.

Warum so (Vergleich vom 10.12.2026, siehe tools/stimmen/LIESMICH.md):
- Ganze Absätze am Stück statt einzelner Zeilen. Dann fließt die Betonung über Satzgrenzen,
  Pausen und Tempo entstehen aus dem Sinn und nicht aus festen Lücken.
- Feste Stimme per Klon aus einer entworfenen Referenz (tools/stimmen/*.wav + *.txt), damit
  jedes Video gleich klingt. Die Referenz selbst hat VoxCPM2 aus einer Beschreibung erzeugt,
  sie gehört keinem echten Menschen.
- Kein atempo nötig: die Stimme spricht von sich aus etwa 3,2 Wörter pro Sekunde.

Sprechtext wie bisher: eine Zeile pro Satz, optional mit Markierung vorne
([fakt], [frage], [staunen], [provokation], [ertappt], [spott], [ekel]).
Eine Leerzeile beendet einen Absatz. Ohne Leerzeilen bildet das Skript selbst Absätze:
höchstens --max-zeichen Zeichen, und wo die Markierung zu [ertappt], [staunen], [provokation]
oder [frage] wechselt, beginnt ein neuer Absatz (dort soll eine echte Pause hin).
"Text || Aussprachevariante" geht weiter: geprüft wird gegen Text, gesprochen reihum.

Aufruf (venv mit voxcpm, faster-whisper, soundfile, num2words; Python 3.12):
    HF_HUB_DISABLE_XET=1 python stimme.py text.txt ausgabe.mp3 --stimme tools/stimmen/warm
    --neu 2,5   erzeugt Absatz 2 und 5 neu, die anderen kommen aus <ausgabe>_teile/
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

# Pause vor einem Absatz, der mit dieser Markierung beginnt (Sekunden)
PAUSE = {"fakt": 0.25, "frage": 0.35, "ertappt": 0.55, "staunen": 0.5,
         "provokation": 0.45, "spott": 0.3, "ekel": 0.35}
NEUER_ABSATZ = {"ertappt", "staunen", "provokation", "frage"}
KLANG = ("highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,"
         "loudnorm=I=-14:TP=-1.5:LRA=9")


def zahlen_als_wort(s):
    """Whisper schreibt "2006", im Sprechtext steht "zweitausendsechs"."""
    try:
        from num2words import num2words
    except ImportError:
        return s
    return re.sub(r"\d+", lambda m: num2words(int(m.group()), lang="de"), s)


def treffer(soll, ist):
    """Vergleich auf Buchstabenebene ohne Leerzeichen: "schief gegangen" = "schiefgegangen"."""
    norm = lambda t: re.sub(r"[^a-zäöü]", "", zahlen_als_wort(t).lower().replace("ß", "ss"))
    return difflib.SequenceMatcher(None, norm(soll), norm(ist), autojunk=False).ratio()


def absaetze(pfad, max_zeichen):
    bloecke, akt = [], []
    for roh in Path(pfad).read_text(encoding="utf-8").splitlines():
        roh = roh.strip()
        if not roh:
            if akt:
                bloecke.append(akt)
                akt = []
            continue
        m = re.match(r"\[(\w+)\]\s*(.+)", roh)
        art, text = (m.group(1).lower(), m.group(2)) if m else ("fakt", roh)
        formen = [f.strip() for f in text.split("||")]
        laenge = sum(len(f[0]) for _, f in akt)
        if akt and ((art in NEUER_ABSATZ and art != akt[-1][0]) or laenge + len(formen[0]) > max_zeichen):
            bloecke.append(akt)
            akt = []
        akt.append((art, formen))
    if akt:
        bloecke.append(akt)
    return bloecke


def stumm_weg(wav, sr, schwelle_db=-40, rand=0.05):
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


def mono16k(pfad):
    """Audio für Whisper per ffmpeg laden (faster-whisper liest sonst über PyAV, das mit voxcpm kollidiert)."""
    roh = subprocess.run(["ffmpeg", "-v", "error", "-i", str(pfad), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(roh, np.float32).copy()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("eingabe")
    ap.add_argument("ausgabe")
    ap.add_argument("--stimme", default=str(Path(__file__).parent / "stimmen" / "warm"),
                    help="Pfad ohne Endung: <stimme>.wav und <stimme>.txt (Transkript)")
    ap.add_argument("--versuche", type=int, default=3)
    ap.add_argument("--schritte", type=int, default=16, help="VoxCPM inference_timesteps (10 schnell, 16 besser)")
    ap.add_argument("--cfg", type=float, default=2.0)
    ap.add_argument("--max-zeichen", type=int, default=220)
    ap.add_argument("--whisper", default="large-v3-turbo", help="small ist schneller, verhört sich aber öfter (z. B. lästern)")
    ap.add_argument("--neu", default="", help="Absatznummern (1-basiert), die neu erzeugt werden")
    a = ap.parse_args()

    from faster_whisper import WhisperModel
    from voxcpm import VoxCPM

    torch.set_num_threads(4)
    tts = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False)
    sr = tts.tts_model.sample_rate
    ohr = WhisperModel(a.whisper, device="cpu", compute_type="int8")
    ref_wav = a.stimme + ".wav"
    ref_text = Path(a.stimme + ".txt").read_text(encoding="utf-8").strip()

    bloecke = absaetze(a.eingabe, a.max_zeichen)
    neu = {int(x) for x in a.neu.split(",") if x.strip()}
    cache = Path(a.ausgabe).with_suffix("")
    cache = cache.parent / (cache.name + "_teile")
    cache.mkdir(exist_ok=True)

    teile = []
    with tempfile.TemporaryDirectory() as tmp:
        for i, block in enumerate(bloecke):
            pause = np.zeros(int(PAUSE.get(block[0][0], 0.3) * sr), dtype=np.float32) if i else None
            soll = " ".join(f[0] for _, f in block)
            gespeichert = cache / f"{i + 1:02d}.wav"
            print(f"Absatz {i + 1}: {soll}", flush=True)
            if gespeichert.exists() and (i + 1) not in neu:
                wav, _ = sf.read(gespeichert, dtype="float32")
            else:
                bester = (-1.0, None)
                for v in range(a.versuche):
                    torch.manual_seed(1000 * i + v)
                    sprich = " ".join(f[v % len(f)] for _, f in block)
                    wav = tts.generate(text=sprich, prompt_wav_path=ref_wav, prompt_text=ref_text,
                                       reference_wav_path=ref_wav, cfg_value=a.cfg,
                                       inference_timesteps=a.schritte)
                    wav = stumm_weg(np.asarray(wav, dtype=np.float32), sr)
                    pfad = Path(tmp) / f"{i}_{v}.wav"
                    sf.write(pfad, wav, sr)
                    segs = list(ohr.transcribe(mono16k(pfad), language="de", word_timestamps=True)[0])
                    gehoert = " ".join(s.text for s in segs)
                    q = treffer(soll, gehoert)
                    # Nachlauf (Atmen, Rauschen) hinter dem letzten erkannten Wort abschneiden
                    worte = [w for s in segs for w in s.words]
                    if worte:
                        wav = wav[: min(len(wav), int((worte[-1].end + 0.12) * sr))]
                    print(f"  Versuch {v + 1}: {q:.2f}  {gehoert.strip()}", flush=True)
                    if q > bester[0]:
                        bester = (q, wav)
                    if q >= 0.999:
                        break
                wav = bester[1]
                sf.write(gespeichert, wav, sr)
            if pause is not None:
                teile.append(pause)
            # 15 ms ein- und ausblenden gegen Knackser
            f = min(len(wav) // 2, int(0.015 * sr))
            wav = wav.copy()
            wav[:f] *= np.linspace(0, 1, f)
            wav[-f:] *= np.linspace(1, 0, f)
            teile.append(wav)
        teile.append(np.zeros(int(0.4 * sr), dtype=np.float32))
        roh = Path(tmp) / "gesamt.wav"
        sf.write(roh, np.concatenate(teile), sr)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(roh), "-af", KLANG,
                        "-ar", "48000", "-b:a", "192k", a.ausgabe], check=True)
    print("fertig:", a.ausgabe)


if __name__ == "__main__":
    main()
