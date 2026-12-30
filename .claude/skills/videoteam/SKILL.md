---
name: videoteam
description: Ablauf, mit dem die Hauptsitzung ein Kurzvideo für "Halt deine Fresse. Psychologie" mit dem eigenen Team (analyst, autor, denker, planer, zeichner, illustrator, cutter, regisseur in .claude/agents) auf Profiniveau baut. Nutzen, wenn ein neues Video oder eine Überarbeitung ansteht.
---

# Videoteam

Die Hauptsitzung ist der Produzent. Sie ruft die Rollen als Hilfsagenten auf, gibt ihnen genaue Pfade und übernimmt nur ihre Ergebnisse. Hilfsagenten können keine weiteren Agenten starten, darum läuft jede Übergabe über die Hauptsitzung.

Zuerst `.claude/skills/viral-content-os/NIVEAU.md` lesen, dann `GILT_JETZT.md` im selben Ordner. Beide gehen allem anderen vor. Die Pflichtprüfung aus NIVEAU.md läuft vor jeder ersten Lieferung, der regisseur gibt erst ab 9 frei.

## Ablauf

0. analyst: Zahlen des letzten Videos eintragen, laufenden Test bewerten, eine Empfehlung an den autor.
1. autor: sucht das Thema selbst aus und schreibt den Sprechtext als schlüssige Geschichte (seit 23.12.2026 immer der erste Schritt, wenn der Nutzer einen neuen Text will).
1b. denker: liefert Zahlen aus Deutschland und prüft jede Studie, jedes Zitat und jede Zahl an der Quelle und meldet Fehler an den autor zurück. Er schreibt den Text nicht um.
2. `tools/textpruefung.py`, dann regisseur, Abnahme 1 (nur Wirkung). Bei NACHARBEIT zurück an den autor. Vorher wird nichts gezeichnet, gesprochen oder geplant.
3. Nutzer bekommt im Chat nur den Sprechtext und gibt ihn frei. Das Paket kommt nach Notion (Videopakete).
4. planer: `video/public/ep-<name>/storyboard.md`. regisseur, Abnahme 2.
5. illustrator liefert zuerst das Stilblatt nach video/ci/CI.md (CI 2.0), regisseur gibt es frei. Dann parallel: Stimme erzeugen (lange Rechenzeit, im Hintergrund), zeichner und illustrator bauen, was das Storyboard unter "Neu zu bauen" verlangt.
6. cutter: Tonspur, Komposition, Standbilder.
7. regisseur, Abnahme 3 an Standbildern. Höchstens zwei Runden Nacharbeit.
8. cutter rendert voll (`tools/film.sh`) und lässt `tools/kontrolle.py` laufen. regisseur prüft die mp4 und schätzt den Abschluss. Dann an den Nutzer schicken, Notion auf "Fertig", committen und pushen.
9. 24 h nach dem Posten: Der Nutzer schickt einen Screenshot der Übersicht und einen der Bindungskurve, weiter mit Schritt 0.

## Sparsam bleiben

- Kleine Korrekturen macht die Hauptsitzung selbst, ohne Agent.
- Jeder Agent bekommt im Auftrag: Paketnummer, Pfade, was genau zu tun ist, was er abgeben soll.
- Agenten laufen parallel, wo nichts voneinander abhängt (Schritt 5).

## Lehren aus Paket 37 (Abnahme 8,7)

- Der Satz des Videos steht ab Frame 0 in einer Sprechblase, die Plakette HALT DEINE FRESSE drückt sie platt. Der Zipfel der Blase verschwindet, solange die Plakette da ist, sonst sagt die Figur den Satz selbst.
- Wer im Text gesehen werden will, muss im Bild auch angeschaut werden: Blickrichtung schon im Szenenplan festlegen.
- Platz für eine gehobene Hand neben dem Blasenzipfel einplanen. Blasen und Displays nie leer zeigen.
- Menschen beim Aufbau eines Raums nie als Streifen zeigen. Kein Weichzug auf Text. In Forschungsszenen einen Menschen oder Rot ins Bild.

## Messlatte für Zeichnungen (Nutzer, 23.12.2026: "wie ein perfekter Grafiker, der alles perfekt visualisiert")

Gilt ab dem nächsten Video, fertige Videos werden nicht nachgebessert.

- Vor dem Schnitt sieht die Hauptsitzung jede neue Figur und jeden neuen Gegenstand in voller Größe an, nicht nur im Übersichtsblatt.
- Der regisseur bewertet Zeichnungen einzeln vor dem Schnitt: Anatomie, Hände mit sauberem Übergang zum Ärmel, Falten, eine gemeinsame Lichtrichtung, Bildaussage ohne Text. Unter 9 geht das Teil zurück an zeichner oder illustrator.
- Stil bleibt Tusche auf Papier. Realistisch heißt richtig beobachtet, nicht Foto oder 3D.
