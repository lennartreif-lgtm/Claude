# Wissen des Cutters: Übergänge, Rhythmus, Ton (Stand 23.12.2026)

Pflichtlektüre vor jedem Schnitt. Bausteine: `video/src/components/Uebergaenge.tsx`. Beispiele zum Abschauen: `video/src/uebung/cutter.tsx`, Film dazu `video/out/uebergaenge_probe.mp4`.

## Was in unseren Videos fließt und was nicht (Kontaktbögen vom 23.12.2026)
| Stelle | Urteil |
|---|---|
| Paket 33, 14,6 s: Teppichklopfer wird §, Kamera zieht aus dem § zur Gesetzesseite | Idee stark: das § bleibt auf derselben Stelle, alles andere wechselt. Fehler: in der Mitte ein Knäuel, weil Punkte gemischt wurden |
| Paket 33, 19,7 s: Seite blättert, Stempel 2000 wird zur großen 2000 | Vorbild. Die Zahl trägt über den Schnitt. Das ist die Zahl, an die sich der Nutzer erinnert |
| Paket 33, 29,1 s: schwarzes Bild schrumpft ins Handy-Display | Vorbild. Altes Bild läuft im neuen weiter |
| Paket 34, 1,3 s: Zoom ins Display-Video | fließt |
| Paket 34, 7,3 s: Schwenk entlang der Straße | fließt, Boden und Leiter halten die Bilder zusammen |
| Paket 34, 19,4 s: Zahlenbild wird Punkt | schwach: Bild blendet aus, danach etwa 3 Bilder fast leer, der Blick verliert den Halt |
| Paket 35, 5,3 s: Wurst wird Schwein | Morph gut, aber Mann und Hund blenden nur weg und der Hund steht kurz doppelt |
| Paket 35, 10,0 s: Speiseglocke fällt, Labor wächst darum | Vorbild: Bewegung läuft über den Wechsel, Objekt bleibt stehen |
| Paket 35, 32,4 s: Rotkreis wird Profilbild | Lage stimmt, aber Farbe und Inhalt springen (rot hell zu schwarz). Kreis hätte sich vorher füllen müssen |
| alle Bewegungsunschärfen | CameraMotionBlur färbt das Papier grünlich (239/233/224 wird 238/237/228), das blitzt. Ab jetzt `Weichzug` |

## Regeln, die immer gelten
1. Eine Sache bleibt. Vor jedem Übergang festlegen: Welches Objekt, welche Linie oder welche Stelle sieht der Zuschauer vor und nach dem Wechsel?
2. Blickpunkt halten: Das neue Hauptmotiv beginnt höchstens 100 px neben der Stelle, an der das alte endete. Sonst vorher mit einer Bewegung hinführen.
3. Bewegung läuft weiter: Der Wechsel liegt in der Bewegung, und auch NACH dem Wechsel bewegt sich noch etwas mindestens 4 Frames lang [2].
4. Der Wechsel hat einen Ton oder ein betontes Wort. Ohne Ton fällt ein Schnitt viel stärker auf [2].
5. Nie zwei volle Bilder überblenden. Statt Deckkraft: Maske, Zoom, Versinken, Zurückziehen, Verdecken.
6. Kein leeres Bild. In jedem Zwischenbild ist ein klares Motiv zu sehen.
7. Kein Übergang doppelt im selben Video, Ausnahme ist der Loop. Höchstens zwei schnelle je Video, dazwischen ruhige.
8. Wenn etwas geopfert werden muss, von unten: Raum, Bildfläche, Blickspur, Rhythmus, Geschichte, Gefühl [1]. Ein Übergang, der die Aussage nicht stützt, fliegt raus, auch wenn er schön ist.

## Welcher Übergang wann
| Baustein | Einsetzen, wenn | Frames | Achtung |
|---|---|---|---|
| `FormWird` | zwei Gegenstände denselben Umriss haben (Lenkrad, Tacho, Uhr, Bett). Sagt: das eine IST das andere | 18 | Umriss zuerst (bis 0,6), Kleinteile 0,1 bis 0,2 später. Paare nach Lage wählen, nicht nach Namen |
| `ZoomDurch` | es tiefer geht: in Kopf, Display, Erinnerung. `raus`: Bild entpuppt sich als kleiner Teil | 18 | Öffnung unter 60 px Radius braucht `Weichzug`. Display: `iris={false}` und die Szene vorher mit `InOeffnung` hineinlegen |
| `Vorbeifahrt` | Ort oder Zeit springt und kein Objekt passt (Straße, Krankenhaus) | 16 | Gegenstand muss zur Geschichte gehören. Immer mit `Weichzug`, immer mit Geräusch |
| `Faden` + `Versinken` | ruhiger Wechsel, neue Erklärung beginnt. Boden, Straße oder Kabel wird zur neuen Kontur | 20 | alte Szene ist bei 0,34 weg, erst dann biegen |
| `ZeichenWirdZahl` | die eine Zahl des Videos kommt. Zahl steht auf dem Wortanfang fertig, also 18 Frames vorher starten | 20 | mehr als 3 Ziffern werden in der Mitte unruhig, dann Zählwerk |
| `Umblaettern` | nächster Fall, nächster Beleg, neues Kapitel | 18 | nur auf Papierseiten, höchstens einmal |
| `ObjektBleibt` | gleiche Ausrede an verschiedenen Orten | 18 | gemeinsame Bodenlinie auf gleicher Höhe, Welten ohne das Objekt zeichnen |
| `Tuscheflaeche` | Umkehrung am Höhepunkt | 18 | startet an einem Objekt mit Bedeutung, danach Stille |

Fortschritt immer linear übergeben: `p = (frame - start) / DAUER.x`. Bei 0 und 1 steht exakt die alte beziehungsweise neue Szene. Ein Übergang endet auf dem Wortanfang des Schlüsselworts, nicht davor und nicht danach.

## Kurven als Zahlen (u = 0 bis 1)
- `io` kubisch rein und raus: 4u³, danach 1 - (2 - 2u)³ / 2. Standard für alles, was im Bild beginnt und endet.
- `sanft` quintisch: 6u⁵ - 15u⁴ + 10u³. Lange Fahrten und Pushes über 1 s.
- `aus` 1 - (1 - u)³: etwas kommt an (Fallen, Aufklappen). `ein` u³: etwas verlässt das Bild.
- Zoom logarithmisch: z = z0 · (z1 / z0)^u. Linearer Zoom wirkt am Anfang schnell und am Ende zäh. Schwenk zum Zoomziel in den ersten 60 Prozent.
- Federn: `federWeich(s, 11)` ohne Überschwingen, `federSchwing(s, 9, 18)` für Aufspringen. Kamera nie überschwingen lassen.
- Als Bezier, falls nötig: Standard 0.2, 0, 0, 1; Ankommen 0.05, 0.7, 0.1, 1; Verlassen 0.3, 0, 0.8, 0.15 (Material-Werte aus der Android-Doku [6]).
- Teile staffeln: 2 bis 3 Frames Abstand je Teil, nie alles gleichzeitig.
- Unschärfe erst ab etwa 40 px Bewegung je Frame, `Weichzug` mit 20 Bildern, Verschluss 0,5.

## Morph ohne Knäuel
- Offene Striche über Richtung und Länge mischen (`biege`), nicht Punkt für Punkt. Striche verhalten sich dann wie Draht.
- Kritisch ist die Zuordnung der Punkte: gleiche Startstelle, gleicher Umlaufsinn, gleiche Zahl [5]. Kreise beim selben Winkel beginnen lassen.
- Eine Kurve, die ihre Biegung umkehrt (S wird O), läuft in der Mitte durch eine Gerade. Dann nur den passenden Teil verwandeln, Rest vorher einziehen (`kern`).
- Erst auseinanderrücken, dann verformen, dann dick werden.
- Fette Flächen am Schluss über Abstandsfelder angleichen, das kann sich nie selbst überschneiden.

## Rhythmus
- Alle 3 bis 5 s ein neuer Reiz. Kleine Reize (Blick, Zahl, Rotstift) zählen mit, nicht jeder ist ein Ortswechsel.
- Nach einem schnellen Übergang mindestens 1 s Ruhe, nur langsamer Push 100 auf 106 Prozent.
- Zeichner anderer Studios bauen zuerst Stimme und grobe Skizzenfolge (Animatic) und legen damit die Länge jedes Bilds fest [7]. Bei uns: Stimme, dann Standbilder auf der Zeitleiste, dann erst Bewegung.

## Ton
- J-Schnitt: das Geräusch der neuen Szene setzt 4 bis 6 Frames vor dem Bild ein. L-Schnitt: altes Geräusch läuft 4 bis 8 Frames nach [4]. Die Framezahlen sind unsere Vorgabe, nicht aus der Quelle.
- Geräusch je Übergang: Form biegt sich = Stift auf Papier; Zoom = kurzes Luftziehen; Vorbeifahrt = Reifen auf Asphalt; Umblättern = Papier; Tusche = ein Tropfen, dann Stille.
- Treffergeräusch auf den Frame, in dem das Bild ankommt, nicht auf den Start.
- Höchstens ein Geräusch gleichzeitig, trocken, unter 150 Hz abgesenkt (SYNTHTOPIA liegt darunter). Lautheit -14 LUFS, True Peak unter -1 dBTP (CI.md).

## Typische Fehler
- Dünne Tuschestriche (`Ink`) an geschlossenen oder dicken Formen: spitze Enden, Lücke im Kreis. Dort `Strich`.
- Viele Striche gleichzeitig zurückziehen hinterlässt Krümel. Besser `Versinken`.
- Innere Szene im Zoom endet an ihrem 9:16-Rand und zeigt ein Rechteck im Kreis: `grund` setzen.
- Haarlinie an der Naht zweier Welten: Lage auf ganze Pixel runden, Grundfarbe dahinter.
- Übergang ist nach 70 Prozent sichtbar fertig, der Rest steht: Kurve strecken oder kürzen.
- Export mit JPEG-Bildern ergibt yuvj420p. Für echtes yuv420p: `--image-format=png --color-space=bt709`.

## Prüfliste (jede Antwort muss Ja sein)
1. Kann ich in einem Wort sagen, was über den Übergang hinweg stehen bleibt?
2. Bogen mit 8 Zwischenbildern angesehen, und jedes wäre als Standbild in Ordnung?
3. Liegt der Blickpunkt vor und nach dem Wechsel an derselben Stelle?
4. Bewegt sich nach dem Wechsel noch etwas in dieselbe Richtung?
5. Sind erstes und letztes Bild exakt die ruhenden Szenen, ohne Sprung?
6. Dauert er 16 bis 20 Frames und endet auf dem Schlüsselwort?
7. Ist der Papierton während der Unschärfe unverändert?
8. Kein Übergang doppelt, höchstens zwei schnelle?
9. Hat er ein passendes, einzelnes Geräusch?
10. Würde die Aussage ohne ihn schwächer?

## Quellen
Alle nur als Suchauszug gelesen, nicht im Volltext. schoolofmotion.com, studiobinder.com und nngroup.com waren am 23.12.2026 trotz Freigabe nicht abrufbar. Fremde Videos wurden nicht angesehen.
1. Murch, Regel der Sechs (51, 23, 10, 7, 5, 4 Prozent): https://studiobinder.com/blog/walter-murch-rule-of-six
2. Schnittblindheit: etwa ein Viertel der Schnitte innerhalb einer Szene bleibt unbemerkt, ein Drittel bei einsetzender Bewegung, Smith und Henderson 2008: https://doi.org/10.16910/jemr.2.2.6. Bewegung nach dem Schnitt und Ton sind entscheidend, Smith und Martin-Portugues Santacreu 2017: https://core.ac.uk/display/42135575
3. Aufmerksamkeit über den Schnitt führen, Smith 2012: https://ualresearchonline.arts.ac.uk/id/eprint/21187/. Formschnitt in der Animation: https://www.schoolofmotion.com/blog/match-cuts
4. J- und L-Schnitt: https://www.adobe.com/creativecloud/video/discover/j-cut-and-l-cut
5. Punktzuordnung beim Morph: https://reanimate.readthedocs.io/en/latest/morphology/. Verzerrung bei linearem Mischen, Alexa u. a.: https://www.tau.ac.il/~levin/arap.pdf. Zoomen und Schwenken, van Wijk und Nuij: https://d3js.org/d3-interpolate/zoom
6. Material-Bewegungswerte: https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md
7. Macherberichte: Kurzgesagt https://kurzgesagt.org/youtube/, TED-Ed (Stimme und Skizzenfolge zuerst) https://steff-lee.squarespace.com/news/2014/06/making-of-the-silk-road-animation.html, Vox (Bild zuerst) https://www.filmindependent.org/blog/explainer-an-interview-with-vox-pop-video-essayist-estelle-caswell/
