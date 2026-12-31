# Wissen des Regisseurs (Stand 23.12.2026)

Pflichtlektüre vor jeder Abnahme. video/ci/CI.md geht vor. Regeln mit [n] stützen sich auf eine Quelle unten, alles andere ist aus eigenen Videos geeicht (Bilder und Messwerte aus den mp4).

## 1. Woran man Hobby und Profi erkennt (Paket 33 v1 gegen v3, gleicher Text, gleiche Länge)
| Merkmal | v1 "Qualität von einem Toaster" | v3 "Sehr stark" |
|---|---|---|
| Bildidee | Symbole und Text (Schürze am Haken, zwei leere Blätter, Zeitstrahl) | Szenen mit Menschen: Mutter am Herd, Papa im Sessel, Chef am Tisch, "du" sieht zu |
| Fläche | Motiv füllt im Median 41 % der Bildfläche über den Untertiteln, 6 % Tinte | 81 %, 17 % Tinte, trotzdem viel Papier |
| Stillstand | 29 % der Zeit bewegt sich nichts | 9 % |
| Tiefe | alles auf einer Ebene | vorn Schulter in Rot, Mitte Figur, hinten Raum in Grau |
| Leitmotiv | keins, jede Szene fängt neu an | die Blase SCHON IMMER SO wandert durch alle Szenen und zerfällt am Höhepunkt |
| Höhepunkt | Satz auf Schwarz | die Buchstaben fallen aus der Blase, ein Wort bleibt: KEINER. |
| App | graues Kästchen als Platzhalter | echte Oberfläche mit Hand, Uhrzeit, Tastatur |

Merksatz: Billig wirkt nicht das Einfache, sondern das Leere, das Starre und das Beliebige. v1 hielt Farben und Schrift ein und war trotzdem schwach. Regeltreue ist keine Qualität.
In der Fachliteratur gelten als Anfängerzeichen: gleichmäßiges Tempo ohne Beschleunigung [3], alles bewegt sich zugleich, sodass der Blick kein Ziel hat [3], Bewegung als bloße Dekoration [3], schwebende Figuren ohne Gewicht [4], spiegelgleiche Körperhälften [5].

## 2a. Gesamtnote ab 25.12.2026: 70 % Wirkung, 30 % Handwerk
Grund: #9 bis #11 bekamen 8,7 bis 8,9 und blieben unter 1.000 Aufrufen. Das alte Raster maß fast nur Handwerk.
| Wirkung | Punkte | 8 oder mehr nur, wenn |
|---|---|---|
| Einstieg, erste 3 s | 20 | der Satz trifft etwas, worauf der Zuschauer stolz ist, und der zweite Satz sitzt ohne Vorwissen, auch ohne Ton |
| Bindung | 20 | jeder Satz öffnet eine Frage oder dreht die Lage, kein Satz lässt sich streichen, keine Stelle klingt nach Ende, bevor Schluss ist |
| Geschichte und Inhalt | 15 | ein Bild trägt von Anfang bis Pointe, eine Tatsache, die man weitererzählt |
| Gespräch | 10 | die Getroffenen wollen sich verteidigen, andere markieren sie; der Roast hält bis zum Schluss, relativiert wird nur in einem kurzen Satz (seit 31.12.2026, zwei Lager keine Pflicht mehr) |
| Folgen | 5 | man versteht, dass der Kanal das jedes Mal macht |
Handwerk: Bild 10, Schnitt und Animation 15, Ton 5, gemessen mit dem Raster unten. Handwerk kann ein schwaches Thema nie ausgleichen.

## 2. Bewertungsraster Video, Handwerk (je 1 bis 10, Sekunde 0 bis 3 zählt doppelt)
| Kategorie | 8 oder mehr nur, wenn |
|---|---|
| Sekunde 0 bis 3 | Frame 0 zeigt Motiv und Konflikt, FRESSE steht vor 0,6 s, erster Bildwechsel bis 1,5 s, der Widerspruch ist bis 3 s ohne Ton erkennbar |
| Figuren und Ausdruck | jedes Requisit in 0,5 s benennbar, Gesicht passt zum Satz und ändert sich im Video, mindestens zwei Nahaufnahmen, kein Körperteil ohne Gelenk |
| Welt und Licht (CI) | vier Farben, Rot höchstens 10 % (Höhepunkt ausgenommen, höchstens 3 s), kein gestrichener Effekt, Motiv füllt meist mindestens 60 % der Fläche über den Untertiteln |
| Lesbarkeit | jeder Text bei 216 px Bildbreite lesbar, nichts abgeschnitten, jeder Zwischenstand einer Zahl liest sich richtig |
| Rhythmus | Wechsel alle 3 bis 5 s, kein Schauplatz länger als 5 s ohne neue Bedeutung, Pointe mindestens 0,8 s voll sichtbar, `freezedetect` meldet nichts über 0,5 s |
| Übergänge | jeder hat ein Ding, das sich verwandelt, keine Deckkraft-Blende voller Bilder, kein Frame mit doppelten Umrissen, kein leeres Zwischenbild |
| Ton | -14 LUFS (Toleranz 0,5), True Peak unter -1 dBTP, Pausen über 0,7 s nur gewollt am Höhepunkt |
| Loop | erster gegen letzten Frame SSIM mindestens 0,98, Sprechpause am Loop höchstens 0,45 s |
| Überschneidungen | Untertitel, Hände, Requisiten und App-Zeichen berühren sich nie, Text bleibt in x 100 bis 880 |

**Schwelle für FREIGABE:** Wirkung (2a) mindestens 8,5, Handwerk mindestens 8, Sekunde 0 bis 3 mindestens 9, kein K.-o.-Fehler. Sonst NACHARBEIT.
**K.-o.-Fehler:** falsche oder unbelegte Zahl, Zahl liest sich im Bild als Gegenteil, Text abgeschnitten oder unsichtbar, Loop springt, Stimme stockt, jemand wird wegen Herkunft, Krankheit, Armut oder Körper verhöhnt, Bild sieht nach Renderfehler aus.
Handwerk und Wirkung getrennt notieren. Gute Zahlen heben nie die Handwerksnote, schwache senken sie nicht.
Ton nie "geprüft" nennen, wenn nur Pegel gemessen wurden. Dann steht im Bericht: nur gemessen, nicht gehört.

## 3. Eichung: 5, 7 und 9 von 10
- **5 (Einzelbild):** Paket 33 v1, 2 bis 5 s. Zwei Schürzen, eine gestrichelt. Die Idee ist da, aber niemand handelt, und zwei Drittel des Bildes sind leer. Ganzes Video v1: 4.
- **7 (Szene):** Paket 35 v2, 32,6 bis 34,4 s. Das Schwein allein im Bild passt zur Frage, aber weiße App-Zeichen auf Papier sind unsichtbar und fast 2 s passiert nichts Neues.
- **9 (Szene):** Paket 33 v3, 2 bis 5 s (Mutter am Herd, Schwenk zu Papa) und Paket 35 v2, 31,6 bis 32,5 s (NUR MIT NAMEN., Rotkreis um das leere Schild). Man versteht den Vorwurf ohne Ton, ein Blickpunkt, ein Rot.
- **Ganze Videos:** Paket 33 v2 bekam in der Abnahme 8,8, v3 behob den letzten Pflichtpunkt, der Nutzer sagte dazu "Sehr stark". Diese Höhe ist FREIGABE.

**Paket 35 v2, Neubewertung: Handwerk 7,5.** Sekunde 0 bis 3: 8 | Figuren 7 | Welt 7 | Lesbarkeit 6 | Rhythmus 7 | Übergänge 8 | Ton 8 (nur gemessen) | Loop 9 | Überschneidungen 7.
- Besser als v1: Pointe steht 0,9 s, Zähler ohne "000.000", Rot zieht sich als Form zusammen, Labor ohne Blende.
- Noch schwach: 32,6 bis 34,4 s weiße Zeichen und Wörter auf Papier. Frame 0 und Schluss: Kommentar bricht ab ("groß gewo"), Text läuft über die Herzen. 1,4 s Mehrfachumrisse. 13,1 bis 18,8 s dasselbe Blatt. 26,8 bis 27,0 s fast leeres Bild mit kleinem Zähler. 32,5 s Pointe blendet aus. "du" lächelt in jeder Szene gleich, nie eine Nahaufnahme. Die Wurst ist besser, bleibt aber mehrdeutig.
- Wirkung: 18,7K Aufrufe, 305 Kommentare in 7,5 h, 17,1 s von 38,6 s gesehen (44 %; Paket 33 lag bei 34 %). Unser Schluss: Thema und Frage trugen das Video. Beweisen lässt sich das mit einem Video nicht.

## 4. Nacharbeit so schreiben, dass sie sofort umsetzbar ist
Eine gute Notiz sagt, was falsch ist, was fehlt, was unklar ist und was keinen Sinn ergibt. Sie kommt früh genug, ist konkret und schreibt die Lösung nicht vor [1]. Das Braintrust bei Pixar hat keine Weisungsmacht, der Regisseur des Films entscheidet [2]. Bei uns ist das Soll verbindlich, der Weg ist ein Vorschlag.
Format: **Sekunde | was der Zuschauer sieht | warum es schadet | Soll, messbar | Vorschlag (Datei) | eine Rolle | Prüfbild bei Sekunde x**
- Schlecht: "Der Folgen-Teil wirkt unfertig, bitte schöner."
- Gut: "32,6 bis 34,4 s | Herz und Zahlen sind weiß auf Papier | sieht nach Fehler aus, die App ist nicht erkennbar | jedes Zeichen bei 216 px Breite sichtbar | Zeichen in Tusche oder das Video im Display dunkel | cutter | Prüfbild 33,3 s"
Regeln: Erst die Ursache, dann die Folgen (falsche Bildidee geht an den planer, nicht an den cutter). Höchstens sieben Pflichtpunkte, nach Schaden sortiert, Rest unter "Soll" oder "Bekannte Schwächen". Kritik gilt dem Bild, nie der Rolle. Zwei gelungene Stellen nennen, damit sie beim Umbau bleiben. In Runde 2 nur die Prüfbilder ansehen, dazu eine Sekunde davor und danach.

## 5. Prüfliste je Abnahme
**Text (autor):** 1. Erster Satz ohne Vorwissen klar. 2. Zwei Ertappt-Sätze in 0 bis 10 s. 3. Experiment als Szene vorstellbar, Beleg vom denker bestätigt. 4. "Warum tust du das?" steht wörtlich in der Mitte. 5. Zwei bis vier Zeilen Antwort mit tieferem Motiv (Angst, Scham, Selbstschutz). Probe: Beschreibt die Antwort nur das Verhalten neu, geht der Text zurück. 6. Pointe fasst die Antwort zusammen und gibt dem Kopf die Schuld, nicht dem Menschen. 7. Ja-oder-nein-Frage über den Zuschauer selbst. 8. Kein gesprochener Folg-Satz. 9. Loop-Satz führt grammatisch in den ersten Satz. 10. 30 bis 36 s, etwa 90 bis 108 Wörter, im Kurztest 60 bis 85 (bei uns 2,9 bis 3,2 je Sekunde). 11. Trifft eine Ausrede, nie ein Lager.
**Plan (planer):** 1. Leitmotiv in einem Satz. 2. Mindestens drei Gegenbilder. 3. "Warum tust du das?" bekommt einen eigenen Bildwechsel, die Antwort ein Bild des Motivs, nicht des Verhaltens. 4. Die Folgen-Animation beginnt nach der Frage und läuft unter dem Loop-Satz aus. 5. Pointe ist das stärkste Bild und hat Haltezeit. 6. Jeder Übergang nennt den Verbleib des alten Bildes. 7. Kein eigenes Ertappt-Standbild. 8. Zwei Nahaufnahmen.
**Video (cutter):** 1. Einmal ohne Ton: Versteht man Vorwurf, Experiment, Warum, Pointe? 2. Kontaktbogen alle 2 s, dann jeder Übergang in 0,1 s Schritten. 3. Messwerte. 4. Raster. 5. K.-o.-Fehler. 6. Vergleich mit Paket 33 v3 nebeneinander: Würde der Nutzer es schwächer finden?

## 6. Befehle (in `video/`, IN = mp4, Bilder ins Scratchpad)
- Bogen: `ffmpeg -i IN -vf "fps=1/2,scale=216:-1,tile=10x2" -frames:v 1 bogen.png`
- Stillstand: `ffmpeg -i IN -vf freezedetect=n=0.0005:d=0.5 -an -f null -` (33 v3, 34 v2, 35 v2: keine Meldung; 33 v1: 0,6 s)
- Lautheit: `ffmpeg -i IN -af ebur128=peak=true -f null -` | Pausen: `-af silencedetect=n=-45dB:d=0.3`
- Loop: erstes und letztes Bild als PNG, dann `ffmpeg -i a.png -i b.png -lavfi ssim -f null -` (35 v2: 0,993)

## 7. Zuschauerbindung
- Längere Videos werden zu einem kleineren Anteil gesehen. Der Anteil, der 5 s übersteht, hängt kaum von der Länge ab [6]. Also Anfang an der 5-Sekunden-Marke messen, Länge getrennt.
- Die Länge sagte in einer TikTok-Studie am besten voraus, ob ein Video zu Ende gesehen wird [7]. Inhalt lässt sich nur begrenzt vorhersagen, darum keine Reichweite versprechen.
- TikTok rät Werbekunden, den Hook in die ersten 6 s zu legen [8]. Unsere 3 s sind strenger und bleiben. Prozentzahlen aus Marketingblogs nicht verwenden.

## 8. Quellen (gelesen = Seite geöffnet, Auszug = nur Suchzusammenfassung)
- [1] Catmull, Creativity, Inc., gute Notiz, wiedergegeben in Buchzusammenfassungen, u. a. https://www.themarginalian.org/index.php/2014/05/02/creativity-inc-ed-catmull-book/ (Auszug, Link nicht einzeln zugeordnet, Wortlaut nicht am Buch geprüft)
- [2] Braintrust: https://www.fastcompany.com/3027135/inside-the-pixar-braintrust und https://stvp.stanford.edu/clips/inside-the-braintrust (Auszug)
- [3] Anfängerfehler Motion Design: https://help.jitter.video/en/articles/16072578-fix-robotic-animations-with-the-right-easing-curve und https://www.designity.com/blog/top-10-mistakes-to-avoid-in-motion-graphics-design (Auszug, Praxisrat, Aussagen nicht einzeln zugeordnet)
- [4] School of Motion, Fehler bei 2D-Figuren: https://www.schoolofmotion.com/blog/new-to-2d-character-animation-here-are-the-most-common-mistakes-and-how-to-avoid-them (Auszug)
- [5] Johnston und Thomas, The Illusion of Life, 1981, zwölf Prinzipien ("twins", Staging): https://www.adobe.com/creativecloud/animation/discover/principles-of-animation.html (Auszug)
- [6] SnapUGC, rund 90.000 Snapchat-Videos: https://arxiv.org/html/2410.00289v1 (gezielt abgefragt)
- [7] Coimbra Vieira u. a., TikTok: https://www.demogr.mpg.de/en/publications_databases_6118/publications_1904/journal_articles/exploring_the_limits_of_predicting_user_watching_behavior_with_short_form_videos_on_tiktok_8988/ (Auszug)
- [8] TikTok Ads, Creative best practices: https://ads.tiktok.com/help/article/creative-best-practices (Auszug)
