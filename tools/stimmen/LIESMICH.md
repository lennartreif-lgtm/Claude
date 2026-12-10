# Stimmen für tools/stimme.py

Jede Stimme besteht aus `<name>.wav` (etwa 9 s) und `<name>.txt` (genaues Transkript).
Alle vier Referenzen hat VoxCPM2 am 10.12.2026 aus einer Textbeschreibung erzeugt (Voice Design).
Sie gehören keinem echten Menschen. Text der Referenz: „Kennst du das? Du liegst abends im Bett …“

| Datei | Beschreibung beim Entwurf |
| --- | --- |
| warm | Mann um die dreißig, warme, leicht raue Stimme, erzählt locker und lebendig wie ein guter Podcaster |
| tief | Mann Mitte vierzig, tiefe, ruhige, sonore Erzählerstimme, eindringlich, nah am Mikrofon |
| jung | Mann Mitte zwanzig, klare, wache Stimme, zügig, direkt, ein bisschen frech |
| frau | Frau um die dreißig, warme, etwas tiefe Stimme, ruhig, eindringlich, vertraulich |

Eine neue Stimme entwerfen: VoxCPM2 mit `text="(Beschreibung)Referenztext"` aufrufen, das Ergebnis
als `<name>.wav` speichern und den Referenztext als `<name>.txt` daneben legen.

## Vergleich vom 10.12.2026

Testtext: die ersten vier Absätze von Paket 22 („Nicht im Raum“), CPU mit 4 Kernen.
Treffer = Anteil der Wörter, die Whisper small richtig erkennt.

| Verfahren | Länge | Treffer | Wörter/s | Rechenzeit |
| --- | --- | --- | --- | --- |
| VoxCPM2, Klon von „warm“, 16 Schritte | 18,9 s | 1,00 | 3,3 | etwa 2 min |
| VoxCPM2, Klon von „tief“ | 21,8 s | 0,98 | 2,9 | etwa 2 min |
| VoxCPM2, nur Beschreibung (ohne feste Referenz) | 22,5 s | 0,98 | 2,8 | etwa 1,5 min |
| Qwen3-TTS 1.7B, Klon einer entworfenen Stimme | 22,4 s | 0,95 | 2,8 | etwa 5 min |
| Qwen3-TTS 1.7B VoiceDesign, englische Beschreibung | 25,0 s | 0,95 | 2,6 | etwa 2,5 min |
| Qwen3-TTS 1.7B VoiceDesign, deutsche Beschreibung | 30,2 s | 0,98 | 2,0 (zu langsam) | etwa 2,5 min |
| Chatterbox Multilingual, Absatz am Stück, Thorsten | 26,4 s | 0,92 | 2,7 | etwa 2 min, Rauschen am Ende |
| Chatterbox Multilingual, Absatz, entworfene Stimme | 29,2 s | 0,93 | 2,1 | Aussprachefehler |

Nicht getestet: KugelAudio (7B, braucht etwa 19 GB Grafikspeicher), Fish/OpenAudio und F5-TTS
(nur nicht kommerzielle Lizenz), XTTS v2 (Coqui-Lizenz nicht kommerziell), Kokoro, Dia, VibeVoice
(kein Deutsch), edge-tts (WebSocket, geht durch den Proxy der Cloud-Sitzung nicht), ElevenLabs und
Gemini TTS (Schlüssel vom Nutzer abgelehnt).

## Einrichten in einer neuen Cloud-Sitzung

    uv venv -p 3.12 vox
    VIRTUAL_ENV=$PWD/vox uv pip install voxcpm faster-whisper soundfile num2words
    HF_HUB_DISABLE_XET=1 vox/bin/python tools/stimme.py text.txt stimme.mp3 --stimme tools/stimmen/warm

Das Modell openbmb/VoxCPM2 (etwa 2B Parameter) lädt beim ersten Aufruf von huggingface.co.
`HF_HUB_DISABLE_XET=1` ist nötig, weil der Proxy cas-server.xethub.hf.co sperrt.
Die alte Chatterbox-Fassung liegt als `tools/stimme_chatterbox.py` daneben.
