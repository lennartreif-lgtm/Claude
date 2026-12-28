#!/usr/bin/env python3
"""Sprechtext -> MP3, Absatz für Absatz, geprüft mit Whisper.

Standard seit 10.12.2026: Qwen3-TTS 1.7B Base (Apache 2.0, Alibaba) mit Stimme E
(tools/stimmen/qwen_e). Der Nutzer hat E aus fünf Proben gewählt. Ausweich-Engine: VoxCPM2
(--engine voxcpm, Stimmen warm, tief, jung, frau). Vergleich in tools/stimmen/LIESMICH.md.

Warum so:
- Ganze Absätze am Stück statt einzelner Zeilen. Dann fließt die Betonung über Satzgrenzen,
  Pausen und Tempo entstehen aus dem Sinn und nicht aus festen Lücken.
- Feste Stimme per Klon aus einer entworfenen Referenz (<stimme>.wav + <stimme>.txt), damit
  jedes Video gleich klingt. Die Referenzen hat ein Modell aus einer Beschreibung erzeugt,
  sie gehören keinem echten Menschen.
- Kein atempo nötig.

Sprechtext wie bisher: eine Zeile pro Satz, optional mit Markierung vorne
([fakt], [frage], [staunen], [provokation], [ertappt], [spott], [ekel]).
Eine Leerzeile beendet einen Absatz. Ohne Leerzeilen bildet das Skript selbst Absätze:
höchstens --max-zeichen Zeichen, und wo die Markierung zu [ertappt], [staunen], [provokation]
oder [frage] wechselt, beginnt ein neuer Absatz (dort soll eine echte Pause hin).
"Text || Aussprachevariante" geht weiter: geprüft wird gegen Text, gesprochen reihum.

Aufruf (venv mit Python 3.12 und qwen-tts, faster-whisper, soundfile, num2words;
für --engine voxcpm zusätzlich voxcpm):
    HF_HUB_DISABLE_XET=1 python stimme.py text.txt ausgabe.mp3
    --neu 2,5   erzeugt Absatz 2 und 5 neu, die anderen kommen aus <ausgabe>_teile/
    --klang studio   wärmerer Sprecherkabinen-Klang statt nur Kompressor und Lautheit
Rechenzeit auf 4 CPU-Kernen: etwa das Sechsfache der Audiolänge je Versuch.
"""
import argparse
import os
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
KLAENGE = {
    "klar": ("highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,"
             "loudnorm=I=-14:TP=-1.5:LRA=9"),
    # etwas Nähe (120 Hz), weniger Pappkarton (350 Hz), Präsenz (4,5 kHz), winziger Raum
    "studio": ("highpass=f=80,equalizer=f=120:t=q:w=1:g=1.5,equalizer=f=350:t=q:w=1.2:g=-2,"
               "equalizer=f=4500:t=q:w=1.5:g=1.5,deesser=i=0.3,"
               "acompressor=threshold=-22dB:ratio=3:attack=5:release=100:makeup=3,"
               "aecho=0.9:0.9:23|37:0.04|0.025,loudnorm=I=-14:TP=-1.5:LRA=8"),
}


def zahlen_als_wort(s):
    """Whisper schreibt "2006", im Sprechtext steht "zweitausendsechs"."""
    try:
        from num2words import num2words
    except ImportError:
        return s
    def wort(m):
        z = int(m.group())
        # Jahreszahlen wie gesprochen: 1968 = neunzehnhundertachtundsechzig
        return num2words(z, lang="de", to="year" if 1100 <= z <= 1999 and len(m.group()) == 4 else "cardinal")
    return re.sub(r"\d+", wort, s)


def _norm(t):
    return re.sub(r"[^a-zäöü]", "", zahlen_als_wort(t).lower().replace("ß", "ss"))


def treffer(soll, ist):
    """Vergleich auf Buchstabenebene ohne Leerzeichen: "schief gegangen" = "schiefgegangen"."""
    return difflib.SequenceMatcher(None, _norm(soll), _norm(ist), autojunk=False).ratio()


def abweichung(soll, ist):
    """Zahl der Buchstaben, die fehlen oder anders sind. "Bosson"/"Bossen" = 1, fehlendes "nicht" = 5."""
    sm = difflib.SequenceMatcher(None, _norm(soll), _norm(ist), autojunk=False)
    return sum(max(b - a, d - c) for t, a, b, c, d in sm.get_opcodes() if t != "equal")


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
    ap.add_argument("--engine", choices=["qwen", "voxcpm"], default="qwen")
    ap.add_argument("--stimme", default=None,
                    help="Pfad ohne Endung: <stimme>.wav und <stimme>.txt (Transkript). "
                         "Standard: stimmen/qwen_e (qwen) bzw. stimmen/warm (voxcpm)")
    ap.add_argument("--temperatur", type=float, default=0.9, help="Qwen: Zufall der Betonung (0.9 Standard)")
    ap.add_argument("--versuche", type=int, default=3)
    ap.add_argument("--schritte", type=int, default=16, help="VoxCPM inference_timesteps (10 schnell, 16 besser)")
    ap.add_argument("--cfg", type=float, default=2.0)
    ap.add_argument("--max-zeichen", type=int, default=220)
    ap.add_argument("--whisper", default="large-v3-turbo", help="small ist schneller, verhört sich aber öfter (z. B. lästern)")
    ap.add_argument("--klang", choices=list(KLAENGE), default="klar")
    ap.add_argument("--neu", default="", help="Absatznummern (1-basiert), die neu erzeugt werden")
    a = ap.parse_args()

    from faster_whisper import WhisperModel

    torch.set_num_threads(4)
    stimme = a.stimme or str(Path(__file__).parent / "stimmen" / ("qwen_e" if a.engine == "qwen" else "warm"))
    ref_wav = stimme + ".wav"
    ref_text = Path(stimme + ".txt").read_text(encoding="utf-8").strip()
    if a.engine == "qwen":
        # fp32: auf der CPU der Cloud-Sitzung etwa fünfmal schneller als bf16
        from qwen_tts import Qwen3TTSModel
        tts = Qwen3TTSModel.from_pretrained(os.environ.get("QWEN_ORDNER", "Qwen/Qwen3-TTS-12Hz-1.7B-Base"), device_map="cpu",
                                            dtype=torch.float32, attn_implementation="sdpa")
        prompt = tts.create_voice_clone_prompt(ref_audio=ref_wav, ref_text=ref_text)

        def erzeuge(text):
            w, r = tts.generate_voice_clone(text=text, language="German", voice_clone_prompt=prompt,
                                            temperature=a.temperatur, subtalker_temperature=a.temperatur)
            return np.asarray(w[0], dtype=np.float32), r
    else:
        from voxcpm import VoxCPM
        tts = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False)

        def erzeuge(text):
            w = tts.generate(text=text, prompt_wav_path=ref_wav, prompt_text=ref_text,
                             reference_wav_path=ref_wav, cfg_value=a.cfg, inference_timesteps=a.schritte)
            return np.asarray(w, dtype=np.float32), tts.tts_model.sample_rate
    sr = erzeuge("Test.")[1]
    ohr = WhisperModel(a.whisper, device="cpu", compute_type="int8")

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
                    wav = stumm_weg(erzeuge(sprich)[0], sr)
                    pfad = Path(tmp) / f"{i}_{v}.wav"
                    sf.write(pfad, wav, sr)
                    segs = list(ohr.transcribe(mono16k(pfad), language="de", word_timestamps=True)[0])
                    gehoert = " ".join(s.text for s in segs)
                    q = treffer(soll, gehoert)
                    # Nachlauf (Atmen, Rauschen) hinter dem letzten erkannten Wort abschneiden
                    worte = [w for s in segs for w in s.words]
                    if worte:
                        # Whisper setzt das Ende des letzten Worts oft zu früh. Darum nach Lautstärke schneiden:
                        # bis zur letzten hörbaren Stelle (-40 dB) innerhalb von 0,5 s, dann 80 ms ausblenden.
                        ende = min(len(wav), int((worte[-1].end + 0.05) * sr))
                        env = np.convolve(np.abs(wav), np.ones(int(0.01 * sr)) / int(0.01 * sr), mode="same")
                        laut = np.where(env[ende: ende + int(0.5 * sr)] > 0.01 * env.max())[0]
                        stopp = min(len(wav), ende + (laut[-1] if len(laut) else 0) + int(0.08 * sr))
                        wav = wav[:stopp].copy()
                        n = min(len(wav), int(0.08 * sr))
                        wav[-n:] *= np.linspace(1, 0, n) ** 1.5
                    print(f"  Versuch {v + 1}: {q:.2f}  {gehoert.strip()}", flush=True)
                    if q > bester[0]:
                        bester = (q, wav)
                    if abweichung(soll, gehoert) <= 2:  # Schreibweise von Namen, kein fehlendes Wort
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
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(roh), "-af", KLAENGE[a.klang],
                        "-ar", "48000", "-b:a", "192k", a.ausgabe], check=True)
    print("fertig:", a.ausgabe)


if __name__ == "__main__":
    main()
