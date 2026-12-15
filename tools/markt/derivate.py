"""Derivate: Optionsscheine (Black-Scholes), Knock-outs, Faktor-Zertifikate, Szenarien.

Alle Preise hier sind Modellwerte. Echte Briefkurse, Spreads und Aufgelder müssen aus
der Broker-App oder vom Emittenten kommen.
"""
import math

import numpy as np
from scipy.stats import norm


def bs(S, K, T, sigma, r=0.0, q=0.0, art="call"):
    """Black-Scholes-Preis und Greeks je 1 Basiswert. T in Jahren, sigma und r als Dezimal.
    Theta pro Kalendertag, Vega und Rho je 1 Prozentpunkt."""
    if T <= 0 or sigma <= 0:
        inner = max(S - K, 0) if art == "call" else max(K - S, 0)
        return {"preis": inner, "delta": float(inner > 0) * (1 if art == "call" else -1),
                "gamma": 0, "theta": 0, "vega": 0, "rho": 0}
    d1 = (math.log(S / K) + (r - q + sigma ** 2 / 2) * T) / (sigma * math.sqrt(T))
    d2 = d1 - sigma * math.sqrt(T)
    dfq, dfr = math.exp(-q * T), math.exp(-r * T)
    if art == "call":
        preis = S * dfq * norm.cdf(d1) - K * dfr * norm.cdf(d2)
        delta = dfq * norm.cdf(d1)
        theta = -S * dfq * norm.pdf(d1) * sigma / (2 * math.sqrt(T)) - r * K * dfr * norm.cdf(d2) + q * S * dfq * norm.cdf(d1)
        rho = K * T * dfr * norm.cdf(d2)
    else:
        preis = K * dfr * norm.cdf(-d2) - S * dfq * norm.cdf(-d1)
        delta = -dfq * norm.cdf(-d1)
        theta = -S * dfq * norm.pdf(d1) * sigma / (2 * math.sqrt(T)) + r * K * dfr * norm.cdf(-d2) - q * S * dfq * norm.cdf(-d1)
        rho = -K * T * dfr * norm.cdf(-d2)
    return {"preis": preis, "delta": delta, "gamma": dfq * norm.pdf(d1) / (S * sigma * math.sqrt(T)),
            "theta": theta / 365, "vega": S * dfq * norm.pdf(d1) * math.sqrt(T) / 100, "rho": rho / 100}


def implizite_vol(preis, S, K, T, r=0.0, q=0.0, art="call"):
    """Implizite Volatilität per Bisektion (preis je 1 Basiswert)."""
    lo, hi = 1e-4, 5.0
    for _ in range(200):
        mid = (lo + hi) / 2
        if bs(S, K, T, mid, r, q, art)["preis"] > preis:
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2


def optionsschein(S, K, T, sigma, ratio, brief=None, geld=None, r=0.0, q=0.0, art="call", fx=1.0):
    """Kennzahlen eines Optionsscheins. ratio = Bezugsverhältnis (0,1 = 10 Scheine je Aktie).
    fx: Umrechnung Basiswertwährung in EUR (z. B. 1/EURUSD)."""
    g = bs(S, K, T, sigma, r, q, art)
    fair = g["preis"] * ratio * fx
    kauf = brief if brief is not None else fair
    erg = {"fair_eur": fair, "delta": g["delta"], "omega": g["delta"] * S * ratio * fx / kauf,
           "theta_eur_tag": g["theta"] * ratio * fx, "vega_eur_pp": g["vega"] * ratio * fx,
           "break_even": K + kauf / (ratio * fx) if art == "call" else K - kauf / (ratio * fx)}
    if brief is not None:
        erg["iv_brief"] = implizite_vol(brief / (ratio * fx), S, K, T, r, q, art)
        erg["aufschlag_zu_fair_pct"] = (brief / fair - 1) * 100
    if brief is not None and geld:
        erg["spread_pct"] = (brief - geld) / brief * 100
    return erg


def knockout(S, basis, ko, ratio, brief, long=True, fx=1.0):
    """Kennzahlen eines Knock-outs (Turbo/Mini-Future). Liefert Hebel, Abstand zur KO-Schwelle, Aufgeld."""
    innerer = ((S - basis) if long else (basis - S)) * ratio * fx
    return {"innerer_wert_eur": innerer, "aufgeld_eur": brief - innerer,
            "hebel": S * ratio * fx / brief,
            "abstand_ko_pct": ((S - ko) / S if long else (ko - S) / S) * 100}


def knockout_szenarien(S, basis, ko, ratio, brief, long=True, fx=1.0, bewegungen=(-0.2, -0.1, -0.05, 0.05, 0.1, 0.2)):
    """Wert des Knock-outs bei sofortiger Kursbewegung (ohne Finanzierungskosten), Totalverlust bei KO."""
    aus = {}
    for m in bewegungen:
        s = S * (1 + m)
        getroffen = s <= ko if long else s >= ko
        wert = 0.0 if getroffen else max(((s - basis) if long else (basis - s)) * ratio * fx, 0)
        aus[m] = (wert, (wert / brief - 1) * 100)
    return aus


def faktor_pfad(tagesrenditen, faktor):
    """Wertentwicklung eines Faktor-Zertifikats (täglich zurückgesetzter Hebel), ohne Gebühren."""
    r = np.asarray(tagesrenditen, dtype=float)
    return float(np.prod(1 + faktor * r) - 1)


def faktor_verlust_durch_vol(faktor, vol_jahr, tage=252):
    """Näherung für den Volatilitätsverlust p. a. bei Seitwärtsmarkt: -(f^2 - f)/2 * sigma^2."""
    return -(faktor ** 2 - faktor) / 2 * vol_jahr ** 2 * tage / 252
