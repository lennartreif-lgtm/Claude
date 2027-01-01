#!/usr/bin/env python3
"""Öffentliche TikTok-Zahlen ohne Anmeldung lesen (www.tiktok.com muss in der Umgebung erlaubt sein).

  python3 video/tools/tiktok_zahlen.py                     letzte Videos des Kanals mit Aufrufen
  python3 video/tools/tiktok_zahlen.py 7723570895708589351  ein oder mehrere Videos genau

Nicht öffentlich und darum nur per Screenshot: Bindungskurve, Schnitt, ganz gesehen, Follower je Video.
"""
import json, re, subprocess, sys, time
from datetime import datetime, timezone
KANAL = "haltdeinefresse.psyche"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"

def daten(url, marke):
    for n in range(3):  # TikTok liefert die Seite manchmal erst beim zweiten Abruf vollständig
        s = subprocess.run(["curl", "-sS", "-m", "25", "-A", UA, url], capture_output=True, text=True).stdout
        m = re.search(r'id="%s"[^>]*>(.*?)</script>' % marke, s, re.S)
        if m: break
        time.sleep(3)
    if not m: sys.exit(f"Keine Daten von {url} (gesperrt oder Seite geändert)")
    return json.loads(m.group(1))

def videos(x):
    if isinstance(x, dict):
        if "playCount" in x and "id" in x: yield x
        for v in x.values(): yield from videos(v)
    elif isinstance(x, list):
        for v in x: yield from videos(v)

if len(sys.argv) == 1:
    p = daten(f"https://www.tiktok.com/@{KANAL}", "__UNIVERSAL_DATA_FOR_REHYDRATION__")["__DEFAULT_SCOPE__"]
    st = p["webapp.user-detail"]["userInfo"]["stats"]
    print(f"Kanal: {st['followerCount']} Follower, {st['heartCount']} Likes, {st['videoCount']} Videos")
    for v in videos(daten(f"https://www.tiktok.com/embed/@{KANAL}", "__FRONTITY_CONNECT_STATE__")):
        print(v["id"], v["playCount"], str(v.get("desc", ""))[:60].replace("\n", " "))
for i in sys.argv[1:]:
    d = daten(f"https://www.tiktok.com/@{KANAL}/video/{i}", "__UNIVERSAL_DATA_FOR_REHYDRATION__")["__DEFAULT_SCOPE__"]
    v = d.get("webapp.video-detail", {}).get("itemInfo", {}).get("itemStruct")
    if not v: print(i, "nicht lesbar"); continue
    s = {k: int(v["stats"][k]) for k in ("playCount", "diggCount", "commentCount", "shareCount", "collectCount")}
    h = (datetime.now(timezone.utc).timestamp() - int(v["createTime"])) / 3600
    n = max(s["playCount"], 1)
    print(f"{i} nach {h:.1f} h: {n} Aufrufe, {s['diggCount']} Likes ({s['diggCount']/n*1000:.0f} je 1.000), {s['commentCount']} Kommentare ({s['commentCount']/n*1000:.1f}), {s['shareCount']} geteilt ({s['shareCount']/n*1000:.1f}), {s['collectCount']} gemerkt")
