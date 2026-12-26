# CI 2.0 "Tusche auf Papier" (gilt ab Paket 33, ersetzt CI_v1.md)

Anlass, Nutzer am 18.12.2026: zu viele Farben und Reize, der erste Eindruck wirkt wie ein Hobby. Ziel: ruhig, klar, hochwertig. Jedes Bild muss als Standbild wie eine Illustration aus einem guten Magazin aussehen.

## Stil
Schwarze Tusche auf warmem Papier. Gleichmäßige Linie (6 px Figuren, 4 px Details), flache Flächen, keine Schatten, keine Verläufe. Figuren sind Linienzeichnungen mit Papierfüllung, Haut ohne eigene Farbe. Apps und Bildschirme sehen echt aus (Nutzer, 19.12.2026): echte App-Zeichen aus simple-icons (Baustein Brand in src/components/Zeichner.tsx) und App-Oberflächen in ihren echten Farben (WhatsApp, TikTok, Instagram). Markenfarben gibt es nur innerhalb eines Bildschirms oder App-Zeichens, nie im übrigen Bild. Eine feste, leichte Papierstruktur liegt über allem (Deckkraft 6 %), sie bewegt sich nicht.

## Farben (vier, keine weiteren)
| Name | Hex | Einsatz |
|---|---|---|
| Papier | #F3EEE4 | Grund jeder Szene |
| Tusche | #1B1916 | Linien, Text, Zahl |
| Grau | #8E877C | Nebensachen, Apps, kommende Untertitelwörter |
| Rot | #C8372D | nur "du bist gemeint": Rotstift, Pullover der Hausfigur, ein einziges Wort oder Objekt je Szene |

Rot nimmt nie mehr als 10 % der Bildfläche ein. Höhepunkt: Umkehrung (Tuschegrund, Papierlinien), einmal je Video, höchstens 3 s.

## Schrift
Nur Inter Tight. Hook und Schlüsselwort 800, Untertitel 600, Quelle 400. Die eine Zahl des Videos in Inter Tight 800, 300 px oder größer, in Tusche. Keine zweite Schriftart, keine Umrisse, keine Schatten, kein Halo.
Ausnahme Schnittstil "Wortbild" (Wunsch des Nutzers, 26.12.2026, ab Paket 44, Test 3): Reizwörter in Playfair Display kursiv 700, der Satz in Inter Tight 800, kein Untertitelbalken. Dafür steht jedes gesprochene Wort im Bild (src/components/Wortbild.tsx), x 100 bis 880.
- Ruhige Figuren ab der zweiten Fassung von Paket 44 (26.12.2026, Wunsch des Nutzers): `ruhig: true` in der Rolle (`Figuren2D.tsx`) schaltet Dauer-Schwanken, Haarwackeln und Atmen fast ganz ab. `<Edel.Provider value>` gibt Gesicht und Hals einen zweiten Ton. Je Satz eine Geste, danach steht die Pose, und die Welt um die Figur wechselt.

## Bild
Ein Blickpunkt je Bild. Mindestens 40 % Leerraum. Höchstens drei Elemente gleichzeitig (Figur, Objekt, Text). Untertitel fest bei y 1250 bis 1420, x 100 bis 880, Tusche auf Papier, höchstens zwei Zeilen, das gesprochene Wort in Tusche, die kommenden in Grau. Bildtext außerhalb der Untertitelzone höchstens drei Wörter.

## Bewegung
Weiche Kurven (Ease in out, 0,4 bis 0,6 s). Je Szene höchstens eine Kamerabewegung, ein langsamer Push von 100 auf 106 %. Schnitt alle 3 bis 5 s als harter Schnitt auf das Wort oder als Formschnitt (Match Cut). Kamera wie ein Profistudio (Nutzer, 19.12.2026): Zoom-Übergänge (in ein Detail hineinfahren, im nächsten Bild aus einem Detail herausfahren), Formschnitte, gleitende Kamerafahrten, alles mit weichen Federkurven. Bewegungsunschärfe nur während schneller Zoom- und Wischbewegungen (@remotion/motion-blur), nie auf stehenden Bildern. Gestrichen bleiben: Glühen, Lichtlecks, Farbversatz, Wackeln, Partikel, Überblendungen zweier voller Bilder.

## Ton
Musik legt der Nutzer in TikTok darunter: "SYNTHTOPIA" von YOUNG TEKI (ab 18.12.2026), keine eigene Musik im Video. Stimme vorn, wenige trockene Geräusche (Stift, Papier, Tippen), höchstens eines gleichzeitig. Stille am Höhepunkt. Lautheit -14 LUFS, True Peak unter -1 dBTP.

## Die ersten zehn Sekunden
| Zeit | Inhalt |
|---|---|
| 0,0 bis 1,0 s | Frame 1 zeigt schon das Motiv: ein großes Objekt oder eine Figur in Bewegung, mittig. Hook-Satz Wort für Wort. Rotstift streicht "Fresse" (Signatur). |
| 1 bis 3 s | Der harte Satz. Das Bild widerspricht der Ausrede sichtbar. |
| 3 bis 6 s | Versprechen mit konkreter Zahl oder offenem Rätsel, die Zahl steht groß im Bild. |
| 6 bis 10 s | Erster Ertappt-Moment, ein Alltagsbild, das jeder kennt. |
Kein Logo, kein Titel, kein Intro. Serienzeichen "PSYCHO-FALLE #n" nur auf dem Cover.

## Was der Zuschauer wirklich sieht (TikTok-Ansicht, gemessen 18.12.2026)
Gemessen an Screenshots des Nutzers vom iPhone, in Video-Pixeln (1080 x 1920):
| Bereich | Verdeckt durch | Regel |
|---|---|---|
| links und rechts je ca. 50 px | Beschnitt, weil das Handy schmaler als 9:16 ist | nichts Wichtiges außerhalb x 60 bis 1020 |
| y 0 bis 260 | Statusleiste, Suchfeld | kein Text, kein Gesicht |
| x ab 900, y 950 bis 1900 | Profilbild, Herz, Kommentare, Merken, Teilen, Sound | keine Wörter, keine Hände mit Aktion |
| y 1640 bis 1920 | Name, Beschreibung, Hashtags, Sound, Fortschrittsbalken | kein Text, nur ruhiger Grund |
Sichere Zone für Text und Blickpunkt: x 100 bis 880, y 260 bis 1640.

## Profilraster und Cover
Das Profil zeigt jedes Video als Kachel im Format 3:4, mittig beschnitten: sichtbar ist y 243 bis 1677. Fehlt ein Cover, zeigt die Kachel Frame 1, und das sah bei Paket 31 und 32 unruhig und anders als der Rest aus. Darum: Cover immer als eigenes Bild. Entscheidung des Nutzers am 18.12.2026: Variante B "Papier". Papiergrund #F3EEE4, Überschrift in Tusche, Inter Tight 800, ein Schlüsselwort in Rot mit Rotstift-Strich darunter, darunter eine kleine Strichzeichnung in Tusche (1,6 px bei Kachelgröße, also etwa 11 px im Cover), oben klein "PSYCHO-FALLE #n" in Grau. Höchstens vier Wörter, mindestens 150 px, alles innerhalb y 300 bis 1600 und x 100 bis 980. Vorlage: Profilmuster B vom 18.12.2026. Abgelehnt: dunkle Cover, durchgestrichene Ausrede, Hausfigur, Befund, Linie, Geschwärzt, Rorschach, Zahl, Beipackzettel, Gesichter mit Rotstift über dem Mund.

## Wiedererkennung
Papier und Tusche, der Rotstift, die Hausfigur im roten Pullover, die Umkehrung am Höhepunkt, der Rotkreis um die Antwortlücke am Ende. Diese fünf bleiben in jedem Video gleich, alles andere wechselt.

## Stilentscheidung des Illustrators
Vor jedem Video baut der Illustrator ein Stilblatt mit drei Standbildern (Sekunde 0, Höhepunkt, Ende) und prüft es gegen dieses Dokument. Erst nach Freigabe durch den Regisseur wird gebaut.

## Prüfung (Regisseur, jedes Standbild)
Erkennt man in 0,5 s, worum es geht? Höchstens vier Farben? Ein Blickpunkt? 40 % Leerraum? Text in Daumennagelgröße lesbar? Ein Effekt, der nicht im Abschnitt Bewegung steht, ist ein Fehler.

Grundlage: Recherche 18.12.2026, unter anderem GitLab Motion Guidelines (entsättigte Markenfarben, zurückhaltende Bewegung), Codrops über 1820 Productions (Schwarz-Weiß-System, damit Form und Bewegung tragen), Opus Clip und CapCut zu den ersten drei Sekunden (keine Intros, Bildbruch und konkrete Zahl am Anfang).
