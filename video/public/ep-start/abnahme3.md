# Abnahme 3 Video, Paket 34 "Jeder kann es schaffen" (start34_v1.mp4)

Regisseur, 21.12.2026. Die Bilder habe ich mit ffmpeg direkt aus der mp4 gezogen: jede Sekunde, alle Übergänge, dazu 9,8 bis 10,0 s und 35,3 bis 36,0 s.
Runde 1 von 2.

## Messwerte
- H.264 High, yuv420p, 1080 x 1920, 30 fps, 1143 Frames, 38,10 s, AAC 48 kHz mit 317 kbit/s. Für TikTok in Ordnung.
- -14,1 LUFS, Spitze -4,0 dBFS. Pausen in der Stimme höchstens 0,61 s, nirgends ein Stocken.
- Loop: Frame 0 gegen den letzten Frame weicht im Mittel um 0,63 ab, das ist Kompression. Die Stimme endet bei 37,95 s und setzt bei 0,07 s wieder ein, am Loop liegen also 0,22 s Pause.
- Auflagen aus Abnahme 2: alle fünf umgesetzt (ANDERER STARTPLATZ., Basisleiter plus 1 bis 6, Rot bis zum Kreis im Display, App-Text groß, angepinnter Kommentar).

## Punkte

| Kategorie | Punkte | Begründung |
|---|---|---|
| Sekunde 0 bis 3 (zählt doppelt) | 7 | Frame 0 ist stark: echter Kommentarverlauf, der getippte Satz gut lesbar, HALT DEINE FRESSE auf der Plakette, Rotstrich sauber. Bei T1 schiebt sich aber von 1,5 bis 1,8 s die Dynamic Island als riesiger schwarzer, unscharfer Balken durchs Bild, im wichtigsten Moment. |
| Figuren und Ausdruck | 8 | Kassiererin mit Eimer, Typ im Kapuzenpulli, "du" mit verschränkten Armen und die sechs Generationen in derselben Kletterbewegung wirken. Papas Hand zeigt mit dem Finger, statt zu schieben. Die Ausredeblase in S2 und S3 hat keine Spitze. |
| Welt und Licht (CI) | 8 | Vier Farben, das Rot als Musterbruch ist stark, GEHALTEN. auf Rot ist das beste Bild. T6 (19,5 bis 19,8 s) blendet das ganze Versuchsbild weich aus, das kommt einer gestrichenen Überblendung nahe. |
| Lesbarkeit auf dem Handy | 8 | Zählwerk 79/27, ANDERER STARTPLATZ., Kommentare und Eingabe sind lesbar. Störend: Das Zählwerk zeigt von 16,9 bis 18,6 s groß "00" neben der 79 und liest sich wie "null studieren". |
| Rhythmus | 8 | Die Szenen wechseln gleichmäßig. Die Totale über alle Leitern (Wow-Moment 2) steht nur 0,4 s (27,3 bis 27,7 s). |
| Übergänge | 7 | T2, T3, T5, T7, T8 und T9 (der Rotkreis wird zum Display, die Folgen-Szene) sind auf Studioniveau. Schwach sind T1 (Dynamic Island), T4 und T6. Bei T4 springt "du" zwischen 9,87 und 9,93 s in 2 Frames von der Bildmitte nach rechts, auf etwa 60 % Größe und in eine andere Pose, das wirkt wie ein harter Schnitt. T6 ist eine Ausblendung statt einer Fahrt in den Punkt. |
| Ton ohne Stocken | 8 | Die Stimme läuft ohne Stocken, Lautheit stimmt. Die Geräusche hat niemand mit dem Ohr geprüft. |
| Loop | 10 | Bild und Ton sind nahtlos, der Satz tippt sich bis "will" zu Ende, genau wie in Frame 0. |
| Überschneidungen Text und Bild | 6 | Von 27,0 bis 31,8 s laufen Leiterholme durch die Untertitel (27,4, 28,0, 29,1 bis 29,6, 30,4, 31,0 s), auf Rot steht "hat." bei 31,67 s in Tusche. Der Rotkreis bei 35,6 s liegt bei y ca. 1660, also unter der TikTok-Beschreibung. Von 34,9 bis 35,2 s verdeckt die Plakette "Nein.", von 35,9 bis 37,8 s die Vorschlagsleiste und den Daumen. |

Gewichteter Schnitt: 7,7.

## Muss vor der Auslieferung behoben werden (sieht der Zuschauer)

| Nr | Sekunde | Fehler | Weg | Rolle |
|---|---|---|---|---|
| 1 | 1,4 bis 1,9 | Die Dynamic Island und die Statusleiste blasen sich bei der Durchfahrt zu einem schwarzen Balken über das halbe Bild auf. | Island, Statusleiste und Kommentarkopf während T1 nicht mitzoomen: ab Zoom 1,4 ausblenden oder die Durchfahrt nur auf den Inhalt des Video-Rechtecks beschneiden (Clip auf dessen Box). Zielpunkt der Fahrt ist die Mitte des Video-Rechtecks, nicht dessen Oberkante. | cutter |
| 2 | 9,7 bis 10,3 | "du" springt in 2 Frames (9,87 auf 9,93 s) an eine andere Stelle, auf andere Größe und in eine andere Pose. | T4 als eine stetige Rückfahrt: "du" bleibt an derselben Weltposition, Zoom und Position werden über mindestens 0,5 s mit Ease in out interpoliert, der Posenwechsel (stehen zu klettern) kommt erst nach der Fahrt. Kein Wechsel der Szene mitten in der Fahrt. | cutter |
| 3 | 27,0 bis 31,8 | Leiterholme laufen durch die Untertitel. Auf Rot stehen kommende Wörter in Tusche ("hat." bei 31,67 s). | Zeilen 8 und 9 bekommen bis zum Einsatz von Rot eine Papierplakette (Radius 18) wie in der Ich-Sicht. Auf Rot eine Plakette in #C8372D, die man nicht sieht, die aber die Papierlinien der Leiter hinter dem Text ausspart. Auf Rot alle Wörter in Papier #F3EEE4, ohne Tusche und ohne Grau. | cutter |
| 4 | 16,9 bis 18,6 | Das zweite Zählwerk zeigt groß "00". | Das Zählwerk erst einblenden, wenn das erste Kind oben ankommt (wie beim 79er), oder bis dahin leere Ziffernfelder zeigen. | cutter |
| 5 | 35,4 bis 35,9 | Der Rotkreis um das Eingabefeld liegt bei y ca. 1620 bis 1700, in TikTok verdeckt ihn die Beschreibung. | Das Handy ab dem Hochfahren des Kommentarfensters bis zum Ende des Rotkreises so führen, dass Feld und Kreis vollständig über y 1600 liegen (Handy etwa 120 px höher oder Zoom etwa 0,92). Danach weich in die Lage aus Zeile 11 übergehen. | cutter |

Danach prüfe ich nur noch die Standbilder 1,6, 1,8, 9,9, 17,5, 27,5, 29,3, 31,6 und 35,6 s aus der neuen mp4.

## Bekannte Schwächen (kein Nachbau, dem Nutzer melden)
- Das Video im Display ist klein, die Kassiererin misst etwa 60 px (Frame 0 und Kommentar-Szenen). Das ist echte TikTok-Optik bei offenem Kommentarfenster.
- 7,8 s: Die Ausredeblase landet auf der Brust statt im Mund von "du".
- 8,3 bis 9,9 s: Papas Hand wirkt zeigend statt schiebend.
- 19,5 bis 20,3 s: T6 ist eine Ausblendung, danach ein Punkt, der zur Figur in Aufsicht wird, statt einer Fahrt in den Punkt. Schuhe unter der Bodenlinie.
- 27,3 bis 27,7 s: Die Totale über alle Leitern steht nur 0,4 s. Empfehlung für spätere Videos: einen solchen Überblick mindestens 1,0 s halten.
- 34,9 bis 35,2 s: Die Plakette "Ja oder nein." liegt kurz auf dem Kommentar "Nein.".
- 35,9 bis 37,8 s: Die Plakette der Zeile 11 liegt auf Vorschlagsleiste und Daumen, der Gag mit der selbst vorschlagenden Tastatur geht dabei teilweise verloren.
- Die Geräusche sind nur rechnerisch geprüft.

NACHARBEIT (5 Punkte, alle beim cutter, kein neuer Zeichen- oder Illustrationsaufwand)
