---
name: quellen-recherche
description: Wissenschaftliche Quellen für Hausarbeiten und Forschung finden, prüfen, zitieren und mit Seitenzahl belegen (OpenAlex, PubMed, Crossref, Unpaywall). Nutzen, wenn der Nutzer Studien, Literatur, Quellen, Belege, einen Forschungsstand, ein Literaturverzeichnis oder Zitate braucht oder PDFs von Studien auswerten will.
---

# Quellen-Recherche

Werkzeug: `python3 .claude/skills/quellen-recherche/scripts/quellen.py <befehl>` (vom Repository-Ordner aus). Ergebnisse, Literaturdateien und das Suchprotokoll landen in `recherche/` (steht in `.gitignore`, wird nie committet; das Repository ist öffentlich).

Sind die Konnektoren Consensus, OpenAlex, PubMed oder Scite in der Sitzung geladen, diese zuerst nutzen. Das Skript ist der Weg, der immer geht.

## Befehle

| Befehl | Zweck |
|---|---|
| `suche "begriffe" [--db openalex\|pubmed\|beide] [--n 10] [--von 2018] [--bis 2026] [--reviews] [--oa] [--min-zit 20] [--sort relevanz\|zitationen\|neu] [--genau]` | Literatur suchen (`--genau`: nur Titel und Abstract), schreibt Treffer als JSON und eine Zeile ins Suchprotokoll |
| `abstract DOI...` | Abstract lesen |
| `pruefen DOI...` | DOI existiert? Zurückgezogen? Freier Volltext? |
| `verwandt DOI [--richtung zitiert\|quellen]` | Wer zitiert die Arbeit / was zitiert sie (Schneeballsuche) |
| `zitat DOI... [--stil apa\|bibtex\|ris] [--datei name]` | Literaturangabe erzeugen; RIS/BibTeX für Zotero oder Citavi |
| `laden DOI...` | freies Volltext-PDF nach `recherche/pdf/` laden (Unpaywall, auch Springer/Nature) |
| `pdf DATEI begriff... [--seiten-offset N]` | Fundstellen mit Seitenzahl in einem PDF (Druckseite aus den PDF-Seitenlabels) |
| `beleg DATEI "zitat"...` | Steht das wörtliche Zitat so im PDF, und auf welcher Druckseite? |
| `screenshot DATEI "zitat"... --name Autor2023` | Zitat gelb markiert als PNG ausschneiden (Nachweis im Anhang) |

## Ablauf: Quellen finden

1. Thema in eine Forschungsfrage und 2 bis 4 Suchbegriffe zerlegen, auf Englisch (dort stehen die meisten Studien) und bei Bedarf Deutsch. Dem Nutzer die Begriffe kurz nennen.
2. Erst Überblick: `suche ... --reviews --genau`, dann Primärstudien. Für Medizin, Sport, Ernährung, Psychologie `--db beide`. Kurze, präzise Begriffe (3 bis 5 Wörter). `--sort zitationen` nur zusammen mit `--genau`, sonst kommen fachfremde Klassiker nach oben (Test 15.12.2026: Suche zu Melanom-KI lieferte YOLO-Bilderkennung).
3. Aus den besten 2 bis 3 Reviews per `verwandt` weitersuchen.
4. Kandidaten mit `abstract` lesen, nicht nur Titel.
5. Jede Quelle, die in die Arbeit soll, mit `pruefen` gegenchecken. Zurückgezogene oder nicht auffindbare Quellen fliegen raus.
6. Dem Nutzer eine Tabelle geben: Kurzbeleg (Autor, Jahr), Titel, Studientyp, Stichprobe falls bekannt, Kernaussage in einem Satz, Zitationen, freier Volltext ja/nein. Sortiert nach Bedeutung für die Forschungsfrage.

Bewertung einer Quelle: Metaanalyse und systematisches Review vor RCT vor Beobachtungsstudie vor Einzelmeinung. Dazu Erscheinungsjahr, Zitationen im Verhältnis zum Alter, Fachzeitschrift statt unbekanntem Verlag. Unbekannte Zeitschriften mit 0 Zitationen nur nach Rückfrage verwenden.

## Ablauf: mit Quellen arbeiten

- Zuerst die Vorgaben der Schule oder Hochschule lesen (Zitierweise, Fußnoten, Mindestzahl wörtlicher Zitate, Nachweis per Screenshot, KI-Regeln) und danach arbeiten.
- Bestehende Arbeit prüfen: alle DOIs mit `pruefen`, PDFs mit `laden`, jedes wörtliche Zitat mit `beleg`, Seitenzahlen der Fußnoten stichprobenartig mit `pdf`. Ergebnis als Liste: stimmt / Seite abweichend / nicht gefunden.
- Volltexte nur aus freien Quellen (Link aus `suche`/`pruefen`) oder aus PDFs, die der Nutzer hochlädt. Bezahlartikel: Nutzer bitten, das PDF über die Hochschulbibliothek zu besorgen.
- Exzerpt je Quelle: Fragestellung, Methode, Stichprobe, Ergebnis mit Zahlen, Grenzen, wörtliche Zitate mit Seitenzahl. Seitenzahl immer aus `pdf` ermitteln. Weicht die Druckseite von der PDF-Seite ab, `--seiten-offset` setzen.
- Literaturverzeichnis: `zitat ... --stil apa` für den Text, zusätzlich `--stil ris --datei literatur.ris` für Zotero/Citavi. Andere Zitierweise (Harvard, deutsch mit Fußnoten) auf Wunsch aus denselben Daten setzen.
- Für den Methodenteil liegt das Suchprotokoll in `recherche/suchprotokoll.csv` (Datum, Datenbank, Suchbegriff, Filter, Trefferzahl).

## Harte Regeln

- Nie eine Quelle, DOI, Seitenzahl, Zahl oder ein Zitat nennen, das nicht aus einem Werkzeugergebnis oder einem vorliegenden PDF stammt.
- Abstract-Wissen als solches kennzeichnen, wenn der Volltext nicht gelesen wurde.
- Der Container ist flüchtig. Am Ende die Dateien aus `recherche/` (Literaturliste, RIS/BibTeX, Exzerpte) mit SendUserFile an den Nutzer schicken oder auf Wunsch in Notion ablegen.
- Crossref und Semantic Scholar drosseln ohne Kontaktadresse (429); das Skript wartet und versucht es erneut. Semantic Scholar und Europe PMC sind freigegeben, aber nicht im Skript.
- PMC- und Europe-PMC-PDFs blockieren Skripte; `laden` nutzt die Verlags-PDFs. Andere Verlage (Wiley, Elsevier, Taylor & Francis) sind nicht freigegeben: dann den Nutzer um das PDF bitten.
- `screenshot` braucht PyMuPDF (`pip install pymupdf`, wird vom Setup-Skript installiert).
