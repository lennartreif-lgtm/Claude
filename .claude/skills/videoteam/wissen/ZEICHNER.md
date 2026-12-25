# Zeichner: Fachwissen (Stand 23.12.2026)

Pflichtlektüre vor jeder Figur. Farben, Schrift und Bewegung regelt video/ci/CI.md. Angaben mit [Q n] sind durch die Quelle unten belegt, der Rest ist Erfahrungswert aus eigenen Probebildern.

## Bildaussage (zuerst prüfen, bei 216 px Breite und ohne Text)
1. Eine Sekunde hinsehen: Was passiert, was fühlt die Person? Beides in je einem Wort sagen können, sonst neue Haltung.
2. Figur schwarz füllen: Kopf, Hände und Gegenstand sind einzeln erkennbar.
3. Ein Blickfang: stärkster Kontrast genau dort, wo die Aussage sitzt. Alles andere ruhiger.
4. Das Gefühl steht in Haltung und Händen, nicht nur im Mund. Beispiel: ertappt = Hände hoch, zögernd = Hand im Nacken.
5. Blick, Kopf und Hand führen zum Gegenstand der Szene oder zum Betrachter, nie ins Leere.
6. Menschen würdig zeichnen: Bart, Kapuze oder Herkunft sind keine Aussage. Gesicht hell, Blick offen, dieselbe Sorgfalt wie bei "du".

## Proportion (Erwachsene)
- Ganze Figur 7,5 Kopfhöhen, idealisiert 8 [Q1]. Unter 6 wirkt sie wie ein Kind. Brustwarzen bei 2, Nabel bei 3 Köpfen von oben [Q1].
- Schambein bei 4 Köpfen von oben, Ellbogen auf Nabelhöhe, Handgelenke auf Höhe der Hüftknochen (Trochanter) [Q1].
- Mann, bekleidet, in Kopfhöhen (H): über die Arme 2,2, Brust 1,5, Taille 1,35, Hüfte 1,5. Ab Scheitel: Schulterpunkt 1,37, Ellbogen 2,9, Handgelenk 3,9, Schritt 4,1, Fingerspitzen 4,7. Hand 0,8 [Q21]. Als Konstanten `MASS` in Realfiguren.tsx, Raster darüberlegen, dann ohne Raster ansehen: Das Auge entscheidet. Zu schmaler Brustkorb wirkt wie ein Schlauch, zu starke Taille wie eine Sanduhr. Hals mindestens halb so breit wie der Kopf, sonst wirkt er kindlich.
- Augenlinie auf halber Schädelhöhe [Q2]. Haaransatz, Braue, Nasenbasis, Kinn: drei gleiche Drittel (Loomis) [Q2]. Der Haaransatz liegt auf halbem Weg zwischen Braue und Scheitel, die Nase auf halbem Weg zwischen Braue und Kinn [Q2]. Mund auf dem ersten Drittel zwischen Nasenbasis und Kinn.
- Kindlich wirken: große runde Augen, tiefe Augenlinie, kleine Nase, rundes Kinn. Erwachsen wirken: Augenhöhe höchstens 1/12 der Kopfhöhe, Nasenrücken mit Knick, Kieferwinkel, Nasolabialfalte, Schlüsselbein oder Halsmuskel.
- Gesicht in mm (Männer) [Q9]: Nasenwurzel bis Kinn 120, Jochbreite 135, Kieferbreite 114, Nase 57 hoch und 37 breit, Augen außen 90, innen 33, Mund 51, Unterlippe bis Kinn 39. Der Mund ist also breiter als die Nase, der Kiefer 84 % der Jochbreite.

## Kopf im Dreiviertel
- Kopf als Raumkörper mit waagrechten Schnitten bauen und dann drehen, nicht flach verschieben. Für "du" 30 Grad, ab 36 Grad verschwindet das ferne Auge.
- Mittellinie durch Stirnmitte, Nasenwurzel, Lippenmitte und Kinn läuft über die Wölbung. Augen, Brauen, Nasenflügel und Mund liegen auf parallelen Querachsen; kippt eine, kippen alle.
- Augen sind Kugeln in der Höhle: Lider wölben sich darüber, das ferne ist schmaler und sitzt an der Kontur. Ein Auge breit Abstand dazwischen [Q10].
- Kontur: Stirn, Einzug am Auge, Wangenknochen, Mundeinzug, Kinn. Ohr von Braue bis Nasenbasis im unteren hinteren Viertel der Seitenfläche [Q2], mit Helix, Anthelix, Tragus und Ohrläppchen [Q11].

## Hals, Schulter, Ellbogen
- Trapez geht vom Hinterhaupt zum äußeren Drittel des Schlüsselbeins und zum Acromion [Q12]. Die Schulter ist darum eine Schräge, keine Waagrechte, und der Delta sitzt wie eine gerundete Pyramide darüber [Q13].
- Kopfwender: V von hinter dem Ohr zur Drosselgrube, im Dreiviertel nur die nahe Seite deutlich und geschwungen. Hals im Halbprofil nach vorn geneigt [Q13], halb so breit wie der Kopf hoch. Kinnschatten liegt immer auf dem Hals und folgt seiner Rundung. Nackenlinie läuft hohl in den Trapez und verschwindet unter dem Kragen, sonst liest sie sich als Rohr oder Trichter.
- Vom Hals bis zum Oberarm eine fallende Linie ohne Absatz, rund 20 Grad, höchster Punkt am Hals. Breiteste Stelle erst auf halber Höhe des Oberarms. Eine Kuppel auf dem Schulterpunkt liest sich als Puffärmel. Hals kurz halten: Kinn bis Kragen höchstens 0,25 H, Haar bis Kragen im Nacken 0,12 H. Kragen ist eine Raumkurve (hinten hoch, vorn tief): vorn flaches U mit sichtbarem hinteren Innenrand, von hinten flacher Bogen, Band nur 0,05 H breit. Seine Enden sind der Anfang der Schulterlinie, nichts steht über. Hemdkragen: Umschlagkante am Hals, Außenkante trifft die Schulterlinie.
- Von hinten: Hals, Trapezschräge, Delta, dann erst Arm. Innenkanten der Schulterblätter und Wirbelrinne nur als kurze, offene Schatten. Geht der Arm hoch, wandert der untere Winkel nach außen vorn [Q12].
- Ellbogen: gestreckt liegen beide Knochenhöcker und die Spitze auf einer Linie, gebeugt bilden sie ein Dreieck. Beugung bis etwa 145 Grad [Q14]. Gebeugt also Spitze außen zeigen, nie einen runden Schlauch.
- Schulter- und Beckenlinie kippen gegenläufig, Standbeinseite: Becken hoch, Schulter tief.

## Hände
- Hand so lang wie das Gesicht vom Kinn zum Haaransatz [Q1]. In mm (Männer) [Q15]: Hand 198 lang, Teller 114 lang und 96 breit, Finger 76, 84, 80, 65, Daumen 71, Fingerbreite 20 bis 23.
- Seite prüfen: Zeigt der Handrücken zum Betrachter und hängen die Finger, liegt bei der rechten Hand der Daumen im Bild rechts. Von hinten gesehen liegt der kleine Finger vorn, der Daumen ist verdeckt.
- Handgelenk etwa zwei Drittel der Tellerbreite, Bündchen als Letztes über das Gelenk zeichnen, mit Schatten auf der Haut.
- Knöchel und Fingerkuppen liegen auf einem Bogen, Mittelfinger am höchsten [Q3]. Bogen nie gerade ziehen.
- Finger als Zylinder mit drei Gliedern, zur Spitze 15 bis 20 % schmaler. Knick immer am Gelenk, nie dazwischen. Zwei kurze Falten je Gelenk auf der Oberseite.
- Handteller ist ein Keil, kein Quadrat [Q3]. Daumen setzt am Handgelenk an und steht quer zu den Fingern.
- Greifen: Finger liegen um den Gegenstand, der Daumen von der Gegenseite. Der Gegenstand verdeckt entweder Finger oder Handteller, nie nichts. Daumen und Zeigefinger dürfen nicht parallel laufen.
- Nagel: 40 % des letzten Glieds lang, 65 % der Breite, folgt der Drehung des Fingers.
- Tippen: Daumen streckt sich in 3 bis 4 Frames, hält 2 Frames, geht in 5 bis 6 zurück. Das Handy gibt 5 bis 8 px nach.

## Gesicht (FACS, Ekman und Friesen [Q4])
| Gefühl | Zeichnen |
|---|---|
| Stolz | kleines Lächeln, Kopf leicht nach hinten, Brust weit, Hand in die Hüfte oder Arm hoch [Q5]. Das Gesicht allein wird nicht erkannt, die Haltung muss mit ins Bild [Q5] |
| Echtes Lächeln | Mundwinkel hoch (AU 12) und Wangen hoch, Auge schmaler (AU 6) [Q4] |
| Überheblich | nur ein Mundwinkel, eine Braue höher [Q4: Verachtung ist einseitig] |
| Genervt | Brauen innen tief (AU 4), Lid angespannt (AU 7), Lippen schmal |
| Erschrocken | Brauen hoch (AU 1+2), Oberlid hoch (AU 5), Kiefer fällt (AU 26) |
| Abgelenkt | Pupille am unteren Rand, Oberlid folgt dem Blick, Kopf dreht nur ein Drittel mit |
Blick zuerst, dann Lid, dann Kopf, jeweils 2 bis 4 Frames versetzt. Oberlid ist die dickste Linie im Gesicht.

## Linie
- Drei Stärken: Umriss 7 bis 9 px, Form 4 bis 5 px, Detail 2 bis 3 px. In der Großaufnahme gelten dieselben Pixel, also Strichstärke durch den Maßstab teilen.
- Dicker auf der Schattenseite, an Überlappungen und vorne, dünner im Licht und hinten [Q6]. Innenlinien laufen spitz aus und enden nicht stumpf [Q6].
- Linien dürfen offen bleiben (Kinn, Handrücken). Wo sich zwei schwere Dinge berühren, wird die Linie dünn und verschwindet fast, sonst schweben sie [Q6]. Unten am Gegenstand dicker, das gibt Gewicht [Q6]. Eine Kontur mit überall gleicher Stärke wirkt wie ein Piktogramm.

## Licht in der Strichzeichnung (immer von links oben)
- Reihenfolge Papier, Halbton (Strich mit Abstand), Kernschatten (dichter Strich), Schlagschatten. Am dunkelsten ist es, wo sich zwei Formen berühren [Q16].
- Harte Kante = Flächenwechsel oder Schlagschatten, weiche Kante = runde Form [Q16]. Weich heißt hier: Striche laufen spitz und ungleich lang aus.
- Pflichtschatten: Kinn auf Hals, Haar oder Kapuze auf Stirn, Bündchen auf Hand, Arm auf Rumpf, Daumen auf Gegenstand.
- Schraffur folgt der Form, Menge, Dicke und Abstand machen den Ton [Q17]. Abstand 10 bis 14 px. Auf der Wange keine einzelnen Striche, sie wirken wie Narben.

## Haar und Bart als Masse
- Erst dunkelste und hellste Fläche, dann wenige Strähnen. Haar beschreibt die Kopfform und folgt demselben Licht wie das Gesicht [Q18].
- Haaransatz als kurze, ungleiche Striche, nie als Linie. Umriss leicht wellig, sonst wirkt das Haar wie ein Helm.
- Hinterkopf: Wirbel sitzt oben und seitlich der Mitte, alle Strähnen laufen von dort. Oben längeres Deckhaar, Seiten und Nacken kurz mit dichten Härchen, Rand unregelmäßig. Eine glatte Fläche wirkt wie eine Kappe.
- "du": offene Augen, weiche Wange, keine Schraffur um den Mund, sie liest sich als Stoppeln. Stolz lächelt mit beiden Mundwinkeln, ein einzelner wirkt hämisch.
- Vollbart: dunkle Masse mit gezacktem Rand, helle Striche in Wuchsrichtung an der Lichtseite, Lippe klein und grau. Wange über dem Bart bleibt frei.

## Stoff
- Erst Form, dann Ankerpunkte, große Falten, kleine Falten, Licht [Q19]. Zugfalten laufen gerade zwischen zwei Punkten (Achsel, Ellbogen, Bund), Stauchfalten liegen locker am Bündchen, Überlappungsfalten im Knick [Q20].
- Ellbogen gebeugt: 3 bis 5 Falten innen im Zickzack, außen glatt. Dicker Stoff hat wenige, weiche Falten [Q20].
- Ärmel am Bündchen 2 bis 3 Stauchfalten, Bündchen schmaler als der Ärmel, Rippen folgen der Rundung.
- Falten unterschiedlich lang (Verhältnis etwa 1 : 2 : 3), nie parallel in gleichem Abstand.

## Silhouette und Bewegung (Thomas und Johnston [Q8])
- Eine Handlungslinie durch den ganzen Körper.
- Ausholen 4 bis 6 Frames, Aktion 5 bis 8, Überschwingen 5 bis 10 %, Nachschwingen 8 bis 12 (30 fps). Gelenke auf Bögen, nie gerade.
- Haare, Kapuzenband, Schlinge folgen 2 bis 4 Frames später. Atem 1,5 bis 3 px mit 3,8 bis 4,6 s. Blinzeln 5 Frames, alle 3 bis 4 s, bei Blickwechsel immer.
- SVG: Gelenke rechnen (ik, ikPol), Punkte mischen statt Pfade drehen. Gleiche Punktzahl je Pose. Der Seed des Strichs bleibt gleich, sonst flackert die Linie.

## Technik
- Neue Figuren aus `video/src/components/Realfiguren.tsx` nehmen: DuReal, MannKapuze, RueckenReal, HandReal. Props stehen am Dateianfang, Probeblätter in `video/src/uebung/realfiguren.tsx`. AutoFiguren und TellerFiguren nur noch für alte Videos.
- Hand3 ist eine Gelenkpuppe in mm: Fingerrichtung v, Handrücken n, Beugung je Gelenk. Neue Griffe als Pose anlegen, nicht als Pfad zeichnen.
- Teil() füllt erst alle Flächen dunkel und nach rechts unten versetzt, dann hell. Das gibt eine Kontur ohne Nähte und die dickere Schattenseite.
- Punktlisten mit K() statt Bézier von Hand: 8 bis 16 Punkte je Kontur, enger an Ecken (Kiefer, Knöchel).
- Z() = Federzug: w Breite, a und e Druck am Anfang und Ende, m Lage der dicksten Stelle. Falten: a 0,8, e 0,05, m 0,2.
- Reihenfolge am Griff: hintere Hand, Gegenstand, Finger, Handrücken, Knöchellinien.
- Handgelenk und Unterarm liegen auf einer Linie (höchstens 25 Grad Knick). Bei jeder neuen Armlage nachmessen.

## Typische Fehler
Doppelte Linie, wo der Ärmel den Rumpf deckt. Nackenlinie steht heraus, wenn der Kopf kippt. Haarspitze im Nacken wie ein Dorn. Handfläche endet als gerade Kante. Lid folgt dem Blick nicht, dann wirkt der Blick aufs Handy wie Schlaf. Strich bei Kleinfiguren zu dick, Gesicht läuft zu. Gebeugter kleiner Finger sieht aus wie ein Daumen: weniger beugen oder Ansicht drehen.

## Prüfliste vor der Abgabe
1. Sechs Regeln der Bildaussage erfüllt, auch gespiegelt?
2. Ist die Figur 7 bis 8 Köpfe hoch und wirkt sie erwachsen?
3. Hand so lang wie das Gesicht, Knöchel auf einem Bogen, Daumen quer?
4. Berührt jede Hand ihren Gegenstand, und verdeckt der eine den anderen?
5. Zeigen Augen, Lid und Kopf in dieselbe Richtung?
6. Ist das Gefühl auch in der Haltung, nicht nur im Mund?
7. Drei Linienstärken sichtbar, Umriss im Bild 5 bis 10 px?
8. Falten nur an Zugpunkten, verschieden lang?
9. Rot nur bei "du", sonst nur Papier, Tusche, Grau?
10. Zwischenstellungen (0,3 und 0,6 jeder Bewegung) gerendert und ohne Lücken?

## Eigene Schwächen (Selbstkritik an Realfiguren, 23.12.2026)
- Haltung sehr gerade: Hüfte dreht nicht, Handlungslinie fehlt. Beine und Schuhe gibt es nur von hinten.
- "du" gibt es nur im Dreiviertel nach rechts (15 bis 34 Grad). Frontal und nach links fehlen.
- Stoff hat nur eine Sorte Falten, Hemd und Strick unterscheiden sich kaum. Es gibt noch keine Frau, kein Kind, keine alte Person in dieser Qualität.

## Quellen
- [Q1] Proportion, Hand gleich Gesicht: https://www.proko.com/course-lesson/human-proportions-average-figure/notes , https://www.thedrawingsource.com/figure-drawing-proportions.html
- [Q2] Kopf, Loomis-Drittel, Augen auf halber Höhe: https://finearttutorials.com/guide/loomis-method/ , https://digi.ub.uni-heidelberg.de/diglit/oehler1927/0062
- [Q3] Hände: https://design.tutsplus.com/tutorials/human-anatomy-fundamentals-how-to-draw-hands--cms-21440 , https://www.proko.com/course-lesson/how-to-draw-hand-bones-anatomy-for-artists
- [Q4] FACS: https://en.wikipedia.org/wiki/Facial_Action_Coding_System , Lächeln: https://imotions.com/blog/learning/research-fundamentals/duchenne-smile/ , Ekman und Friesen zu Verachtung: https://www.cs.columbia.edu/~julia/papers/ekman&friesen03.pdf
- [Q5] Stolz, Tracy und Robins 2004: https://www.ucdavis.edu/news/pride-shown-recognizable-ways , https://www.apa.org/monitor/mar06/pride
- [Q6] Linienstärke: https://www.adobe.com/creativecloud/illustration/discover/line-art.html , https://tips.clip-studio.com/en-us/articles/3772
- [Q7] Falten: https://www.pluralsight.com/blog/creative-professional/the-6-fold-types-every-illustrator-should-know-for-drawing-clothing
- [Q8] Thomas und Johnston, The Illusion of Life (1981): https://www.studiobinder.com/blog/what-are-the-12-principles-of-animation/
- [Q9] Gesichtsmaße: https://pmc.ncbi.nlm.nih.gov/articles/PMC6714104/ · [Q15] Handmaße, 855 Männer: https://pmc.ncbi.nlm.nih.gov/articles/PMC4681492/
- [Q10] https://tips.clip-studio.com/en-us/articles/7487 · [Q13] https://tips.clip-studio.com/en-us/articles/11190 · [Q19] https://tips.clip-studio.com/en-us/articles/17349 · [Q20] https://tips.clip-studio.com/en-us/articles/1676
- Wikipedia (en): [Q11] Auricle (anatomy) · [Q12] Trapezius, Scapula · [Q14] Elbow · [Q17] Hatching
- [Q16] thedrawingsource.com: light-and-form, shading-a-drawing · [Q18] thedrawingsource.com: how-to-draw-hair
- [Q21] Männermaße (US Army, Feuerwehr), gelesen, durch 236 mm Kopfhöhe geteilt; Breiten mit Stoffzugabe nach Auge: https://pmc.ncbi.nlm.nih.gov/articles/PMC4696393/
- Selbst gelesen am 23.12.2026: Q9 bis Q20, thedrawingsource zur Proportion, finearttutorials, clip-studio 3772, Wikipedia FACS (nur Namen der AU). Alle anderen nur als Suchauszug. Proko und tutsplus sperren den Abruf.
