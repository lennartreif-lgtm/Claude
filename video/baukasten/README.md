# Baukasten

Fertige Teile für unsere Videos, alles im festen CI: Papier, Tusche, Grau, Rot, Inter Tight und Playfair kursiv. Vorgabe des Nutzers (31.12.2026): "Bleib trotzdem beim gleichen CI, also übertreib jetzt nicht mit zu vielen Sachen. Wichtig ist vor allem mir, dass es weiterhin sehr clean bleibt, dass die Motion, die Übergänge, wie zum Beispiel mit der Zündschnur sowas, schön gestaltet ist."

Regel für den Einsatz: je Video drei bis fünf Übergänge, jeder nur einmal, passend zum Gegenstand der Szene. Keine bunten Hintergründe.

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
| fremd/cinetic | vier geprüfte Dateien, siehe SOURCE.txt |

## Was gilt

Nutzer, 31.12.2026: "Alles was du nicht in den Vorschlägen brauchst vergisst du einfach wieder." In Gebrauch sind nur `bleibt` (leerer Stuhl), `handy` und `riss` für "Meine Freunde kommen zuerst", dazu `zuendschnur`, die er ausdrücklich gelobt hat. Alles andere hier liegt still: nicht einplanen und nicht von selbst vorschlagen. Braucht ein späteres freigegebenes Thema ein Teil daraus, darf es dafür geholt werden.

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

Zum schnellen Rendern Szenen mit `ebene(f, name)` einfrieren, außer bei `buchstabe` (starke Vergrößerung).
