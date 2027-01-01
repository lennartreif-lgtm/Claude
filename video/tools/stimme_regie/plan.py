"""Gemeinsame Angaben. EP=Ordner der Folge (betonung.txt, regie.txt), ARBEIT=Ordner für die Aufnahmen (nie ins Repo)
regie.txt: eine Zeile je Zeile im Sprechtext, Leerzeile trennt Abschnitte (6 bis 9 s). Danach freiwillig Zusatzaufnahmen: '> 0,1 > Vorlauf. Text mit Regie' """
import os,mess
EP=os.environ['EP'].rstrip('/')+'/'; S=os.environ['ARBEIT'].rstrip('/')+'/'; os.makedirs(S,exist_ok=True); PL=mess.plan(EP+'betonung.txt'); TEILE=[]; TEXT=[]; n=0
for b in open(EP+'regie.txt').read().strip().split('\n\n'):
    z=[l.strip() for l in b.split('\n') if l.strip()]
    if z[0][0]!='>': TEILE.append(tuple(range(n,n+len(z)))); TEXT.append(('Hör mir mal zu. ' if n==0 else 'Pass auf. ')+' '.join(z)); n+=len(z); continue
    for l in z: _,i,t=l.split('>',2); TEILE.append(tuple(int(x) for x in i.split(','))); TEXT.append(t.strip())
assert n==len(PL),(n,len(PL))
