# Szenenplan #18 "Nur einmal im Jahr" (30.12.2026, neue Fassung)

Text: `sprechtext_final.txt`, freigegeben, unverändert. Ersetzt `storyboard.md`. Schnitt "Wortbild", Aufbau wie `src/Drogen49.tsx`.

**Leitmotiv in einem Satz:** Deine Ausreden sind Spielkarten, und jede wird gestochen, bis nur das Feuerzeug bleibt.
Der Fächer in seiner linken Hand zählt mit: 5, 4, 3, 2, 1, 0. Jede Karte geht anders kaputt, und fast jede kaputte Karte ist die Tür ins nächste Bild. Am Schluss sammelt er alle wieder auf. Er hat nichts gelernt, deshalb läuft das Video von vorn.

Zeiten sind geschätzt (3 Wörter je Sekunde, 115 Wörter = 38,3 s, dazu 0,5 s Pause nach "Doppelmoral."). Im Bau gilt nur das Wort: `T(z, i)` = Zeile z, Wort i, beide ab 0 gezählt wie in `timeline.json`.

## 1. Übersicht

| Zeile (z) | Zeit | Szene | Was man sieht | Größe | Bild zur Stimme | Aufgabe | Karten in der Hand |
|---|---|---|---|---|---|---|---|
| 1 (0) nur einmal im Jahr | 0,0–3,7 | S1 Straße | Er hält die Karte NUR EINMAL hoch, die Plakette HALT DEINE FRESSE kracht darauf | halbnah, dann nah | doppelt | Hook | 5, dann 4 |
| 2 (1) fremdgeht | 3,7–6,7 | S2 Chat | Sie schreibt ihm genau seinen Satz. Sein Grinsen fällt | groß, dann halbnah | Gegenbild | Ertappt | 4 |
| 3 (2) Tradition | 6,7–9,3 | S3 Schulzimmer | Karte hängt an der Tafel, darunter der Rohrstock. Beide brechen im selben Moment | Totale | ergänzt | Beleg | 3 |
| 4 (3) Folg mir | 9,3–11,7 | S4 Gesicht | Sein Gesicht groß, Folgen-Karte wird angetippt | nah | doppelt | Folgen | 3 |
| 5a (4, Wort 0–8) Spaß, eine Million | 11,7–14,7 | S5 Klinik | Karte wendet sich und ist ein dunkles Fenster. Licht an: eine Pflegerin. Dann zwölf Fenster | nah, dann halbnah | ergänzt | Aha | 2 |
| 5b (4, Wort 9–21) Köln, scheißt drauf | 14,7–19,0 | S6 Köln | Die Klinik ist ein Haus von vielen, die ganze Stadt leuchtet. Er steht davor, mit dem Rücken zu ihr | Totale, dann halbnah | Gegenbild | Aha, Ertappt | 2 |
| 6 (5) nur daneben | 19,0–22,3 | S7 Gehweg | Sechs Leute mit Augenklappe. Jeder zweite tritt vor: nur daneben gestanden | Totale | ergänzt | Beleg | 1 |
| 7 (6) erlaubt | 22,3–25,0 | S8 Firma | Der Stempel ERLAUBT wird zur Münze, Münzen laufen aus seiner Tasche zum Chef | halbnah | Gegenbild | Warum (Geld) | 0 |
| 8 (7) Doppelmoral | 25,0–30,0 | S9 Zwei Kalender | Derselbe Mann, derselbe Böller, zwei Urteile. Dann liegen beide Bilder deckungsgleich übereinander | halbnah, dann nur Schrift | Gegenbild | Pointe 1 | 0 |
| 9 (8) Warum | 30,5–31,8 | S10 Dunkel | Er schaut in die leere Hand | Totale | ergänzt | Frage | 0 |
| 10 (9) kein Argument | 31,8–34,5 | S10 Dunkel | Taschenfutter hängt heraus, nichts drin. Rechts das Feuerzeug, links die leere Hand | nah | Gegenbild | Pointe 2 | 0 |
| 11 (10) scheißegal | 34,5–36,5 | S11 Straße | Zwei Riesenfelder: NOCH EINE AUSREDE? und SCHEISSEGAL? | halbnah | ergänzt | Frage | 0 |
| 12 (11) nächste Mal | 36,5–39,0 | S11 Straße | Er hebt alle Karten wieder auf und zieht dieselbe erste | halbnah | Gegenbild | Loop | 0, dann 5 |

Längster Ort: S9 mit 5,0 s. Elf Schauplätze statt sieben bis neun, weil die Regel "höchstens 5 s je Ort" bei 38 s nicht weniger zulässt. Der Fächer hält sie zusammen.

```
SCENE_LINE = [0, 1, 2, 3, 4, 4, 5, 6, 7, 8, 10]   // S6 beginnt mitten in Zeile 4, bei Wort 9
```

**NO_CAP** (steht schon auf einem Gegenstand, keine zweite Zeile dazu): `0: Halt deine Fresse` (Plakette), `0: nur einmal` (Karte), `1: nur einmal im Jahr` (Chatblase), `2: Tradition` (Karte, erstes Mal), `4: Macht Spaß`, `5: Ich pass auf`, `6: Ist erlaubt` (Karten), `7: asozial`, `7: Tradition` (Stempel). Alle anderen Wörter als `Zeile` hinter dem Kopf.
Kein Untertitelbalken (CI, Ausnahme Wortbild). Wörter liegen bei y 300 bis 800. Zwischen y 1250 und 1420 steht nie Text.

## 2. Grundstellung

- "du" = `FigH wer="du"`, X 380, Y 2010, S 1.5 (Kopfmitte etwa y 1450). S1, S2 und S11 benutzen genau diese Stellung.
- Linke Hand mit Fächer: `{a: 'gitter', dx: 50, dy: -64}`, Faust bei (194, 1620), Kartenmitten bei y 1440.
- Rechte Hand spielt aus: `{a: 'schildHoch', dx: 30}`, Faust bei (650, 1330). Die gespielte Karte steht bei **(710, 1100), 340 mal 480**. Merken: Hier steht in S2 auch das Handy.
- Mund bleibt zu, der Erzähler spricht alles. Alle Rollen `ruhig: true`, eine Geste je Satz, 0,7 bis 1,1 s, danach steht die Pose. In jeder Haltezeit läuft ein langsamer Push von 100 auf 104 %, damit nie mehr als 6 Bilder stillstehen.
- Rot nur bei "du": Pullover, sein Reizwort, sein Stempel, das rote Bild auf "Doppelmoral", die Flamme. Raketen in `#DDD3C2` (Nacht) und `#8E877C` (Papier), kein Gold.

## 3. Szene für Szene

### S1 Straße, 0,0–3,7
- **Bild 0:** Papiergrund, `Haeuser tag` (HeimwegWelt) mit y 1500, eine graue Rakete geht gerade auf (`Burst`, x 850, y 420, r 170). Oben hängt die Plakette HALT DEINE / FRESSE (Mitte 490, 440). Er hält die Karte NUR EINMAL. `Boeller` steht auf dem Gehweg bei (800, 1545), s 0.8, flip, `funke={false}`, `schnur={0.3}`. Niemand berührt ihn. Thema ohne Ton klar: Silvester, Böller, Ausrede.
- "Halt deine": Er schiebt die Karte stolz 40 px nach vorn (`stolz`).
- "Fresse" T(0,2): Plakette fällt in 0,13 s auf die Karte und drückt sie auf 16 % Höhe platt. Miene `ertappt`.
- "mit" T(0,3), **erster Bildwechsel bei 1,0 s**: Plakette schnellt nach oben weg, die Kamera fährt in 0,45 s auf Gesicht und Karte (z 1 auf 1.35 um 560, 1300).
- "Ich böller doch": Zeilen `„ICH` / `böller` (rot) / `DOCH`. "nur einmal" T(0,7): Die platte Karte klappt sich trotzig wieder auf, wie eine Ziehharmonika. "im Jahr": Zeile `IM JAHR.“`. Miene wieder `stolz`.
- **Geräusch:** 48980 (Metalltür, nur der Schlag) auf "Fresse". Dazu 394175 sehr leise als Bett.
- **Übergang 1, in die Karte hinein (0,5 s).** Auslöser "Jahr." Aus der weißen Kartenfläche wird der Chat, aus den Worten NUR EINMAL wird die Nachricht. Neuer Platz: Bildmitte. Rest: Die Kamera fährt an ihm vorbei.

### S2 Chat, 3,7–6,7
- `WhatsAppChat` (AppEcht), Handyrahmen wie `Handy` in Drogen49, zuerst groß (x 130 bis 850, ab y 800). Name "Schatz", avatar `schatz`, uhr 03:12, `gross`.
- Schon da: ich: "Wo warst du gestern?" Bei "deine Freundin" steht oben "schreibt …". Bei "nur" T(1,4) springt ihre Nachricht auf: **"War doch nur einmal im Jahr."**
- Zeilen: `UND WENN DEINE` / `Freundin`, dann Pause fürs Lesen (NO_CAP), dann `fremdgeht?` (rot).
- "Jahr" T(1,7): Kamera fährt in 0,45 s zurück, das Handy schrumpft auf (710, 1100), 372 breit, genau an den Platz der Karte. Er schaut darauf, noch `grinst`. "fremdgeht" T(1,8): Mundwinkel fallen in 0,3 s, `ertappt`. Grund `#DDD5C6`, Fächer mit 4 Karten.
- **Geräusch:** 403565 (Handy vibriert) mit der Nachricht.
- **Übergang 2, Display wird Tafel (0,5 s).** Auslöser "Ist" T(2,0). Er schlägt die Karte TRADITION auf das Handy, das Display geht aus. Das schwarze Rechteck kippt um 90 Grad und wächst zur Schultafel (x 60 bis 1020, y 820 bis 1240), der Handyrand wird Holzrahmen. Die Karte bleibt daran hängen. Rest: Die wachsende Tafel verdeckt ihn, er geht nach links aus dem Bild.

### S3 Schulzimmer, 6,7–9,3
- Wand `#E3DACA`, Tafel, Karte TRADITION bei (490, 1030), s 0.72. Davor Pult ab y 1330, darauf quer der Rohrstock (x 240 bis 840, y 1318). Leerer Raum, kein Kind, keine Hand.
- Zeilen: `KINDER` / `schlagen`, dann `WAR AUCH MAL` / `Tradition.` "schlagen" T(2,3): Der Stock rollt 20 px nach vorn und bleibt liegen, die Kamera schiebt sich näher.
- "Tradition" T(2,7): **Der Stock bricht in der Mitte, im selben Bild reißt die Karte an derselben Stelle durch.**
- **Geräusch:** 434143 (Korken, nur der erste Knack, 0,12 s) auf den Bruch.
- **Übergang 3, der Kartenhälfte nach (0,45 s).** Auslöser "Folg" T(3,0). Die rechte Kartenhälfte fällt, die Kamera fährt senkrecht mit nach unten bis zu seinem Gesicht, die Hälfte segelt an der Nase vorbei. Rest: Tafel und Pult ziehen oben aus dem Bild.

### S4 Gesicht, 9,3–12,2
- Papiergrund. Du groß: X 490, Y 2130, S 1.9, Blick folgt der Kartenhälfte, dann in die Kamera. Fächer mit 3 Karten.
- `FolgenKarte` (Wortbuehne) y 985, an T(3,0)+0,14, tipp T(3,2). Zeilen: `Folg mir,`, dann `WENN DU DIE` / `Wahrheit` / `VERTRÄGST.` (y 320, 560, 710). Bei "Wahrheit" schluckt er: `ertappt`, Lider kurz zu.
- "Macht Spaß" T(4,0): Folgen-Karte gleitet raus, an ihrer Stelle knallt die Karte MACHT SPASS hin (490, 1080), er `lacht`.
- **Geräusch:** 428634 (Tippen, start 3.05, dur 0.22) auf den Tipp.
- **Übergang 4, die Karte wendet sich (0,45 s).** Auslöser "Rund" T(4,2). Die Karte dreht sich um die Hochachse, ihre Rückseite ist ein dunkles Fenster. Aus dem Kartenrand wächst die Hauswand bis zum Bildrand. Rest: Die Wand deckt ihn zu, sein Lachen verschwindet hinter ihr.

### S5 Klinik bei Nacht, 12,2–14,7
- Zuerst nur das eine Fenster in Kartengröße. "eine" T(4,3): Licht an, darin eine Pflegerin, sie schiebt einmal den Tropfständer. "Million" T(4,4): Kamera fährt zurück (z 2.27 auf 1), zwölf Fenster, die Lichter gehen reihum an, in jedem arbeitet jemand (eine kleine Geste je Fenster, versetzt).
- Zahl: `RUND` und darunter wächst sie durch angehängte Nullen: **1** (zum einen Fenster), 1.000, **1.000.000**. Die volle Zahl steht genau auf "Million" und bleibt mindestens 1 s. Kein laufender Zähler, damit kein falscher Zwischenstand lesbar ist. Danach `LEUTE` / `helfen`, `UND` / `retten`.
- Quelle klein, zwei Zeilen `Beleg` (DoppelWelt), y 768 und 806, `c="#CFC6B5"`: "19 % im Gesundheits- und Sozialwesen, ab 14 Uhr" und "WSI 2025, Destatis 2026, eigene Hochrechnung". Bleibt bis "Das ist" T(4,14) stehen, also über den Übergang.
- **Geräusch:** 249931 (Lichtschalter) auf das erste Fenster.
- **Übergang 5, Rückflug (0,55 s).** Auslöser "an" T(4,9). Die Klinik schrumpft zu einem Haus in der Stadt, ihre Fenster werden Lichtpunkte. Platz: (300, 1120). Rest: Die Fassade bleibt als Haus stehen, nichts verschwindet.

### S6 Köln, 14,7–19,0
- Nacht, Dom mit zwei Türmen (Mitte x 700, y 810 bis 1230), Hohenzollernbrücke links, Rhein von y 1300 bis 1560 mit Spiegelungen. Über die Brücke fährt klein ein Rettungswagen. Keine Polizei zeigen, sie steckt nicht in der Million.
- `AN SILVESTER,` / `STATT ZU` / `feiern.` Bei "feiern" geht hinten eine Rakete auf. "Köln" T(4,17): Licht läuft in 0,6 s vom Dom aus über die ganze Stadt. Zeilen `DAS IST` / `ganz Köln.`
- "Und du" T(4,18): Du kommst von links (X 370, Y 2010, S 1.6), stehst mit dem Rücken zur Stadt und schaust in deine Karten. "scheißt" T(4,20): eine Geste, `schulterz` rechts, `grinst`. Der Dom bleibt rechts neben dem Kopf sichtbar. Zeilen `UND DU` / `scheißt drauf.` (rot `#E4574C`). Die Lichter bleiben alle an.
- **Geräusch:** 394175 (Feuerwerk aus der Ferne, leise).
- **Übergang 6, Lidschlag (0,2 s zu, 0,25 s auf).** Auslöser "pass auf" T(5,1). Er spielt die Karte ICH PASS AUF, ihr Bild ist ein offenes Auge. Das Auge blinzelt, und das ganze Bild blinzelt mit: zwei schwarze Lider schließen sich von oben und unten. Rest: Die Lider schneiden ihn ab, dahinter ist schon der Gehweg.

### S7 Gehweg, 19,4–22,3
- Papiergrund, `Haeuser tag` blass, Gehwegkante y 1540. Sechs Leute (`Ganz` aus WerteWelt, h 620, x 150 + i · 136): kumpel, schatz, nachbar, gastC, opa, leon. **Alle sechs tragen eine Augenklappe**, denn gezählt werden Augenverletzte. Keine Wunden, keine Tränen, eher verdutzt.
- "jeder zweite" T(5,4): Nummer 2, 4 und 6 treten 50 px vor. "stand nur" T(5,7): Die anderen drei werden zu grauen Schatten (Filter `SCHATTEN` aus Drogen49). "daneben" T(5,9): Nummer 2 hält nur eine Wunderkerze, Nummer 4 ein Glas (`Likoer`, KifferWelt), Nummer 6 nichts. Die Wunderkerze sprüht hell.
- Vorn zwischen 3 und 4 liegt seine Karte (490, 1440), s 0.5. Bei "daneben" klappt auch dem Auge auf der Karte eine Augenklappe zu. Gestochen.
- Zeilen: `ETWA JEDER` / `zweite`, `AUGEN-` / `VERLETZTE`, `STAND NUR` / `daneben.` `Beleg` y 830: "Augenkliniken Deutschland und Niederlande, 2008 bis 2023".
- **Geräusch:** 324895 (Raunen, kurz) auf "Augenverletzte".
- **Übergang 7, der Stempel drückt das Bild weg (0,45 s).** Auslöser "erlaubt" T(6,1). Von oben kommt ein runder Stempel auf die Kamera zu, bis er das Bild füllt. Er hebt ab, und auf neuem Papier steht der runde Abdruck ERLAUBT auf der Karte. Rest: liegt unter dem Stempel.

### S8 Firma, 22,5–25,0
- Links du (X 270, Y 2010, S 1.3), rechts am Schreibtisch der Chef (`wer="lehrer"`, X 800, S 1.3), auf dem Tisch ein Schild FIRMA. Kein Logo, kein echter Name.
- "Und" T(6,2): Der runde Abdruck löst sich von der Karte und kippt: Er ist eine Münze. "geldgeile" T(6,3): Sie rollt zum Chef, er `grinst`, und aus deiner Hosentasche laufen im Bogen weitere Münzen nach. Sein Stapel wächst. "verdienen" T(6,5): **192 MIO. €** bei y 640. "an dir" T(6,6): Du klopfst auf die Tasche, sie ist leer, `ertappt`. Die Karte fällt, die Hand ist leer.
- Zeilen: `UND` / `geldgeile` / `FIRMEN`, dann die Zahl, dann `AN` / `dir.` `Beleg` y 706: "Umsatz Feuerwerk 2025/26, Branchenverband VPI".
- **Geräusch:** 404477 (Glas, kurz und hell) auf die erste Münze.
- **Übergang 8, das Blatt fällt hinter die Münze (0,45 s).** Auslöser "Böllert" T(7,0). Der Chef schnippt die letzte Münze hoch. Hinter ihr fällt ein Papierbogen von oben über die ganze Szene. Die Münze bleibt davor stehen und ist jetzt die Julisonne (400, 930). Rest: liegt hinter dem Papier.

### S9 Zwei Kalenderbilder, 25,0–30,5
- Zwei `Rahmen` (KifferWelt), b 350, h 600, y 1150, x 290 und 690, Kopf JULI und 31.12. Links heller Tag mit der Münzsonne, rechts Nacht mit Rakete. Rechts liegt zuerst nur die graue Rückseite.
- Links `Ganz wer="duGrau"`, rechts `Ganz wer="du"`: **dieselbe Figur, dieselbe Pose, dasselbe Lachen, derselbe `Boeller` am Boden**, h 480. "Böllert einer" T(7,1): kleiner Knallstern am Boden (`stern`, BoellerWelt), er freut sich. "asozial" T(7,6): `Stempel` ASOZIAL in Tusche (290, 1370), gr 64, b 320.
- "Böllerst du" T(7,7): Rechts klappt das Blatt um, dasselbe Bild läuft noch einmal ab. "Tradition" T(7,11): `Stempel` TRADITION in Rot (690, 1370).
- "Das ist" T(7,12): Beide Rahmen gleiten zur Mitte und liegen deckungsgleich übereinander. "Doppelmoral" T(7,14): ganzes Bild rot, nur Schrift, `Doppel-` / `moral.` in Papierfarbe. Steht mindestens 0,9 s, darum 0,5 s Pause in `pausen.json`.
- Zeilen davor: `BÖLLERT EINER` / `im Juli,`, `IST ER`, `BÖLLERST` / `du,`, `IST ES`, `DAS IST`.
- **Geräusch:** 422079 (einzelner Knall) zweimal, völlig gleich laut. Auf "Doppelmoral" danach Stille.
- **Übergang 9, Rot wird dein Pullover (0,5 s).** Auslöser "Warum" T(8,0). Die rote Fläche zieht sich zusammen, bis sie genau der Pullover einer kleinen Figur im Dunkeln ist. Das Rot warst die ganze Zeit du. Rest: Außerhalb der Fläche ist sofort der dunkle Raum, die Schrift geht mit `bis`.

### S10 Dunkel, 30,5–34,5
- `#2B2822` mit hellerem Kreis `#4A443B`. Du ganz (`Ganz`, h 760, x 490, Füße 1540). `WARUM TUST` / `du das?` Bei "das" schaut er auf die linke Hand: kein Fächer mehr.
- "Weil du" T(9,0): Beide Hände ziehen das Taschenfutter heraus, zwei helle leere Zipfel. "Feuerzeug" T(9,3): Kamera fährt in 0,5 s nah (Bildgröße der Figur wie S 1.7), rechte Hand (`krugRaus`, dy -70) hebt das Feuerzeug, die Flamme geht an, ein Lichtkreis fällt auf sein Gesicht. Kein Böller im Bild. "hast": `stolz`.
- "kein Argument" T(9,6): Die linke Hand öffnet sich daneben (`offen`, dy -150), **leer**. Sein Stolz fällt, `ertappt`. Pose steht mindestens 0,8 s.
- Zeilen: `WEIL DU EIN` / `Feuerzeug` / `HAST.`, dann `UND KEIN` / `Argument.` (rot).
- **Geräusch:** 249931 (Klick) und ganz leise 394754 (Flamme). Sonst Stille.
- **Übergang 10, das Licht der Flamme füllt das Bild (0,5 s).** Auslöser "Noch" T(10,0). Der Lichtkreis um (790, 1400) wächst über den Rand, in ihm steht die helle Straße von S1. Die Flamme ist aus. Rest: Der Kreis schneidet das Dunkel ab.

### S11 Straße, 34,5–39,0 (Zeilen 11 und 12)
- Grundstellung, Straße wie Bild 0. Am Boden liegen die fünf Karten: platt, zerrissen, mit Klappe. Hände leer, Feuerzeug zugeklappt in der rechten Hand.
- "Noch eine Ausrede" T(10,0): Feld 1 schiebt sich von links ein, hell, x 100 bis 880, y 290 bis 560: `NOCH EINE` / `Ausrede?` "einfach scheißegal" T(10,4): Feld 2 von rechts, in Tusche, y 590 bis 860: `EINFACH` / `scheißegal?` Er schaut zu 1, dann zu 2. Beide stehen bis T(11,0), also als Standbild lesbar. Kein JA, kein NEIN.
- "Und bevor" T(11,0): Felder gehen nach links und rechts raus. `UND BEVOR DU` / `DAS` / `nächste Mal` / `SAGST:` `FolgenKarte` stumm, y 985, an T(11,0)+0,12, tipp T(11,3), weg LT-0,5.
- "bevor" bis "Mal" T(11,1) bis T(11,5): Er steckt das Feuerzeug weg, die fünf Karten fliegen nacheinander vom Boden in die linke Hand und sind wieder heil. Ein kleiner Funke läuft vom Feuerzeug an seinem Arm entlang nach oben in den Himmel, bis (850, 420).
- "sagst" T(11,6): Er zieht wieder NUR EINMAL. Die Plakette senkt sich an ihren Platz, der Funke geht als Rakete auf: Bild 0.
- **Geräusch:** 344644 (Papier) für die Karten, 394174 (eine Rakete) auf das letzte Bild.
- **Loop:** Figur mit `w = t - LT` wie in Drogen49, Rakete so setzen, dass ihr Alter im letzten Bild dem in Bild 0 minus einem Bild entspricht. Zeilen enden bei LT-0,42.

## 4. Vorhandene Bauteile

| Wofür | Export | Datei |
|---|---|---|
| Figuren | `FigH`, `Fig`, `Um`, `Svg`, `Grund`, `Korn`, `FolgenKarte`, `sprecher` | Wortbuehne.tsx |
| Ganze Personen mit Beinen | `Ganz` | WerteWelt.tsx |
| Große Wörter | `Zeile`, `passt` | Wortbild.tsx |
| Böller, Knallstern, Himmel, Stempel | `Boeller`, `stern`, `Himmel`, `Stempel` | BoellerWelt.tsx |
| Einzelne Rakete | `Burst` | SilvesterWelt.tsx |
| Häuser, hell und dunkel | `Haeuser` | HeimwegWelt.tsx |
| Chat | `WhatsAppChat` | AppEcht.tsx |
| Bilderrahmen, Glas | `Rahmen`, `Likoer` | KifferWelt.tsx |
| Ding am Kopf befestigen, Quelle | `AmKopf`, `Beleg` | DoppelWelt.tsx |
| Bewegungsunschärfe nur im Übergang | `Weichzug` | Uebergaenge.tsx |

Umbau an Vorhandenem (je eine Zeile): `Boeller` bekommt `farbe?: string` für Körper und Deckel, hier Grau `#A79F92` und `#8E877C`, weil Rot nur "du" gehört. Im Aufruf von `Stempel` ASOZIAL `c={TU}` setzen, sonst wird er rot.

## 5. Neu zu bauen (acht Teile, Vorschlag: `src/components/KartenWelt.tsx`)

**Zeichner**
1. **AusredeKarte und Fächer.** Karte 340 mal 480, Ecke 34, `HELLW`, Linie 9. Bild in der Mitte (Kalenderblatt, ovaler Rahmen, Grinsemund, Auge, runder Stempel), darunter das Wort in Grotesk 850, höchstens zwei Zeilen. Werte 0 bis 1: `platt` (Höhe bis 16 %, Unterkante bleibt), `um` (Drehung um die Hochachse, Rückseite dunkles Fenster mit Kreuz), `riss` (zwei Hälften, Zackenlinie, ±9 Grad), `klappe` (Augenklappe auf dem Auge). Fächer: `n` 0 bis 5 Karten zu 80 mal 116 Figureinheiten, Ursprung Faust, ±26 Grad, nur kleine Zeichen, kein Text.
2. **Feuerzeug und Taschenfutter.** Feuerzeug 34 mal 74 Figureinheiten, Ursprung Faust, `an` 0 bis 1: Flamme 60 hoch, außen `HELLW`, Kern Rot, Rand Tusche, flackert langsam. Taschenfutter: zwei helle Zipfel 60 mal 80 an der Hüfte von `Ganz`, `raus` 0 bis 1, fallen in 0,4 s heraus und hängen.
3. **Augenklappe und Wunderkerze.** Klappe in `AmKopf` mit `gesicht`: Tuschefläche 46 mal 40 auf einem Auge, ein Band um den Kopf. Wunderkerze, Ursprung Faust: Draht 150, acht kurze Striche in Papier und Grau, wechseln alle 3 Bilder.

**Illustrator**
4. **Plakette HALT DEINE FRESSE.** 700 mal 300, Tuschefläche, Papierschrift, FRESSE in Rot, Ecke 24, zwei Schrauben. `fall` 0 bis 1: von y 440 auf die Karte in 0,13 s, danach nach oben weg in 0,25 s.
5. **Schulzimmer.** Tafel 960 mal 420 mit Holzrahmen 26, wächst aus einem kleinen senkrechten Rechteck (`auf` 0 bis 1). Pult ab y 1330. Rohrstock 600 mal 22 mit gebogenem Griff, `bruch` 0 bis 1: zwei Hälften, ±16 Grad, Splitterkante, in 0,12 s.
6. **Klinikwand.** 4 mal 3 Fenster zu 150 mal 212, Abstand 190 mal 250, erste Reihe y 940. Dunkle Wand, Kreuz in Papierfarbe auf dem Dach. `licht` je Fenster 0 bis 1. Darin `Fig` s 0.3 (arzt, schatz, tante, fremd, bruder), ein Tropfständer, ein Klemmbrett.
7. **Köln bei Nacht.** Dom 220 breit, 420 hoch, zwei Spitzen, nur Umriss mit wenigen Rippen. Brücke mit drei Bögen, Rhein mit Spiegelstrichen, davor und dahinter Dächer. Etwa 300 feste Lichtpunkte, `welle` 0 bis 1 schaltet sie nach Abstand zum Dom ein. Rettungswagen 90 mal 44 als Fläche.
8. **Münze und Firmentisch.** Münze r 34 mit €, Papier und Grau, `kipp` 0 bis 1 vom Stempelabdruck ERLAUBT zur Münze. Strom: 14 Münzen auf einem Bogen von (330, 1500) nach (770, 1500), 0,9 s Flug, 0,1 s Abstand. Stapel wächst mit. Tisch 420 breit, Kante y 1540, Schild FIRMA.

Übergänge 6, 7, 9 und 10 sind reine `clipPath`-Masken in der Szenendatei, dafür entsteht kein Bauteil.
**Wenn die Zeit knapp wird**, in dieser Reihenfolge streichen: Rettungswagen, Brücke, Klemmbrett, Schrauben. Nie streichen: Fächerzahl, Kartenriss, deckungsgleiche Rahmen.

## 6. Die drei Momente

1. **5,0 s:** Seine eigene Ausrede kommt als Nachricht von ihr zurück, am selben Platz, an dem gerade noch seine Karte war.
2. **12,5 bis 17,5 s:** Aus einer Spielkarte wird ein Fenster, aus einem Licht werden zwölf, dann leuchtet ganz Köln, und er steht mit dem Rücken davor.
3. **28,8 bis 30,5 s:** JULI und 31.12. liegen deckungsgleich übereinander, es war immer dasselbe Bild. Rot. "Doppelmoral." Und das Rot schrumpft zu seinem Pullover.

## 7. Titelbild

Papiergrund, oben klein PSYCHO-FALLE #18. Zeilen: **DU** (rot, unterstrichen) `HAST` / `kein` / `Argument.` Vier Wörter. Darunter `FigH wer="duHell"` (damit nur DU rot ist), halbnah: rechts das Feuerzeug mit Flamme, links die offene leere Hand, Blick `ertappt`. Alles zwischen y 300 und 1600. Aufbau wie `CoverDrogen49`.

## 8. Vor dem Bau klären

- **192 Mio. €:** Laut `beleg.md` wurde nur der Suchauszug gelesen, nicht die Mitteilung. Nach den Kanalregeln kommen solche Zahlen nicht ins Video. Entweder die VPI-Mitteilung vom 15.05.2026 öffnen und bestätigen oder die Zahl und die Quelle weglassen. Die Münzen tragen die Szene auch allein.
- **Augenklappen:** Geändert gegenüber der Idee "jeder zweite bekommt eine Klappe". Das hieße, jeder zweite Mensch wird verletzt. Die Studie sagt: Von den Verletzten stand etwa jeder zweite nur daneben.
- **Länge:** Geschätzt 39 s, Ziel 30 bis 38. Liegt die Aufnahme darüber, die Pausen zwischen den Zeilen kürzen, nicht die nach "Doppelmoral.".
- **Geräusche:** nach Titel in `quellen.md` ausgewählt, nicht angehört.

## 9. Prüfliste

1 Leitmotiv ja. 2 Gegenbild in sechs Zeilen, Doppelung in zwei (1 und 4) ja. 3 Bild 0 und Augen-Studie ohne Ton verständlich ja. 4 Blickpunkt: Karte, Handy und Tafel übernehmen den Platz des vorigen Dings ja. 5 Größe wechselt, nah in S1, S4, S5 und S10 ja. 6 Zweiter Reiz in den Zeilen 1, 5 und 8 ja. 7 Zehn Übergänge, alle verschieden, mit vier Angaben, keiner mit Deckkraft ja. 8 "Doppelmoral" steht 0,9 s, sofern die Pause gesetzt ist ja. 9 Zahl ohne falschen Zwischenstand ja. 10 Wichtiges oberhalb y 1550 und links von x 880 ja, im Bau an Fächerhand und Böller nachmessen.
