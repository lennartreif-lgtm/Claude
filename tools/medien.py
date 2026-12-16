"""Hilfen für den Videoschnitt.

  python3 tools/medien.py freistellen BILD AUSGABE.png [--modell u2net_human_seg]
      Stellt Personen (oder mit --modell u2net beliebige Motive) frei.
      Ergebnis: PNG mit Alphakanal, z. B. für Text hinter einer Person:
      Foto unten, Text in der Mitte, freigestellte Person oben.

  python3 tools/medien.py takt AUDIO AUSGABE.json [--dauer 60]
      Findet Tempo, Schläge und Einsätze (Onsets) in Musik oder Stimme.
      Damit lassen sich Schnitte auf den Takt legen, z. B. auf "Dreamers".

Abhängigkeiten: pip install librosa "rembg[cpu]"
Das Modell (176 MB) lädt rembg beim ersten Aufruf von github.com nach ~/.rembg.
"""
import argparse
import json


def freistellen(quelle, ziel, modell):
    from PIL import Image
    from rembg import new_session, remove

    bild = Image.open(quelle).convert("RGB")
    ergebnis = remove(bild, session=new_session(modell))
    ergebnis.save(ziel)
    print(f"{ziel}: {ergebnis.size[0]}x{ergebnis.size[1]}")


def takt(quelle, ziel, dauer):
    import librosa

    y, sr = librosa.load(quelle, sr=22050, duration=dauer)
    tempo, schlaege = librosa.beat.beat_track(y=y, sr=sr, units="time")
    einsaetze = librosa.onset.onset_detect(y=y, sr=sr, units="time")
    daten = {
        "tempo_bpm": round(float(tempo[0] if hasattr(tempo, "__len__") else tempo), 1),
        "schlaege": [round(float(t), 3) for t in schlaege],
        "einsaetze": [round(float(t), 3) for t in einsaetze],
    }
    with open(ziel, "w") as f:
        json.dump(daten, f)
    print(f"{ziel}: {daten['tempo_bpm']} BPM, {len(daten['schlaege'])} Schläge, "
          f"{len(daten['einsaetze'])} Einsätze")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="befehl", required=True)
    f = sub.add_parser("freistellen")
    f.add_argument("quelle")
    f.add_argument("ziel")
    f.add_argument("--modell", default="u2net_human_seg")
    t = sub.add_parser("takt")
    t.add_argument("quelle")
    t.add_argument("ziel")
    t.add_argument("--dauer", type=float, default=None)
    a = p.parse_args()
    if a.befehl == "freistellen":
        freistellen(a.quelle, a.ziel, a.modell)
    else:
        takt(a.quelle, a.ziel, a.dauer)


if __name__ == "__main__":
    main()
