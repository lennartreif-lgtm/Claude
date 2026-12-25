# Abnahme 2 – Storyboard Paket 31 „Kinder machen nur nach“

Regie, 17.12.2026. Grundlage: storyboard.md (Planer), sprechtext.txt (freigegeben), Kit in src/components/Kit.tsx und Zeichner.tsx, Tonbau tools/build_audio_kinder.py.

## Bewertung

| Kategorie | Punkte | Begründung |
|---|---|---|
| Frame 1 | 7 | Ein Kindergesicht im blauen Tablet-Licht ist das Standardbild zu diesem Thema, man hat es schon hundertmal gesehen. Das durchgestrichene Zitat trägt den Hook, das Bild nicht. |
| Erster Schnitt bis 1,5 s | 9 | Harter Schnitt bei 1,2 s von groß auf Halbtotale, sauber. |
| Anschlussschnitte | 7 | Fünf echte Anschlüsse, starkes Konzept. Drei Stellen hängen: S2→S3 lässt die Mutter das Handy „ablegen“, Zeile 3 sagt aber „Mama scrollt“. S4→S5 Reißschwenk ist eine teure Lösung für ein Problem, das sich durch Zusammenlegen erledigt. S5→S6 hat vier Schritte (Träne, Tintenblüte, Blase, Blase fährt weg) in 1,9 s. |
| Anzahl Szenen | 9 | 9 Szenen, nach der Zusammenlegung unten 8. Beides im Rahmen. |
| Studie ohne Ton | 8 | REC-Sucher, Stoppuhr 2:00, „lacht. zeigt. ruft. weint.“ erklären das Experiment ohne Ton. Bedingung: Der Sucher muss auch in S5 sichtbar bleiben, sonst wirkt das weinende Baby wie Alltag und nicht wie Messung. |
| Lesbarkeit Bildschirmtext | 7 | „weint.“ in gedämpftem Blau auf abgedunkeltem Grund und die Wachsmalschrift auf dem dunklen Auge sind auf dem Handy nicht sicher lesbar. Größen fehlen. |
| Loop | 8 | Die Idee (dein Handy → Kind → Frame 1) ist sehr gut. Eine durchgehende Fahrt aus drei Teilen in 2,5 s, die pixelgenau landen soll, ist anfällig. |
| Dichte je Zeile (zusätzlich) | 6 | Zeile 6 hat sechs Handlungen in 3,4 s (beide lachen, Forscherin reicht, tippt, geht ab, Uhr erscheint, Mutter senkt Kopf). Zeile 3 hat Winken, Rutschen, Landen, Arm sinkt und Schaukel in 2,6 s. Wer das sieht, muss suchen, und genau das hat der Nutzer bemängelt. |
| Ton (zusätzlich) | 6 | Das Storyboard verlangt Babygiggeln, „da!“, „ma!“, Weinen, „Maaama!“, Kinder-„hm?“, Spielplatzkinder, „Musik setzt neu ein“. build_audio_kinder.py erzeugt alle Geräusche synthetisch, Stimmenaufnahmen gibt es nicht. Künstliche Babylaute klingen falsch und machen Wow 2 kaputt. Musik gibt es nicht. |

## Nacharbeit (alles unter 8)

1. **Frame 1 (Planer, Zeichner), Zeile 0, 0,0 bis 1,2 s:** Frame 1 wird das **Kinderauge bildfüllend**, in der Pupille ziehen bunte Tablet-Kacheln durch, links unten kalter blauer Schein, oben ab 0,15 s das Zitat. Harter Schnitt bei 1,2 s auf die Halbtotale bleibt. Vorteile: ungewohntes Bild, das hängen bleibt, Reim mit S7 (Kacheln dort → Handy der Mutter), und ein Asset weniger, weil das Auge aus S7 zweimal genutzt wird.
2. **Anschluss S2→S3 (Planer), Zeile 3→4:** Mutter legt das Handy nicht ab. Kurzer Push-in auf ihr Handy in der Hand (Mitte 540/1100), harter Schnitt, dasselbe Handy liegt an derselben Bildstelle neben dem Teller.
3. **S4 und S5 zusammenlegen (Planer), Zeilen 6 bis 8:** Ein Aufbau statt zwei: Über die Schulter der Mutter, Baby frontal im Hochstuhl, Sucher mit REC über allen drei Zeilen. Zeile 6: Baby und Mutter lachen (Baby lacht, POV-Hände leer), von rechts reicht ein Arm mit Klemmbrett das Handy in die POV-Hände, Stoppuhr „2:00“ erscheint, bei [Handy] gehen die Hände mit dem Handy ins Bild und das Bild unten wird blau. Zeile 7: **Ranschnitt** auf das Baby, Stoppuhr bleibt an derselben Bildstelle (Anschluss 3 bleibt erhalten). Der Reißschwenk entfällt.
4. **Anschluss S5→S6 (Planer, Illustrator), Zeile 8→9:** Die Träne fällt aus dem Bild auf weißes Papier und wird zum **Punkt von „Warum.“**: Die S1-Blase steht da, das Fragezeichen kippt weg, die Träne landet als Punkt. Dann harter Schnitt auf Zeile 10. Keine Tintenblüte, keine wegfahrende Blase.
5. **Lesbarkeit (Planer), Zeilen 8 und 11:** „weint.“ in hellem Kaltblau (etwa #CFE0FF) mit weichem dunklen Schatten, mindestens 72 px. „wichtiger als ich.“ hell (etwa #FFE9A8), mindestens 96 px Schriftgröße, über dem Auge mit dunklem Verlauf dahinter. Quellenzeile mindestens 32 px auf dem dunklen Band. Sucher-Ecken enden oberhalb y 1700, damit der lange Untertitel von Zeile 6 frei steht. Stoppuhr innerhalb des Suchers (etwa x 820, y 380), nicht auf der Ecke.
6. **Loop (Planer, Cutter), Zeile 14:** Rückfahrt vom Handy in die Zweiereinstellung vom Sofa (die S0-Szene rückwärts), Push-in auf das Kind, in den letzten 0,4 s Zoom-Durchblende ins Auge. Das letzte Bild wird mit **derselben Komponente wie Frame 1 bei lt = 0** gerendert, dann stimmt der Loop von selbst. Keine Seitfahrt.
7. **Dichte (Planer), Zeile 3:** Kein Rutschen. Kind oben auf der Rutsche winkt, Blase „Mama, guck mal!“, Kamera schwenkt senkrecht nach unten zur Mutter auf der Bank, „scrollt.“, Schnitt zurück: Arm des Kindes sinkt. Keine Schaukel. Zeile 6: siehe Punkt 3, die Forscherin ist nur noch ein Arm mit Klemmbrett.
8. **Ton (Cutter, Planer), alle Zeilen:** Keine synthetischen Menschenlaute. Kein Babygiggeln, kein „ma!“, kein Weinen, kein „Maaama!“, kein „hm?“, keine Spielplatzkinder. Stattdessen: Wisch-Ticks, Löffelklopfen, Tablet über Holz, Stoppuhr-Klick und Ticken, Vögel nur wenn synthetisch glaubwürdig, sonst weich gefilterter Raumton. Wow 2: bei [geweint] bricht der Raumton weg, nur das Ticken läuft, letzter Tick bei 0:00, danach 0,3 s echte Stille. „Musik setzt neu ein“ streichen, dafür setzt bei Zeile 9 der Raumton tiefer wieder ein. Klavierton bei [wichtiger] als leiser tiefer Sinuston mit langem Ausklang (`tone()`), unter der Stimme.

## Neu zu bauen: MUSS oder VEREINFACHEN

### MUSS (trägt einen Wow-Moment oder die Verständlichkeit, volle Qualität)

| Teil | Trägt | Hinweis |
|---|---|---|
| Zeichner 2, Haltung „gebeugt“ in Erwachsenen- und Kindgröße | Wow 1 | Wird auch für die Mutter auf der Bank genutzt (Zeichner 4). Gleiche Silhouette ist der ganze Witz, darauf die Zeit verwenden. |
| Zeichner 7, Baby frontal mit vier Ausdrücken | Wow 2 | Das Herzstück. „Zeigt“ nicht als verkürzter Arm zur Kamera, sondern schräg nach unten auf das Handy im Vordergrund (liest sich sofort, kein Verkürzungsproblem). Kein „irritiert“ zwischen den Phasen. Weinen mit Brauen innen hoch, Kinn zittert, Träne. |
| Zeichner 8, POV-Hände mit Handy | Wow 2, Zeile 6, S6, S8 | Ein Satz Hände für alle vier Stellen. |
| Zeichner 10, Kinderauge groß | Wow 3, neu auch Frame 1 und Loop | Ersetzt Zeichner 1. |
| Illustrator 1, Tageswelt mit dunklem Band unten | Lesbarkeit | Ohne Band sind die weißen Untertitel auf Papier unlesbar. |
| Illustrator 2, blaues Bildschirmlicht | Leitmotiv, Frame 1, Wow 3 | Einfach bauen: radialer Verlauf mit `mixBlendMode`, keine Neuzeichnung. |
| Illustrator 3, Wohnzimmer mit Sofa, nur Tag | Wow 1, Loop | |
| Illustrator 4, Tablet mit Kacheln | Frame 1 | `Phone` mit w/h, unscharfe Farbrechtecke, schnell gebaut. |
| Illustrator 7, Sucher-Overlay mit REC | Studie ohne Ton | Über allen drei Studienzeilen. |
| Illustrator 8, Stoppuhr gezeichnet | Studie ohne Ton, Anschluss 3 | |
| Illustrator 10, Spiegelbilder in der Iris | Wow 3 | Nicht neu zeichnen: die vorhandenen Szenen (Bank, Tisch, Sofa) klein in einem Kreis-Clip rendern, Rand abdunkeln, leichte Wölbung durch Skalierung von der Mitte. |
| Illustrator 12, Bildschirmzeit-Anzeige | Kommentarfrage | Schlicht lassen: sieben Balken, „Gestern“, rollende Ziffern bis „?:??“. |

### VEREINFACHEN (mit Ersatz, der gleich gut wirkt)

| Teil | Ersatz |
|---|---|
| Zeichner 1, Kindergesicht groß | Entfällt. Frame 1 und Loop-Ende sind das Kinderauge aus Zeichner 10 mit Kacheln in der Pupille. |
| Zeichner 3, Kinderproportionen und Posen | Nur das Kind von etwa 8 Jahren, kein Kleinkind. Posen: gebeugt (aus Zeichner 2), oben auf der Rutsche winkend, Arm sinkt mit flachem Gesicht (`face` vorhanden). Kein Rutschen, kein Landen. |
| Zeichner 4, Mutter auf der Bank | Pose aus Zeichner 2 wiederverwenden, nur der Daumen bewegt sich. Kein Ablegen des Handys. |
| Zeichner 5, Hände am Esstisch | Erwachsenenarm kommt aus dem Bildrand und nimmt das Handy (ohne Gabel ablegen); derselbe Arm schiebt das Tablet. Kinderhände: zwei kleine Hände mit Löffel, Klopfen als Auf-Ab-Bewegung, danach still. |
| Zeichner 6, Labor in Seitenansicht mit drei Figuren | Entfällt. Zeile 6 spielt im POV-Aufbau aus S5 (Nacharbeit 3). Forscherin nur als Arm mit Klemmbrett. |
| Zeichner 9, Kleinkind mit Bauklotz | Händeaufnahme: oben die Hände der Mutter mit Handy (Zeichner 8), darunter kleine Kinderhände mit einem Holzklotz, beide Daumen wischen im Gleichtakt, zwei Ticks. Liest sich in 1,7 s schneller als eine Halbtotale. Danach Lidschlag aufs Auge. |
| Illustrator 3, Wohnzimmer am Abend | Tagbild abgedunkelt plus warmer Lampen-Glow, in S6 nur unscharf hinter den Händen. |
| Illustrator 5, Spielplatz | Rutsche mit Leiter, Bank, ein Baum. Kein Sandkasten, keine Schaukel. Hochformat für den senkrechten Schwenk. |
| Illustrator 6, Esstisch von oben | Holzplatte, Lichtkreis, drei Teller als Kreise mit wenigen Nudel- und Erbsenstrichen, Handy, eine rollende Erbse. Keine Gläser, keine Drehung. |
| Illustrator 7, Laborraum | Nur helle Wand und die Kante des Hochstuhls. Keine Kamera auf Stativ, der Sucher ist die Kamera. |
| Illustrator 9, sieben Übergänge | Bleiben: Blasen-Wipe, Scroll (Verschiebung nach oben), Match-Cut, Flug ins Tablet (Skalierung plus Weißblende), Formblende Rechteck → Handy. Ersetzt: Reißschwenk durch Ranschnitt mit fester Stoppuhr, Tintenblüte durch „Träne wird Punkt“, Lidschlag durch zwei schwarze Lidbögen, die sich schließen und auf dem Auge öffnen. |
| Illustrator 11, Wachsmal-Kinderschrift | Vorhandene Handschrift (`Txt hand`), Buchstaben einzeln aufdecken, jeder leicht verdreht und versetzt, helle Farbe. Keine Textur. |
| Illustrator 13, durchgehende Kamerafahrt S8 | Rückfahrt in die Zweiereinstellung, Push-in, Zoom-Durchblende ins Auge; letztes Bild = Frame-1-Komponente bei lt = 0 (Nacharbeit 6). |
| Illustrator 14, Cover | Standbild aus S7 (Auge mit Handy in der Pupille) plus Titel „Wichtiger als ich.“, keine eigene Zeichnung. |

Ergebnis: Zeichner 4 MUSS-Teile statt 10, Illustrator 8 kleine bis mittlere MUSS-Teile. Die Zeit geht in Haltung, Baby, Hände und Auge.

## Urteil

NACHARBEIT (Planer: Punkte 1 bis 7 ins Storyboard, Cutter: Punkt 8 im Tonbau). Danach kann der Bau ohne neue Abnahme 2 starten, wenn nur diese Punkte geändert wurden.
