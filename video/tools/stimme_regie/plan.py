"""Gemeinsame Angaben. EP=Ordner der Folge (betonung.txt, regie.txt), ARBEIT=Ordner für die Aufnahmen (nie ins Repo)
regie.txt: eine Zeile je Zeile im Sprechtext, Leerzeile trennt Abschnitte (6 bis 9 s). Danach freiwillig Zusatzaufnahmen: '> 0,1 > Vorlauf. Text mit Regie' """
import os,re,mess
EP=os.environ['EP'].rstrip('/')+'/'; S=os.environ['ARBEIT'].rstrip('/')+'/'; os.makedirs(S,exist_ok=True); PL=mess.plan(EP+'betonung.txt'); TEILE=[]; TEXT=[]; n=0
for b in open(EP+'regie.txt').read().strip().split('\n\n'):
    z=[l.strip() for l in b.split('\n') if l.strip()]
    if z[0][0]!='>': TEILE.append(tuple(range(n,n+len(z)))); TEXT.append(('Hör mir mal zu. ' if n==0 else 'Pass auf. ')+' '.join(z)); n+=len(z); continue
    for l in z: _,i,t=l.split('>',2); TEILE.append(tuple(float(x) if '.' in x else int(x) for x in i.split(','))); TEXT.append(t.strip())
assert n==len(PL),(n,len(PL))
# Ausgewählt wird je Satz statt je Zeile: Zeile 5 mit zwei Sätzen wird zu 5.0 und 5.1. In regie.txt nimmt '> 5.1 >' nur den zweiten Satz auf
_N=[]; NAME=[]
for i,q in enumerate(PL):
    k=0; a=0
    for j,w in enumerate(q):
        if j==len(q)-1 or re.search(r'[.!?][“"]?$',w[0]): _N.append(q[a:j+1]); NAME.append((i,k)); k+=1; a=j+1
PL=_N; TEILE=[tuple(n for x in t for n,(i,k) in enumerate(NAME) if (i==x if isinstance(x,int) else (i,k)==(int(x),round(x%1*10)))) for t in TEILE]
