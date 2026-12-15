#!/usr/bin/env python3
"""Quellen finden, prüfen, zitieren und in PDFs belegen.

Nur Standardbibliothek plus pypdf (für den Befehl pdf). Schnittstellen:
OpenAlex, PubMed (NCBI E-utilities), Crossref, Unpaywall.
Ergebnisse und Suchprotokoll landen in ./recherche/ (in .gitignore).
"""
import argparse, csv, datetime, json, os, re, sys, time, urllib.parse, urllib.request

UA = "quellen-recherche/1.0 (literature search client)"
UNPAYWALL_MAIL = "research-client@example.org"  # Unpaywall verlangt eine Adresse; bewusst keine private
OUT = os.path.join(os.getcwd(), "recherche")


def get(url, raw=False, tries=3):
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
                time.sleep(2 * (i + 1)); continue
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
    year = (m.get("issued", {}).get("date-parts") or [[None]])[0][0] or "o. J."
    title = (m.get("title") or [""])[0].rstrip(".")
    j = (m.get("container-title") or [""])[0]
    vol, iss, pg = m.get("volume"), m.get("issue"), m.get("page") or m.get("article-number")
    s = f"{a_str} ({year}). {title}. {j}"
    if vol: s += f", {vol}"
    if iss: s += f"({iss})"
    if pg: s += f", {pg}"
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


# ---------- PDF belegen ----------

def cmd_pdf(a):
    from pypdf import PdfReader
    r = PdfReader(a.datei)
    off = a.seiten_offset
    pat = re.compile("|".join(re.escape(b) for b in a.begriffe), re.I)
    hits = 0
    for i, page in enumerate(r.pages, 1):
        txt = re.sub(r"\s+", " ", page.extract_text() or "")
        for m in pat.finditer(txt):
            s, e = max(0, m.start() - a.kontext), min(len(txt), m.end() + a.kontext)
            print(f"S. {i + off} (PDF-Seite {i}): ...{txt[s:e]}...")
            hits += 1
            if hits >= a.max:
                print(f"(nach {a.max} Stellen abgebrochen)"); return
    print(f"{hits} Stellen in {len(r.pages)} Seiten")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    sp = p.add_subparsers(dest="cmd", required=True)
    s = sp.add_parser("suche"); s.add_argument("query")
    s.add_argument("--db", choices=["openalex", "pubmed", "beide"], default="openalex")
    s.add_argument("--n", type=int, default=10); s.add_argument("--von", type=int); s.add_argument("--bis", type=int)
    s.add_argument("--oa", action="store_true", help="nur frei verfügbare Volltexte")
    s.add_argument("--reviews", action="store_true", help="nur Reviews/Metaanalysen")
    s.add_argument("--min-zit", type=int, default=0)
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
    a = p.parse_args(); a.f(a)


if __name__ == "__main__":
    main()
