---
name: dopamin-loop-engine
description: Pflicht für jeden Text und jedes Kurzvideo des TikTok-Kanals "Geschichten zum Denken" (auch Reels, Shorts, Pfitzenmeier- und Urlaubsvideos). Verwenden, sobald ein Videothema, Sprechtext, Hook, Skript, Storyboard, Caption oder Videoschnitt gefragt ist. Enthält den Masterprompt "The Dopamine Loop Engine" des Nutzers und die festen Projektregeln.
---

# Dopamin-Loop-Engine

Der Nutzer hat am 07.12.2026 festgelegt: Ab jetzt gilt für alle Texte und alle Videos der Masterprompt in [MASTERPROMPT.md](MASTERPROMPT.md). Lies ihn vor jedem neuen Videothema ganz und arbeite nach ihm. Diese Datei ergänzt ihn um die Projektregeln, die weiter gelten, und sagt, wie Widersprüche aufgelöst werden.

## Ablauf für jedes neue Thema

1. Masterprompt lesen. Projektregeln unten lesen.
2. Wissenschaft prüfen: Primärstudie, Review oder Meta-Analyse suchen und lesen. Nur verwenden, was die Quelle wirklich sagt. Einordnen als gut belegt, plausibles Modell oder Hypothese.
3. Ausgabe A bis G nach Abschnitt 10 des Masterprompts erstellen und die Qualitätskontrolle (Abschnitt 9) durchgehen. Schwache Punkte überarbeiten, bevor etwas rausgeht.
4. Sprechtext für die Stimme mit Satzart-Markierungen schreiben (siehe unten), Stimme erzeugen, Video bauen.

## Projektregeln, die weiter gelten

Aus Notion "Regeln für alle Videos" (Stand 04.12.2026) und den Gedächtnisnotizen:

- Genau ein Sprecher in der dritten Person, Dialoge werden erzählt, keine Rollenwechsel.
- Der erste Satz ist der provokanteste. Gefühl vor Erklärung: erst die Alltagssituation, dann Studie oder Denker als Beleg.
- Jeder Satz eine Zeile, Zahlen ausgeschrieben, keine Gedankenstriche.
- Keine erfundenen Zitate, Zahlen oder Studien; Zitate nur sinngemäß; fiktive Figuren kennzeichnen.
- Niemals Hilfe- oder Krisennummern, nirgends. Keine Parteien. Abgeschlossene Videos ohne Teil 2.
- Möglichst nahtloser Loop: letzter Frame wie der erste.
- CI: Hintergrund #0E0E11, Gold #D9A84E, Rot #D0453A, Weiß #F5F2EA; Schriften Inter Tight und Playfair Display italic (lokal in video/public/fonts).
- Frame 1 voll hell, Untertitel immer lesbar, alle 2 bis 3 Sekunden etwas Neues, Übergänge nie zweimal gleich.

## Widersprüche und wie sie aufgelöst sind

- Länge: Der Masterprompt (35 bis 60 Sekunden) ersetzt die alte Vorgabe 25 bis 35 Sekunden.
- Ausgabe: Die vollständige Ausgabe A bis G kommt auf die Notion-Seite des Pakets (Datenbank "Geschichten zum Denken: Videopakete"), weil der Nutzer Projektdokumente am Handy schlecht öffnen kann. Im Chat steht der Sprechtext und der Link zur Notion-Seite. Bis der Nutzer etwas anderes sagt.
- "Keine Einschränkungssätze" gegen "Fakten und Hypothesen trennen": Im Sprechtext steht als Tatsache nur, was gut belegt ist. Ein Erklärungsmodell wird als Erklärung formuliert ("Psychologen erklären das so: ..."), eine Hypothese gar nicht als Tatsache. Floskeln wie "nicht bewiesen" bleiben weg; die Einordnung steht im Faktencheck (F).
- Dopamin nie als Glückshormon. Keine Behauptung, ein Schnitt oder Sound löse Dopamin aus.

## Produktion (Stand 07.12.2026)

- Sprechtext mit Satzart je Zeile: `[fakt]`, `[frage]`, `[staunen]`, `[provokation]`, `[ertappt]`, `[spott]`, `[ekel]`.
- Stimme: `tools/stimme.py` (Chatterbox Multilingual, Referenz Thorsten-Voice CC0, Whisper-Prüfung je Zeile). Der Nutzer will Deutlichkeit vor Gefühl.
- Ton: nach dem Muster `video/tools/build_audio_stille.py` (Wortzeiten per Whisper, Zeilen straffen, Musik und Effekte, Ducking, -14 LUFS).
- Bild: Remotion in `video/` (Muster `video/src/Stille.tsx`). Visuelle Tricks pro Video wechseln; der Zoom-Durchflug von Paket 19 darf nicht einfach wiederholt werden.
- Nach dem Rendern Einzelbilder an Übergängen und den ersten und letzten Frame prüfen.
