# Stimme mit Betonungsplan

Regeln dazu: `.claude/skills/viral-content-os/BETONUNG.md`. Muster: `video/public/ep-freunde/betonung.txt` und `regie.txt`.

1. `export EP=video/public/ep-NAME ARBEIT=<Scratchpad>/aufnahmen`
2. `python auf.py 1 2 3 4 5 6 7 8 9 10 11 12` (im Hintergrund, etwa 1,5 bis 2 min je Durchgang)
3. `python -c "import wahl; wahl.alle('*')"` schreibt alle Aufnahmen mit
4. `ZEIGE="0 2" python satz.py $ARBEIT/neu.wav` wählt je Satz die beste und zeigt Alternativen. Schlechte Aufnahmen in `$ARBEIT/sperre.json` eintragen: `{"8":["datei.wav"]}`
5. `psola.py` zieht einzelne Wörter höchstens 2,5 Halbtöne nach, nur wenn keine Aufnahme passt
6. Zusammenschnitt neu mitschreiben, dann `mess.py WAV TIMELINE betonung.txt`. Abnahme ab 90 % der Kerne

Aufnahmen, Mitschriften und Stimmspuren bleiben außerhalb des Repos.
