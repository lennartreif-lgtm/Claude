# Wissen des Illustrators (Orte, Gegenstände, Titelbild)

Stand 23.12.2026. Gilt zusammen mit `video/ci/CI.md` (CI 2.0). Bei Widerspruch gewinnt CI.md.
[Q1] bis [Q9] = Quelle unten. Ohne Zeichen = eigene Regel aus Übung und Handwerk, keine Studie.

## Selbstkritik an Paket 33, 34, 35
- Alles frontal und flach: Büro, Grube und Leiter haben keine Fluchtlinien. Räume wirken wie Schnittzeichnungen.
- Orte haben überall dieselbe Linie (4 px grau). Vorn und hinten sind nicht zu unterscheiden.
- Schraffur dient als Muster (Balken an der Wand), nicht als Schatten. Es gibt keine erkennbare Lichtrichtung.
- Gegenstände schweben: Hund, Schwein und Karte haben keinen Boden und keinen Schlagschatten.
- Schwarzflächen fehlen fast überall. Der Chefsessel zeigt, wie gut sie wirken: Dort bleibt der Blick hängen.
- Kleinteile unlesbar: 45 Punkte als Schwein-Piktogramme und die Mini-Doktorhüte sind auf dem Handy nur Punkte.

## Regeln mit Zahlen

### Linien
1. Vier Stärken, keine fünfte: Hauptkontur 7 bis 8 px, Bauteil 5 px, Detail 3 px, Ferne und Schraffur 2 px. Je Stufe etwa Faktor 1,4 bis 1,6 (technische Reihen nutzen Wurzel 2). [Q1]
2. Je näher und je größer der Tiefensprung zur Fläche dahinter, desto dicker die Linie. Linien, die nur Material trennen, sind die dünnsten. [Q2]
3. Vorn Tusche, hinten Grau. Der Horizont ist nie dicker als 2,5 px.

### Licht und Schatten
4. Vor dem ersten Strich die Lichtrichtung festlegen (Standard: von links oben) und in jedem Gegenstand einhalten.
5. Drei Tonwerte reichen: Papier = Licht, eine Lage Schraffur = Eigenschatten, Schwarz = Schlagschatten, Öffnungen, Gummi. Kreuzschraffur nur für den tiefsten Halbton. [Q3]
6. Die Dichte macht den Ton: Abstand 14 px hell, 9 px mittel, 6 px dunkel, Strich 2 px. Unter 5 px flimmert es nach der TikTok-Kompression.
7. Schraffur folgt der Form: am Zylinder quer gebogen, auf der Straße zum Fluchtpunkt, auf Stoff in Faltenrichtung. Nie ein Muster ohne Schattenaufgabe.
8. Jeder Gegenstand am Boden bekommt einen Kontaktschatten (schwarz, 8 bis 14 px) und erst danach Schraffur.

### Schwarzflächen
9. Stärkster Kontrast und dichtestes Detail liegen am Blickpunkt, alles andere wird einfacher. [Q4]
10. 10 bis 20 % der Bildfläche schwarz, verteilt auf drei ungleiche Flecken (groß, mittel, klein), nie alle auf einer Seite. [Q4] für die Balance, die Zahlen sind eigene Richtwerte.

### Perspektive
11. Erst Horizont und Fluchtpunkt als Konstanten im Code, dann alles über eine Funktion projizieren (`strasse(x, z)` in AutoWelt.tsx). Nie Fluchtlinien schätzen.
12. Augenhöhe = Horizont: im Auto 1,2 m über der Straße. Alles, was höher als 1,2 m ist, ragt über den Horizont, alles Niedrigere bleibt darunter.
13. Gleiche Abstände schrumpfen mit 1/Tiefe. Leitpfosten stehen auf gerader Landstraße etwa 50 m auseinander. [Q5]
14. Der Fluchtpunkt zieht Blicke an, am stärksten, wenn dort auch die Hauptsache steht und er auf der Mittelachse liegt. [Q6] Also steht der Trödler genau dort.
15. Ellipsen: Die lange Achse steht quer zur Drehachse. Nie spitze Enden zeichnen.

### Komposition im Hochformat
16. Blickpunkt in x 300 bis 780, y 500 bis 1050. Untertitelzone y 1250 bis 1420 ruhig halten: höchstens eine Fläche und keine Details.
17. Drei Ebenen: vorn angeschnitten und dunkel, Mitte Handlung, hinten hell und dünn.
18. 40 % Leerraum. Mehr Raum um ein Ding macht es wichtiger. [Q7]
19. Zwei wichtige Kanten nie berühren lassen (Tangente): entweder 20 px Abstand oder deutlich überlappen.

### Gegenstände sofort erkennbar
20. Die Ansicht wählen, in der man den Gegenstand meist sieht oder fotografiert. Solche Ansichten werden schneller benannt. [Q8]
21. Silhouettentest: alles schwarz füllen. Erkennt man es bei 120 px Breite nicht, hilft kein Detail.
22. Je Gegenstand zwei bis drei Merkmale übertreiben, die nur er hat (Auto von hinten: breite Reifen, Heckscheibe, Kennzeichen, zwei Leuchten).
23. Maße vor dem Zeichnen notieren: Kleinwagen 1,75 x 1,50 m, Lenkrad 0,37 m, Krankenbett 1,0 x 2,1 m.

### Titelbild
24. Höchstens vier Wörter, mindestens 150 px, ein Gegenstand. Rot nur auf "DU" oder "DEIN". Alles in x 100 bis 980, y 300 bis 1600.
25. Einfach halten: Zu viel Farbe und Aufbau überfordern in klein. [Q9]
26. Bei 216 px Breite ansehen. Was dort verschwindet, wird größer oder fliegt raus.

## Typische Fehler
- Schraffur läuft über die Kontur hinaus oder kreuzt eine andere Schraffur im gleichen Winkel.
- Alle Linien gleich dick, dadurch wirkt es wie ein Icon statt wie eine Illustration.
- Innenraum und Straße mit zwei verschiedenen Horizonten.
- Gegenstand zu klein, weil der Ort mitgezeichnet wurde. Erst den Gegenstand groß setzen, dann den Ort weglassen.
- Details in der Untertitelzone.

## Aus der Übung AutoWelt.tsx (23.12.2026)
- Geschlossene Tuschelinien klaffen am Pfadanfang, weil der Strich spitz ausläuft: dünne durchgehende Linie darunter (`L`).
- Linien beim Vergrößern nur mit Maßstab hoch 0,4 wachsen lassen, sonst wird ein großes Auto klobig.
- Schwarzer Schatten verschluckt schwarze Bauteile (Fahrgestell am Bett): Schatten dort flach grau.
- Gegenstand vor unruhigem Grund braucht einen Papierrand von 10 bis 14 px (Rückspiegel vor Baum).
- Gewölbte Dinge (Kissen, Decke) aus Ecken plus bauchigen Kanten bauen, nicht aus einem Viereck mit runden Ecken.
- Ankerpunkte immer als Punkte ins Probebild legen. So fiel auf, dass der Kopf neben dem Kissen lag.
- Reicht ein Ort in die Untertitelzone: gerade Bildkante bei y 1236 mit Linie, darunter Papier (`kante` in AutoInnen und AutoRueckbank).
- Weiche Dinge an ihren Zipfeln erkennbar machen (Kissen: vier gezogene Ecken, Falten daraus, Delle), notfalls frontaler zeigen als korrekt.
- Durchstreichung schräg führen, sonst verdeckt sie die Querstriche und G liest sich als C.

## Prüfliste (jedes Standbild)
1. Erkenne ich Ort und Gegenstand in einer halben Sekunde bei 216 px Breite?
2. Gibt es genau einen Blickpunkt, und liegt dort der stärkste Kontrast?
3. Laufen alle Tiefenlinien in denselben Fluchtpunkt?
4. Kommt das Licht überall aus derselben Richtung?
5. Steht alles auf dem Boden (Kontaktschatten)?
6. Sind vorn und hinten an der Linienstärke zu unterscheiden?
7. Sind 40 % frei und ist die Untertitelzone ruhig?
8. Berühren sich nirgends zwei Kanten zufällig?
9. Stimmen die Größen zueinander und zur Figur?
10. Nur Papier, Tusche, Grau, Rot, und Rot unter 10 %?

## Quellen (nur Auszüge aus Suchergebnissen; Abruf der Volltexte am 23.12.2026 gescheitert)
- [Q1] [Linienreihe nach ISO 128, Beitrag auf LinkedIn](https://es.linkedin.com/in/greyero), keine Norm im Original geprüft
- [Q2] [University of Memphis, Drawing Standards, zitiert Ching](https://memphis.edu/architecture/docs/drawing.standards.pdf), dazu [Learn Architecture](https://learnarchitecture.net/articles/39292-architectural-line-weights.html)
- [Q3] [LibreTexts, Value Shading Techniques](https://human.libretexts.org/Courses/Palo_Verde_College/Beginning_Drawing/06:_Exploring_Value/6.05:_Value_Shading_Techniques)
- [Q4] [C. Merritt Houghton, Thinking in Tones, Drawing in Black](https://cmerritthoughton.substack.com/p/art-inking-thinking-in-tones-drawing), [CUNY, Working in Black and White for Drama](https://pressbooks.cuny.edu/illustration/chapter/working-in-black-and-white-for-drama/)
- [Q5] [Bussgeldkatalog, Leitpfosten](https://www.bussgeldkatalog.org/leitpfosten/)
- [Q6] [Borji u. a., Vanishing Point Attracts Eye Movements](https://arxiv.org/pdf/1505.03578), [Crucq 2021](https://scholarlypublications.universiteitleiden.nl/handle/1887/3210573)
- [Q7] [NN/g, Visual Hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/), [Squint Test](https://www.nngroup.com/videos/squint-test/)
- [Q8] Palmer, Rosch, Chase 1981 (kanonische Ansicht), beschrieben in [PMC3586995](https://pmc.ncbi.nlm.nih.gov/articles/PMC3586995). Dass es immer die Dreiviertelansicht ist, ließ sich nicht bestätigen.
- [Q9] [YouTube Hilfe, Thumbnail & title tips](https://support.google.com/youtube/answer/12340300?hl=en)
