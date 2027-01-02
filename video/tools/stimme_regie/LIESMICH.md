# Stimme mit Betonungsplan

Regeln dazu: `.claude/skills/viral-content-os/BETONUNG.md`. Muster: `video/public/ep-freunde/betonung.txt` und `regie.txt`.

1. `export EP=video/public/ep-NAME ARBEIT=<Scratchpad>/aufnahmen`
2. `python auf.py 1 2 3 4 5 6 7 8 9 10 11 12` (im Hintergrund, etwa 1,5 bis 2 min je Durchgang)
3. `python -c "import wahl; wahl.alle('*')"` schreibt alle Aufnahmen mit
4. `ZEIGE="0 2" python satz.py $ARBEIT/neu.wav` wählt je Satz die beste und zeigt Alternativen. Schlechte Aufnahmen in `$ARBEIT/sperre.json` eintragen: `{"8":["datei.wav"]}`
5. `psola.py` zieht einzelne Wörter höchstens 2,5 Halbtöne nach, nur wenn keine Aufnahme passt
6. Zusammenschnitt neu mitschreiben, dann `mess.py WAV TIMELINE betonung.txt`. Abnahme ab 90 % der Kerne

7. `pausen.py NEU.wav ZIEL.npy "8:0.3 28:-0.1"` verlängert oder kürzt die Pause vor einem Wort
8. Pflicht: die fertige Stimme am Stück mitschreiben lassen und jede Zeile gegen den Sprechtext lesen. Meldet `satz.py` bei einem Satz `w1`, ist meist etwas abgeschnitten (bei #22 „Klarna-König“ ohne König, „Und meine? Und meine?“ statt „Und meine fünfzig?“). Erst weiter, wenn überall `w0` steht.

9. `pegelzeit.py STIMME.npy timeline.json schreiben` setzt die Wortzeiten auf den hörbaren Beginn. Die Mitschrift setzt Wörter nach einer Pause bis zu 0,45 s zu früh an, dann kommt die Schrift vor dem Ton.
10. Pflicht: `stille.py STIMME.npy timeline.json` muss „zu lang: 0“ melden. Mitten im Satz höchstens 0,20 s Stille, zwischen Sätzen 0,55 s.
11. Für schnelle, harte Zeilen: `druck.py 0 1 2` zeigt die druckvollsten Aufnahmen, `WAEHLE="1:regie-e-3-9" python satz.py …` legt sie fest, `tempo.py NEU.wav ZIEL.wav sprechtext.txt 1.15 1.17 …` beschleunigt je Zeile ohne höhere Stimme (vor Schritt 7).

Aufnahmen, Mitschriften und Stimmspuren bleiben außerhalb des Repos.
