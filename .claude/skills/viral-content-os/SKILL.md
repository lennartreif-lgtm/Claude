---
name: viral-content-os
description: Pflicht für jeden Text und jedes Kurzvideo des Nutzers (TikTok-Kanal "Geschichten zum Denken", Reels, Shorts, auch Pfitzenmeier- und Urlaubsvideos). Verwenden, sobald ein Videothema, Sprechtext, Hook, Skript, Storyboard, Caption, Videoschnitt oder eine Auswertung veröffentlichter Videos gefragt ist. Enthält den Masterprompt "The Viral Content Operating System 3.0" des Nutzers, die Dopamine Loop Engine als Ergänzung und die festen Projektregeln.
---

# Viral Content Operating System 3.0

Der Nutzer hat am 07.12.2026 zwei Masterprompts vorgegeben. Es gilt diese Rangfolge:

1. [MASTERPROMPT.md](MASTERPROMPT.md): "The Viral Content Operating System 3.0". Das ist die gültige Hauptfassung ("nochmal besser zusammengefasst").
2. [DOPAMINE_LOOP_ENGINE.md](DOPAMINE_LOOP_ENGINE.md): die Vorgängerfassung. Sie gilt nur dort, wo die Hauptfassung nichts sagt: sechs Phasen (Hook 0 bis 3 s, Wiedererkennung bis 10 s, Spannung bis 20 s, Erklärung bis 35 s, Wendung bis 50 s, Payoff bis 60 s), Länge 35 bis 60 Sekunden, Einordnung nach Belegstärke, Dopamin nie als Glückshormon.
3. [KANAL_FEEDBACK.md](KANAL_FEEDBACK.md): das Feedback aus der Kanalanalyse vom 08.12.2026 mit Pflichtprüfung vor jeder Ausgabe (schneller Einstieg, Kommentarfrage vor dem Loop-Satz, gesellschaftliche Reibung, Identität offen).
4. Die Projektregeln unten.

Lies vor jedem neuen Videothema beide Masterprompts, KANAL_FEEDBACK.md und diese Datei.

## Ablauf für jedes neue Thema

1. Themen- und Trendrecherche (Websuche), Zielgruppe, Virality Score mit Begründung. Die schwächsten Ideen verwerfen.
2. Wissenschaft prüfen: Primärstudie, Review oder Meta-Analyse lesen. Tatsache, Interpretation, Hypothese und Meinung getrennt halten.
3. Alle 19 Punkte des Ausgabeformats (Abschnitt 23) erstellen und die Prüfung aus KANAL_FEEDBACK.md durchgehen.
4. Sprechtext mit Satzart-Markierungen, Stimme, Ton, Video bauen, Einzelbilder prüfen.
5. Nach der Veröffentlichung: Zahlen vom Nutzer holen (Screenshots oder Werte aus der TikTok-Analyse), in Notion eintragen, nach Abschnitt 17 und 18 auswerten.

## Projektregeln, die weiter gelten

Aus Notion "Regeln für alle Videos" und den Gedächtnisnotizen:

- Genau ein Sprecher in der dritten Person, Dialoge werden erzählt, keine Rollenwechsel.
- Der erste Satz ist eine eigenständige, provokante Aussage. Gefühl vor Erklärung.
- Jeder Satz eine Zeile, Zahlen ausgeschrieben, keine Gedankenstriche.
- Keine erfundenen Zitate, Zahlen oder Studien; Zitate nur sinngemäß; fiktive Figuren kennzeichnen.
- Niemals Hilfe- oder Krisennummern, nirgends. Keine Parteien, auch nicht bei zugespitzten Meinungen.
- Abgeschlossene Videos ohne Teil 2. Serien sind erlaubt, wenn jede Folge für sich steht (Abschnitt 20 verbietet künstliche Cliffhanger ebenfalls).
- Möglichst nahtloser Loop: letzter Frame wie der erste.
- CI: Hintergrund #0E0E11, Gold #D9A84E, Rot #D0453A, Weiß #F5F2EA; Schriften Inter Tight und Playfair Display italic (lokal in video/public/fonts).
- Frame 1 voll hell, Untertitel immer lesbar, alle 2 bis 3 Sekunden etwas Neues, Übergänge und visuelle Tricks nie gleich wiederholen.

## Widersprüche und wie sie aufgelöst sind

- Länge: 35 bis 60 Sekunden statt der alten 25 bis 35.
- Ausgabe: Die vollständige Ausgabe (19 Punkte) steht auf der Notion-Seite des Pakets (Datenbank "Geschichten zum Denken: Videopakete"). Im Chat stehen Sprechtext und Link, weil der Nutzer am Handy arbeitet. Diese Lösung ist ein Vorschlag vom 07.12.2026 und noch nicht bestätigt; wenn der Nutzer anders entscheidet, hier ändern.
- Sprechtext gegen Belegstärke: Als Tatsache wird nur gesprochen, was gut belegt ist. Ein Erklärungsmodell wird als Erklärung formuliert, eine Meinung als Meinung erkennbar. Floskeln wie "nicht bewiesen" bleiben weg; die Einordnung steht im Faktencheck.
- Wasserzeichen: Chatterbox setzt ein unhörbares KI-Wasserzeichen (Perth) in die Stimme. Es ist nicht sichtbar oder hörbar. Bei den Plattformrichtlinien prüfen, ob KI-Stimmen gekennzeichnet werden müssen.

## Produktion (Stand 07.12.2026)

- Sprechtext mit Satzart je Zeile: `[fakt]`, `[frage]`, `[staunen]`, `[provokation]`, `[ertappt]`, `[spott]`, `[ekel]`.
- Stimme (seit 10.12.2026): `tools/stimme.py` mit Qwen3-TTS (Apache 2.0) und Stimme E (`tools/stimmen/qwen_e`, vom Nutzer gewählt), Ausweich-Engine VoxCPM2; ganze Absätze am Stück statt Einzelzeilen, Whisper-Prüfung je Absatz. Kein atempo mehr nötig. Leerzeile im Sprechtext = neuer Absatz. Vergleich aller Engines in `tools/stimmen/LIESMICH.md`. Der Nutzer will Deutlichkeit und einen flüssigen, menschlichen Klang. Alte Fassung: `tools/stimme_chatterbox.py`.
- Sprechtext fürs Ohr schreiben: Sätze, die ineinander übergehen („Und dann …“, „Das Problem:“), nicht lauter isolierte Kurzsätze. Viele Einzeiler hintereinander klingen auch mit guter Stimme abgehackt.
- Ton: nach dem Muster `video/tools/build_audio_stille.py` (Wortzeiten per Whisper, Zeilen straffen, selbst erzeugte Musik und Effekte, also keine Lizenzfragen, Ducking, -14 LUFS).
- Bild: Remotion in `video/` (Muster `video/src/Stille.tsx`, Zoom-Durchflug; nicht einfach wiederholen).
- Export: 1080x1920, 30 fps, H.264 CRF 16, AAC.
- Notion: jedes Paket in "Geschichten zum Denken: Videopakete" mit Sprechtext, Hook, Beleg, Status; nach Veröffentlichung Aufrufe, Anteil bei 0:03, Zu Ende gesehen, Kommentare.
