# Baukasten

Fertige Teile für unsere Videos, alles im festen CI: Papier, Tusche, Grau, Rot, Inter Tight und Playfair kursiv. Vorgabe des Nutzers (31.12.2026): "Bleib trotzdem beim gleichen CI, also übertreib jetzt nicht mit zu vielen Sachen. Wichtig ist vor allem mir, dass es weiterhin sehr clean bleibt, dass die Motion, die Übergänge, wie zum Beispiel mit der Zündschnur sowas, schön gestaltet ist."

Regel für den Einsatz: jeder Szenenwechsel ist ein Übergang aus dem Bild heraus, jeder nur einmal je Video, passend zum Gegenstand der Szene. Keine bunten Hintergründe.

Start: `bash baukasten/einrichten.sh ORDNER`, dann `bash baukasten/ebenen.sh`, Musterfilm mit `bash baukasten/film.sh ORDNER/bin/python out/baukasten.mp4`. Prüfbild: `demo.py bogen ZIEL.png ZEIT ...`.

| Datei | Inhalt |
|---|---|
| ci.py | Farben, Schrift, Kurven, Ebenen, Bewegungsunschärfe, Bilderbogen |
| uebergaenge.py | 12 Übergänge |
| schriftbewegung.py | 10 Schriftbewegungen, dazu rein, stossen, beben |
| ton.py | Geräusche genau auf den Zeitpunkt |
| personen.json | Personen mit Pose und Gegenstand, 28 Typen und alle Posen aus Figuren2D.tsx nutzbar |
| ../src/components/Utensilien.tsx | 39 Gegenstände |
| demo.py | Musterfilm, zugleich Vorlage für ein neues Video |
| fremd/cinetic | zwei geprüfte Dateien (Schrift setzen, Tinte), siehe SOURCE.txt |

## Übergänge

| Name | Was passiert | Passt zu |
|---|---|---|
| zuendschnur | Funke läuft die Schnur entlang, Knall öffnet die neue Szene | Streit, Ausrede platzt |
| handy | Szene war nur ein Bild auf dem Handy | Chat, TikTok, Lästern |
| wischkarte | Szene wird zur Karte und fliegt weg | Dating, "nächster" |
| muenze | Münze fliegt, Rückseite ist die neue Szene | Geld, zwei Seiten |
| schwapp | Flüssigkeit steigt durchs Bild | Feiern, Gastro |
| rauch | neue Szene in der Wolke | Vapen |
| riss | Bild reißt wie Papier | härteste Zeile |
| schere | Schere schneidet das Bild auf | Trennung, Freunde |
| blatt | Bild klappt um wie ein Kalenderblatt | Zeit, Januar |
| buchstabe | Fahrt durch das O eines Worts | nach einem großen Wort |
| tinte | Tropfen wird zum Fleck, darin die neue Szene | Grund, ernster Teil |
| bleibt | Gegenstand steht, die Welt dahinter wechselt | leerer Stuhl, Leitmotiv |

## Verwandlungen (zweite Reihe, zuerst nehmen)

Nutzer, 31.12.2026, zur ersten Reihe: "Übergänge muss noch deutlich mehr deutlich kreativer und cleanere Sachen passieren". Darum hier: Ein Gegenstand der Szene wird selbst zur nächsten Szene, und die Verwandlung erzählt die Zeile mit. Vorlage: `freunde.py`.

| Name | Was passiert | Erzählt |
|---|---|---|
| kulisse | Die Welt kippt als Pappwand um, die Person bleibt stehen | etwas war nur Fassade |
| zeiger | Der Uhrzeiger wird so lang wie das Bild und fegt herum | Zeit vergeht |
| verwandlung | Gegenstand wird zu Tusche und fließt in einen anderen | aus A wird B |
| blase | Sprechblase wächst und ist die nächste Szene | ein Satz und seine Folge |
| strich | Bodenlinie zeichnet die nächste Szene mit einem Strich, dann füllt sie sich | Ausrede wird sichtbar |
| falten | Szene wird zweimal gefaltet und ist das Handy in der Hand, druck(c) bemalt die Rückseite des Blatts | Rückblick |
| folgpfeil | Kein Übergang: Pfeil auf das echte Plus unter dem Profilbild in der App | Pflicht beim Folg-Satz |
| hinein | Kamera fährt ins Handy, der Bildschirm ist die nächste Szene | Zahl, Profil, Chat |
| kreise | Leere Kreise wachsen und werden zur nächsten Szene | wer fehlt |
| ausschlag | Ausschläge der Sprachnachricht wachsen, bis das Bild voll ist | Wut, Urteil |
| pullover | Das volle Rot war der Pullover, die Kamera fährt zurück | vom Urteil zur Person |
| balken | Zwei Kordeln werden die Balken eines Pausezeichens | Pause, Warteschleife |
| tueren | Zwei Fenster wachsen, bis sie das Bild füllen | aus dem Zeichen zu den Leuten |
| lichtkegel | Eine Lampe kommt herunter, ihr Licht öffnet die neue Szene | Versöhnung, Schluss |

## Dritte Reihe (01.01.2027, gebaut für #22)

| Name | Was passiert | Erzählt |
|---|---|---|
| krallen | Fünf Nägel kratzen durchs Bild, die Streifen rutschen weg | Zicke, Angriff |
| unternull | Der Boden bricht weg, die Person fällt mit der Kamera unter die Nulllinie | Schulden, Absturz |
| kreisfahrt | Ein Kreis wächst übers Bild und schrumpft als anderer Kreis | Geldschein wird Profilbild |
| strichcode | Bild zieht sich zum Strichcode zusammen, Scanner öffnet die nächste Szene | Laden, Preis |
| blende | Kamerablende schließt, blitzt, geht auf | Foto, Polizei, Erinnerung |
| flut | Meldungen schießen von beiden Seiten ins Bild, bis es eine Fläche ist | zu viel von etwas |
| kippt | Das Bild bekommt Übergewicht und rutscht weg | Ungerechtigkeit |
| waagbalken | Der Balken einer Waage wird bildbreit und wischt die alte Szene weg | Doppelmoral, Vergleich |
| pupille | Fahrt in die Pupille, im Schwarz öffnet sich die nächste Szene | was jemand weiß oder verdrängt |
| handzug | Eine Hand greift ins Bild und zieht die Szene weg | Nägel, Ablenkung |
| tritt | Turnschuh tritt aufs Bild, sein Abdruck wird zur Szene | Sneaker, Machtwort |

## Vierte Reihe (01.01.2027, zweite Fassung von #22, steht in filme/geld22.py)

Nutzer: „cleanere Übergänge, die den Zuschauer zum Bleiben fesseln“. Alles tritt zur Seite, nur ein Gegenstand führt weiter.

| Name | Was passiert | Erzählt |
|---|---|---|
| wende | Der Schein dreht sich um und ist ein Kalenderblatt | geliehen, Zeit vergeht |
| linse | Fahrt ins Brillenglas, das Glas wird zum Bild | so sieht er dich |
| auszug | Aus dem Schlitz des Automaten kommt die nächste Szene als Kontoauszug | Minus. Code in filme/geld22.py, Commit 7487166 |
| iris | Die Szene schrumpft auf das Profilbild, ein Gegenstand fliegt in ein Feld des Profils | vor dem Folg-Satz |
| teilung | Das Profilbild teilt sich in zehn Köpfe | Zahl |
| sammeln | Zehn Köpfe laufen in die drei Punkte einer Sprechblase | keiner redet |
| muenzen | Die drei Punkte werden drei Münzen | kleine Summe |
| rotpunkt | Der Statuspunkt in der App wächst über das Bild | offen, Alarm |
| tauch | Das Bild war das Handy in der Hand, rückwärts ins Handy hinein schließt den Loop | Weiterschicken |

Große Gegenstände als reine Linien stehen in zeug.py (Hand mit Nägeln, Sneaker, Sohle, Krone, Kassenbon, Fünfziger, Euro, Handymeldung, Waage, leerer Geldbeutel). Sie bleiben in jeder Größe scharf. Vorlage für die Nutzung: filme/geld22.py.

Zum schnellen Rendern Szenen mit `ebene(f, name)` einfrieren, außer bei `buchstabe` (starke Vergrößerung).
