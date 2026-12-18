# CI "Halt deine Fresse. Psychologie", verbindlich ab Paket 32

Entschieden vom Regisseur am 17.12.2026 aus den Vorschlägen von Illustrator und Planer. Was hier nicht steht, ist nicht Teil der CI.
Format 1080 x 1920, 30 fps, Länge 30 bis 40 s. Sekundenangaben gelten für 36 s und werden anteilig gestreckt.

## 1. Farben

Zwei Welten
- Tag (Grundwelt): Papier #F3EAD9, Text und Kontur Tusche #211B16. Hell, der Leitgegenstand in voller Farbe. Frame 1, Ertappt, Beleg, Frage und Loop spielen hier.
- Nacht: #0E0E11, Text und Kontur Kreide #F5F2EA. Nur für Szenen, die wirklich nachts spielen (Bett, Handy im Dunkeln), höchstens 2 Szenen, nie Frame 1, nie der letzte Frame.
- Flächen: Haut #F2DFC8, Kleidung neutral #B9AE9C (Tag) bzw. #3A3A42 (Nacht).

Akzente, jede Farbe bedeutet genau eine Sache, nie dekorativ

| Bedeutung | auf Nacht | auf Tag | Erlaubt für |
|---|---|---|---|
| DU bist gemeint | Rot #D0453A | Rot #B0352B | nur Rotstift (Strich, Kreis) und Pulli bzw. Ärmel des Zuschauers. Nie als Text. |
| Fakt, Zahl | Gold #D9A84E | Gold dunkel #8A5E14 | Zahl, aktives Untertitelwort, Quelle, Siegel-Nummer |
| Gefühl, Nähe | Rosé #E9A79B | Rosé #A8574D, nur als Fläche oder Glow | Gefühlssatz im Höhepunkt, warmer Glow des Leitgegenstands, aktives Wort in Gefühlszeilen |
| Bildschirmlicht | Blau #9EC2FF | Blau #9EC2FF | nur Licht und Glow, nie Text |

- Pro Szene höchstens eine Akzentfarbe neben dem Rot des Zuschauers.
- Rot echter App-Oberflächen (Badges, Herzen, Aufnahme-Punkt) wird zu Tusche bzw. Kreide entfärbt.
- Gold hell nie als Text auf Papier (1,8:1).

## 2. Schriften und Textrollen

Vier Familien, nicht mehr: Inter Tight, Playfair Display Italic 700, Caveat 700, Anton 400 (neu, `public/fonts/Anton-400.woff2`, in `theme.ts` als `F.zahl` laden).

| Rolle | Schrift | Größe | Farbe | Position | Bewegung |
|---|---|---|---|---|---|
| Ausrede (Zitat) | Playfair Italic 700 in „…“ | 96 bis 120 px, max 2 Zeilen | Tusche bzw. Kreide | oben, y 220 bis 480 | steht ab Frame 0, wird bei Signatur 1 durchgestrichen. Nur Hook und Loop. |
| Schlag | Inter Tight 900, Versalien, Laufweite -4 % | 120 bis 200 px, 1 bis 2 Wörter | Tusche bzw. Kreide | Mitte, y 700 bis 1100 | Slam aus 2,2-fach in 6 Frames, Bild ruckt 12 px |
| Zahl | Anton 400, Einheit Inter Tight 900 90 px, Quelle Inter Tight 500 26 px bei 60 % | 360 bis 620 px | Gold | Mitte, füllt die Breite | Zählwerk 0,6 s, dann Einrast-Wackler |
| Gefühlssatz | Inter Tight 300 | 64 bis 72 px | Rosé auf Nacht bzw. entsättigtem Bild | an der Untertitel-Stelle, ersetzt dort den Untertitel | Wort für Wort, 1,5-mal langsamer, kein Wackeln. Nur im Höhepunkt. |
| Randnotiz | Caveat 700, -4° | 56 bis 80 px | Tusche bzw. Kreide | am Gegenstand, mit Kritzelpfeil | schreibt sich |
| Untertitel | Inter Tight 800 | 54 px, max 2 Zeilen | Tusche auf Tag, Kreide auf Nacht, weicher Gegenhalo | fest y 1250 bis 1420, Box x 90 bis 900 | wortweise ohne Sprung; aktives Wort Gold (Gefühlszeilen Rosé), nie Rot |

Sichere Zonen (TikTok-Oberfläche)
- Nichts Wichtiges über y 200 (Reiter oben) und unter y 1450 außer dem Untertitel (Beschreibung, Name, Musik).
- Zwischen y 700 und 1650 nichts Wichtiges rechts von x 900 (Knöpfe).

Text-Rhythmus
- Alle 3 bis 5 s ein neuer Texteinsatz, nie zwei in derselben Sekunde, jeder steht mindestens 1,2 s (0,3 s pro Wort plus 0,5 s).
- Größen-Leiter: S 40 bis 80 px, M 100 bis 200 px, XL über 300 px. XL höchstens 2-mal pro Video, nie zwei XL hintereinander. Nie zwei Rollen gleichzeitig in M oder XL.
- Zwei aufeinanderfolgende Bildtexte unterscheiden sich in Rolle oder Position.
- Text erscheint mit dem gesprochenen Wort, nie vorher. Höchstens 5 Wörter Bildtext pro Szene. Zeilen, die als Bildtext stehen, kommen in NO_CAP.

## 3. Signaturen (vier, in jedem Video gleich)

1. Rotstift-Strich, 0,8 bis 1,4 s, auf dem Wort „Fresse“: ein roter Tuschestrich zieht in 0,3 s von links nach rechts durch die Ausrede oben, immer derselbe Kratzer-Ton, Bild ruckt 12 px. Danach sofort der erste Schnitt.
2. Der Rote bist du, das ganze Video: Die Figur des Zuschauers trägt immer den roten Pulli, in der Ich-Sicht sind die Ärmel an den Händen rot. Pro Bild genau eine rote Figur.
3. Die Stille, im Höhepunkt (ca. 25,0 bis 29,5 s): Bild entsättigt auf 15 bis 20 %, Helligkeit ca. 35 %, Vignette, nur der Leitgegenstand bleibt warm (Rosé-Glow). Kamera steht, alle Geräusche aus, nur die Stimme. Der Untertitel wird zum Gefühlssatz.
4. Rotstift-Kreis, ca. 6 s vor Ende: In der Ich-Sicht kreist der Rotstift in 0,4 s die Lücke ein, in die der Zuschauer seine Zahl schreibt. Danach schwebt der Stift zur Zitat-Stelle oben, wo er in Frame 1 ansetzt. Der Stift ist der Loop.

Serienname: Siegel „PSYCHO-FALLE #n“ bleibt, die Taube fliegt raus. Statt der Taube steht links ein kurzer roter Rotstift-Strich. Das Siegel steht nur auf dem Titelbild, nicht im Video. Paket 32 ist #5.

## 4. Dramaturgie-Schablone (36 s)

| Sekunde | Phase | Was passiert |
|---|---|---|
| 0,0 bis 1,4 | Stich | Frame 1 hell, Leitgegenstand groß und schon in Bewegung, Ausrede oben. Signatur 1. Erster Schnitt spätestens bei 1,4 s. |
| 1,4 bis 4,0 | Konter | Ausrede gegen Wahrheit in einem Bild, keine Erklärung |
| 4,0 bis 5,5 | Offene Schleife | Ein Platzhalter-Gegenstand setzt sich in eine Bildecke und bleibt bis zur Auflösung |
| 5,5 bis 12,0 | Ertappt x3 als Treppe | Ich-Sicht, jede Stufe näher (halbnah, nah, ganz nah) und ernster (witzig, peinlich, tut weh) |
| 11 bis 13 | Schwelle | Größter Weltwechsel, immer als Anschlussschnitt aus dem Leitgegenstand |
| 12,0 bis 19,0 | Beleg | Studie als Experiment ohne Ton verständlich: Menschen, sichtbare Zeit, gezeigtes Ergebnis |
| 19,0 bis 25,0 | Rechnung | Die Schleife wird eingelöst, eine Zahl baut sich auf, letzter Kamera-Schlag |
| 25,0 bis 29,5 | Höhepunkt | Signatur 3, Rückgriff auf das Bild von Frame 1 |
| 29,5 bis 33,5 | Frage | Ich-Sicht, Farbe zurück, Signatur 4, Frage mit Zahl als Antwort |
| 33,5 bis Ende | Loop | Letzter Satz führt in den ersten, letzter Frame gleich Frame 1 |

Feste Eckpunkte: 8 bis 9 Szenen, mindestens 3 Anschlussschnitte (einer ist die Schwelle), höchstens 3 Kamera-Schläge zwischen 0,8 s und der Rechnung, danach keiner. Ein stilles Bild genau einmal, im Höhepunkt.

## 5. Emotions-Kurve

| Phase | Gefühl | Licht und Farbe | Tempo | Geräusche (Musik legt der Nutzer) |
|---|---|---|---|---|
| Stich, Konter 0 bis 5 s | Trotz, „hä?“ | Tag, voll gesättigt | Schnitt bei 1,2 bis 1,4 s, ein Schlag | Stift-Kratzer, Wisch |
| Ertappt 5 bis 12 s | Lachen, Scham, Stich | hell, warm, Bildschirme blau | ca. 2,5 s pro Bild, Kamera kommt näher | Alltagsgeräusche, komisch überzeichnet |
| Schwelle, Beleg 12 bis 19 s | Neugier | hell, weit, etwas kühler | 3 bis 4 s pro Bild, lange Fahrt | leiser Raumton, Ticken |
| Rechnung 19 bis 25 s | Erschrecken | kippt Richtung Abend, Zahl Gold | Zählwerk-Takt | Ticken, letzter Schlag |
| Höhepunkt 25 bis 29,5 s | Schmerz, Nähe | Signatur 3 | Stillstand | alles aus, nur Stimme |
| Frage 29,5 bis 33,5 s | handeln wollen | Farbe kehrt zurück | ruhig, ein Strich | ein Stift-Kratzer |
| Loop | „nochmal“ | wie Frame 1 | wie Frame 1 | wie Frame 1 |

## 6. Bindungs-Kniffe (die acht festen)

1. Leitgegenstand: Ein Ding trägt das Video (Frame 1, Ertappt, Schwelle, Höhepunkt, Loop).
2. Sichtbare offene Schleife: Das Versprechen steht als Gegenstand im Bild, bis es eingelöst wird.
3. Ich-Sicht: Jeder Du-Satz aus den Augen des Zuschauers, mit roten Ärmeln.
4. Ertappt-Treppe: erst lachen, dann schämen, dann tut es weh. Nie schimpfen.
5. Wörtlich zuerst: Jedes Bild zeigt zuerst genau, was der Satz sagt. Eine Metapher nur aus einem schon gezeigten Gegenstand.
6. Schwellen-Anschluss bei 11 bis 13 s: größter Bildwechsel, aus einem bekannten Gegenstand heraus.
7. Zahl, die sich aufbaut: Der Kopf rechnet mit und will das Ergebnis sehen.
8. Mikro-Überraschung alle 3 bis 5 s: Ein Gegenstand reagiert anders als erwartet oder das Bild hält 0,5 bis 1 s zurück und löst mit dem Wort auf.

## 7. Titelbild

- Immer Nacht #0E0E11, damit das Profilraster einheitlich ist.
- Siegel „PSYCHO-FALLE #n“ (Inter Tight 900 Kreide, #n in Playfair Italic Gold, roter Strich links) bei y 300.
- Mitte y 600 bis 1150: Leitgegenstand oder die Zahl (Anton, Gold), darum der rote Rotstift-Kreis.
- Unten y 1250 bis 1550: höchstens 5 Wörter. Zeile 1 Inter Tight 900 Kreide 170 bis 190 px, Zeile 2 Playfair Italic Gold oder Rosé.
- Alles Wichtige zwischen y 240 und 1680 (Ausschnitt im Raster).

## 8. Hausstil

- Strich: nur `Ink` (perfect-freehand) aus `Zeichner.tsx`, Stärke 9 bis 12 bei s = 1, Boil auf Zweierschritten, wobble 0,6 bis 0,8. Auf Tag in Tusche, auf Nacht in Kreide.
- Flächen flach, höchstens zwei Tonstufen, keine Verläufe auf Objekten. Schatten als Rough-Schraffur. Licht nur über `Glow` oder Lichtkegel auf dem Schlüsselobjekt.
- Figuren nur als `HausFigur`: runder Kopf in Haut, Kopf ca. ein Fünftel der Höhe, Pulli als Fläche, Arme und Beine als Tuschestrich, Punktaugen, das Gefühl tragen die Brauen. Kein Kindchenschema, keine Strichmännchen (`Fig`, `InkFig`).
- Hände in der Ich-Sicht in derselben Strich- und Füllregel, Ärmel rot.
- Gegenstände als Tusche plus Flachfüllung. App-Zeichen (`Brand`) flach erlaubt. `Prop3D` höchstens einmal pro Video als Randnotiz-Sticker.

## 9. Verbote

- Dunkler oder textlastiger Frame 1, Zitat auf leerem Grund, Abblende ins Schwarz am Ende.
- Rot für irgendetwas anderes als Rotstift und Zuschauer-Pulli, Rot als Text.
- Schimpfen in der Mitte. Provokation nur im Hook und im Loop.
- Bilder, über die man nachdenken muss, zweite Welt ohne Anschluss, Bruch bei 11 bis 13 s.
- Studie als Vortrag: Institutsname groß, Diagramme zum Lesen, Quelle größer als 30 px.
- Mehr als drei Ertappt-Momente, mehr als eine Zahl pro Video.
- Kamera-Schlag im Höhepunkt oder danach.
- Standbild länger als 1 s außerhalb des Höhepunkts.
- Text überall mittig und gleich groß, Schriftwechsel ohne Rolle, eine fünfte Schriftfamilie.
- Bildtext außerhalb der sicheren Zonen, Untertitel an anderer Stelle als y 1250 bis 1420.
- Taube, Papierriss als Übergang, Siegel im Video.
- Fragen, die man nicht mit einer Zahl beantworten kann.

## Ergänzungen aus Abnahme 2, Paket 32

- Die Quellenzeile zählt nicht zu den höchstens fünf Bildtext-Wörtern pro Szene. Sie steht ohne Jahreszahl, damit keine zweite Zahl entsteht.
- App-Beschriftungen wie „4:00“, „2x“, „1x“ zählen nicht als Zahl im Sinne der einen Anton-Zahl. Sie stehen in Tusche, nie in Gold, mindestens 60 px.

## Ergänzungen aus Abnahme 3, Paket 32

- Gefühlssatz in Inter Tight 300 oder 400; liegt er auf hellem Glow, dann 400.
- Ein Glow reicht nie in die Untertitelzone (y 1250 bis 1420).
- Die Stille kommt nie als Überblendung zweier voller Bilder, sondern als Abfolge: altes Bild raus, dann neues rein.
