# Gemalte Bilder ohne Kosten (seit 24.12.2026)

Reihenfolge: hol.py (Text-Teil von FLUX.2 klein 4B auf int8 schrumpfen) → kodier.py (Texte in Vektoren) → mal.py (malen, 720 x 1280, rund 2 bis 4 min je Bild auf 4 Kernen, 8 GB) → vorbereiten.py (CI-Farben, volle Größe, Zustände) → tiefe.py (Tiefenkarten) → film.py je Paket.

- Modelle (alle frei nutzbar): FLUX.2-klein-4B (Apache-2.0), Depth-Anything-V2-Small (Apache-2.0), RIFE (MIT), Real-ESRGAN anime 6B (BSD-3). Nur Gewichte geladen, Rechenwege selbst geschrieben.
- Gleiche Person: Ausschnitt des Gesichts als Vorlage mitgeben. Zustände (Lider, Blick) nur als Gesichtsausschnitt 512 x 512 ändern, dann bleibt der Rest deckungsgleich.
- Zwischenbilder klappen bei Lidern, Brauen, Mund. Kopfdrehungen verschmieren: Schnitt statt Zwischenbild.
- Hände immer nachzählen, Logos und Ränder prüfen.
- Nie zwei Malläufe gleichzeitig (Speicher).
