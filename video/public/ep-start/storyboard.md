# Storyboard Paket 34 "Jeder kann es schaffen", Psycho-Falle #7 (21.12.2026)

Grundlage: sprechtext.txt (vom Nutzer freigegeben), beleg.md, ci/CI.md (CI 2.0), KANAL_FEEDBACK.md (Regeln vom 20.12.2026), Vorlage ep-schon/storyboard.md.
Zeiten sind Schätzungen (gesamt ca. 36,5 s). Der Cutter ersetzt sie durch timeline.json, sobald die Stimme fertig ist. Zeile = Index in timeline.json (Zeile 0 = erste Zeile der Datei, Zeile 9 = Dateizeile 10).

## Leitidee

Leitmotiv ist die Leiter. Jeder klettert dieselbe Leiter mit derselben Bewegung, nur steht sie woanders: bei der Kassiererin in einer Grube, beim Typen fehlen die unteren Sprossen, bei "du" steht sie auf dem Umschlag mit der Kaution der Eltern. Dann wird die Leiter zur Versuchsanordnung (100 Kinder klettern, 79 und 27 kommen oben an), danach stapelt sie sich zu sechs Leitern übereinander (sechs Generationen), und am Ende sieht man im roten Bild, wer deine Leiter unten festhält. Die Leiter bleibt bei jedem Szenenwechsel als Element stehen oder verwandelt sich. Harte Schnitte gibt es nicht.

Musterbruch: einmal das ganze Bild Rot, in Zeile 9 (Dateizeile 10) ab "Du hast vergessen" bis "gehalten hat" (ca. 2,6 s, höchstens 3 s). Begründung:
1. Rot heißt in der CI "du bist gemeint". Zeile 9 ist der einzige Satz, der den Zuschauer direkt beschuldigt ("Du hast vergessen"). Zeile 4 ("Gleicher Wille. Anderer Startplatz.") ist ein Vergleich über drei Leute und braucht kein Rot, sondern Überblick (Totale).
2. Lage im Video: ca. 29 s. Im Schnitt schauen die Zuschauer höchstens 21,5 s. Wer bis zu den Zahlen bleibt, braucht danach einen Grund, bis zur Frage und zum Folgen zu bleiben. Bei 10 s wäre der Bruch verbraucht, bevor der Beleg kommt.
3. Das Rot kommt aus einem Gegenstand und ist kein Schnitt: Es läuft aus dem roten Pullover von "du" ins ganze Bild und zieht sich danach in das rote Plus des Folgen-Knopfs zusammen.
Damit ist die Umkehrung dieses Videos rot statt Tusche, einmal und unter 3 s. Nur hier darf Rot mehr als 10 % der Fläche einnehmen, weil der Regisseur das vorgegeben hat.

Feste Regeln für alle Szenen:
- Papier #F3EEE4, Tusche #1B1916, Grau #8E877C, Rot #C8372D. Markenfarben (TikTok #FE2C55, Oberfläche) nur im Display.
- Rot nur für "du": Pullover, Rotstift, Rotkreis, der Musterbruch.
- Figuren nur in Halbtotale oder Totale, Gesichter klein, erwachsener Stil wie Erwachsene.tsx, Linie 6 px.
- Untertitel nach CI bei y 1250 bis 1420, x 100 bis 880. In Ich-Sicht-Szenen auf Papierplakette (Radius 18), auf Rot in Papierfarbe ohne Plakette.
- Text und Blickpunkt nur in x 100 bis 880, y 260 bis 1640. Hände mit Aktion nie bei x über 900. Unter y 1640 nur ruhiger Grund.
- Ein Geräusch zur Zeit, trocken. Keine Musik (SYNTHTOPIA legt der Nutzer in TikTok darunter). Stille im roten Bild.
- Kamera-Schläge genau zwei: 0,38 s (Rotstift unter FRESSE) und der Einsatz des Rot bei "Du" in Zeile 9. Sonst nur weiche Fahrten (Ease in out, Federkurven), Bewegungsunschärfe nur bei T1 und T2.
- Großes Einzelwort im Bild nur dreimal: FRESSE, STARTPLATZ, GEHALTEN. Dazu die Zahl 79 / 27 als Zählwerk (300 px, die eine Zahl des Videos).

## 1. Ablauf je Sprechzeile

| Zeile | Zeit (s, ca.) | Szene | Was man sieht (ein Blickpunkt) | Kamera | Übergang in die nächste | Bildtext (max. 3 Wörter) | Ton | Aufgabe |
|---|---|---|---|---|---|---|---|---|
| 0 "Halt deine Fresse mit „Jeder kann es schaffen, wenn er nur will.“" | 0,0 bis 2,8 | S1 Hook | Frame 0 (gleich dem letzten Frame): Ich-Sicht, linke Hand hält das iPhone (PovHandyLinks bei 540/900, Maßstab 1,34), echtes TikTok dunkel, Kommentarfenster offen mit iOS-Tastatur (dunkel). Oben im Display läuft das Video dieses Kanals: Standbild der Kassiererin in ihrer Grube am Fuß der Leiter (gerendertes Startbild von S2). Im Eingabefeld steht gerade fertig getippt "Jeder kann es schaffen, wenn er nur will", Cursor blinkt, der Daumen hebt sich vom Wortvorschlag "will" (Bewegung im ersten Frame). Ab Frame 1 (0,03 s) knallt Wort für Wort auf einer Papierplakette (y 560 bis 900, über der Kommentarliste) "HALT DEINE / FRESSE", FRESSE 180 px. 0,38: Rotstift zieht seinen Strich unter FRESSE. | Läuft aus dem Loop weiter: langsame Fahrt auf das Eingabefeld (Zoom 1,25 auf den Punkt zwischen Video und Feld). 0,38: Kamera-Schlag 1 (4 Frames auf +4 %, Feder zurück). | T1 Zoom-Durchfahrt ins Video (1,3 bis 1,9, auf "schaffen", erster Schnitt vor 1,5 s fertig eingeleitet): die Kamera taucht in das kleine TikTok-Video oben im Display, Plakette fliegt aus dem Bild, Bewegungsunschärfe nur während der Fahrt. Das gezeichnete Video füllt das Bild und ist jetzt die Welt: S2 läuft live weiter, ohne Bruch. | HALT DEINE FRESSE | 0,00 Tipp-Klick (gehört zum Tipp im letzten Frame); 0,38 Rotstift kratzt; 1,3 kurzer Luftzug | Hook |
| 1 "Sagst du über die Kassiererin mit zwei Jobs." | 2,8 bis 5,2 | S2 Grube | Halbtotale Leiterwelt: Bodenlinie, darin eine Grube, in ihr die Kassiererin im Kassenkittel, in der anderen Hand Eimer mit Mopp (zweiter Job). Ihre Leiter steht auf dem Grubenboden, sie hält sie selbst fest und schaut nach oben. Oben hängt die Ausredeblase "JEDER KANN ES.", die Spitze zeigt nach rechts aus dem Bild (dorthin, wo "du" steht). 3,6 "Kassiererin": sie setzt den Fuß auf die erste Sprosse. | Ausläufer von T1, dann ruhig. Leichter Push 100 auf 104 %. | T2 Reißschwenk nach rechts mit Bewegungsunschärfe (5,0 bis 5,3, auf "Typen"). Nur die Ausredeblase steht still, ihre Spitze schwingt federnd weiter nach rechts. | Blase: JEDER KANN ES. | 3,6 Kassen-Piep (Scanner) | Ertappt |
| 2 "Sagst du über den Typen ohne Ausbildungsplatz." | 5,2 bis 7,6 | S3 Fehlende Sprossen | Gleiche Bodenlinie, ein Stück weiter rechts. Der Typ (grauer Kapuzenpulli) steht am Fuß seiner Leiter, Stapel Bewerbungsmappen unterm Arm. Die unteren drei Sprossen fehlen (nur Schraubenlöcher in den Holmen). 6,6 "ohne": er springt, greift nach der ersten Sprosse, greift ins Leere, landet. Dabei rutscht ihm die oberste Mappe weg. | Statisch nach dem Reißschwenk, kleine Nachfeder. | T3 Gegenstand fliegt mit (7,3 bis 7,9, auf "Und deine"): die Mappe segelt nach rechts, die Kamera folgt ihr in einer weichen Seitfahrt. Im Flug wird die Mappe zum Umschlag (Strich-Morph), auf dem "KAUTION" steht. Die Ausredeblase schnappt in den Mund von "du" zurück und ist weg. | Blase: JEDER KANN ES. | 6,6 Sprung, Turnschuhe landen | Ertappt |
| 3 "Und deine Eltern haben dir die Kaution bezahlt." | 7,6 bis 10,0 | S4 Umschlag | "du" (ganze Figur, roter Pullover, einziges Rot) steht auf der dritten Sprosse der eigenen Leiter, entspannt. Eine Hand mit Hemdmanschette (Papa) fängt den Umschlag von rechts und schiebt ihn bei "Kaution" unter die Leiter. Bei "bezahlt" kommt ein zweiter Umschlag dazu: die Leiter samt "du" hebt sich zweimal ein Stück, "du" ist jetzt höher als die beiden anderen. | Kleine Aufwärtsfahrt mit der Leiter (Kamera hebt sich mit "du"). | T4 Rückfahrt in die Totale (9,7 bis 10,3, auf "Gleicher"): die Kamera zieht weit zurück, bis alle drei Leitern nebeneinander im Bild stehen. | KAUTION (auf dem Umschlag) | 8,6 Papier schabt über Boden; 9,6 Holz knarzt beim Anheben | Ertappt |
| 4 "Gleicher Wille. Anderer Startplatz." | 10,0 bis 12,3 | S5 Startplatz | Totale: drei gleich lange Leitern, links in der Grube die Kassiererin, Mitte der Typ (fehlende Sprossen), rechts "du" auf den Umschlägen. Oben quer eine graue gestrichelte Linie (Ziel). 10,1 "Gleicher": alle drei greifen im selben Moment mit derselben Bewegung die nächste Sprosse (Gleichtakt). 11,3 "Startplatz": "du" reicht schon fast an die Linie, die Kassiererin nicht einmal bis zur Hälfte. Rotstift unterstreicht den Umschlag-Sockel von "du". | Ruhige Totale, keine Bewegung außer den Figuren. | T5 Element bleibt stehen (12,0 bis 12,5, auf "Von hundert"): die Leitern von "du" (links) und Kassiererin (rechts) bleiben stehen. Alles andere zieht sich als Strich zurück (Figuren, Grube, Umschläge, Typ), beide Leitern gleiten auf dieselbe Bodenlinie. | GLEICHER WILLE., dann STARTPLATZ (groß, Inter Tight 800) | 10,1 ein Holz-Klack (alle drei gleichzeitig); 11,3 Rotstift | Aha |
| 5 "Von hundert Kindern aus Akademikerfamilien studieren neunundsiebzig." | 12,3 bis 15,9 | S6 Versuch | Versuchsanordnung: zwei Leitern auf einer Linie, oben auf jeder ein Doktorhut. Am Fuß jeder Leiter ploppen 100 kleine Kinder-Punkte als 10 mal 10 Raster ein. Über dem linken Raster klein zwei Elternköpfe mit Doktorhut, über dem rechten zwei ohne. Ab "studieren": links klettern die Punkte in Wellen die Leiter hoch, ein Zählwerk über dem Hut zählt mit und rastet bei 79 ein, 21 bleiben unten. | Statisch. | weich in Zeile 6 (gleiche Szene, Blick wandert nach rechts). | 79 (Zählwerk, 300 px) | 15,3 Zählwerk klackert und rastet ein | Beleg |
| 6 "Von hundert Kindern, deren Eltern nicht studiert haben, siebenundzwanzig." | 15,9 bis 19,6 | S6 Versuch | Rechte Leiter: dieselben Wellen, aber nur 27 kommen oben an, Zählwerk rastet bei 27. 73 Punkte bleiben unten stehen. 19,0 "siebenundzwanzig": Rotstift schraffiert rechts die Lücke von 27 bis zur Höhe von 79. | Langsamer Push 100 auf 106 % auf die rechte Leiter. | T6 Punkt wird Figur (19,3 bis 19,9, auf "Laut OECD"): Zoom in einen der 73 Punkte unten rechts. Der Punkt wird zum Kopf, der Körper zeichnet sich dazu: es ist wieder die Kassiererin mit Eimer am Fuß ihrer Leiter. | 27 (Zählwerk) | 19,0 Zählwerk rastet; dann Rotstift | Beleg |
| 7 "Laut OECD braucht eine arme Familie in Deutschland sechs Generationen bis zum Durchschnittseinkommen." | 19,6 bis 24,5 | S7 Sechs Leitern | Die Leiter der Kassiererin wächst nach oben, auf ihrem Ende setzt die nächste Leiter auf, sechsmal. Auf jeder Leiter klettert eine Figur der nächsten Generation (gleiche Kletterbewegung, andere Frisur und Kleidung). Am Rand ein kleines graues Zählwerk 1 bis 6, es springt bei jeder neuen Leiter weiter. Ganz oben die graue Linie DURCHSCHNITT. | Kranfahrt nach oben, gleichmäßig, an den sechs Leitern entlang (einzige Kamerabewegung der Szene). | weich in Zeile 8 (gleiche Fahrt läuft aus). | DURCHSCHNITT (Linie, Grau) | sechs leise Holz-Tocks, einer je Leiterstoß | Beleg |
| 8 "Erst die Ururururenkelin der Kassiererin wäre beim Durchschnitt." | 24,5 bis 27,6 | S7 Sechs Leitern | Die Fahrt kommt oben an: die Ururururenkelin (junge Frau, sechste Figur) zieht sich über die Linie. Tief unten, winzig, steht noch die Kassiererin mit dem Eimer. | Fahrt läuft weich aus, kurzer Blick nach unten (Neigung), dann wieder zur Linie. | T7 Linie bleibt stehen (27,3 bis 28,0, auf "Wenn er"): langsame Seitfahrt nach rechts an der Linie DURCHSCHNITT entlang. Die Linie steht still als Horizont, Neues kommt nur von rechts. | DURCHSCHNITT | 26,9 leises Papier-Antippen beim Ankommen | Aha |
| 9 "„Wenn er nur will“ heißt nur: Du hast vergessen, wer dir die Leiter gehalten hat." | 27,6 bis 31,8 | S8 Rot | An derselben Linie steht schon "du" auf der kurzen Leiter, Arme verschränkt, über ihm die Ausredeblase "JEDER KANN ES." 29,2 "Du": T8 Rot läuft aus dem Pullover ins ganze Bild (Fläche mit harter Kante, kein Verlauf), Kamera-Schlag 2. Auf Rot nur Papierlinien: die Leiter von "du", die Kamera fährt an ihr hinab, vorbei an den Umschlägen KAUTION, bis unten zwei Paar Hände die Holme festhalten (Mama mit Ring, Papa mit Uhr). 31,0 "gehalten": GEHALTEN. groß in Papierfarbe. | Abwärtsfahrt auf Rot (Spiegel der sechs Leitern nach oben: hier eine kurze Leiter nach unten). | T9 Rot wird zum Folgen-Knopf (31,6 bis 32,0): die rote Fläche zieht sich als Kreis zusammen, wird dabei TikTok-Rot und landet als rotes Plus am Profilbild. Darunter liegt schon das Handy der Folgen-Szene. | GEHALTEN. (groß, Papier auf Rot) | 29,2 bis 31,8 Stille, nur Stimme | Warum |
| 10 "Ehrlich: Hat dir jemand den Start bezahlt? Ja oder nein." | 31,8 bis 34,8 | S9 Folgen und Kommentare | 0 bis 2,2 s der Zeile: FolgenSzene (Folgen.tsx, FOLGEN_DAUER), Feed des eigenen Kanals, `video` = Standbild Kassiererin an der Leiter, `beschreibung` = Caption unten. Kamera fährt auf das Profilbild, Berührungspunkt bei 0,62 s, Plus wird zum Haken und verschwindet, Kamera zurück. Ab 2,2 s auf "Ja oder nein": das Kommentarfenster fährt hoch (TikTokKommentare, gleiches Video), drei Kommentare: "Ja. Papa hat gebürgt.", "Nein.", "Ja. Meine Oma." Auf "nein": Rotkreis um das leere Eingabefeld (CI-Signatur). | Wie in FolgenSzene, danach ruhig. | weich in Zeile 11 (gleiche Szene). | keiner | FOLGEN_TON.tipp (0,62 s nach Szenenbeginn) Tipp-Klick; 34,0 kurzes Wischen; 34,6 Rotstift | Frage |
| 11 "Und bevor du das nächste Mal sagst:" | 34,8 bis 36,6 | S9 zurück zu S1 | Tastatur fährt hoch. Der Daumen tippt "Jeder kann", dann setzt er den Rest Wort für Wort aus der Vorschlagsleiste ("es", "schaffen", "wenn", "er", "nur", "will"): das Handy kennt den Satz schon. Letzter Frame: Daumen hebt sich vom Vorschlag "will", Cursor sichtbar, Kamera, Hand, Atemphase, Display und Kommentarliste exakt wie Frame 0, kein Hook-Text, kein Untertitel. | Fahrt auf das Eingabefeld von 100 auf 125 %, endet genau in der Kameralage von Frame 0 (läuft nach dem Loop weiter). | Loop: letzter Frame = Frame 0, Stimme springt auf "Halt deine Fresse". | keiner | Tipp-Klicks je Wort, der letzte fällt auf Frame 0 | Loop |

Hinweise für den Loop:
- Untertitel der Zeile 11 verschwinden 0,25 s vor dem letzten Frame (Frame 0 hat keinen, Zeile 0 steht in NO_CAP).
- PovHandyLinks atmet über `f`: im letzten Frame denselben `f`-Wert wie in Frame 0 übergeben (zum Beispiel `f` modulo der Atemperiode, die genau aufgeht).
- Das Video im Display ist in Frame 0, in der Folgen-Szene und in den Kommentaren dasselbe Standbild (S2 bei t = 0). Darum geht T1 ohne Bruch in die Welt über.
- Ist Zeile 10 kürzer als 2,8 s, legt der Cutter nach Zeile 10 eine Pause ein, damit die Folgen-Szene ganz läuft und der Rotkreis noch zu sehen ist.

## 2. Schnittdaten für den Cutter

```ts
const SCENE_LINE = [0, 1, 2, 3, 4, 5, 7, 9, 10]; // 9 Szenen
const NO_CAP = new Set([0, 4]);                  // Hook mit getipptem Satz und GLEICHER WILLE / STARTPLATZ stehen schon als Grafik da
// Zeile 9: Untertitel bleiben, ab "Du" in Papierfarbe direkt auf Rot (keine Plakette), danach wieder normal
// Zeile 11: Untertitel enden 0,25 s vor dem letzten Frame (Loop)
```

Übergänge (jeder einmal): T1 Zoom-Durchfahrt ins Display-Video, T2 Reißschwenk mit stehender Blase, T3 Mappe fliegt mit und wird Umschlag, T4 Rückfahrt in die Totale, T5 Leitern bleiben stehen und alles andere zieht sich zurück, T6 Punkt wird Figur, T7 Seitfahrt an der stehenden Linie, T8 Rot läuft aus dem Pullover, T9 Rot zieht sich zum Folgen-Plus zusammen, dazu die App-Bewegungen (Kommentarfenster, Tastatur).
Anschlussschnitte (Gegenstand wird zum nächsten): T1, T3, T5, T6, T8, T9 (sechs). Kein harter Schnitt im ganzen Video.
Frame-Prüfung: Frame 0 und letzter Frame pixelgleich (Kamera, Hand, Atemphase, Text im Feld, Cursorphase, Kommentarliste, Display-Video).

## 3. Neu zu bauen

### Wiederverwendet, nicht neu bauen
- Kamera.tsx: Kamera, umPunkt, seg, schlag, Unschaerfe (T1, T2).
- Folgen.tsx: FolgenSzene unverändert (Props `video`, `beschreibung`).
- AppEcht.tsx: TikTokKommentare (`kommentare`, `tastatur`, `eigen`), IosTastatur (`hell={false}`, `vorschlaege`), KanalAvatar, FolgenKnopf, tiktokFeldBox für den Rotkreis.
- Erwachsene.tsx: PovHandyLinks (`tipp`, `ziel`), Schraffur.
- SchonWelt.tsx: Ausredeblase (Text "JEDER KANN ES.", Spitze mit Zielpunkt, Zurückschnappen über Größe 0), Zaehlwerk (`stellen={2}` für 79 / 27 und klein in Grau für 1 bis 6), strichMorph (Mappe zu Umschlag, Punkt zu Kopf), Schraffur, glatt. Panorama-Technik wie KuecheWohnzimmerBuero.

### illustrator (Orte, Gegenstände, Leitmotiv, Cover) in `src/components/StartWelt.tsx`
- `Leiter`: Holme und Sprossen, Props Länge, Sprossenabstand, fehlende Sprossen (mit Schraubenlöchern), Farbe Tusche oder Papier (für Rot), Zeichnen 0 bis 1 und Wachsen nach oben (für die sechs Leitern), Sprossenpositionen als Rückgabe für die Hände der Figuren.
- `Leiterwelt`: ein Panorama, ca. 3000 px breit: Bodenlinie mit Grube (links), freiem Boden (Mitte), Platz für den Umschlag-Sockel (rechts), graue gestrichelte Ziel-Linie oben. Prop `glatt` 0 bis 1 für T5 (Grube füllt sich, Sockel gleitet weg, Striche ziehen sich zurück).
- `KautionUmschlag` (Umschlag mit "KAUTION", stapelbar, schiebbar) und `Bewerbungsmappe` als Morph-Paar.
- `Versuch`: zwei Leitern mit `Doktorhut` oben, je ein 10 mal 10 Raster aus Kinder-Punkten (Kopf mit kleinem Körper), Prop `oben` (Anzahl, die ankommt) und Fortschritt, Klettern in Wellen, `ElternIcon` (zwei Köpfe, mit oder ohne Doktorhut).
- `Generationenleiter`: sechs gestapelte Leitern mit Stoßstellen, Linie DURCHSCHNITT oben, Höhe als Rückgabe für die Kranfahrt.
- `RotFlut`: rote Fläche wächst aus dem Pullover-Umriss bis über das ganze Bild, und Kreis-Zusammenzug auf einen Punkt mit Farbwechsel #C8372D zu #FE2C55 (T8, T9).
- AppEcht.tsx, kleine Ergänzung: `TikTokKommentare` bekommt `eingabe` und `cursor` mit offener Tastatur (wie bei WhatsAppChat), IosTastatur bekommt einen Tipp-Zustand auf einem Wortvorschlag (Vorschlag kurz hinterlegt) und wechselnde Vorschläge je Tipp.
- Cover `public/ep-start/cover.png` (siehe unten).

### zeichner (Figuren, Hände) in `src/components/Erwachsene.tsx`
- `Kletterbewegung`: eine gemeinsame Kletter-Pose für ganze erwachsene Figuren an der Leiter (Hände an Sprossen, Füße auf Sprossen, Phase 0 bis 1), damit "gleicher Wille" wirklich dieselbe Bewegung ist. Alle Figuren unten nutzen sie.
- `Kassiererin`: Kassenkittel, Haare zum Dutt, Eimer mit Mopp in einer Hand (zweiter Job). Posen: steht in der Grube und hält die Leiter, schaut hoch, Fuß auf die erste Sprosse, klettert.
- `TypOhneAusbildung`: grauer Kapuzenpulli, Stapel Bewerbungsmappen unterm Arm. Posen: steht, Sprung mit Griff ins Leere, Landung, Mappe rutscht weg, klettert.
- `DuGanz`: "du" als ganze Figur im roten Pullover (bisher nur DuVonHinten). Posen: steht entspannt auf der Sprosse, klettert, steht oben mit verschränkten Armen. Variante Papierlinie ohne Füllung für das rote Bild.
- `PapaHand`: Hand mit Hemdmanschette, fängt den Umschlag und schiebt ihn unter die Leiter.
- `HaltendeHaende`: zwei Paar Hände um die Holme (Mama mit Ring, Papa mit Armbanduhr), Papier auf Rot.
- `Generationen`: sechs Figuren auf der Kletterbewegung, unterschieden nur durch Frisur und Kleidung, die sechste (Ururururenkelin, junge Frau) mit Pose "zieht sich über die Linie".
- Hände in Ich-Sicht: nichts neu. PovHandyLinks tippt mit `tipp` und `ziel` nacheinander auf die Vorschläge (alle Ziele bei x unter 900).

### cutter
- `src/Start34.tsx`: Szenen nach SCENE_LINE, T1 bis T9 wie in der Tabelle, Untertitel nach CI, NO_CAP wie oben, FolgenSzene am Anfang von Zeile 10 einhängen.
- `public/ep-start/sfx.json` aus der Spalte "Ton", nie zwei gleichzeitig, im roten Bild nichts.
- Abnahme: Standbilder bei 0,0 / 0,5 / 1,6 / 3,8 / 6,7 / 9,0 / 11,5 / 15,4 / 19,1 / 22,0 / 26,5 / 30,8 / 32,4 / 34,7 / letzter Frame, gegen die CI-Prüfung, dazu Frame 0 gegen den letzten Frame.

## 4. Die drei Wow-Momente

1. ca. 1,3 bis 1,9 s: Du tippst gerade "Jeder kann es schaffen" unter ein Video, und die Kamera taucht in genau dieses Video: die gezeichnete Kassiererin in ihrer Grube wird die Welt, in der du jetzt stehst.
2. ca. 19,6 bis 27,6 s: Die Leiter der Kassiererin wächst sechsmal übereinander, Generation für Generation, bis ganz oben die Ururururenkelin über die Linie klettert und die Kassiererin unten nur noch ein Punkt ist. Gleich danach steht "du" an derselben Linie, auf einer einzigen kurzen Leiter.
3. ca. 29,2 bis 32,0 s: Das Rot läuft aus deinem Pullover ins ganze Bild, die Kamera fährt an deiner Leiter hinab zu den Händen, die sie halten, GEHALTEN. Dann zieht sich das Rot zum roten Plus am Folgen-Knopf zusammen.

Nebenbei für den, der zweimal schaut: In Zeile 11 schlägt die Tastatur den Satz Wort für Wort selbst vor. So oft wird er getippt.

## 5. Paket für TikTok

### Caption
Du sagst „Jeder kann es schaffen“ und stehst dabei auf der Kaution deiner Eltern.
#psychologie #chancengleichheit #privileg #bildung #psychofalle

### Angepinnter Kommentar des Kanals
Fast niemand schafft es allein. Wer „wenn er nur will“ sagt, hat nie nach unten geschaut, wer seine Leiter hält.
(Geändert nach Abnahme 2: keine erfundene Angabe über den Kanal.)

### Titelbild B Papier
Papiergrund #F3EEE4, oben klein in Grau "PSYCHO-FALLE #7". Darunter drei Zeilen in Versalien, Inter Tight 800, Tusche, mindestens 150 px, alles in y 300 bis 1600 und x 100 bis 980:
WER HIELT
DEINE
LEITER?
"DEINE" in Rot mit Rotstift-Strich darunter (Rot heißt "du"). Darunter eine kleine Strichzeichnung in Tusche (ca. 11 px Linie): eine schmale Leiter, unten zwei Hände, die die Holme festhalten, sonst nichts. Vier Wörter, passt zur Regel "höchstens vier Wörter".
Ersatz, falls der Nutzer den Satz selbst auf dem Cover will: "JEDER / KANN ES / SCHAFFEN?" mit "SCHAFFEN?" in Rot, gleiche Zeichnung.
