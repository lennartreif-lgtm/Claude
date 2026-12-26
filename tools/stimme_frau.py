#!/usr/bin/env python3
"""Frauenstimme für Zitate, vom Nutzer am 26.12.2026 aus acht Hörproben gewählt (Nr. 5).
    python tools/stimme_frau.py "Kurze Alltagsrede, in der das Zitat steht." ausgabe.wav [startwert]
Qwen3-TTS CustomVoice (Apache 2.0), eingebaute Stimme Sohee, keine echte Person nachgeahmt. Zitat danach an Whisper-Wortzeiten
herausschneiden, Tempo und Tonhöhe nie ändern, kein künstlicher Raum: lieber dem Satz im Video mehr Zeit geben. Braucht 8,6 GB Speicher."""
import sys
import soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
WIE = "Relaxed young woman talking to a friend. Low, soft, calm voice, natural casual pace, not acting, no high pitch."
if __name__ == "__main__":
    torch.set_num_threads(4)
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cpu", dtype=torch.float32, attn_implementation="sdpa")
    torch.manual_seed(int(sys.argv[3]) if len(sys.argv) > 3 else 7)
    w, r = m.generate_custom_voice(text=sys.argv[1], language="German", speaker="Sohee", instruct=WIE, temperature=0.8, subtalker_temperature=0.8)
    sf.write(sys.argv[2], w[0], r); print(sys.argv[2], round(len(w[0]) / r, 1), "s")
