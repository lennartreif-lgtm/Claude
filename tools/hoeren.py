# Prüft eine Sprachaufnahme mit Whisper (small, CPU): Text pro Satz mit Startzeit.
# Aufruf: HF_HUB_DISABLE_XET=1 python hoeren.py aufnahme.mp3 /pfad/modellordner
# HF_HUB_DISABLE_XET=1 ist nötig, weil der Proxy cas-server.xethub.hf.co nicht erlaubt.
import sys
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8", download_root=sys.argv[2])
segs, _ = m.transcribe(sys.argv[1], language="de", word_timestamps=True)
for s in segs:
    print(f"{s.start:5.1f} {s.avg_logprob:5.2f} {s.text.strip()}")
