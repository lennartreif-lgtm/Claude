#!/usr/bin/env python3
"""YouTube lesen über die offizielle Data API v3 (nur öffentliche Daten).

  python3 tools/youtube.py streit "krankmelden kollegen" [--tage 365] [--n 25]   Videos zum Thema, sortiert nach Kommentaren je 1.000 Aufrufe
  python3 tools/youtube.py kommentare VIDEO_ID_ODER_LINK [--n 100]               Kommentare mit den meisten Likes, ohne Namen
  python3 tools/youtube.py video ID [ID ...]                                     Zahlen einzelner Videos

Der Schlüssel steht nie hier: Er liegt als Netzwerk-Geheimnis der Umgebung für youtube.googleapis.com, der Proxy setzt ihn ein.
Kosten: Suche 100 Einheiten, alles andere 1 je Abruf, frei sind 10.000 am Tag."""
import argparse, datetime as dt, html, json, re, sys, urllib.error, urllib.parse, urllib.request
BASIS = 'https://youtube.googleapis.com/youtube/v3/'
def hole(pfad, **p):
    r = urllib.request.Request(BASIS + pfad + '?' + urllib.parse.urlencode(p), headers={'X-Goog-Api-Key': 'platzhalter', 'Accept': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=30) as a: return json.load(a)
    except urllib.error.HTTPError as e:
        try: g = json.load(e)['error']; m = g['message']; grund = (g.get('errors') or [{}])[0].get('reason', '')
        except Exception: m, grund = 'keine lesbare Antwort', ''
        sys.exit(f'Fehler {e.code} {grund}: {re.sub("<[^>]+>", "", m)}')
def vid(s):
    m = re.search(r'(?:v=|youtu\.be/|shorts/)([\w-]{11})', s); return m.group(1) if m else s
def zahlen(ids):
    o = []
    for i in range(0, len(ids), 50): o += hole('videos', part='snippet,statistics,contentDetails', id=','.join(ids[i:i + 50])).get('items', [])
    return o
def zeige(items):
    z = []
    for v in items:
        s = v['statistics']; a = int(s.get('viewCount', 0)); k = int(s['commentCount']) if 'commentCount' in s else None
        z.append((1000 * k / a if a and k is not None else -1, a, k, int(s.get('likeCount', 0)), v))
    for q, a, k, l, v in sorted(z, key=lambda x: -x[0]):
        print(f"{'  aus' if k is None else f'{q:5.1f}'} K/1000 | {a:>10,} Aufrufe | {'-' if k is None else k:>6} Komm. | {l:>7,} Likes | {v['snippet']['publishedAt'][:10]} | {v['contentDetails']['duration'][2:].lower():>8} | {v['id']} | {html.unescape(v['snippet']['title'])[:90]}")
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('was', choices=['streit', 'kommentare', 'video']); p.add_argument('wert', nargs='+'); p.add_argument('--n', type=int); p.add_argument('--tage', type=int, default=365)
g = p.parse_args()
if g.was == 'streit':
    seit = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=g.tage)).strftime('%Y-%m-%dT%H:%M:%SZ')
    d = hole('search', part='id', q=' '.join(g.wert), type='video', maxResults=min(50, g.n or 25), regionCode='DE', relevanceLanguage='de', publishedAfter=seit, order='relevance')
    ids = [i['id']['videoId'] for i in d.get('items', [])]; zeige(zahlen(ids)) if ids else print('nichts gefunden')
elif g.was == 'video': zeige(zahlen([vid(x) for x in g.wert]))
else:
    n = g.n or 100; o = []; t = None
    while len(o) < max(n, 100) and len(o) < 2000:
        d = hole('commentThreads', part='snippet', videoId=vid(g.wert[0]), maxResults=100, order='relevance', textFormat='plainText', **({'pageToken': t} if t else {}))
        o += [(c['snippet']['topLevelComment']['snippet']['likeCount'], c['snippet']['totalReplyCount'], c['snippet']['topLevelComment']['snippet']['textDisplay']) for c in d.get('items', [])]
        t = d.get('nextPageToken')
        if not t: break
    print(f'{len(o)} Kommentare gelesen, sortiert nach Likes')
    for l, a, x in sorted(o, key=lambda c: -c[0])[:n]: print(f"{l:>6} Likes, {a:>3} Antworten | {re.sub(chr(92) + 's+', ' ', x)[:300]}")
