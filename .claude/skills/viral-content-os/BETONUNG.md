# Betonung: Lehrblatt für den Erzähler

Anlass (Nutzer, 01.01.2027): „du musst den Erzähler nochmal auf Ausbildung schicken, dass er den Inhalt versteht und dadurch die Betonung … sodass das Ganze viel menschlicher und besser rüberkommt.“
Gilt für jede Aufnahme. Ohne fertigen Betonungsplan wird nichts aufgenommen.

## Erst verstehen

Vor dem Plan zu jeder Zeile drei Antworten aufschreiben, je ein halber Satz:
1. Auf welche Frage antwortet der Satz? Das Wort, das antwortet, ist der Kern. „Zwei fehlen. Nämlich wer?“ Antwort: wir.
2. Was meint der Sprecher wirklich: Vorwurf, Spott, Ernst, Nähe? „Drei Staffeln kuscheln ist Schwerstarbeit“ ist Spott.
3. Was weiß der Zuschauer schon? Das wird nicht mehr betont.

## Regeln

1. Ein Sinnschritt hat genau einen Kern. Zwei gleich starke Betonungen heben sich auf.
2. Neues wird betont, Bekanntes nicht. In „Für dich würden wir sterben“ ist „sterben“ schon aus Satz 1 bekannt, neu sind „dich“ und „wir“.
3. Ein Gegensatz bekommt auf beiden Seiten einen Akzent: „Ich hab DICH gefragt, nicht EUCH“, „fünf“ gegen „drei“, „Freunde“ gegen „Notdienst“.
4. Ohne Gegensatz liegt der Kern meist auf dem letzten Inhaltswort. Steht ein Hauptwort vor dem Verb, trägt das Hauptwort: „die WAHRHEIT verträgst“, „ACHT Minuten“.
5. Pronomen, Artikel, „und“, „oder“, „plus“, „ist“, „das“ bleiben flach, außer sie sind selbst der Gegensatz („wir“, „dich“). Ein Hochton auf „oder“ oder „und“ klingt sofort nach Maschine.
6. Betont wird mit Tonhöhe, Länge und Lautstärke zusammen. Nur lauter klingt nach Werbung.
7. Die Pause gehört vor den Kern: „Nämlich … wir.“ Nach einem Gegensatz kurz stehen lassen.
8. Spott wird langsamer und tiefer gesprochen, der Akzent liegt früher im Satz. Nie singen.
9. Aussagen enden unten. Oben enden nur echte Fragen und der letzte Satz vor dem Loop („… das nächste Mal sagst:“).
10. Das Tempo wechselt mit dem Inhalt: Nebensachen schnell, der Kern langsam. Gleichmäßiges Tempo klingt abgelesen.

Woher: Regel 1, 6 und 7 aus Unterlagen zur Sprecherziehung (Vortrag der PH Heidelberg, Übungsbuch Lemberger), Regel 2 bis 4 aus Phonetik-Folien der LMU München und der Vorlesung Informationsstruktur der HU Berlin, Regel 8 aus Studien zu Ironie im Deutschen. Gelesen wurden am 01.01.2027 nur die Auszüge aus der Suche, die Seiten selbst waren gesperrt. Regel 5, 9 und 10 sind eigene Festlegungen nach der Messung unserer Aufnahmen.

## Ablauf

1. `betonung.txt` neben `sprechtext.txt` anlegen: `*Kern*`, `_zweiter Akzent_`, `~bleibt flach~`, `|` trennt Sinnschritte.
2. `regie.txt`: derselbe Text mit Satzzeichen, die den Sprecher führen („Vergebene? Nur drei! Plus Schatz.“). Wörter nie ändern.
3. `video/tools/stimme_regie/auf.py` (Ablauf in der LIESMICH dort) nimmt jeden Abschnitt etwa zwölfmal auf, `satz.py` misst jede Aufnahme gegen den Plan und wählt je Satz die beste.
4. `mess.py` prüft das Ergebnis. Abnahme: mindestens 90 % der Kerne getroffen, kein Wortfehler. Danach wählt der Nutzer nur noch nach Gehör.

Ergebnis bei #21: vorher 18 von 31 Kernen und 10 falsche Betonungen, danach 29 von 31 und eine falsche.

Ausgewählt wird je Satz, nicht je Zeile (seit 01.01.2027, #22): dieselben Aufnahmen kamen damit von 22 auf 25 von 29 Kernen. Schwache Sätze einzeln nachnehmen, in regie.txt mit `> 5.1 >` für den zweiten Satz der Zeile 5.

Der schwache Satz bekommt einen Vorlauf-Satz, der die passende Frage stellt, und wird danach abgeschnitten: „Jetzt redet er plötzlich in der Mehrzahl. Wir, schauen mal.“

Was nicht hilft (gemessen am 01.01.2027): durchgehende GROSSSCHREIBUNG der Kerne (51 % gegen 47 % ohne, dafür mehr Wortfehler, „DA“ wurde buchstabiert). Nur das „WIR“ in Satz 2 kam damit besser. Auch eine neue Sprechvorlage aus eigenen Aufnahmen half nicht (41 %).

Für geschmetterte Zeilen zählt Druck mehr als der Plan (02.01.2027, #22): `druck.py SATZ…` sortiert die Aufnahmen nach Tonhöhe, Helligkeit und Luft zwischen den Wörtern. Zornige Vorlaufsätze in regie.txt („Spinnst du?!“) bringen die Stimme von etwa 115 auf 130 bis 145 Hz. Danach zieht `tempo.py` jede Zeile einzeln an: 15 bis 17 % vor „Folg mir“, 5 bis 10 % danach.
