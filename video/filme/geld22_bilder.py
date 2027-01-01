"""Titelbild und Story zu #22. Aufruf: personen ZIEL.json | titel ZIEL.png | story ZIEL.png"""
import sys,json; from pathlib import Path
V=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(V/'baukasten')); from ci import *; import zeug as zg; from zeug import platz
HR=0xFFE4574B; HH=0xFFF0EBDF; M=[[-9,'stolz']]; PE={f't22_{n}':dict(wer=n,x=540,y=2170,s=2.2,ab=0,dauer=.05,rolle=dict(miene=M,ruhig=True)) for n in('du','sie')}
def strich(c,d,col,b): g=pt(col,b); c.drawPath(zg._svg(d),g)
def titel(c):
    c.clear(P); c.drawPath(lt.shape(IT,'PSYCHO-FALLE #22',tracking=.22,axes={'wght':600}).place(36,548,306,align=.5,center_ink=True).path,pt(G)); a=wort('DU',230,150,452,0); b=wort('HAST',230,0,452,0); dx=a.ink[2]+62
    b=wort('HAST',230,dx,452,0); r=b.ink[2]; x=(1080-(r-a.ink[0]))/2-a.ink[0]; c.save(); c.translate(x,0); c.drawPath(a.path,pt(R)); c.drawPath(b.path,pt(K)); strich(c,f'M {a.ink[0]-6} 566 C {a.ink[0]+80} 550 {a.ink[2]-90} 550 {a.ink[2]-10} 562',R,15); c.restore()
    c.drawPath(passt('mein Geld.',800,540,705,f=PF,mx=300).path,pt(K)); c.drawCircle(540,1440,470,pt(0xFFE6DECF))
    with platz(c,905,1230,.80,9): zg.zettel(c,350,[('Döner',66,K,86,0),('7,50 €',66,K,168,0),('-',0,0,232,0),('Rate 3 von 24',47,R,292,0)],372)
    for n,s in (('du',-1),('sie',1)): c.save(); c.clipRect(sk.Rect.MakeLTRB(-9 if s<0 else 540,0,540 if s<0 else W+9,H),doAntiAlias=True); c.drawImage(png(f't22_{n}/element-0.png'),0,0,LIN); c.restore()
    p=sk.Path(); p.moveTo(540,1090); [p.lineTo(540+(11 if k%2 else -11),1090+k*42) for k in range(1,22)]; c.drawPath(p,pt(HELL,18)); c.drawPath(p,pt(K,7))
    with platz(c,536,1178,1.08,-4): zg.krone(c)
def story(c):
    c.clear(K); c.drawPath(passt('DU SCHULDEST MIR',690,470,345,mx=200).path,pt(HH)); c.drawPath(passt('noch was.',560,440,470,f=PF,mx=230).path,pt(HR))
    c.save(); c.translate(452,1060); c.rotate(-3); r=sk.Rect.MakeLTRB(-330,-480,330,480); c.drawRoundRect(r,70,70,pt(0xFFE8E0D2)); c.drawRoundRect(r,70,70,pt(HH,9)); k=sk.Path(); k.addRoundRect(r,70,70); c.clipPath(k,doAntiAlias=True); c.drawRect(sk.Rect.MakeLTRB(-330,-480,330,-372),pt(HELL)); c.drawCircle(-262,-426,34,pt(R)); c.drawPath(wort('E',36,-262,-426).path,pt(HELL)); c.drawPath(wort('Ehrenbruder',42,-212,-438,0).path,pt(K)); c.drawPath(wort('online',24,-212,-401,0).path,pt(G))
    def bl(y,h,b,li,f,z): b=max(lt.shape(IT,q[0],tracking=-.01,axes={'wght':560}).place(q[1],0,0,align=0,center_ink=False).ink[2] for q in z)+56; x=-300 if li else 300-b; q=sk.Rect.MakeXYWH(x,y,b,h); c.drawRoundRect(q,34,34,pt(f)); [c.drawPath(lt.shape(IT,s,tracking=-.01,axes={'wght':560}).place(g,x+28,yy,align=0,center_ink=False).path,pt(col)) for s,g,yy,col in z]
    tag=lambda s,y:c.drawPath(wort(s,24,0,y).path,pt(G)); GRU=0xFFF6C9BF
    tag('12. März',-340); bl(-312,82,420,False,GRU,[('Krieg ich die 50 €?',40,-258,K)]); bl(-218,82,500,True,HELL,[('Bekommst du noch, Bruder',38,-164,K)])
    tag('4. Juni',-108); bl(-80,82,190,False,GRU,[('Und jetzt?',34,-27,K)]); bl(14,82,345,True,HELL,[('Bin grad pleite',40,68,K)])
    tag('Heute',124); x,y=-300,152; q=sk.Rect.MakeXYWH(x,y,440,296); c.drawRoundRect(q,34,34,pt(HELL)); i=sk.Path(); i.addRoundRect(sk.Rect.MakeXYWH(x+12,y+12,416,212),26,26); c.drawPath(i,pt(SAND)); c.save(); c.clipPath(i,doAntiAlias=True)
    with platz(c,x+216,y+122,.40,-5): zg.sneaker(c,glanz=.8)
    c.restore(); c.drawPath(lt.shape(IT,'schau mal, neue Sneaker',tracking=-.01,axes={'wght':560}).place(34,x+28,y+268,align=0,center_ink=False).path,pt(K)); c.restore()
    c.drawPath(passt('FOLGEN KOSTET',650,455,1630,mx=200).path,pt(HH)); c.drawPath(passt('nichts.',470,440,1762,f=PF,mx=240).path,pt(HR))
    strich(c,'M 733 120 C 728 80 790 54 872 53 C 950 52 1000 84 994 122 C 988 164 920 190 850 189 C 790 188 738 166 733 120 Z',HH,12); strich(c,'M 790 1745 C 960 1660 1010 1230 992 850 C 980 590 920 400 874 232',HH,14); strich(c,'M 834 278 L 872 226 L 922 260',HH,14)
def bild1(f,z): o=sk.Surface(W,H); f(o.getCanvas()); o.makeImageSnapshot().save(z,sk.kPNG)
if __name__=='__main__':
    q=sys.argv
    if q[1]=='personen': json.dump(PE,open(q[2],'w')); print(*PE)
    else: bild1({'titel':titel,'story':story}[q[1]],q[2])
