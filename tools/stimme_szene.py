#!/usr/bin/env python3
"""Zitat als gespielte Szene statt vorgelesenem Einzelsatz (Nutzer, 26.12.2026: Frauenstimme klang nach KI).
    python tools/stimme_szene.py szene.txt ausgabeordner [startwerte, z. B. 1,2]
szene.txt: 10 bis 12 s Alltagsrede, in der das Zitat mitten drin steht. Danach mit Whisper-Wortzeiten herausschneiden, 0,1 s Atem davor lassen,
kaum verdichten, etwas Raum dazu. Alle Zitate einer Person aus derselben Aufnahme nehmen, dann bleibt die Stimme gleich.
Auf 4 Kernen etwa 70 bis 120 s je Aufnahme, 8,6 GB Speicher: nur ein Lauf gleichzeitig."""
import sys
from pathlib import Path
import soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
# Stimme aus Psycho-Falle #19, Startwert 1
WIE = ("Cheeky German woman in her mid twenties, slightly husky, warm chest voice, talks fast and casually in a kitchen, smiling while she speaks, sloppy natural pronunciation, "
       "lively intonation, breathes between thoughts. Sounds like an unscripted voice message, not like an actress.")
torch.set_num_threads(4); text, ziel = Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]); ziel.mkdir(parents=True, exist_ok=True)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32, attn_implementation="sdpa")
for v in map(int, (sys.argv[3] if len(sys.argv) > 3 else "1,2").split(",")):
    torch.manual_seed(v * 7); w, r = m.generate_voice_design(text=text, language="German", instruct=WIE, temperature=0.95, subtalker_temperature=0.95); sf.write(ziel / f"{v}.wav", w[0], r); print(v, round(len(w[0]) / r, 1), "s", flush=True)
