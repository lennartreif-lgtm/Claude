# Stimmen für tools/stimme.py

Jede Stimme besteht aus `<name>.wav` (etwa 9 bis 10 s) und `<name>.txt` (genaues Transkript).

Standard ist `qwen_e` (Qwen3-TTS, vom Nutzer am 10.12.2026 aus fünf Proben gewählt). Erzeugt mit
Qwen3-TTS-12Hz-1.7B-VoiceDesign und der Beschreibung: „Male narrator in his early thirties with a
warm, slightly husky baritone. Speaks native German, conversational and intimate like a top
storytelling podcaster who is telling the listener a secret about themselves. Confident, a little
teasing, subtle emotion, brisk natural pace, no dramatic pauses.“ (Seed 1). Gesprochen wird sie
danach mit Qwen3-TTS-12Hz-1.7B-Base als Klon, damit sie in jedem Video gleich klingt.

Die vier anderen Referenzen hat VoxCPM2 am 10.12.2026 aus einer Textbeschreibung erzeugt (Voice Design).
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

## Frauenstimme für Zitate (26.12.2026)

Gilt: `tools/stimme_frau.py` (Qwen CustomVoice, Stimme Sohee), vom Nutzer aus acht Hörproben gewählt (Nr. 5). Alles Folgende sind ältere, abgelehnte Versuche.

`qwen_frau.wav/.txt`: mit Qwen3-TTS VoiceDesign entworfen (Anfang 20, klar, leicht hauchig, wie eine Sprachnachricht), keine echte Person.
Einsatz: `--stimme tools/stimmen/qwen_frau`, immer wenn eine Frau zitiert wird. Erzähler bleibt Stimme E.

Neu seit 26.12.2026 (Nutzer: soll "viel humaner" klingen): Zitate entstehen mit `tools/stimme_szene.py` als kleine Alltagsszene am Stück, das Zitat wird herausgeschnitten. Einzelsätze per Klon klingen vorgelesen.

## Einrichten in einer neuen Cloud-Sitzung

    uv venv -p 3.12 qwen
    VIRTUAL_ENV=$PWD/qwen uv pip install qwen-tts faster-whisper soundfile num2words
    HF_HUB_DISABLE_XET=1 qwen/bin/python tools/stimme.py text.txt stimme.mp3

Für VoxCPM2 ein eigenes venv mit `voxcpm faster-whisper soundfile num2words` und `--engine voxcpm`.
Die Modelle (Qwen/Qwen3-TTS-12Hz-1.7B-Base, openbmb/VoxCPM2) laden beim ersten Aufruf von huggingface.co.
Qwen auf der CPU mit float32 rechnen: bf16 war hier fünfmal langsamer. Kurze Absätze sind schneller
als der ganze Text am Stück (etwa 6-fache statt 13-fache Echtzeit).
`HF_HUB_DISABLE_XET=1` ist nötig, weil der Proxy cas-server.xethub.hf.co sperrt.
Die alte Chatterbox-Fassung liegt als `tools/stimme_chatterbox.py` daneben.

Versuch vom 26.12.2026 mit edge-tts 7.4.2, vom Nutzer abgelehnt ("wie so ein Roboter", "zu hoch"): `--rate=+34% --pitch=+14Hz` macht jede Stimme blechern, darum nie Tempo oder Tonhöhe verbiegen, lieber dem Zitat mehr Zeit im Video geben. Dazu ersetzt der Dienst nicht verfügbare Stimmen ohne Hinweis: `de-DE-SeraphinaMultilingualNeural`, `KatjaNeural` und `AmalaNeural` liefern alle dieselbe Aufnahme wie `TanjaNeural` (gemessen, Ähnlichkeit 0,999). Vorher mit `--list-voices` prüfen. Die Nutzungsrechte des Dienstes sind ungeklärt.
Ablauf ab jetzt (Wunsch des Nutzers): erst kurze Hörproben zur Auswahl schicken, das Video erst nach seiner Wahl neu bauen.
