"""Marktüberblick als Markdown-Tabelle. Aufruf: python3 -m tools.markt.bericht [--json]

Spalten: Stand, Veränderung 1 Woche / 1 Monat / seit Jahresbeginn, Abstand zur 200-Tage-Linie,
RSI(14), realisierte Volatilität 20 Tage. Zinsen und Spreads aus FRED/EZB als Niveau und
Veränderung in Basispunkten.
"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta

from . import daten, kennzahlen as kz

KURSE = {
    "Aktien": [("S&P 500", "^GSPC"), ("Nasdaq 100", "^NDX"), ("Dow Jones", "^DJI"), ("Russell 2000", "^RUT"),
               ("DAX", "^GDAXI"), ("Euro Stoxx 50", "^STOXX50E"), ("FTSE 100", "^FTSE"), ("CAC 40", "^FCHI"),
               ("Nikkei 225", "^N225"), ("Hang Seng", "^HSI"), ("China A-Aktien (ASHR)", "ASHR"), ("KOSPI", "^KS11"),
               ("Emerging Markets (EEM)", "EEM"), ("Halbleiter (SOXX)", "SOXX"), ("REITs (VNQ)", "VNQ")],
    "Volatilität": [("VIX", "^VIX"), ("MOVE", "^MOVE")],
    "Währungen": [("EUR/USD", "EURUSD=X"), ("USD/JPY", "JPY=X"), ("GBP/USD", "GBPUSD=X"), ("EUR/CHF", "EURCHF=X"),
                  ("USD/CNY", "CNY=X"), ("Dollar-Index", "DX-Y.NYB")],
    "Rohstoffe": [("Gold", "GC=F"), ("Silber", "SI=F"), ("Kupfer", "HG=F"), ("WTI", "CL=F"), ("Brent", "BZ=F"),
                  ("Erdgas (Henry Hub)", "NG=F"), ("Uran (URA)", "URA"), ("Lithium (LIT)", "LIT"),
                  ("Agrar (DBA)", "DBA")],
    "Krypto": [("Bitcoin", "BTC-USD"), ("Ethereum", "ETH-USD")],
}

ZINSEN = [
    ("US 2J", "fred", "DGS2"), ("US 10J", "fred", "DGS10"), ("US 10J real (TIPS)", "fred", "DFII10"),
    ("US 10J-2J", "fred", "T10Y2Y"), ("US High Yield Spread", "fred", "BAMLH0A0HYM2"),
    ("US Investment Grade Spread", "fred", "BAMLC0A0CM"), ("Fed Funds effektiv", "fred", "DFF"),
    ("EZB Einlagesatz", "ezb", "FM/D.U2.EUR.4F.KR.DFR.LEV"),
    ("Euro AAA 2J", "ezb", "YC/B.U2.EUR.4F.G_N_A.SV_C_YM.SR_2Y"),
    ("Euro AAA 10J", "ezb", "YC/B.U2.EUR.4F.G_N_A.SV_C_YM.SR_10Y"),
]


def _wert_vor(reihe, tage):
    ziel = reihe[-1][0] - timedelta(days=tage)
    kandidaten = [w for d, w in reihe if d <= ziel]
    return kandidaten[-1] if kandidaten else None


def _jahresanfang(reihe):
    start = date(reihe[-1][0].year, 1, 1)
    vorher = [w for d, w in reihe if d < start]
    return vorher[-1] if vorher else None


def _pct(a, b):
    return None if not a or b is None else (b / a - 1) * 100


def kurs_zeile(name, sym):
    try:
        reihe, meta = daten.yahoo(sym, "2y")
        k = [w for _, w in reihe]
        letzt = k[-1]
        return {"name": name, "symbol": sym, "datum": str(reihe[-1][0]), "stand": letzt,
                "1w": _pct(_wert_vor(reihe, 7), letzt), "1m": _pct(_wert_vor(reihe, 30), letzt),
                "ytd": _pct(_jahresanfang(reihe), letzt), "ma200": kz.abstand_ma(k, 200),
                "rsi": kz.rsi(k[-120:]), "vol20": kz.volatilitaet(k, 20), "dd1j": kz.max_drawdown(k[-252:]),
                "sprung": max(abs(x) for x in kz.renditen(k[-252:], log=False)) > 0.15}
    except Exception as e:  # Datenlücke sichtbar machen statt abbrechen
        return {"name": name, "symbol": sym, "fehler": str(e)[:80]}


def zins_zeile(name, quelle, key):
    try:
        reihe = daten.fred(key) if quelle == "fred" else daten.ezb(key)
        reihe = [(d, w) for d, w in reihe if not isinstance(d, str)]
        letzt = reihe[-1][1]
        bp = lambda alt: None if alt is None else (letzt - alt) * 100
        return {"name": name, "datum": str(reihe[-1][0]), "stand": letzt,
                "1w_bp": bp(_wert_vor(reihe, 7)), "1m_bp": bp(_wert_vor(reihe, 30)), "ytd_bp": bp(_jahresanfang(reihe))}
    except Exception as e:
        return {"name": name, "fehler": str(e)[:80]}


def sammeln():
    with ThreadPoolExecutor(8) as ex:
        kurse = {g: list(ex.map(lambda p: kurs_zeile(*p), liste)) for g, liste in KURSE.items()}
    with ThreadPoolExecutor(3) as ex:  # FRED drosselt bei vielen parallelen Abrufen
        zinsen = list(ex.map(lambda p: zins_zeile(*p), ZINSEN))
    return {"kurse": kurse, "zinsen": zinsen}


def _f(x, nk=1, vz=True):
    if x is None or x != x:
        return "–"
    return f"{x:+.{nk}f}" if vz else f"{x:,.{nk}f}".replace(",", " ")


def markdown(d):
    zeilen = []
    for gruppe, liste in d["kurse"].items():
        zeilen += [f"\n### {gruppe}\n", "| Markt | Stand | 1W % | 1M % | YTD % | vs. MA200 % | RSI | Vol 20T % | Datum |",
                   "|---|---:|---:|---:|---:|---:|---:|---:|---|"]
        for z in liste:
            if "fehler" in z:
                zeilen.append(f"| {z['name']} | Datenfehler: {z['fehler']} |||||||| ")
                continue
            nk = 4 if gruppe == "Währungen" else 2
            marke = " (!)" if z.get("sprung") and gruppe not in ("Volatilität", "Krypto") else ""
            zeilen.append(f"| {z['name']}{marke} | {_f(z['stand'], nk, False)} | {_f(z['1w'])} | {_f(z['1m'])} | {_f(z['ytd'])} "
                          f"| {_f(z['ma200'])} | {_f(z['rsi'], 0, False)} | {_f(z['vol20'], 0, False)} | {z['datum']} |")
    zeilen += ["\n### Zinsen und Spreads\n", "| Reihe | Stand % | 1W bp | 1M bp | YTD bp | Datum |", "|---|---:|---:|---:|---:|---|"]
    for z in d["zinsen"]:
        if "fehler" in z:
            zeilen.append(f"| {z['name']} | Datenfehler: {z['fehler']} |||||")
        else:
            zeilen.append(f"| {z['name']} | {_f(z['stand'], 2, False)} | {_f(z['1w_bp'], 0)} | {_f(z['1m_bp'], 0)} "
                          f"| {_f(z['ytd_bp'], 0)} | {z['datum']} |")
    zeilen.append("\n(!) = Tagesbewegung über 15 % im letzten Jahr: Split, Datenfehler oder Crash prüfen.")
    zeilen.append("\nQuellen: Yahoo Finance (Kurse, teils verzögert), FRED, EZB-Datenportal. Abruf: " + str(date.today()))
    return "\n".join(zeilen)


if __name__ == "__main__":
    d = sammeln()
    print(json.dumps(d, default=str, ensure_ascii=False, indent=1) if "--json" in sys.argv else markdown(d))
