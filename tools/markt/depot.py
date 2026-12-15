"""Depotbewertung aus Stückzahlen mit aktuellen Kursen. Keine persönlichen Daten im Repository:
die Positionen kommen als JSON-Datei (z. B. im Scratchpad), erzeugt aus der Notion-Tabelle "Depot-Spiegel".

Format: {"positionen": [{"name": "...", "ticker": "EUNL.DE", "stueck": 20.2, "waehrung": "EUR",
                          "einstand_eur": 2500, "ziel_pct": 65}], "benchmark": "EUNL.DE"}
waehrung: Währung des Yahoo-Kurses (EUR, USD, HKD ...), wird in EUR umgerechnet.

Aufruf: python3 -m tools.markt.depot /pfad/depot.json
"""
import json
import sys

import numpy as np
import pandas as pd

from . import daten, kennzahlen as kz


def _serie(ticker, zeitraum="2y"):
    reihe, _ = daten.yahoo(ticker, zeitraum)
    return pd.Series({pd.Timestamp(d): v for d, v in reihe})


def bewerten(depot):
    fx_cache = {}
    kurse = {}
    for p in depot["positionen"]:
        s = _serie(p["ticker"])
        w = p.get("waehrung", "EUR")
        if w != "EUR":
            if w not in fx_cache:
                fx_cache[w] = _serie(f"EUR{w}=X")
            s = s / fx_cache[w].reindex(s.index, method="ffill")
        kurse[p["name"]] = s
    bench = depot.get("benchmark", "EUNL.DE")
    kurse["_bench"] = _serie(bench)
    df = pd.DataFrame(kurse).ffill()

    werte = {p["name"]: p["stueck"] * df[p["name"]].dropna().iloc[-1] for p in depot["positionen"]}
    gesamt = sum(werte.values())
    # Risiko nur mit Positionen, die mindestens 120 Handelstage Historie haben
    lang = [n for n in werte if df[n].dropna().shape[0] >= 120 and werte[n] > 0]
    kurz = [n for n in werte if n not in lang and werte[n] > 0]
    r = df[lang + ["_bench"]].dropna().iloc[-253:].pct_change().dropna()
    gew = pd.Series({n: werte[n] for n in lang}) / sum(werte[n] for n in lang)
    pr = (r[gew.index] * gew).sum(axis=1)
    beta = np.cov(pr, r["_bench"])[0, 1] / r["_bench"].var()

    zeilen = []
    for p in depot["positionen"]:
        n = p["name"]
        ein = p.get("einstand_eur")
        zeilen.append({"name": n, "wert": werte[n], "anteil": werte[n] / gesamt * 100, "ziel": p.get("ziel_pct"),
                       "seit_kauf": (werte[n] / ein - 1) * 100 if ein else None,
                       "1m": (df[n].dropna().iloc[-1] / df[n].dropna().iloc[-22] - 1) * 100
                       if df[n].dropna().shape[0] > 22 else None})
    v, e = kz.var_es(pr.values, 0.95, 21)
    return {"datum": str(df.index[-1].date()), "gesamt": gesamt, "positionen": zeilen, "ohne_risiko": kurz,
            "vol": pr.std() * np.sqrt(252) * 100, "beta": beta,
            "var_1m": v / 100 * gesamt, "es_1m": e / 100 * gesamt,
            "stress": {s: beta * s * gesamt for s in (-0.1, -0.2, -0.3)},
            "rendite_1m_depot": ((1 + pr.iloc[-21:]).prod() - 1) * 100,
            "rendite_1m_bench": (df["_bench"].iloc[-1] / df["_bench"].iloc[-22] - 1) * 100}


def markdown(b):
    z = [f"Depot am {b['datum']}: {b['gesamt']:,.0f} €".replace(",", "."), "",
         "| Position | Wert € | Anteil % | Ziel % | seit Kauf % | 1 Monat % |", "|---|---:|---:|---:|---:|---:|"]
    f = lambda x, n=1: "–" if x is None else f"{x:.{n}f}"
    for p in b["positionen"]:
        z.append(f"| {p['name']} | {p['wert']:.0f} | {f(p['anteil'])} | {f(p['ziel'], 0)} | {f(p['seit_kauf'])} | {f(p['1m'])} |")
    z += ["", f"Schwankung p. a. {b['vol']:.1f} %, Beta {b['beta']:.2f}, 1-Monats-VaR 95 % {b['var_1m']:.0f} €, "
              f"Expected Shortfall {b['es_1m']:.0f} €.",
          "Stress (Weltmarkt): " + ", ".join(f"{s*100:.0f} % → {v:.0f} €" for s, v in b["stress"].items()),
          ("Ohne Risikorechnung (zu kurze Kurshistorie): " + ", ".join(b["ohne_risiko"]) + ".") if b["ohne_risiko"] else "",
          f"Letzter Monat: Depot {b['rendite_1m_depot']:+.1f} %, Benchmark {b['rendite_1m_bench']:+.1f} %."]
    return "\n".join(z)


if __name__ == "__main__":
    print(markdown(bewerten(json.load(open(sys.argv[1])))))
