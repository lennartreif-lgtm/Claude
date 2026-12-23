---
name: videoteam
description: Ablauf, mit dem die Hauptsitzung ein Kurzvideo für "Halt deine Fresse. Psychologie" mit dem eigenen Team (autor, denker, planer, zeichner, illustrator, cutter, regisseur in .claude/agents) auf Profiniveau baut. Nutzen, wenn ein neues Video oder eine Überarbeitung ansteht.
---

# Videoteam

Die Hauptsitzung ist der Produzent. Sie ruft die Rollen als Hilfsagenten auf, gibt ihnen genaue Pfade und übernimmt nur ihre Ergebnisse. Hilfsagenten können keine weiteren Agenten starten, darum läuft jede Übergabe über die Hauptsitzung.

## Ablauf

1. autor: sucht das Thema selbst aus und schreibt den Sprechtext als schlüssige Geschichte (seit 23.12.2026 immer der erste Schritt, wenn der Nutzer einen neuen Text will).
1b. denker: prüft jede Studie, jedes Zitat und jede Zahl an der Quelle und meldet Fehler an den autor zurück. Er schreibt den Text nicht um.
2. regisseur, Abnahme 1. Bei NACHARBEIT zurück an den autor.
3. Nutzer bekommt im Chat nur den Sprechtext und gibt ihn frei. Das Paket kommt nach Notion (Videopakete).
4. planer: `video/public/ep-<name>/storyboard.md`. regisseur, Abnahme 2.
5. illustrator liefert zuerst das Stilblatt nach video/ci/CI.md (CI 2.0), regisseur gibt es frei. Dann parallel: Stimme erzeugen (lange Rechenzeit, im Hintergrund), zeichner und illustrator bauen, was das Storyboard unter "Neu zu bauen" verlangt.
6. cutter: Tonspur, Komposition, Standbilder.
7. regisseur, Abnahme 3 an Standbildern. Höchstens zwei Runden Nacharbeit.
8. cutter rendert voll. regisseur prüft die mp4. Dann an den Nutzer schicken, Notion auf "Fertig", committen und pushen.

## Sparsam bleiben

- Kleine Korrekturen macht die Hauptsitzung selbst, ohne Agent.
- Jeder Agent bekommt im Auftrag: Paketnummer, Pfade, was genau zu tun ist, was er abgeben soll.
- Agenten laufen parallel, wo nichts voneinander abhängt (Schritt 5).
