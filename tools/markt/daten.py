"""Datenabruf aus freien Quellen. Nur Standardbibliothek.

Getestet am 15.12.2026: Yahoo (Charts), FRED (CSV), EZB (SDMX), SEC (XBRL), CoinGecko.
FRED nur mit curl-User-Agent (sonst Verbindungsabbruch), Antwort dauert ca. 10 s.
Nicht nutzbar: Yahoo-Optionsketten (401), Stooq (Bot-Schutz).
"""
import csv
import io
import json
import urllib.parse
import urllib.request
from datetime import datetime, timezone

UA = "Mozilla/5.0 (research-client)"
SEC_UA = "research-client research@example.org"


def _get(url, ua=UA, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": ua})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8")


def yahoo(symbol, range_="1y", interval="1d"):
    """Schlusskurse als Liste [(datum, kurs)], dazu Metadaten (Währung, Börse)."""
    url = (f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(symbol)}"
           f"?range={range_}&interval={interval}")
    res = json.loads(_get(url))["chart"]["result"][0]
    ts = res.get("timestamp") or []
    closes = res["indicators"]["quote"][0]["close"]
    reihe = [(datetime.fromtimestamp(t, timezone.utc).date(), c)
             for t, c in zip(ts, closes) if c is not None]
    return reihe, res["meta"]


def fred(serie, ab="2024-01-01"):
    """FRED-Serie ohne API-Schlüssel, z. B. DGS10, DFII10, BAMLH0A0HYM2. ab begrenzt die Länge."""
    text = _get(f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={serie}&cosd={ab}", ua="curl/8", timeout=60)  # FRED sperrt Browser-UA
    reihe = []
    for zeile in csv.DictReader(io.StringIO(text)):
        wert = zeile.get(serie)
        if wert not in (None, "", "."):
            reihe.append((datetime.strptime(zeile["observation_date"], "%Y-%m-%d").date(), float(wert)))
    return reihe


def ezb(schluessel, letzte=400):
    """EZB-Datenportal, z. B. FM/D.U2.EUR.4F.KR.DFR.LEV (Einlagesatz)
    oder YC/B.U2.EUR.4F.G_N_A.SV_C_YM.SR_10Y (10J-Rendite AAA-Euro)."""
    fluss, key = schluessel.split("/", 1)
    text = _get(f"https://data-api.ecb.europa.eu/service/data/{fluss}/{key}"
                f"?lastNObservations={letzte}&format=csvdata")
    reihe = []
    for zeile in csv.DictReader(io.StringIO(text)):
        if zeile.get("OBS_VALUE"):
            datum = zeile["TIME_PERIOD"]
            try:
                d = datetime.strptime(datum, "%Y-%m-%d").date()
            except ValueError:
                d = datum
            reihe.append((d, float(zeile["OBS_VALUE"])))
    return reihe


def sec_fakten(cik):
    """XBRL-Kennzahlen eines US-Unternehmens (CIK als Zahl, z. B. 320193 für Apple)."""
    return json.loads(_get(f"https://data.sec.gov/api/xbrl/companyfacts/CIK{int(cik):010d}.json", ua=SEC_UA))


def sec_cik(ticker):
    """Ticker zu CIK über die SEC-Liste."""
    daten = json.loads(_get("https://www.sec.gov/files/company_tickers.json", ua=SEC_UA))
    for eintrag in daten.values():
        if eintrag["ticker"].upper() == ticker.upper():
            return eintrag["cik_str"]
    return None


def krypto(ids=("bitcoin", "ethereum"), waehrung="eur"):
    url = ("https://api.coingecko.com/api/v3/simple/price?ids=" + ",".join(ids)
           + f"&vs_currencies={waehrung}&include_24hr_change=true")
    return json.loads(_get(url))
