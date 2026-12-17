# CI-Vorschlag Illustrator, gilt ab Paket 32

Kanal: Halt deine Fresse. Psychologie. Markenbrett: `video/out/ci_board_illustrator.png` (Komposition `CIBoard`, Datei `video/src/CIBoard.tsx`).

Leitsatz: Jede Farbe, jede Schrift und jede Welt bedeutet genau eine Sache. Der Zuschauer lernt die Sprache nach zwei Videos und spürt sie dann, ohne nachzudenken.

## 1. Farbsystem

Grundfarben
- Nacht #0E0E11 (Hintergrund), Kreide #F5F2EA (Text und Kontur auf Nacht), 17,2:1
- Papier #F3EAD9 (Hintergrund), Tusche #211B16 (Text und Kontur auf Papier), 13,8:1
- Flächen: Haut #F2DFC8, Kleidung neutral #3A3A42 (Nacht) bzw. #B9AE9C (Papier)

Akzente mit fester Bedeutung (nie gemischt, nie dekorativ)

| Bedeutung | auf Nacht | Kontrast | auf Papier | Kontrast |
|---|---|---|---|---|
| DU bist gemeint (Ertappen, Ausrede, DU-Kreis, Reizwort im Hook) | Rot #D0453A | 4,2:1, als Text erst ab 96 px, sonst als Fläche oder Strich | Rot dunkel #B0352B | 5,2:1 |
| Fakt, Zahl, Quelle, Seriensiegel | Gold #D9A84E | 8,9:1 | Gold dunkel #8A5E14 | 4,8:1 |
| Gefühl, Nähe, Stimme (neu) | Rosé #E9A79B | 9,6:1 | Rosé dunkel #A8574D | 4,3:1 |
| Bildschirmlicht | Blau #9EC2FF | nur Licht und Glow, nie Text | | |

Regeln
- Pro Szene genau eine Akzentfarbe sichtbar. Die Zeilenmarke im Sprechtext bestimmt sie: [provokation]/[ertappt]/[spott] = Rot, [fakt]/[staunen] = Gold, Gefühlszeilen = Rosé, [frage] = Kreide mit rotem Schlüsselwort.
- Gold nie als Text auf Papier (1,8:1), immer Gold dunkel.
- Untertitel immer Kreide (bzw. Tusche), nur das aktive Wort in der Rollenfarbe.

Hell/Dunkel-Regel
- Nacht = deine Welt jetzt: Hook, Ausreden, Handy, Fakten, Frage am Ende. Jedes Video beginnt und endet in der Nacht (Wiedererkennung im Feed und im Raster).
- Papier = Erinnerung, Nähe, die anderen Menschen: Kindheit, Eltern, das, was du verpasst. Papier kommt nur, wenn das Gefühl kommt, höchstens zweimal pro Video.
- Der Wechsel ist immer der Papierriss (Signatur D). Dadurch wird der Wechsel selbst zum Gefühlssignal.
- Paket 32 als Beispiel: Hook bis Daumen-Emoji Nacht. Harvard und sechzig Treffen Nacht mit Gold. Papierriss zu Mama und Papa (Küche, Stimme). Zeile „das Einzige, was du noch von ihrer Stimme hast“ zurück in die Nacht, nur Rosé-Wellenform. Frage am Ende Nacht.

## 2. Typografie: sechs feste Textrollen

Größe ist Lautstärke: laut = riesig und fett, leise = klein und dünn in viel Leere. Der Wechsel zwischen den Rollen ist das Mittel, um alle 3 bis 5 Sekunden neu zu binden. Nie zwei Rollen gleichzeitig groß.

| Rolle | Schrift | Größe (1080 breit) | Farbe | Position | Bewegung |
|---|---|---|---|---|---|
| Hook-Schlag | Inter Tight 900, Versalien, Laufweite -4 | 190–230 px | Kreide, Reizwort Rot | Mitte, y 700–1000 | Slam aus 2,2-fach mit Unschärfe, Bild ruckt 12 px, 2 Frames Weißblitz, danach roter Tuschestrich darunter (0,3 s) |
| Deine Ausrede (Zitat des Zuschauers) | Playfair Display Italic 700 | 96–120 px | Kreide in „…“ | oben, y 420–700 | tippt Wort für Wort ein, beim Konter streicht ein roter Tuschestrich durch |
| Fakt / Zahl | Anton 400 (neu) für die Zahl, Inter Tight 900 für das Einheitswort | Zahl 360–620 px, Einheit 90 px, Quelle 26 px | Gold, Einheit Kreide, Quelle gedimmt | Mitte, füllt die Breite | Zählwerk von 0 hoch (0,6 s), dann leiser Einrast-Wackler |
| Gefühlssatz | Inter Tight 300 | 64–72 px | Rosé | tief oder seitlich, viel Leere drumherum | Wort für Wort weich einblenden, 1,5-mal langsamer, kein Wackeln |
| Randnotiz | Caveat 700, -4° | 64–80 px | Kreide bzw. Tusche (bekommt keine eigene Bedeutungsfarbe) | an einem Gegenstand | schreibt sich mit Kritzelpfeil |
| Untertitel | Inter Tight 800 | 54 px, höchstens 2 Zeilen | Kreide, aktives Wort in Rollenfarbe | y 1240–1400 | Wortweise, ohne Sprung |

Neue Schrift: Anton (SIL OFL 1.1) aus github.com/google/fonts (raw.githubusercontent.com ist erreichbar, fonts.gstatic nicht), liegt als `public/fonts/Anton-400.woff2`, Lizenz in `public/fonts/OFL-Anton.txt` und `LIZENZ.txt`. Geladen wird sie bisher nur in `CIBoard.tsx`. Wird der Vorschlag angenommen, kommt `loadFont` für Anton in `theme.ts` und `F.zahl = "'Anton', sans-serif"` dazu. Mehr als vier Schriftfamilien sollen es nicht werden.

## 3. Wiedererkennung: vier Signaturen

- A, der Rote bist du: Die Figur, die den Zuschauer darstellt, trägt immer einen roten Pulli, alle anderen sind neutral. Das ist die Anschlussstelle an das beste Video (Menschenmenge). Pro Szene gibt es genau eine rote Figur.
- B, der rote DU-Kreis: ein handgezogener Rough-Kreis in Rot, der sich in 0,4 s selbst zeichnet, einmal pro Video auf dem Ertappt-Höhepunkt, um die rote Figur oder den ertappenden Gegenstand (Paket 32: der Daumen unter „Hab dich lieb“). Er stammt aus dem besten Video.
- C, der Hook-Schlag: Frame 0 ist schon Bewegung. Das Seriensiegel (Taube, Name, Nummer) gleitet bei y 260 ein, das Hook-Wort slammt, das Bild ruckt, dann zieht der rote Strich darunter. Im ersten Satz jedes Videos ist das gleich.
- D, der Papierriss: Die Nacht reißt mit gezackter Kante auf, darunter liegt das Papier. Er ist der einzige erlaubte Übergang zwischen den Welten.

Titelbild-Schema
- Immer Nacht. Siegel klein bei y 300. In der Mitte (y 600–1150) ein riesiger Gegenstand oder eine Zahl in Anton/Gold, darum der rote DU-Kreis. Unten (y 1250–1600) höchstens fünf Wörter: Zeile 1 Inter Tight 900 Kreide 170–190 px, Zeile 2 Playfair Italic in der Rollenfarbe des Videos.
- Paket 32, Vorschlag: „60“ riesig in Gold mit rotem Kreis, darunter „MAL NOCH.“ und „dann nie wieder.“ in Rosé. Alternative: Sprachnachricht-Blase „4:12“ mit roter 2×-Taste.
- Die gleiche Nacht-Kachel mit rotem Kreis in jeder Reihe des Profilrasters ergibt das Muster, an dem man den Kanal erkennt.

## 4. Strich- und Figurenstil (ein Hausstil)

- Strich: nur Tusche mit Druck (`Ink` aus `Zeichner.tsx`, perfect-freehand), Stärke 9–12 bei s = 1, Boil auf Zweierschritten (wobble 0,6–0,8). Auf Papier in Tusche, in der Nacht in Kreide: gleiche Pfade, nur die Konturfarbe wechselt.
- Flächen: flach, höchstens zwei Tonstufen, keine Verläufe auf Objekten. Schatten als Rough-Schraffur. Licht nur über `Glow` oder Lichtkegel auf das Schlüsselobjekt.
- Figur: `HausFigur` (Probe in `CIBoard.tsx`). Runder Kopf in Hautfarbe, Rumpf als gefüllte Pulliform, Arme und Beine als Tuschestriche, Gesicht aus Punktaugen, Brauen und Mundstrich. Das Gefühl tragen die Brauen (neutral, ertappt, traurig). Kopf etwa ein Fünftel der Höhe, kein Kindchenschema. Ersetzt Stick-`Fig`, `InkFig` und den Baby- und Händestil aus Paket 31. Händenahaufnahmen (POV) gibt es weiter, aber in derselben Strich- und Füllregel.
- Gegenstände (Handy, Sprachnachricht, Teller, WLAN-Router) werden als Tusche plus Flachfüllung gezeichnet. Fluent-3D-Sticker (`Prop3D`) brechen den Stil, deshalb höchstens als Randnotiz-Sticker und höchstens einmal pro Video. App-Zeichen (`Brand`) sind erlaubt, wenn sie flach bleiben.

## Offene Punkte
- Das Siegel heißt noch „PSYCHO-FALLE #n“ (aus `Kit.tsx`). Zu klären ist, ob es zum neuen Kanalnamen passt oder z. B. „HDF #n“ heißen soll. Die Nummer #5 für Paket 32 ist geraten.
- `HausFigur` ist bisher nur eine Probe (stehend, drei Mienen). Für Paket 32 fehlen Sitzen, Handy halten, Umarmen und Eltern-Varianten (älter, Brille, graues Haar).
- Rosé ist neu und noch nicht im Video getestet. Neben Haut und Papier könnte es zu weich wirken, deshalb Rosé nur auf Nacht als Textfarbe einsetzen.
- Die Durchstreichung der Ausrede verdeckt bei 52 px viel vom Text. Im Video kommt sie erst nach dem Lesen und sollte schmaler sein.
