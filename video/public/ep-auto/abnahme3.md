# Abnahme 3 Video, Paket 36 "Ich bin ein guter Autofahrer" (auto36_v1.mp4)

Regisseur, 23.12.2026, Runde 1 von 2. Bilder direkt aus der mp4: Kontaktbögen alle 18 Frames, jeder Übergang in Schritten von 1 bis 3 Frames, 14 Standbilder groß. Geräusche einzeln gegen die Stimme gerechnet (Tonskript in einem eigenen Ordner, Geräuschspur getrennt). Ton gemessen, nicht gehört.

## Messwerte
- H.264 High, yuv420p, 1080 x 1920, 30 fps, 1094 Frames, 36,48 s, AAC 48 kHz. -14,1 LUFS, True Peak -3,7 dBFS. In Ordnung.
- Loop: Frame 0 gegen letzten Frame 0,35 mittlere Abweichung, mit dem Auge identisch.
- Umkehrung Frame 626 bis 678 = 1,8 s. Kreuz fertig ab 657, steht 0,65 s. KÖNNEN steht 1,1 s.
- Stille von "Ein Blick" bis zur Tür: Geräuschspur dort leer. Folgen-Tipp auf Frame 951 = Wort "mir,". Beides richtig.
- Bewegung: 8 % der Frames stehen, einzige Ruhe über 0,3 s ist das Kreuz (gewollt).

## Note: Handwerk 7,6 (Ziel für FREIGABE 8,5)

| Kategorie | Punkte | Begründung |
|---|---|---|
| Sekunde 0 bis 3 (doppelt) | 8 | Lenkrad, Handy und Satz in Frame 0 sofort klar, FRESSE sitzt. Abzug: Cursor schneidet das "r" an (Punkt 5). |
| Figuren und Ausdruck | 7 | Patient, Fahrer, Spiegelaugen und Gesicht im Display sind die besten Figuren bisher. Abzug für die Figur im Auto (bereits entschieden). |
| Welt und Licht (CI) | 9 | Vier Farben, Rot höchstens 9 %, nur 528 bis 534 kurz mehr. Tiefe und Schraffur auf Magazinniveau. |
| Lesbarkeit | 8 | Texte, Kommentare und App-Zeichen klar. Abzug: Tacho 46 (Punkt 2). |
| Rhythmus | 8 | Kein Loch, kein Gehetze. Nur die Frage steht zu kurz (Punkt 4). |
| Übergänge | 7 | 50 zu Herzlinie, Umblättern, Handyrücken zu Display, Fahrt durch die Heckscheibe: stark. Schwach: Punkt 3 und 6. |
| Ton | 6 | Akzente gut (Hupe, Stempel, Tür -7 bis -9 dB zur Stimme), aber alle Wischer und Ticks unhörbar (Punkt 7). |
| Loop | 9 | Bild nahtlos, Tippen führt in Frame 0. |
| Überschneidungen | 6 | Untertitelfelder über Ärmel und Daumen (bereits entschieden), Schild am Auto, Stempel am Haar. |

## Bereits vom Produzenten entschieden (nicht neu geprüft)
a) Figur im Auto durch den Kopf aus dem Display ersetzen. b) Tacho 100 bei "hundert". c) Untertitelfelder.

## Mängel, nach Wirkung auf den Zuschauer

| Nr | Frame | Was man sieht, warum es schadet | Soll und Weg | Rolle |
|---|---|---|---|---|
| 1 | 684 bis 740 (zu a) | Achtung bei der Umsetzung: Ein freistehender schwarzer Kopf mit Papierlinien auf hellem Grund liest sich als fremder, dunkelhäutiger Mensch, und die Stimme sagt dazu "Angst". Das darf nicht passieren. Im Display ist es klar eine Spiegelung, im hellen Auto nicht. | Die **ganze Heckscheibe** wird schwarz wie das Display, darin SpiegelKopf in Papierlinien, gleiche Frisur, weite Augen. T9: Das Schwarz schrumpft auf HECK_SCHEIBE statt auf eine Kopfform, der Kopf zeichnet sich darin. So ist die Scheibe derselbe schwarze Spiegel. Vor T10 schließt er die Augen, dann gibt das Schwarz den Innenraum frei. | cutter |
| 2 | 187 bis 223 | Tacho zeigt 46 bis 47 neben dem Schild 50. Damit schleicht der Trödler wirklich und dein Hupen ist berechtigt. Das Gegenteil der Aussage. | Auto36.tsx Zeile 270: Endwert 50 statt 46, erreicht bei "hupst" (Frame 193), danach ohne Zittern genau 50. | cutter |
| 3 | 169 auf 170 | Das Auto erscheint von einem Frame auf den nächsten neben dem Handy, ebenso das Schild bei 171. Der Wow-Moment lebt davon, dass es schon da war. | Zeile 269: abstand schon ab TACHOE zeichnen, von 40 auf 12,5 Meter bis T2A. Ab etwa Frame 150 schaut ein Rücklicht am Handyrand hervor. Schild ab Frame 160 klein aus der Ferne. | cutter |
| 4 | 918 bis 936 | Rotkreis fertig bei 923, ab 936 gleitet alles weg. Die Frage, die Kommentare bringen soll, steht nur 0,4 s. | 0,35 s mehr Stille zwischen "nein." und "Folg" (Skript MINLINE für Zeile 11), Zeiten danach verschieben. Kreis steht dann mindestens 0,75 s. Gesamt rund 36,8 s. | cutter |
| 5 | 0 bis 90 | Roter Cursor liegt auf dem letzten Buchstaben, man liest "Autofahre". Steht im Hook und im letzten Frame. | AppEcht.tsx ab Zeile 599: Cursor bei mehrzeiligem Text 5 px (Displaymaß) nach rechts. Frame 0 und 1093 prüfen. | cutter |
| 6 | 878 bis 885 | Spiegel wird Handy: Augen, Lenkrad und dunkles Display liegen als Geisterbild übereinander, oben bleibt ein weißer Streifen. Einziger unsauberer Übergang. | Augen schließen sich bis 876. Glas füllt sich bis 880 ganz mit Schwarz (harte Kante), erst ab 884 erscheint der Inhalt, ohne ihn zu verschieben. Weichzug nur auf Rahmen und Hintergrund. | cutter |
| 7 | 91, 170, 221, 337, 370, 474, 742, 820, 873, 888, 935, 1007 | Wischer, Blättern und Ticks liegen 22 bis 36 dB unter der Stimme, dazu kommt noch Musik. Niemand hört sie, die Übergänge wirken stumm. Fahrgeräusch -25 dB, ebenfalls weg. | sfx.json: diese Einträge auf -16 bis -18 dB zur Stimme (Regler 370 und Kommentare 888: gain mal 6, Wischer mal 2 bis 4, whoosh 742/820/873 mal 6), Fahrt mal 1,8. Hupe, Stempel, Tür, Folgen-Klick bleiben. | cutter |
| 8 | 721 bis 724 | Die Tür ist in zwei Zwischenbildern zu, das wirkt wie Wegspringen statt Zufallen. | 6 Frames, langsam los, schnell am Ende, Schlag bleibt auf 723 (Start 717). Danach federt das Auto 6 px in 8 Frames nach. | cutter |
| 9 | 678 bis 688 | Das Kreuz schrumpft mit und steht winzig mitten im Kopf wie ein Zeichen auf der Stirn. | Kreuz zieht sich als Linie zurück und ist bis 678 weg, erst dann schrumpft das Schwarz (Zeile 568 bis 576). | cutter |
| 10 | 176 bis 208 | Schild 50 klebt am Dach des Trödlers, der Pfosten läuft durch sein Rücklicht. Die zwei Schallbögen liegen unter der Hand und sehen aus wie lose Striche. | Schild im Bild mindestens 40 px Abstand zum Auto (weiter rechts oder erst später nah). Schallbögen links der Nabe, x 300 bis 420, drei statt zwei, mit 6 px Papierrand, 8 Frames versetzt. | cutter |
| 11 | 499 bis 524 | WICHTIG sitzt auf dem Haar auf und deckt es beim Aufschlag (500) zu. | Beide Stempel 30 px höher, Abstand zum Haar mindestens 25 px, auch im größten Aufschlag. | cutter |
| 12 | 331 bis 337, 369 bis 374 | Die Herzkurve ist jeweils 6 bis 7 Frames ganz weg. Schwarzer Monitor im Krankenhaus heißt: Herz steht. | Kurve läuft durch: neue Spur beginnt, bevor die alte gelöscht ist, wie auf echten Monitoren. | illustrator |

## Bleibt genau so
Fahrerbild IDIOT / WICHTIG, 50 zu Herzlinie, Patient mit Regler und Daumen, zwei Striche werden ein Kreuz, Schild GLÜCK / KÖNNEN, Augen im Innenspiegel, Folgen-Szene, Cover (lesbar, vier Wörter, alles in der 3:4-Kachel).

## Ohne Ton verständlich
Ja: S1, S2 bis auf Punkt 2, S3, S4, S5, S7, S8, S9. Nein: S6, wegen der alten Figur.

## Prüfbilder für Runde 2
0, 150, 169, 170, 193, 205, 335, 500, 678, 686, 700, 717 bis 725, 742, 876 bis 888, Rotkreis +0,5 s, letzter Frame. Dazu die neue Pegelliste.

NACHARBEIT (11 Punkte cutter, 1 Punkt illustrator)

---

# Runde 2 (letzte), auto36_v3.mp4, 23.12.2026

Messwerte: 1104 Frames, 36,80 s, H.264, yuv420p, 1080 x 1920. -14,0 LUFS, True Peak -3,6 dBFS. Loop 0,48 mittlere Abweichung, mit dem Auge identisch. Geräusche einzeln gegen die Stimme gerechnet, nicht gehört.

| Punkt aus Runde 1 | Ergebnis |
|---|---|
| 1 Figur im Auto | Erledigt, besser als mein Vorschlag. Zwei Augen in der schwarzen Heckscheibe lesen sich sofort als Angst, nicht als fremder Mensch. T9 (Schwarz wird Scheibe), Augen auf bei "Angst", Schließen und Fahrt durch die Scheibe sind sauber. |
| 2 Tacho | Erledigt. 100 ohne Zittern, bei "hupst" genau 50 neben Schild 50. |
| 3 Auto springt ins Bild | Erledigt. Bremslicht-Strahlen schauen ab 168 am Handyrand hervor, Schild steht vorher. |
| 4 Frage zu kurz | Erledigt. Rotkreis und Frage stehen 0,8 s, Folgen-Tipp auf 961 = "mir,". |
| 5 Cursor | Erledigt, "Autofahrer" ist ganz lesbar. |
| 6 Spiegel wird Handy | Erledigt, kein Geisterbild mehr. Augen zu, Glas schwarz, dann Inhalt. |
| 7 Pegel | Erledigt. Wischer -16 bis -20 dB, Ticks -12 dB, Akzente -7 bis -9 dB zur Stimme. Stille ab "Ein Blick" leer. |
| 8 Tür, 9 Kreuz, 10 Schild und Bögen, 11 Stempel, 12 Herzkurve | Alle erledigt. |

Neu durch die Änderungen: nichts kaputt. Untertitel liegen neben Daumen, Ärmel und App-Symbolen. In S9 bleiben Kommentare und Symbolspalte frei.

| Kategorie | Runde 1 | Runde 2 |
|---|---|---|
| Sekunde 0 bis 3 (doppelt) | 8 | 9 |
| Figuren und Ausdruck | 7 | 9 |
| Welt und Licht (CI) | 9 | 9 |
| Lesbarkeit | 8 | 9 |
| Rhythmus | 8 | 9 |
| Übergänge | 7 | 9 |
| Ton (nur gemessen) | 6 | 8 |
| Loop | 9 | 9 |
| Überschneidungen | 6 | 8 |

**Gewichteter Schnitt: 8,8** (Runde 1: 7,6).

Bekannte Kleinigkeiten, kein Nachbau: Untertitel in Zeile 12 liegt auf einigen Tasten der Tastatur. Bei 624 ist das "E" von "Ein" zwei Frames lang am Tuscherand angeschnitten. Das Fahrgeräusch bleibt mit -22 dB leise, unter der Musik kaum hörbar.

FREIGABE
