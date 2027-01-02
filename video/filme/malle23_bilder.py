"""Titelbild und Story zu #23. Aufruf: python filme/malle23_bilder.py, Ergebnis in out/"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent)); from malle23 import *
def titel(c):
    c.clear(P); l=wort('PSYCHO-FALLE #23',36,540,305); m=540-(len(l.clusters)*8)/2-0
    for i,k in enumerate(l.clusters): c.save(); c.translate((i-(len(l.clusters)-1)/2)*8,0); c.drawPath(k.path,pt(G)); c.restore()
    d=wort('DU',230,540,440); c.drawPath(d.path,pt(R)); b=d.path.getBounds(); q=pt(R,13); q.setStrokeCap(sk.Paint.kRound_Cap); c.drawPath(zg._svg(f'M {b.left()-6} {b.bottom()+30} Q {b.centerX()} {b.bottom()+12} {b.right()+6} {b.bottom()+24}'),q); c.drawPath(passt('Exportschaden.',900,540,650,f=PF,mx=230).path,pt(K))
    r=sk.Path(); r.addRect(sk.Rect.MakeLTRB(-20,800,W+20,H+20)); c.save(); c.clipPath(r); c.save(); c.translate(0,330); ur.ballermann(c,.3); c.restore(); c.restore(); c.drawLine(0,800,W,800,pt(K,12)); t=KL-.05; c.save(); c.translate(530,1330); exp_(c,t,1.5); c.restore()
    with platz(c,455,1690,.84,-6): ur.aufkleber(c); avabild(c,*EM)
def story(c):
    c.clear(K); c.drawPath(passt('MEIN SPANISCH',690,470,345).path,pt(P)); c.drawPath(passt('fließend.',560,470,475,f=PF,mx=190).path,pt(HR))
    def links(c):
        m=-ur.BB/2; c.drawPath(wort('Vokabeln',46,m,-215,f=PF).path,pt(G))
        for i,x in enumerate(('1. Cerveza','2. Dos Cerveza','3. Grande Cerveza','4. Cerveza bitte')): c.drawPath(passt(x,300,m,-130+i*82,mx=50).path,pt(K)); c.drawLine(m-155,-90+i*82,m+155,-90+i*82,pt(SAND,5))
    def rechts(c):
        m=ur.BB/2; c.drawPath(wort('Grammatik',46,m,-215,f=PF).path,pt(G)); c.drawPath(passt('siehe Vokabeln',290,m,-130).path,pt(K)); [c.drawLine(m-155,-90+i*82,m+155,-90+i*82,pt(SAND,5)) for i in range(4)]
        c.save(); c.translate(m+10,160); c.scale(.42,.42); ur.krug(c); c.restore()
    c.save(); c.translate(470,930); c.rotate(-4); c.scale(1.02,1.16); ur.deckel(c,' ',' ',R); ur.deckel(c,' ',' ',R,True); ur.seite(c,False,rechts); ur.seite(c,True,links); c.restore()
    c.drawPath(passt('FOLGEN GEHT',620,440,1500).path,pt(P)); c.drawPath(passt('ohne Vokabeln.',720,440,1640,f=PF,mx=170).path,pt(HR))
    q=pt(P,13); q.setStrokeCap(sk.Paint.kRound_Cap); q.setStrokeJoin(sk.Paint.kRound_Join); c.drawOval(sk.Rect.MakeLTRB(735,50,1000,190),q); c.drawPath(zg._svg('M 850 1650 C 1010 1520 1050 1200 1040 860 C 1034 600 980 400 885 232 M 832 280 L 880 226 L 938 262'),q)
for n,f in (('malle23_titelbild',titel),('story_malle',story)):
    o=sk.Surface(W,H); f(o.getCanvas()); o.makeImageSnapshot().save(str(V/f'out/{n}.png'),sk.kPNG)
