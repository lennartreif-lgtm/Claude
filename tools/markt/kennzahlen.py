"""Quantitative Kennzahlen und Risiko: Renditen, Volatilität, RSI, Drawdown, VaR, ES, Stress-Tests."""
import math

import numpy as np


def renditen(kurse, log=True):
    k = np.asarray(kurse, dtype=float)
    return np.diff(np.log(k)) if log else k[1:] / k[:-1] - 1


def volatilitaet(kurse, tage=20, jahr=252):
    """Realisierte Volatilität, annualisiert, in Prozent."""
    r = renditen(kurse)[-tage:]
    return float(np.std(r, ddof=1) * math.sqrt(jahr) * 100) if len(r) > 1 else float("nan")


def rsi(kurse, n=14):
    """RSI nach Wilder."""
    d = np.diff(np.asarray(kurse, dtype=float))
    if len(d) < n + 1:
        return float("nan")
    auf, ab = np.clip(d, 0, None), np.clip(-d, 0, None)
    ma_auf, ma_ab = auf[:n].mean(), ab[:n].mean()
    for a, b in zip(auf[n:], ab[n:]):
        ma_auf = (ma_auf * (n - 1) + a) / n
        ma_ab = (ma_ab * (n - 1) + b) / n
    return 100.0 if ma_ab == 0 else float(100 - 100 / (1 + ma_auf / ma_ab))


def abstand_ma(kurse, n=200):
    """Abstand des letzten Kurses zum gleitenden Durchschnitt in Prozent."""
    if len(kurse) < n:
        return float("nan")
    ma = float(np.mean(kurse[-n:]))
    return (kurse[-1] / ma - 1) * 100


def max_drawdown(kurse):
    k = np.asarray(kurse, dtype=float)
    hoch = np.maximum.accumulate(k)
    return float(((k / hoch) - 1).min() * 100)


def var_es(r, niveau=0.95, horizont=1):
    """Historischer VaR und Expected Shortfall als positive Verlustquote in Prozent.
    r: einfache Tagesrenditen. Horizont per Wurzel-Zeit skaliert (unterschätzt Fat Tails)."""
    r = np.asarray(r, dtype=float)
    schwelle = np.quantile(r, 1 - niveau)
    var = -schwelle
    es = -r[r <= schwelle].mean()
    s = math.sqrt(horizont)
    return float(var * s * 100), float(es * s * 100)


def stress(positionen, schocks=(-0.05, -0.10, -0.20, -0.30)):
    """positionen: {name: (wert_eur, beta_zum_schock)}. Liefert Verlust je Schock in EUR."""
    return {s: sum(w * b * s for w, b in positionen.values()) for s in schocks}


def korrelation(reihen):
    """reihen: {name: kurse gleicher Länge}. Korrelationsmatrix der Tagesrenditen."""
    namen = list(reihen)
    m = np.corrcoef([renditen(reihen[n]) for n in namen])
    return namen, m


def kelly_anteil(p_gewinn, gewinn_faktor, verlust_faktor=1.0):
    """Kelly-Anteil für eine Wette; in der Praxis höchstens ein Viertel davon nutzen."""
    q = 1 - p_gewinn
    return max(0.0, (p_gewinn * gewinn_faktor - q * verlust_faktor) / (gewinn_faktor * verlust_faktor))
