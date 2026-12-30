#!/usr/bin/env python3
"""Prüft einen Sprechtext, bevor etwas gezeichnet wird. Aufruf: python3 tools/textpruefung.py datei.txt [weitere …] [--kurz]
--kurz: Testlänge 20 bis 30 s. Mehrere Dateien: eine Zeile je Text zum Vergleichen.
Der Abschnitt ohne du misst den Tatsachen-Teil, also Studie oder Zahl als Szene. Drei gegen drei Videos, das ist ein Hinweis und kein Beweis.
Das Skript findet Regelbrüche und misst Längen. Ob ein Satz trifft, entscheiden autor und regisseur."""
import re, sys
ZAHL = r"\b(null|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|\w*(hundert|tausend|zig|ßig|zehn)\w*|Millionen?|Milliarden?|Prozent|jede[rs]? (dritte|vierte|fünfte|zweite)\w*)\b"
DU = r"\b(du|dich|dir|dein\w*|ihr|euch|euer|eure\w*)\b"
def lies(p):
    z = [q.strip() for q in open(p, encoding="utf-8") if q.strip()]
    return [re.sub(r"^\[\w+\]\s*", "", q) for q in z]
def werte(p):
    z = lies(p); t = " ".join(z); n = [len(re.findall(r"[\wäöüß’']+", q)) for q in z]; W = sum(n)
    ohne = lauf = 0
    for q, k in zip(z, n):
        lauf = 0 if re.search(DU, q, re.I) else lauf + k
        ohne = max(ohne, lauf)
    s = [x for x in re.split(r"(?<=[.?!:])\s+|(?<=[.?!]“)\s+", t) if x]
    return {"z": z, "t": t, "n": n, "W": W, "sek": W / 3.0, "ohne": ohne / 3.0, "lang": max((len(x.split()), x) for x in s), "satz": W / len(s), "zahl": [m.group() for m in re.finditer(ZAHL, " ".join(z[1:-1]), re.I)]}
def pruefe(p, kurz):
    w = werte(p); z, t = w["z"], w["t"]; F, H = [], []
    lo, hi = (20, 30) if kurz else (30, 38.5)
    if not z[0].startswith("Halt deine Fresse mit "): F.append("Einstieg fehlt: Halt deine Fresse mit „…“ oder mit deiner Doppelmoral.")
    if len(re.findall(r"\w+", z[0])) > 11: F.append(f"Erster Satz zu lang ({len(re.findall(r'[\w]+', z[0]))} Wörter, höchstens 11)")
    if not re.search(DU, z[1], re.I): F.append(f"Zweiter Satz spricht niemanden an: {z[1]}")
    fo = [i for i, q in enumerate(z) if re.search(r"\bfolg mir\b", q, re.I)]
    if not fo: F.append("Folg-Satz fehlt: Folg mir, wenn du die Wahrheit verträgst.")
    elif not 24 <= sum(w["n"][:fo[0]]) <= 46: F.append(f"Folg-Satz an falscher Stelle: nach {sum(w['n'][:fo[0]])} Wörtern, Soll 24 bis 46 (etwa 10 bis 14 s, Nutzer 27.12.2026)")
    # Zwei Formen (Nutzer 27.12.2026): "... Ja oder nein." oder "Was ist schlimmer? Bekifft oder besoffen?"
    wahl = next(((i, m) for i, q in enumerate(z) if (m := re.search(r"^Also:.*?(\w+) oder (\w+)[?.]$", q)) and m[2].lower() != "nein"), None)
    # dritte Form: "Was ist schlimmer? Nach Gewicht sortieren oder nach Größe?" mit längeren Antworten
    if not wahl: wahl = next(((i, m) for i, q in enumerate(z) if (m := re.search(r"^Also: Was ist \w+\? (.+?),? oder (.+)\?$", q))), None)
    # vierte Form seit 30.12.2026: "Noch eine Ausrede oder einfach scheißegal?" im letzten Drittel, ohne "Also:"
    if not wahl: wahl = next(((i, m) for i, q in reversed(list(enumerate(z))) if i >= len(z) - 3 and (m := re.search(r"^(.+?),? oder (.+)\?$", q))), None)
    a, b = (wahl[1][1], wahl[1][2]) if wahl else ("Ja", "Nein")
    fr = [wahl[0]] if wahl else [i for i, q in enumerate(z) if re.search(r"\?.*Ja oder nein\.", q)]
    if not fr: F.append("Zuschauerfrage fehlt: Ja oder nein. oder eine Wahl zwischen zwei Lagern")
    else:
        if sum(w["n"][:fr[0]]) < 0.55 * w["W"]: F.append("Zuschauerfrage zu früh: erst nach der Erklärung (Nutzer 27.12.2026)")
        if not wahl and (not re.search(rf"(^|\W){a}\? \w", t, re.I) or not re.search(rf"(^|\W){b}\? \w", t, re.I)): F.append(f"Nur eine Antwort bedient: je ein Satz für {a}? und {b}?")
    for i in fr:
        q = z[i]
        if re.search(r"\b(Frauen|Männer|Mädchen|Jungs|Jungen|Eltern|Mütter|Väter)\s*:", q): F.append(f"Frage geht nur an eine Gruppe: {q}")
        if re.search(r"\b(hast du|hat dir|bist du)\b.*\b(schon|jemals|mal|zuletzt)\b", q, re.I): F.append(f"Frage verlangt ein Geständnis, besser nach einer Haltung fragen: {q}")
    m = re.search(r"\b(meinen wir nicht dich|ganz ruhig|stimmt, nicht alle|natürlich nicht alle|ist ja nicht schlimm|nur zum Nachdenken)\b", t, re.I)
    if m: F.append(f"Beschwichtigung nimmt den Streit raus: {m.group()}")
    if not z[-1].endswith(":"): F.append("Letzte Zeile muss mit Doppelpunkt in Satz 1 führen")
    if re.search(r"\d", t): F.append("Zahlen ausschreiben: " + ", ".join(re.findall(r"\S*\d\S*", t)))
    if re.search(r"[–—]", t): F.append("Gedankenstrich im Text")
    m = re.search(r"\b(nahtlos|ganzheitlich|vielschichtig|entscheidende Rolle|Studien zeigen|Experten sagen|nicht nur\b.*\bsondern auch|Zusammenspiel|letztendlich|im Grunde)\b", t, re.I)
    if m: F.append(f"Floskel: {m.group()}")
    if not lo <= w["sek"] <= hi: F.append(f"Länge etwa {w['sek']:.0f} s ({w['W']} Wörter), Soll {lo:.0f} bis {hi:.0f} s")
    if w["lang"][0] > 14: H.append(f"Langer Satz ({w['lang'][0]} Wörter): {w['lang'][1]}")
    if w["ohne"] < 8: H.append(f"Längster Tatsachen-Teil (ohne du oder ihr) nur {w['ohne']:.0f} s. Bei #6, #7 und #8 waren es 11 bis 16 s, bei #9 bis #11 rund 3 s")
    if not w["zahl"]: H.append("Keine Zahl im Text. #7 und #8 hatten eine aus Deutschland")
    if re.search(r"\bman\b", t): H.append("„man“ statt „du“")
    print(f"{p}: {w['W']} Wörter, etwa {w['sek']:.0f} s, {w['satz']:.1f} Wörter je Satz"); [print("  Fehler:", x) for x in F]; [print("  Hinweis:", x) for x in H]
    print("  Vom Menschen zu prüfen: Stolz-Satz? Kommentarprobe (fünf Punkte in GILT_JETZT.md)? Zwei Lager in je sechs Wörtern? Pointe am Satzende? Jeder Satz mit aber oder deshalb verbunden?")
    return len(F)
a = [x for x in sys.argv[1:] if not x.startswith("--")]
if len(a) > 1:
    print("Wörter  etwa s  je Satz  längster  s ohne du  Zahlen  Datei")
    for p in a: w = werte(p); print(f"{w['W']:6}  {w['sek']:6.0f}  {w['satz']:7.1f}  {w['lang'][0]:8}  {w['ohne']:9.1f}  {len(w['zahl']):6}  {p}")
else: sys.exit(1 if pruefe(a[0], "--kurz" in sys.argv) else 0)
