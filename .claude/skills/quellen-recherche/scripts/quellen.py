#!/usr/bin/env python3
"""Quellen finden, prüfen, zitieren und in PDFs belegen.

Nur Standardbibliothek plus pypdf (für den Befehl pdf). Schnittstellen:
OpenAlex, PubMed (NCBI E-utilities), Crossref, Unpaywall.
Ergebnisse und Suchprotokoll landen in ./recherche/ (in .gitignore).
"""
import argparse, csv, datetime, http.cookiejar, unicodedata, json, os, re, sys, time, urllib.parse, urllib.request

UA = "quellen-recherche/1.0 (literature search client)"
UNPAYWALL_MAIL = "research-client@example.org"  # Unpaywall verlangt eine Adresse; bewusst keine private
OUT = os.path.join(os.getcwd(), "recherche")


def get(url, raw=False, tries=5):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read().decode("utf-8", "replace")
                return data if raw else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if e.code in (429, 500, 502, 503) and i < tries - 1:
                ra = e.headers.get("Retry-After", "")
                time.sleep(min(30, int(ra)) if ra.isdigit() else 3 * (i + 1)); continue
            raise
        except urllib.error.URLError:
            if i < tries - 1:
                time.sleep(2); continue
            raise


def norm_doi(d):
    if not d:
        return None
    return re.sub(r"^(https?://(dx\.)?doi\.org/|doi:)", "", d.strip(), flags=re.I).lower()


def protokoll(db, query, filt, total):
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, "suchprotokoll.csv")
    neu = not os.path.exists(p)
    with open(p, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f, delimiter=";")
        if neu:
            w.writerow(["Datum", "Datenbank", "Suchbegriff", "Filter", "Treffer gesamt"])
        w.writerow([datetime.date.today().isoformat(), db, query, filt, total])


def abstract_from_index(inv):
    if not inv:
        return ""
    pos = {}
    for word, idx in inv.items():
        for i in idx:
            pos[i] = word
    return " ".join(pos[i] for i in sorted(pos))


def authors_short(names):
    if not names:
        return "o. A."
    last = [n.split()[-1] for n in names]
    if len(last) == 1:
        return last[0]
    if len(last) == 2:
        return f"{last[0]} & {last[1]}"
    return f"{last[0]} et al."


# ---------- Suche ----------

def openalex_search(q, a):
    filt = []
    if a.von: filt.append(f"from_publication_date:{a.von}-01-01")
    if a.bis: filt.append(f"to_publication_date:{a.bis}-12-31")
    if a.oa: filt.append("is_oa:true")
    if a.reviews: filt.append("type:review")
    if a.min_zit: filt.append(f"cited_by_count:>{a.min_zit - 1}")
    filt.append("is_retracted:false")
    sel = "id,doi,title,publication_year,cited_by_count,open_access,type,authorships,primary_location,is_retracted"
    if a.genau:  # nur Titel und Abstract durchsuchen, verhindert Zufallstreffer im Volltext
        filt.append("title_and_abstract.search:" + q.replace(",", " "))
        params = {"per_page": a.n, "select": sel, "filter": ",".join(filt)}
    else:
        params = {"search": q, "per_page": a.n, "select": sel, "filter": ",".join(filt)}
    if a.sort == "zitationen":
        params["sort"] = "cited_by_count:desc"
    elif a.sort == "neu":
        params["sort"] = "publication_date:desc"
    d = get("https://api.openalex.org/works?" + urllib.parse.urlencode(params))
    protokoll("OpenAlex", q, ",".join(filt) + f",sort={a.sort}", d["meta"]["count"])
    out = []
    for w in d["results"]:
        src = ((w.get("primary_location") or {}).get("source") or {}).get("display_name")
        out.append({
            "quelle": "OpenAlex", "doi": norm_doi(w.get("doi")), "titel": w.get("title"),
            "jahr": w.get("publication_year"), "autoren": [x["author"]["display_name"] for x in w.get("authorships", [])],
            "journal": src, "typ": w.get("type"), "zitationen": w.get("cited_by_count"),
            "oa_link": (w.get("open_access") or {}).get("oa_url"), "openalex": w.get("id"),
        })
    return d["meta"]["count"], out


def pm_name(n):
    # PubMed liefert "Smith-Ryan AE"; umdrehen, damit der Nachname hinten steht
    parts = n.rsplit(" ", 1)
    return f"{parts[1]} {parts[0]}" if len(parts) == 2 and parts[1].isupper() else n


def pubmed_search(q, a):
    term = q
    if a.reviews:
        term += " AND (review[pt] OR systematic review[pt] OR meta-analysis[pt])"
    params = {"db": "pubmed", "term": term, "retmax": a.n, "retmode": "json", "sort": "relevance"}
    if a.von or a.bis:
        params.update({"datetype": "pdat", "mindate": a.von or 1900, "maxdate": a.bis or 3000})
    s = get("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?" + urllib.parse.urlencode(params))
    ids = s["esearchresult"]["idlist"]
    total = int(s["esearchresult"]["count"])
    protokoll("PubMed", term, f"jahre={a.von or ''}-{a.bis or ''}", total)
    if not ids:
        return total, []
    sm = get("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=" + ",".join(ids))
    out = []
    for i in ids:
        r = sm["result"].get(i, {})
        doi = next((x["value"] for x in r.get("articleids", []) if x["idtype"] == "doi"), None)
        pmc = next((x["value"] for x in r.get("articleids", []) if x["idtype"] == "pmc"), None)
        out.append({
            "quelle": "PubMed", "doi": norm_doi(doi), "titel": r.get("title"),
            "jahr": (r.get("pubdate") or "")[:4], "autoren": [pm_name(x["name"]) for x in r.get("authors", [])],
            "journal": r.get("fulljournalname"), "typ": ", ".join(r.get("pubtype", [])),
            "zitationen": None, "oa_link": f"https://pmc.ncbi.nlm.nih.gov/articles/{pmc}/" if pmc else None,
            "pmid": i,
        })
    return total, out


def cmd_suche(a):
    res, totals = [], {}
    if a.db in ("openalex", "beide"):
        totals["OpenAlex"], r = openalex_search(a.query, a); res += r
    if a.db in ("pubmed", "beide"):
        totals["PubMed"], r = pubmed_search(a.query, a); res += r
    seen, uniq = set(), []
    for r in res:
        k = r["doi"] or r["titel"]
        if k in seen:
            continue
        seen.add(k); uniq.append(r)
    os.makedirs(OUT, exist_ok=True)
    fn = os.path.join(OUT, f"treffer_{datetime.datetime.now():%Y%m%d_%H%M%S}.json")
    json.dump(uniq, open(fn, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Treffer gesamt: " + ", ".join(f"{k} {v}" for k, v in totals.items()) + f" | gespeichert: {fn}")
    for i, r in enumerate(uniq, 1):
        z = f" | {r['zitationen']} Zit." if r["zitationen"] is not None else ""
        oa = f"\n    Volltext frei: {r['oa_link']}" if r["oa_link"] else ""
        print(f"{i}. {authors_short(r['autoren'])} ({r['jahr']}). {r['titel']}\n"
              f"    {r['journal'] or '?'} | {r['typ']}{z} | doi:{r['doi'] or '-'}{oa}")


# ---------- Einzelquelle ----------

def openalex_work(doi):
    return get("https://api.openalex.org/works/doi:" + urllib.parse.quote(doi))


def cmd_abstract(a):
    for d in map(norm_doi, a.doi):
        w = openalex_work(d)
        if not w:
            print(f"{d}: nicht in OpenAlex"); continue
        print(f"{w['title']} ({w['publication_year']})\n{abstract_from_index(w.get('abstract_inverted_index')) or '(kein Abstract hinterlegt)'}\n")


def cmd_pruefen(a):
    for d in map(norm_doi, a.doi):
        cr = get("https://api.crossref.org/works/" + urllib.parse.quote(d))
        if not cr:
            print(f"{d}: DOI NICHT GEFUNDEN (Crossref). Nicht zitieren."); continue
        m = cr["message"]
        w = openalex_work(d) or {}
        up = get(f"https://api.unpaywall.org/v2/{urllib.parse.quote(d)}?email={UNPAYWALL_MAIL}") or {}
        best = (up.get("best_oa_location") or {})
        upd = [u.get("type") for u in m.get("update-to", [])] + [r.get("type") for r in m.get("relation", {}).get("is-retracted-by", [])]
        retr = w.get("is_retracted") or any(t in ("retraction", "withdrawal") for t in upd)
        print(f"{d}: OK | {(m.get('title') or ['?'])[0]}\n"
              f"    {(m.get('container-title') or ['?'])[0]}, {m.get('issued', {}).get('date-parts', [[None]])[0][0]} | Typ {m.get('type')}"
              f" | Zitationen {w.get('cited_by_count', '?')} | Zurückgezogen: {'JA' if retr else 'nein'}\n"
              f"    Volltext frei: {best.get('url_for_pdf') or best.get('url') or 'nein'}")


def cmd_verwandt(a):
    w = openalex_work(norm_doi(a.doi))
    if not w:
        sys.exit("Nicht in OpenAlex")
    wid = w["id"].rsplit("/", 1)[-1]
    flt = {"zitiert": f"cites:{wid}", "quellen": f"cited_by:{wid}"}[a.richtung]
    d = get("https://api.openalex.org/works?" + urllib.parse.urlencode({
        "filter": flt, "sort": "cited_by_count:desc", "per_page": a.n,
        "select": "doi,title,publication_year,cited_by_count,authorships,type"}))
    print(f"{w['title']}: {d['meta']['count']} Arbeiten ({'zitieren diese' if a.richtung == 'zitiert' else 'werden darin zitiert'})")
    for i, x in enumerate(d["results"], 1):
        print(f"{i}. {authors_short([y['author']['display_name'] for y in x['authorships']])} ({x['publication_year']}). "
              f"{x['title']} | {x['type']} | {x['cited_by_count']} Zit. | doi:{norm_doi(x['doi']) or '-'}")


# ---------- Zitieren ----------

def apa(m):
    au = m.get("author", [])
    names = [f"{x.get('family', '')}, {' '.join(p[0] + '.' for p in re.split(r'[ -]', x.get('given', '')) if p)}".strip(", ")
             for x in au if x.get("family")]
    if len(names) > 20:
        names = names[:19] + ["... " + names[-1]]
    a_str = names[0] if len(names) == 1 else (", ".join(names[:-1]) + ", & " + names[-1] if names else "o. A.")
    # Jahr der Heftausgabe vor Online-Vorabveröffentlichung (passt dann zu Band/Heft)
    year = next((m[k]["date-parts"][0][0] for k in ("published-print", "issued")
                 if m.get(k, {}).get("date-parts", [[None]])[0][0]), "o. J.")
    title = (m.get("title") or [""])[0].rstrip(".")
    end = "" if title[-1:] in "?!" else "."
    j = (m.get("container-title") or [""])[0]
    vol, iss, pg = m.get("volume"), m.get("issue"), m.get("page") or m.get("article-number")
    s = f"{a_str} ({year}). {title}{end} {j}"
    if vol: s += f", {vol}"
    if iss: s += f"({iss})"
    if pg: s += ", " + str(pg).replace("-", "\u2013")
    return s + f". https://doi.org/{m['DOI'].lower()}"


def cmd_zitat(a):
    parts = []
    for d in map(norm_doi, a.doi):
        if a.stil == "apa":
            cr = get("https://api.crossref.org/works/" + urllib.parse.quote(d))
            parts.append(apa(cr["message"]) if cr else f"[{d}: DOI nicht gefunden]")
        else:
            fmt = {"bibtex": "application/x-bibtex", "ris": "application/x-research-info-systems"}[a.stil]
            t = get(f"https://api.crossref.org/works/{urllib.parse.quote(d)}/transform/{fmt}", raw=True)
            parts.append(t.strip() if t else f"% {d}: DOI nicht gefunden")
    if a.stil == "apa":
        parts.sort(key=str.lower)
    text = ("\n\n" if a.stil != "apa" else "\n").join(parts) + "\n"
    if a.datei:
        os.makedirs(OUT, exist_ok=True)
        p = a.datei if os.path.isabs(a.datei) else os.path.join(OUT, a.datei)
        open(p, "w", encoding="utf-8").write(text)
        print(f"gespeichert: {p}")
    else:
        print(text)


# ---------- Volltext laden ----------

def cmd_laden(a):
    d_out = os.path.join(OUT, "pdf"); os.makedirs(d_out, exist_ok=True)
    for d in map(norm_doi, a.doi):
        up = get(f"https://api.unpaywall.org/v2/{urllib.parse.quote(d)}?email={UNPAYWALL_MAIL}") or {}
        urls = [l.get("url_for_pdf") for l in up.get("oa_locations", []) if l.get("url_for_pdf")]
        fn = os.path.join(d_out, re.sub(r"[^a-z0-9]+", "_", d) + ".pdf")
        # Springer/Nature leiten über einen Cookie-Server um, daher eigener Opener mit Cookies
        opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        for u in urls:
            try:
                req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 " + UA})
                data = opener.open(req, timeout=60).read()
                if data[:5] == b"%PDF-":
                    open(fn, "wb").write(data); print(f"{d}: {fn}"); break
            except Exception as e:
                print(f"{d}: {u} fehlgeschlagen ({e})", file=sys.stderr)
        else:
            print(f"{d}: kein freies PDF ladbar. Nutzer um das PDF bitten.")


# ---------- PDF belegen ----------

def _norm(t):
    t = unicodedata.normalize("NFKC", t).replace("\u00ad", "")  # NFKC löst Ligaturen wie "fi" auf
    t = re.sub(r"(\w)[-\u2010\u2011]\s+(\w)", r"\1\2", t)  # Silbentrennung am Zeilenende
    t = re.sub(r"[\u201c\u201d\u201e\u201f\u00ab\u00bb\"']", "", t)
    return re.sub(r"\s+", " ", t).lower().strip()


def _labels(r):
    try:
        return list(r.page_labels)
    except Exception:
        return [str(i) for i in range(1, len(r.pages) + 1)]


def cmd_beleg(a):
    """Prüft wörtliche Zitate: steht der Text so im PDF, auf welcher Seite?"""
    from pypdf import PdfReader
    import logging; logging.getLogger("pypdf").setLevel(logging.ERROR)
    r = PdfReader(a.datei)
    lab = _labels(r)
    raw = [_norm(p.extract_text() or "") for p in r.pages]
    pages = [re.sub(r"\s+", "", t) for t in raw]  # PDFs verlieren oft Leerzeichen im Blocksatz
    for z in a.zitat:
        q = re.sub(r"\s+", "", _norm(z))
        hit = [i for i, t in enumerate(pages) if q in t]
        if not hit:  # über Seitengrenzen
            hit = [i for i in range(len(pages) - 1) if q in pages[i] + " " + pages[i + 1]]
        if not hit:  # Bindestriche am Zeilenende sind mehrdeutig ("decision-makers" / "decisionmakers")
            nh = lambda t: re.sub(r"[-\u2010\u2011]", "", t)
            hit = [i for i, t in enumerate(pages) if nh(q) in nh(t)]
        if hit:
            i = hit[0]
            print(f"GEFUNDEN S. {lab[i]} (PDF-Seite {i + 1}): \"{z[:80]}\"")
        else:
            words = [w for w in _norm(z).split() if len(w) > 3] or _norm(z).split()
            best = max(range(len(pages)), key=lambda i: sum(w in pages[i] for w in words))
            share = sum(w in pages[best] for w in words) / max(1, len(words))
            print(f"NICHT WÖRTLICH GEFUNDEN: \"{z[:80]}\" | ähnlichste Seite S. {lab[best]} ({share:.0%} der Wörter)")

def cmd_pdf(a):
    from pypdf import PdfReader
    import logging; logging.getLogger("pypdf").setLevel(logging.ERROR)
    r = PdfReader(a.datei)
    off = a.seiten_offset
    lab = _labels(r)
    pat = re.compile("|".join(re.escape(b) for b in a.begriffe), re.I)
    hits = 0
    for i, page in enumerate(r.pages, 1):
        txt = re.sub(r"\s+", " ", page.extract_text() or "")
        for m in pat.finditer(txt):
            s, e = max(0, m.start() - a.kontext), min(len(txt), m.end() + a.kontext)
            seite = i + off if off else lab[i - 1]
            print(f"S. {seite} (PDF-Seite {i}): ...{txt[s:e]}...")
            hits += 1
            if hits >= a.max:
                print(f"(nach {a.max} Stellen abgebrochen)"); return
    print(f"{hits} Stellen in {len(r.pages)} Seiten")


def cmd_screenshot(a):
    """Zitat im PDF gelb markieren und als PNG ausschneiden (Nachweis für den Anhang)."""
    import pymupdf
    doc = pymupdf.open(a.datei)
    lab = [doc[i].get_label() or str(i + 1) for i in range(len(doc))]
    flat = [re.sub(r"\s+", "", _norm(pg.get_text())) for pg in doc]
    os.makedirs(os.path.join(OUT, "screenshots"), exist_ok=True)
    for n, z in enumerate(a.zitat, 1):
        q = re.sub(r"\s+", "", _norm(z))
        nh = lambda t: re.sub(r"[-\u2010\u2011]", "", t)
        idx = next((i for i, t in enumerate(flat) if q in t), None)
        if idx is None:
            idx = next((i for i, t in enumerate(flat) if nh(q) in nh(t)), None)
        if idx is None:
            print(f"NICHT GEFUNDEN: \"{z[:60]}\" (erst mit beleg prüfen)"); continue
        page = doc[idx]
        fl = pymupdf.TEXT_DEHYPHENATE  # ohne PRESERVE_LIGATURES, damit "fl"/"fi" die Ligaturen finden
        rects = page.search_for(z, flags=fl)
        if not rects:  # Zeilenumbrüche/Trennung: in Stücken suchen
            w = z.split()
            for k in range(0, len(w), 3):
                rects += page.search_for(" ".join(w[k:k + 3]), flags=fl)
        if not rects:
            print(f"S. {lab[idx]}: Text gefunden, Position nicht bestimmbar"); continue
        for r in rects:
            page.add_highlight_annot(r)
        y0 = max(0, min(r.y0 for r in rects) - 60); y1 = min(page.rect.y1, max(r.y1 for r in rects) + 60)
        # Ausschnitt auf die Textblöcke (Spalte) begrenzen, in denen das Zitat steht
        blocks = [pymupdf.Rect(b[:4]) for b in page.get_text("blocks") if any(pymupdf.Rect(b[:4]).intersects(r) for r in rects)]
        xs = blocks or rects
        x0 = max(0, min(b.x0 for b in xs) - 8); x1 = min(page.rect.x1, max(b.x1 for b in xs) + 8)
        clip = pymupdf.Rect(x0, y0, x1, y1)
        fn = os.path.join(OUT, "screenshots", f"{a.name}_S{lab[idx]}_{n}.png")
        page.get_pixmap(matrix=pymupdf.Matrix(2, 2), clip=clip).save(fn)
        print(f"S. {lab[idx]}: {fn}")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    sp = p.add_subparsers(dest="cmd", required=True)
    s = sp.add_parser("suche"); s.add_argument("query")
    s.add_argument("--db", choices=["openalex", "pubmed", "beide"], default="openalex")
    s.add_argument("--n", type=int, default=10); s.add_argument("--von", type=int); s.add_argument("--bis", type=int)
    s.add_argument("--oa", action="store_true", help="nur frei verfügbare Volltexte")
    s.add_argument("--reviews", action="store_true", help="nur Reviews/Metaanalysen")
    s.add_argument("--min-zit", type=int, default=0)
    s.add_argument("--genau", action="store_true", help="nur in Titel und Abstract suchen (OpenAlex)")
    s.add_argument("--sort", choices=["relevanz", "zitationen", "neu"], default="relevanz")
    s.set_defaults(f=cmd_suche)
    for name, fn in (("abstract", cmd_abstract), ("pruefen", cmd_pruefen)):
        x = sp.add_parser(name); x.add_argument("doi", nargs="+"); x.set_defaults(f=fn)
    v = sp.add_parser("verwandt"); v.add_argument("doi")
    v.add_argument("--richtung", choices=["zitiert", "quellen"], default="zitiert")
    v.add_argument("--n", type=int, default=10); v.set_defaults(f=cmd_verwandt)
    z = sp.add_parser("zitat"); z.add_argument("doi", nargs="+")
    z.add_argument("--stil", choices=["apa", "bibtex", "ris"], default="apa"); z.add_argument("--datei")
    z.set_defaults(f=cmd_zitat)
    d = sp.add_parser("pdf"); d.add_argument("datei"); d.add_argument("begriffe", nargs="+")
    d.add_argument("--seiten-offset", type=int, default=0, help="Druckseite = PDF-Seite + Offset")
    d.add_argument("--kontext", type=int, default=200); d.add_argument("--max", type=int, default=30)
    d.set_defaults(f=cmd_pdf)
    l = sp.add_parser("laden"); l.add_argument("doi", nargs="+"); l.set_defaults(f=cmd_laden)
    b = sp.add_parser("beleg"); b.add_argument("datei"); b.add_argument("zitat", nargs="+"); b.set_defaults(f=cmd_beleg)
    sc = sp.add_parser("screenshot"); sc.add_argument("datei"); sc.add_argument("zitat", nargs="+")
    sc.add_argument("--name", default="zitat", help="Dateiname-Präfix, z. B. Ueda2023"); sc.set_defaults(f=cmd_screenshot)
    a = p.parse_args(); a.f(a)


if __name__ == "__main__":
    main()
