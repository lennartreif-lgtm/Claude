# Weiter am 01.01.2027

Der Nutzer hat am 31.12.2026 gesagt: Themen merken, morgen weiter.

## Offen, Entscheidung des Nutzers

1. Video für den 01.01., 12:15 Uhr: Vorschlag „Meine Freunde kommen zuerst“ (`public/ep-freunde/`, Text fertig, regisseur 9 unter der Bedingung, dass die Zahl hält). „Ich bin morgen krank.“ (`public/ep-krank/`) dann am ersten Arbeitstag. Für keinen der beiden Texte gibt es eine Freigabe zum Bau.
2. Testfilm: gebaut am 31.12., 6,6 s, 60 Bilder je Sekunde, `out/testfilm_cinetic.mp4` (nicht im Repo). Urteil des Nutzers steht aus. Leitidee: „NUR EINMAL IM JAHR“ bleibt stehen, während die Welt darum wechselt (Straße, Knall, Rot, Chat, Handy).
   Bau: Figuren als durchsichtige Bilder aus Remotion (`src/versuch/index.tsx`), Schrift und Übergänge in Python (`src/versuch/film.py`, `lauf.sh`) mit den Modulen lettering, kinetic, fx, stage von Leonxlnx/cinetic @07e41b2 (MIT). Der Code von Cinetic liegt nicht im Repo, sondern muss in den Scratchpad geklont werden. Pakete: numpy, scipy, opencv-python-headless, skia-python, uharfbuzz, dazu libegl1 und libgl1.
   Fassung 2 (`out/testfilm_cinetic_v2.mp4`, `src/versuch/hg.py`): Nutzer fand Fassung 1 zu eintönig, nur eine Farbe im Hintergrund, wollte es aufregender ohne zu viele Reize. Jetzt hat jede Szene ein eigenes Licht: Nacht mit warmen Fenstern, Rot mit Strahlen, warmer Chat, Zimmer, das bei „heulst“ kalt wird und in dem es draußen regnet. Urteil steht aus.
   Urteil des Nutzers, 31.12.2026: "Bleib trotzdem beim gleichen CI, also übertreib jetzt nicht mit zu vielen Sachen. Wichtig ist vor allem mir, dass es weiterhin sehr clean bleibt, dass die Motion, die Übergänge, wie zum Beispiel mit der Zündschnur sowas, schön gestaltet ist." Die bunten Hintergründe aus Fassung 2 kommen also nicht. Dazu bestellt: häufige Übergänge, Motions, Schnittarten, Personen und Utensilien schon vorbauen. Gebaut in `baukasten/` (README lesen), Musterfilm `out/baukasten.mp4`. Mit "Alles was du nicht in den Vorschlägen brauchst vergisst du einfach wieder" meinte er die ungenutzten GitHub-Sachen, die sind raus. Zu den Übergängen: "muss noch deutlich mehr deutlich kreativer und cleanere Sachen passieren". Gebaut: sechs Verwandlungen (Tabelle in `baukasten/README.md`), Ausschnitt `baukasten/freunde.py`, geliefert als `out/freunde_uebergaenge.mp4`, Urteil offen. Beim Bau beachten: Der leere Stuhl stand im Ausschnitt 32 Bilder still (Regel höchstens 6), dort braucht es Bewegung. Text für 01.01.: `public/ep-freunde/sprechtext.txt`, Fassung 3, Freigabe offen.
   Tokens, gemessen in der Hauptsitzung ohne Teammitglieder, gewichtet (Ausgabe 5, neue Eingabe 1,25, Zwischenspeicher 0,1), in Tausend: Böller-Video Grundbau 2.551, seine Korrekturen 3.760, Testfilm Fassung 1 722 für 6,6 s (mit Codeprüfung und Einrichtung). Je Sekunde Film: 66 gegen 110.
   Prüfung: skillspector 32 von 100, CAUTION, kein Fund HIGH oder CRITICAL. In lettering, kinetic, fx kein Netz, kein Programmaufruf, kein Schreiben ohne Auftrag; stage ruft nur ffmpeg und ffprobe. Der Nutzer hat den Testfilm danach verlangt. Für dauerhafte Übernahme noch einmal fragen.

## Themen in meiner Reihenfolge

Linie: ein Verhalten durchgehend roasten, am Ende ein kurzer Satz zur Relativierung. Die Spitzen sind Entwürfe. Zahlen vor dem Einsatz am Original prüfen.

1. Freunde: „Meine Freunde kommen zuerst.“ Text fertig.
2. Geld: „Unter Freunden rechnet man nicht.“ Jeden Cent zurückwollen, selbst gern nehmen. Fünf Jahre gratis mitfahren, dann 1,50 Euro für die Cola verlangen. Für mein Geld pleite, für Ibiza nicht. Armut nie verspotten.
3. Vapen: „Ich kann jederzeit aufhören.“ USB-Stick mit Erdbeergeschmack, drei Raucherpausen, aber über zwei Klogänge meckern, Endlosscrollen zum Einatmen. Rücksichtslosigkeit angreifen, nie die Sucht.
4. Gym: „Ich kümmer mich um meinen Körper.“ Drei Übungen, zwölf Selfies. Das Outfit war öfter in der Story als im Gym. Nur im Januar stark. Anfänger und Körper sind tabu. Der Nutzer verkauft selbst Mitgliedschaften, seine Entscheidung steht aus.
5. Gastro: „Ich bin zu jedem nett.“ Süß zum Date, schnipsen nach dem Kellner. Trinkgeld weglassen.
6. Lästern: „Ich bin halt ehrlich.“ Ehrlich zu allen außer zu dem, um den es geht. Vorne Umarmung, hinten sieben Minuten Sprachnachricht.
7. TikTok: „Ich hab keine Zeit.“ Große Pläne, vier Stunden Fremden beim Tanzen zugesehen. Ähnelt dem älteren Handy-Video, deshalb hinten.

Raus: Kinder im Restaurant, Partner-Handy, Schwarzfahren. Wehrdienst nur mit Ja des Nutzers.
Belege und mehr Material: `THEMEN_2026-12-31.md`.
