"""#22 "Bekommst du noch, Bruder." (02.01.2027). Alle Zeiten kommen aus timeline.json, a(zeile, wort) = Beginn, e(zeile, wort) = Ende.
Leitmotiv: derselbe Fünfziger, von der ersten bis zur letzten Sekunde. Rot trägt nur, wer das Geld schuldet: er und sie.
Aufruf: dauer | personen ZIEL.json | film VON BIS ZIEL | bogen ZIEL ZEIT ... | zeiten"""
import sys,json,os
from pathlib import Path
V=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(V/'baukasten'))
from ci import *; import uebergaenge as ue, schriftbewegung as mo, zeug as zg
from zeug import platz
EP=Path(os.environ.get('EP',V/'public/ep-geld')); TL=json.load(open(EP/'timeline.json')); GES=round(TL['duration']*60)/60; Z={}
for q in TL['words']: Z.setdefault(q['line'],[]).append((max(0,q['start']),q['end']))
a=lambda l,i:Z[l][i][0]; e=lambda l,i:Z[l][i][1]
D={**ue.DAUER,'muenze':.72,'verwandlung':.75,'wischkarte':.66,'buchstabe':.7,'tippblase':.8,'kreisfahrt':.8}
T=dict(muenze=a(1,0)-.34,krallen=a(2,0)-.38,unternull=a(2,5)-.30,verwandlung=a(3,0)-.50,kreisfahrt=a(4,0)-.48,strichcode=a(5,0)-.48,blende=a(5,10)-.30,wischkarte=a(6,0)-.38,buchstabe=a(7,0)-.40,flut=a(7,10)-.52,kippt=a(8,0)-.45,pupille=a(9,0)-.35,tippblase=a(9,9)-.42,handzug=a(10,0)-.42,tritt=a(11,0)-.42)
E={k:v+D[k] for k,v in T.items()}; BODEN=1500; TIEF=0xFF2C2824; HR=0xFFE4574B
def raum(c,f):
    c.clear(f); c.drawRect(sk.Rect.MakeXYWH(0,BODEN,W,H-BODEN),pt({P:0xFFE6DECF,SAND:0xFFCFC6B5,R:0xFFB52F26,TIEF:0xFF211E1A}[f])); c.drawLine(-9,BODEN,W+9,BODEN,pt(P if f in(R,TIEF) else K,6 if f in(R,TIEF) else 8))
w=lambda s,b,y,f=IT,mx=250,x=490: passt(s,b,x,y,f=f,mx=mx)
def wucht(c,run,col,d,vor=.1):
    """Wort setzt mit Druck auf seinem Platz auf und fliegt dabei nicht über andere Wörter"""
    if d<-vor: return
    u=aus(seg(d,-vor,.04)); s=mix(1.32,1,u); k=.07*math.exp(-d*13)*math.cos(d*42) if d>0 else 0; b=run.path.getBounds(); x,y=b.centerX(),b.bottom(); q=pt(col); q.setAlphaf(sanft(seg(d,-vor,0))); c.save(); c.translate(x,y); c.scale(s*(1+k),s*(1-k)); c.translate(-x,-y); c.drawPath(run.path,q); c.restore()
def satz(c,t,teile,weg=99.):
    """teile: (Wort, Farbe, Zeit, Art). weg: ab dann steigt der Satz aus dem Bild"""
    o=(t-weg)/.13
    if o>=1: return
    if o>0: c.saveLayerAlpha(None,round(255*(1-sanft(o)))); c.translate(0,-70*ein(o))
    for r,f,s,*art in teile: (wucht if art else mo.pop)(c,r,f,t-s+(0 if art else .06))
    if o>0: c.restore()
P_={}; pers=lambda c,n,t: person(c,'y_'+n,t-P_[n]['ab'])
def fig(n,wer,px,py,ps,von,bis,**k):
    d=dict(wer=wer,x=px,y=py,s=ps,ab=round(von,3),dauer=round(bis-von+.1,3),rolle={q:v for q,v in k.items() if q not in('links','rechts','sl','sr','dl','dr')}); d.update({q:k[q] for q in k if q not in d['rolle']}); P_[n]=d
def blase(c,rect,d,ziel,zeilen,farbe=HELL,weg=99.,t=0.):
    """Sprechblase mit Zipfel zu ziel. d: Zeit seit Erscheinen, zeilen: [(Wort, Farbe, Zeit, Art)]"""
    o=(t-weg)/.14
    if d<=0 or o>=1: return
    z=aus(d/.26)*(1+.05*feder(d,26,9))*(1-ein(max(0,o))); x,y=ziel; p=sk.Path(); p.addRoundRect(rect,64,64); m=max(rect.left()+120,min(rect.right()-120,x)); s=sk.Path(); s.moveTo(m-46,rect.bottom()-20); s.lineTo(x,y); s.lineTo(m+46,rect.bottom()-20); s.close(); p=sk.Op(p,s,sk.kUnion_PathOp)
    c.save(); c.translate(x,y); c.scale(z,z); c.translate(-x,-y); c.drawPath(p,pt(farbe)); c.drawPath(p,pt(K,13)); satz(c,t,zeilen); c.restore()
def geld(c,x,y,z=.6,dr=0.,b=0.):
    with platz(c,x,y,z,dr): zg.schein(c,b)
# ---------- Personen ----------
faust=lambda t,vor='ruhe':[{'t':-9,'a':vor},{'t':t,'a':'schildHoch','d':.55}]
T0=T['muenze']; E0=E['muenze']
POS={'schildHoch':(150,-452)}
def handort(ks,t,x,y,s):
    """Rechte Hand einer Person in Bildpunkten, gleiche Rechnung wie armBei in Figuren2D.tsx"""
    z=lambda k:(POS[k['a']][0]+k.get('dx',0),POS[k['a']][1]+k.get('dy',0)); h=z(ks[0])
    for k in ks[1:]:
        if t<=k['t']: break
        n=z(k); u=weich((t-k['t'])/k.get('d',.9)); dx,dy=n[0]-h[0],n[1]-h[1]; l=math.hypot(dx,dy) or 1; h=(mix(h[0],n[0],u)+abs(dy)/l*.12*min(l,420)*math.sin(math.pi*u),mix(h[1],n[1],u))
    return x+s*h[0],y+s*h[1]
A1=[{'t':-9,'a':'schildHoch'},{'t':.06,'a':'schildHoch','dx':40,'dy':4,'d':.42},{'t':.56,'a':'schildHoch','dx':-66,'dy':-56,'d':.34},{'t':1.14,'a':'schildHoch','d':.5}]
AE=[{'t':-9,'a':'schildHoch','dx':-66,'dy':-56},{'t':a(11,1)+.1,'a':'schildHoch','dx':22,'dy':-34,'d':.5},{'t':a(11,4)+.05,'a':'schildHoch','d':.55}]
fig('du1','du',320,1910,1.62,0,E0,miene=[[-9,'grinst'],[a(0,4)-.1,'lacht',.2],[a(0,7)+.1,'grinst',.3]],r=A1,x=[[-9,.35]],roll=[[-9,0],[.5,-4,.4],[1.1,0,.4],[a(0,4)+.3,-4,.4]])
fig('ben1','ben',815,1850,1.38,0,E0,miene=[[-9,'ernst'],[a(0,2),'genervt',.2],[a(0,6),'sorge',.3]],l=[{'t':-9,'a':'offen'}],r=[{'t':-9,'a':'ruhe'},{'t':.08,'a':'hoch','dx':-58,'dy':6,'dw':-28,'d':.48},{'t':.92,'a':'ruhe','d':.55}],x=[[-9,-.6]],roll=[[-9,0],[a(0,6),5,.4]])
fig('sie2','sie',320,1910,1.72,T0,E['krallen'],miene=[[-9,'ruhig'],[a(1,3)-.1,'sorge',.2],[a(1,7)-.1,'grinst',.25]],r=[{'t':-9,'a':'offen'},{'t':a(1,7)-.3,'a':'ruhe','d':.4}],x=[[-9,.4]],roll=[[-9,0],[a(1,3),5,.4],[a(1,7),0,.4]])
fig('bea2','gastC',825,1870,1.42,T0,E['krallen'],miene=[[-9,'ruhig'],[a(1,5),'sorge',.3],[a(1,8),'genervt',.25]],l=[{'t':-9,'a':'offen'},{'t':a(1,7)-.2,'a':'ruhe','d':.5}],x=[[-9,-.6]])
HM=[[-9,'grinst'],[T['unternull']+.05,'angst',.2],[E['unternull']+.1,'ertappt',.3],[a(2,8),'stolz',.25]]
fig('hdu','du',490,1910,1.8,T['krallen'],E['verwandlung'],miene=HM)
fig('hsie','sie',490,1910,1.8,T['krallen'],E['verwandlung'],miene=HM)
RU=a(3,8)
fig('ben3','ben',235,1900,1.42,T['verwandlung'],E['kreisfahrt'],miene=[[-9,'froh'],[a(3,4)+.2,'ruhig'],[RU+.25,'lacht',.3]],r=[{'t':-9,'a':'offen'},{'t':RU+.2,'a':'schildHoch','d':.45}],x=[[-9,.5]])
fig('du3','du',745,1900,1.45,T['verwandlung'],E['kreisfahrt'],miene=[[-9,'froh'],[a(3,5),'ruhig'],[RU,'froh',.3]],l=[{'t':-9,'a':'offen'},{'t':a(3,4)-.3,'a':'schildHoch','d':.45},{'t':RU+.08,'a':'offen','d':.5}],x=[[-9,-.5]])
fig('du5','du',300,1910,1.6,T['strichcode'],E['blende'],miene=[[-9,'grinst'],[a(5,6),'lacht',.2],[a(5,9)+.1,'grinst',.2]],r=[{'t':-9,'a':'tuete'}],x=[[-9,.2],[a(5,6),.7,.4]])
fig('kasse','gastA',800,1700,1.25,T['strichcode'],E['blende'],miene=[[-9,'froh'],[a(5,3),'ernst',.25],[a(5,8),'empoert',.25]],l=[{'t':-9,'a':'ruhe'},{'t':a(5,8)-.1,'a':'finger','d':.5}],x=[[-9,-.6]])
fig('knast','du',490,1860,1.62,T['blende'],E['wischkarte'],miene=[[-9,'angst'],[a(5,13),'ertappt',.3]],l=[{'t':-9,'a':'gitter'}],r=[{'t':-9,'a':'gitter'}])
GZ=a(6,8)
fig('ben6','ben',490,1910,1.56,T['wischkarte'],E['buchstabe'],miene=[[-9,'ruhig'],[a(6,1),'weich'],[GZ-.1,'angst',.2],[GZ+.5,'genervt',.3]],l=[{'t':-9,'a':'offen'},{'t':a(6,3)-.1,'a':'offen','dy':-80,'dx':-20,'d':.45},{'t':GZ-.1,'a':'ruhe','d':.4}],r=[{'t':-9,'a':'offen'},{'t':a(6,3)-.1,'a':'offen','dy':-80,'dx':-20,'d':.45},{'t':GZ-.1,'a':'ruhe','d':.4}])
fig('gier','du',490,1910,1.5,T['buchstabe'],a(7,6)+.5,miene=[[-9,'ernst'],[a(7,1)-.05,'empoert',.25]],l=[{'t':-9,'a':'ruhe'},{'t':a(7,2),'a':'offen','d':.5}],r=[{'t':-9,'a':'ruhe'},{'t':a(7,2),'a':'offen','d':.5}])
fig('warum','du',490,1910,1.8,T['kippt'],E['pupille'],miene=[[-9,'grinst'],[a(8,0)+.1,'ertappt',.25]])
N1=a(9,6)
fig('ben9','ben',490,1910,1.62,T['pupille'],E['tippblase'],miene=[[-9,'ernst'],[a(9,3),'sorge'],[N1+.25,'angst',.3],[a(9,7)+.3,'traurig',.4]],r=[{'t':-9,'a':'ruhe'},{'t':N1-.2,'a':'kopf','d':.6}],roll=[[-9,0],[N1,-4,.5]])
LEUTE=('cousine','leon','tante','finn','gastB','papa','bruder','opa','fremd','match')
for i,n in enumerate(LEUTE): fig('k_'+n,n,490,1500,1,0,1.5,miene=[[-9,'ruhig'],[.25,'sorge' if i<7 else 'froh',.35]],roll=[[-9,0],[.25,(-5,4,-4,5,-5,4,-4,0,0,0)[i],.5]])
L0=T['tritt']
fig('duE','du',320,1910,1.62,L0,GES,miene=[[-9,'weich'],[a(11,4),'grinst',.3]],r=AE,x=[[-9,.35]])
fig('benE','ben',815,1850,1.38,L0,GES,miene=[[-9,'froh'],[a(11,5),'ernst',.4]],l=[{'t':-9,'a':'offen'}],x=[[-9,-.6]])
# ---------- 1 Er hat mein Geld ----------
GX,GY=655,1085
A=[(w('HALT DEINE',640,205),K,-.16),(w('Fresse',600,375,PF,300),R,a(0,2),1)]
BL1=sk.Rect.MakeLTRB(80,505,905,850); Q1=[(wort('Bekommst du',112,492,605),K,a(0,4)),(wort('noch, Bruder.',112,492,735),R,a(0,6))]
def fuenfziger(c,ks,t,w):
    """Der Schein klemmt in seiner Faust und geht jede Bewegung mit"""
    x,y=handort(ks,t,320,1910,1.62); geld(c,x+GX-563,y+GY-1177.8+4.5*math.sin(w*5),.66,-9+2.5*math.sin(w*2.6))
def eins(c,t,leer=False):
    raum(c,P); pers(c,'ben1',t); leer or fuenfziger(c,A1,t,t); pers(c,'du1',t); satz(c,t,A); blase(c,BL1,t-a(0,4)+.12,(330,1030),Q1,t=t)
# ---------- 2 Sie hat neue Nägel ----------
B=[(w('UND',230,215),K,a(1,0)+.1),(w('du',360,425,PF,300),R,a(1,1)+.16,1)]; BL2=sk.Rect.MakeLTRB(80,600,905,935); Q2=[(wort('Bin grad',112,492,700),K,a(1,3)),(wort('pleite, Maus.',112,492,828),R,a(1,5))]; B2=[(w('MIT FRISCHEN',700,215),K,a(1,7)),(w('Nägeln',640,400,PF,300),R,a(1,9)+.04,1)]
HA=a(1,7)-.12
def zwei(c,t):
    raum(c,P); pers(c,'bea2',t); pers(c,'sie2',t); satz(c,t,B,a(1,7)-.2); blase(c,BL2,t-a(1,3)+.12,(330,1075),Q2,t=t,weg=a(1,7)-.24); satz(c,t,B2)
    d=t-HA
    if d>0:
        y=mix(2500,1265,aus(d/.55)); gl=[max(0,math.sin(math.pi*seg(t-a(1,8)-.06*i,.0,.42))) for i in range(5)]
        with platz(c,500,y,1.0,mix(16,-3,aus(d/.7))+1.6*math.sin(t*3)): zg.hand(c,glanz=gl)
# ---------- 3 Halb er, halb sie ----------
C=[(w('BEIDES GENAU',700,215),K,max(a(2,0),E['krallen']-.1)),(w('der gleiche',640,370,PF,250),R,a(2,3),1),(w('CHARAKTER.',700,535),K,a(2,4))]; ZU=a(2,3)-.02
def halb(c,t,sp=None):
    g=(1-aus(seg(t,ZU-.42,ZU)))*210 if sp is None else sp
    # gerissene Kante statt gerader Schnitt, jede Hälfte trägt ihren Riss mit
    Zk=[(490,1000)]+[(490+(9 if k%2 else -9),1010+k*36) for k in range(1,27)]
    for n,s in (('hdu',-1),('hsie',1)):
        k=sk.Path(); k.moveTo(490+s*890,-9); k.lineTo(490,-9); [k.lineTo(*q) for q in Zk]; k.lineTo(490+s*890,H+9); k.close(); p=sk.Path(); p.moveTo(*Zk[0]); [p.lineTo(*q) for q in Zk[1:]]
        c.save(); c.translate(s*g+2*s*feder(t-ZU,40,12)*3,0); c.save(); c.clipPath(k,doAntiAlias=True); pers(c,n,t); c.restore(); c.drawPath(p,pt(HELL,15)); c.drawPath(p,pt(K,6)); c.restore()
def drei(c,t,mit=True): raum(c,P); mit and halb(c,t); satz(c,t,C,T['unternull']-.02)
# ---------- 4 Im Dispo ----------
DD=E['unternull']-.12; KO=a(2,8)+.02; KX,KY=490,1085
C2=[(w('IM',170,215),P,max(a(2,5)+.05,E['unternull']-.16)),(w('Dispo',560,385,PF,300),HR,a(2,6)+.06,1)]; C3=[(w('DU',210,250),P,a(2,7)),(w('König',600,450,PF,320),HELL,KO+.06,1)]
def tief(c,t,hoch=True):
    c.clear(TIEF)
    for i in range(9): y=260+i*190; c.drawLine(0,y,W,y,pt(0xFF3A352F,5))
def minus(c,t):
    d=t-DD
    if d<0: return
    v=1284*aus(seg(math.floor(d*30)/30,0,.55)); o=ein(seg(t,KO-.34,KO-.16)); 
    if o<1: c.save(); c.translate(0,-120*o); q=pt(HELL); q.setAlphaf((1-o)*sanft(d/.1)); c.drawPath(wort(f'−{int(v):,} €'.replace(',','.'),150,490,620).path,q); c.restore()
def kronding(c,t=None):
    d=9 if t is None else t-KO
    if d<-.22: return
    f=ein(seg(d,-.22,0)); z=1+.10*feder(d,38,12)
    with platz(c,mix(-330,KX,f),KY-330*(1-f*f)+(0 if d<0 else 10*feder(d,38,12)),1.02,mix(-64,-4,f),2-z): c.scale(1,z); zg.krone(c)
BON=[('Döner',66,K,86,0),('7,50 €',66,K,168,0),('-',0,0,232,0),('Rate 3 von 24',58,R,300,0)]
def rate(c,t):
    d=t-KO+.10
    if d>0:
        l=mix(30,380,aus(d/.34))
        with platz(c,893,606,.77,-4+1.5*math.sin(t*4)): zg.zettel(c,392,BON,l)
def vier(c,t,kr=True): tief(c,t); satz(c,t,C2,KO-.36); minus(c,t); satz(c,t,C3,T['verwandlung']); t<T['verwandlung']+.25 and (c.save(),c.translate(900*ein(seg(t,T['verwandlung'],T['verwandlung']+.25)),0),rate(c,t),c.restore()); c.save(); c.translate(0,1100*ein(seg(t,T['verwandlung']-.02,T['verwandlung']+.34*D['verwandlung']))); halb(c,t,0); c.restore(); kr and kronding(c,t)
# ---------- 5 Leihen und zurückgeben ----------
S1=[(w('WENN DU DIR WAS',760,225),K,a(3,0)),(w('leihst,',520,385,PF,260),K,a(3,4),1)]; S2=[(w('GIB ES VON',560,225),K,a(3,5)),(w('selbst',520,385,PF,270),R,RU+.04,1),(w('ZURÜCK.',520,560),K,a(3,9))]
L1=a(3,4)-.12; L2=RU+.02; GA=(490,860,.62,-4)
def scheinort(t):
    """Der Fünfziger: über den beiden, in seine Hand, im hohen Bogen zurück"""
    u=weich(seg(t,L1,L1+.45)); v=weich(seg(t,L2,L2+.66)); x,y,z,r=(mix(i,j,u) for i,j in zip(GA,(566,1140,.56,9))); return mix(x,474,v),mix(y,1135,v)-300*math.sin(math.pi*v),mix(z,.62,v),mix(r,-6-360,v)
def scheinding(c,t): x,y,z,r=scheinort(t); geld(c,x,y,z,r,0)
def fuenf(c,t,g=True): raum(c,SAND); g and scheinding(c,t); y=900*(1-aus(seg(t,T['verwandlung']+.24*D['verwandlung'],E['verwandlung']-.02))); c.save(); c.translate(0,y); pers(c,'ben3',t); pers(c,'du3',t); c.restore(); satz(c,t,S1,a(3,5)-.2); satz(c,t,S2,T['kreisfahrt']+.02)
# ---------- 6 Folgen ----------
PK=(430,800,215); KL=wort('Halt deine',70,PK[0],PK[1]-48),wort('Fresse',140,PK[0],PK[1]+56,f=PF); NAME=passt('@haltdeinefresse.psyche',640,PK[0],1085); FO,GF=wort('Folgen',104,PK[0],1235),wort('Gefolgt',98,PK[0]-52,1235); TIPP=a(4,1)+.42
FT=[(w('FOLG MIR,',640,200),K,a(4,0)+.02),(w('wenn du die',380,305,PF,120),K,a(4,2)),(w('WAHRHEIT',480,410,IT,125),R,a(4,5)),(w('verträgst.',400,510,PF,125),K,a(4,6))]
def sechs(c,t):
    c.clear(SAND); c.drawCircle(*PK,pt(K)); [c.drawPath(r.path,pt(f)) for r,f in zip(KL,(HELL,HR))]; c.drawPath(NAME.path,pt(K)); d=t-TIPP; z=1-.08*math.exp(-max(0,d)*9)*(d>-.03)
    with um(c,PK[0],1235,z):
        r=sk.Rect.MakeLTRB(150,1145,690,1325); c.drawRoundRect(r,60,60,pt(R) if d<0 else pt(0xFFF3EEE4)); c.drawRoundRect(r,60,60,pt(K,10))
        if d<0: c.drawPath(FO.path,pt(HELL))
        else: c.drawPath(GF.path,pt(K)); u=aus(d/.3); p=sk.Path(); p.moveTo(580,1235); p.lineTo(608,1266); p.lineTo(660,1202); m=sk.PathMeasure(p,False); s=sk.Path(); m.getSegment(0,m.getLength()*u,s,True); c.drawPath(s,pt(R,18))
    if -.25<d<.45: f=pt(K); f.setAlphaf(.22*(1-seg(d,.05,.45))); c.drawCircle(560,1262,60+(120*aus(d/.4) if d>0 else 0),f)
    for i in range(6):
        x,y=180+(i%3)*360,1620+(i//3)*340; c.drawRoundRect(sk.Rect.MakeXYWH(x-160,y-150,320,300),18,18,pt(P)); c.save(); c.clipRect(sk.Rect.MakeXYWH(x-160,y-150,320,300)); 
        if i in(0,4): geld(c,x,y,.36,-8)
        elif i in(1,5):
            with platz(c,x,y+10,.32,-6): zg.sneaker(c)
        else:
            with platz(c,x,y+50,.5): zg.krone(c)
        c.restore(); c.drawRoundRect(sk.Rect.MakeXYWH(x-160,y-150,320,300),18,18,pt(K,9))
    satz(c,t,FT,T['strichcode']+.05); ue.folgpfeil(c,t,a(4,0)+.30,T['strichcode'],start=(790,1500))
# ---------- 7 Im Laden ----------
def theke(c): c.drawRect(sk.Rect.MakeXYWH(470,1560,W,500),pt(0xFFA79F92)); c.drawRect(sk.Rect.MakeXYWH(440,1540,W,60),pt(0xFFCFC6B5)); c.drawPath(zg._svg('M 1120 1540 L 440 1540 L 440 1600 L 1120 1600 M 470 1600 L 470 2000'),pt(K,10))
def regal(c):
    for j,y in enumerate((845,1130,1415)):
        for i,(n,z) in enumerate((('shaker',.36),('buch',.36),('wecker',.38),('kaffee',.36),('paket',.36)) if j%2==0 else (('koffer',.36),('megafon',.34),('jacke',.38),('hantel',.34),('spiegel',.38))): ding(c,n,110+i*215,y-98,z)
        c.drawRect(sk.Rect.MakeXYWH(-20,y,W+40,26),pt(0xFFCFC6B5)); c.drawRect(sk.Rect.MakeXYWH(-20,y,W+40,26),pt(K,8))
SA=[(w('NIMM IM',460,215),K,a(5,0)),(w('Laden',560,385,PF,290),R,a(5,2)+.04,1),(w('WAS MIT',480,565),K,a(5,3))]; BL5=sk.Rect.MakeLTRB(80,330,905,680); SB=[(w('UND SAG:',440,215),K,a(5,5))]; Q5=[(wort('Bekommst',118,492,435),K,a(5,7)),(wort('du noch.',118,492,568),R,a(5,8))]
def preis(c,x,y,txt,t,z=1.,dr=0):
    with platz(c,x,y,z,dr+5*math.sin(t*3.4)): p=zg.form(c,'M 0 -14 L 58 44 L 58 172 L -58 172 L -58 44 Z',HELL,10); c.drawCircle(0,34,11,pt(K)); c.drawPath(passt(txt,94,0,112).path,pt(R)); c.drawLine(0,34,0,-40,pt(K,6))
def sieben(c,t):
    c.clear(P); regal(c); g=pt(P); g.setAlphaf(.80); c.drawRect(sk.Rect.MakeWH(W,700),g); pers(c,'kasse',t); theke(c); satz(c,t,SA,a(5,5)-.18); satz(c,t,SB,T['blende']+.14); pers(c,'du5',t)
    with platz(c,505,1690,.60,-7+1.5*math.sin(t*3)): zg.sneaker(c)
    blase(c,BL5,t-a(5,7)+.12,(330,1020),Q5,t=t)
# ---------- 8 Fahndungsfoto ----------
PZ=[(w('DANN KOMMT DIE',740,205),K,a(5,11)),(w('Polizei.',760,390,PF,300),R,a(5,13)+.04,1)]
TAF=wort('BEKOMMST',82,490,1508),wort('DU NOCH',82,490,1592); ZA=[wort(str(s),54,70,y-38,0) for s,y in ((190,760),(180,960),(170,1160),(160,1360))]
def acht(c,t):
    c.clear(HELL); c.drawRect(sk.Rect.MakeXYWH(0,560,W,H),pt(P))
    for i in range(12): y=760+i*100; c.drawLine(0,y,W if i%2==0 else 150,y,pt(G if i%2==0 else K,7))
    [c.drawPath(z.path,pt(K)) for z in ZA]; pers(c,'knast',t); r=sk.Rect.MakeLTRB(205,1440,775,1660); c.drawRoundRect(r,20,20,pt(K)); c.drawRoundRect(r,20,20,pt(HELL,8)); c.drawRoundRect(sk.Rect.MakeLTRB(197,1432,783,1668),26,26,pt(K,9)); [c.drawPath(z.path,pt(f)) for z,f in zip(TAF,(HELL,HR))]
    for x in (222,758):
        for k in range(4): c.drawRoundRect(sk.Rect.MakeXYWH(x-34,1492+k*33,68,35),17,17,pt(HELL)); c.drawRoundRect(sk.Rect.MakeXYWH(x-34,1492+k*33,68,35),17,17,pt(K,8))
    satz(c,t,PZ); u=seg(t,T['wischkarte']-.16,T['wischkarte']+.02)
    if u>0: c.drawRect(sk.Rect.MakeWH(W,H),pt(HELL,110*weich(u)))
# ---------- 9 Geizig ----------
F1=[(w('ABER FRAG ICH',700,215),K,a(6,0)),(w('nach meinem',560,355,PF,190),K,a(6,3)),(w('GELD,',440,530),R,a(6,5),1)]; GR_=w('geizig',760,455,PF,360); F2=[(w('BIN ICH',420,215),K,a(6,6)),(GR_,R,GZ+.04,1)]
def gloch():
    """Der obere Bauch im ersten g"""
    m=sk.PathMeasure(GR_.clusters[0].path,True); k=[]
    while True:
        p=sk.Path(); m.getSegment(0,m.getLength(),p,True); p.close(); k.append(p)
        if not m.nextContour(): break
    if os.environ.get('ZEIG'): print([tuple(round(v) for v in p.getBounds()) for p in k])
    return k[int(os.environ.get('GL','1'))]
def zeigt(c,t):
    """Zwei rote Ärmel zeigen von beiden Seiten auf ihn"""
    for s,v in ((1,0),(-1,.07)):
        d=t-GZ+.16-v; q=aus(d/.3)
        if d<=0: continue
        c.save(); c.translate(W/2-50,0); c.scale(s,1); c.translate(-560*(1-q)-12*feder(d-.25,26,8),0); c.translate(-318,1290); c.rotate(8)
        zg.form(c,'M -460 -74 L -150 -62 L -150 78 L -460 96 Z',R,13); zg.form(c,'M -166 -72 L -112 -72 L -112 88 L -166 88 Z',0xFFA92C24,12); zg.form(c,'M -112 -50 C -60 -66 -20 -62 10 -50 L 148 -44 C 178 -42 178 2 148 4 L 40 8 C 52 20 48 40 30 44 C 36 62 20 76 2 72 C -30 82 -80 78 -112 66 Z',HELL,13); c.drawPath(zg._svg('M 40 8 L -4 8 M 30 44 L -10 42'),pt(K,8)); c.restore()
def fehlt(c,t):
    """Wo sein Schein sein sollte, ist nur noch der Umriss"""
    d=t-a(6,3)+.1; o=ein(seg(t,a(6,6)-.2,a(6,6)+.02))
    if d<=0 or o>=1: return
    z=aus(d/.3)*(1+.07*feder(t-a(6,5),28,8))*(1-o)
    with platz(c,490,905+8*math.sin(t*3),.86*z,-5+2*math.sin(t*2.1)): r=sk.Rect.MakeLTRB(-320,-160,320,160); c.drawRoundRect(r,22,22,pt(G,13,PathEffect=sk.DashPathEffect.Make([44,30],t*70))); c.drawCircle(0,0,96,pt(G,11,PathEffect=sk.DashPathEffect.Make([34,26],-t*60))); c.drawPath(FRAGE.path,pt(R))
FRAGE=wort('?',150,0,0)
def neun(c,t): raum(c,P); pers(c,'ben6',t); fehlt(c,t); zeigt(c,t); satz(c,t,F1,a(6,6)-.22); satz(c,t,F2)
# ---------- 10 Drei Euro ----------
G1=[(w('UND SCHULDE ICH DIR',780,215),K,a(7,0)+.12),(w('drei Euro,',680,370,PF,260),R,a(7,4)+.02,1)]; G2=[(w('KOMMT',380,205),K,a(7,6)),(w('sofort',560,365,PF,270),R,a(7,7)+.04,1)]; MU=((188,a(7,1)),(490,a(7,3)),(792,a(7,4)+.02)); KS=a(7,6)-.16
ML=[(a(7,7),'Zahlungsanfrage, vor 4 Sek.','3,00 €'),(a(7,9)-.02,'Zahlungsanfrage, vor 2 Sek.','3,00 € fehlen noch'),(a(7,9)+.42,'Zahlungsanfrage, jetzt','3,00 €!!!')]
def zehn(c,t):
    raum(c,SAND); q=aus(seg(t,KS,KS+.5)); z=ein(seg(t,KS-.05,KS+.34)); z<1 and (c.save(),c.translate(0,900*z),pers(c,'gier',t),c.restore())
    for i,(x,z) in enumerate(MU):
        d=t-z-.04
        if d<-.2: continue
        f=ein(seg(d,-.2,0)); o=ein(seg(t,KS,KS+.34)); yy=mix(600,965,f)-46*abs(math.sin(d*11))*math.exp(-d*6)*(d>0)+1200*o
        o<1 and (c.save(),c.translate(x,yy),c.rotate(8*feder(d,18,5)+30*o*(i-1)),c.scale(max(.01,sanft(seg(d,-.2,-.06))),max(.01,sanft(seg(d,-.2,-.06)))),zg.euro(c,150),c.restore())
    if q>0:
        wa=math.sin(t*95)*9*max((math.exp(-9*(t-z))*(t>z) for z,*_ in ML)); ue.telefon(c,490+wa,mix(2700,1310,q),1560,0,lambda k:bild10(k,t))
    satz(c,t,G1,a(7,6)-.18); satz(c,t,G2)
def bild10(c,t):
    c.clear(0xFFCFC6B5); c.drawPath(wort('20:15',190,540,300).path,pt(K)); n=sum(1 for z,*_ in ML if t>z-.02)
    for i,(z,k,x) in enumerate(ML):
        d=t-z
        if d<=0: continue
        unten=sum(weich(seg(t-zz,0,.22)) for zz,*_ in ML[i+1:]); y=620+270*unten; s=aus(d/.24)
        with platz(c,540,mix(300,y,s),mix(.7,1,s)*(1+.03*feder(d,30,9))): zg.meldung(c,900,k,x,h=235)
def zeile(c,i,b,h): zg.meldung(c,b,'Zahlungsanfrage, jetzt','3,00 €',h=h)
# ---------- 11 Doppelmoral ----------
DO=a(7,12)+.05; M1=[(w('DAS IST',400,200),P,a(7,10)+.1),(w('Doppel-',700,380,PF,300),HELL,DO,1),(w('moral.',620,610,PF,300),HELL,DO+.2,1)]
def neigung(t): k=weich(seg(t,DO-.05,DO+.4)); return -10+24*k+5*feder(t-DO-.3,16,4),k
def elf(c,t,s=None):
    c.clear(R); g=aus(seg(t,T['flut']+.55,T['flut']+.95)); k=weich(seg(t,DO-.05,DO+.4)); n,_=neigung(t)
    c.save(); c.translate(490,1010+900*(1-g)); c.scale(.98,.98); zg.waage(c,n,305,HELL,lambda q:geld(q,0,-62,.40,-4),lambda q:[(q.save(),q.translate(x,y),zg.euro(q,54),q.restore()) for x,y in ((-62,-48),(62,-48),(0,-118))]); c.restore(); satz(c,s or t,M1,T['kippt']+.10)
# ---------- 12 Warum ----------
W1=[(w('WARUM',600,250),K,a(8,0)+.03),(w('tust du das?',740,430,PF),R,a(8,1)+.03)]; AUG=(544,1236,19,26)
def zwoelf(c,t): raum(c,P); pers(c,'warum',t); tasche(c,t); satz(c,t,W1,T['pupille'])
def tasche(c,t):
    """Der Fünfziger schaut aus seiner Bauchtasche"""
    c.save(); k=sk.Path(); k.addRect(sk.Rect.MakeLTRB(200,1300,900,1816)); c.clipPath(k); u=aus(seg(t,E['kippt']-.25,E['kippt']+.2)); geld(c,496,1735+300*(1-u)+4*math.sin(t*3),.66,-84+1.5*math.sin(t*2)); c.restore(); q=zg._svg('M 330 1930 L 352 1812 L 640 1812 L 662 1930'); c.drawPath(q,pt(0xFFB52F26)); c.drawPath(q,pt(K,12))
# ---------- 13 Nachfragen ist unangenehm ----------
V1=[(w('WEIL DU',380,210),P,a(9,0)+.06),(w('weißt,',480,375,PF,260),HR,a(9,2)+.04,1)]; V2=[(w('DASS MIR DAS',640,205),P,a(9,3)),(w('Nachfragen',760,360,PF,230),HR,N1+.03,1),(w('UNANGENEHM IST.',720,505),P,a(9,7))]
BT=sk.Rect.MakeLTRB(110,660,870,880); TXT=wort('Hey, wegen den 50',78,165,770,0); TB=T['tippblase']
def getippt(t):
    """Wie viele Buchstaben stehen: tippt, zögert, löscht"""
    n=len(TXT.clusters); return int(round(n*seg(t,a(9,1),a(9,5))-n*seg(t,N1+.45,a(9,8)+.1)))
def punkte(t): return [(490+(k-1)*92,770-20*max(0,math.sin(t*9-k*.9)),25) for k in range(3)]
def dreizehn(c,t,bl=True):
    raum(c,TIEF); pers(c,'ben9',t); d=t-T['pupille']-.30
    if d>0 and bl:
        z=aus(d/.3); c.save(); c.translate(490,980); c.scale(z,z); c.translate(-490,-980); p=sk.Path(); p.addRoundRect(BT,70,70); s=sk.Path(); s.moveTo(440,860); s.lineTo(490,985); s.lineTo(540,860); s.close(); c.drawPath(sk.Op(p,s,sk.kUnion_PathOp),pt(P)); n=getippt(t)
        if n>0 or t<N1: [c.drawPath(k.path,pt(K)) for k in TXT.clusters[:n]]; x=TXT.clusters[n-1].ink[2]+12 if n else 165; int(t*3)%2==0 and c.drawRoundRect(sk.Rect.MakeXYWH(x,722,9,92),4,4,pt(R))
        else: [c.drawCircle(x,y,r,pt(G)) for x,y,r in punkte(t)]
        c.restore()
    satz(c,t,V1,a(9,3)-.22); satz(c,t,V2,TB)
# ---------- 14 Sieben von zehn ----------
U1=[(w('SO GEHT ES',480,205),K,a(9,9)),(w('sieben',560,375,PF,300),R,a(9,12)+.04,1),(w('VON ZEHN',500,550),K,a(9,13))]; RR=97; OR=[(275+i*215,765) for i in range(3)]+[(167.5+i*215,985) for i in range(4)]+[(275+i*215,1205) for i in range(3)]; ZI=a(9,12)
def kopf(c,i,x,y,z,t):
    n=LEUTE[i]; rot=i<7; d=t-ZI-.05*i; c.save(); c.translate(x,y); c.scale(z,z); p=sk.Path(); p.addCircle(0,0,RR); al=1-.5*sanft(seg(t,ZI+.2,ZI+.5)) if not rot else 1; al<1 and c.saveLayerAlpha(None,round(255*al)); c.drawPath(p,pt(misch(SAND,0xFFE9B9AF,seg(d,0,.2)) if rot else SAND)); c.save(); c.clipPath(p,doAntiAlias=True); c.scale(.56,.56); c.translate(-490,-1130); person(c,'y_k_'+n,max(0,min(1.5,d+.2))); c.restore(); c.drawPath(p,pt(R if rot and d>0 else K,13 if rot and d>0 else 10)); al<1 and c.restore(); c.restore()
BQ=[(wort('Frauen',56,150,1362,0),wort('74 %',62,880,1362,1),.74,a(9,13)),(wort('Männer',56,150,1442,0),wort('65 %',62,880,1442,1),.65,a(9,13)+.12)]; QU=wort('So vielen ist es unangenehm. Forsa, 2017',45,490,1516)
def vierzehn(c,t,koepfe=True):
    c.clear(P)
    if koepfe: [kopf(c,i,x,y+4*math.sin(t*2.2+i),1+.07*feder(t-ZI-.05*i,22,7)*(i<7),t) for i,(x,y) in enumerate(OR)]
    for l,r,v,z in BQ:
        d=t-z
        if d>0: u=aus(d/.5); y=l.path.getBounds().centerY(); mo.pop(c,l,K,d); mo.pop(c,r,R,d); b=sk.Rect.MakeLTRB(385,y-17,385+330,y+17); c.drawRoundRect(b,17,17,pt(SAND)); c.drawRoundRect(sk.Rect.MakeLTRB(385,y-17,385+330*v*u,y+17),17,17,pt(R))
    mo.pop(c,QU,0xFF6B6156,t-BQ[1][3]-.05); satz(c,t,U1)
def tippblase(c,t,u):
    """Die Blase mit den drei Punkten wird zum Bild, aus den Punkten werden zehn Leute"""
    ue.blase(c,u,ebene(lambda k:dreizehn(k,t,False),'a'),ebene(lambda k:vierzehn(k,t,False),'n'),BT,70,None,P); Q=punkte(t)
    for i,(x,y) in enumerate(OR):
        k=0 if i in(0,3,4,7) else 1 if i in(1,8,5) else 2; v=weich(seg(u,.16+.03*(i%4),.80+.03*(i%4))); X,Y=mix(Q[k][0],x,v),mix(Q[k][1],y+4*math.sin(t*2.2+i),v)-60*math.sin(math.pi*v); r=mix(25,RR,sanft(seg(v,.62,1)))
        if v>.62: kopf(c,i,X,Y,r/RR,t)
        g=pt(G); g.setAlphaf(1-sanft(seg(v,.62,.80))); c.drawCircle(X,Y,r,g)
# ---------- 15 Nägel und Sneaker ----------
X1=[(w('WER WIRKLICH',680,205),K,a(10,0)+.05),(w('pleite',540,365,PF,270),K,a(10,2)+.03,1)]; X2=[(w('HAT KEINE',520,205),K,a(10,4)),(w('frischen Nägel.',780,360,PF,230),R,a(10,7)+.02,1)]; X3=[(w('UND KEINE NEUEN',760,205),K,a(10,8)+.05),(w('Sneaker.',740,385,PF,280),R,a(10,11)+.03,1)]; SN=a(10,8)+.26; HW=a(10,8)-.16
def geldbeutel(c,t):
    """Leerer Geldbeutel: er klappt auf, nur eine Münze fällt heraus"""
    d=t-a(10,2); q=aus(seg(t,T['handzug']+.25,T['handzug']+.65)); o=ein(seg(t,a(10,4)-.22,a(10,4)+.05)); 
    if o<1: c.save(); c.translate(490,1130+600*(1-q)+1300*o); c.rotate(180*weich(seg(d,-.25,.15))+5*feder(d-.15,30,7)); c.translate(-490,-1130); c.translate(490,1130); c.scale(1.75,1.75); zg.boerse(c); c.restore()
    for i,x in enumerate((520,)):
        z=d-.12
        if 0<z and o<1: y=1330+2200*z*z; y=min(y,1700) if y<1700 else 1700-70*abs(math.sin((z-.43)*9))*math.exp(-(z-.43)*5); c.save(); c.translate(x+60*min(z,.9),y+1300*o); c.rotate(160*min(z,.9)); zg.euro(c,62); c.restore()
def fuenfzehn(c,t):
    raum(c,P); geldbeutel(c,t); d=t-a(10,4)+.05; o=ein(seg(t,HW,HW+.3))
    if d>0 and o<1:
        gl=[max(0,math.sin(math.pi*seg(t-a(10,6)-.06*i,.0,.45))) for i in range(5)]; c.save(); c.translate(-1250*o,0)
        with platz(c,450,mix(2600,1270,aus(d/.5)),1.,mix(14,-4,aus(d/.7))-14*o): zg.hand(c,glanz=gl)
        z=t-a(10,7)+.05; z>0 and preis(c,800,1160,'45 €',t,2.0*aus(z/.25)*(1+.06*feder(z,24,7)),6); c.restore()
    d=t-SN+.36  # der Schuh steigt von rechts ins Bild, während die Hand nach links geht
    if d>0:
        f=weich(cl(d/.36)); k=.16*feder(t-SN,30,9); gl=max(0,math.sin(math.pi*seg(t-a(10,11),0,.5)))
        with platz(c,mix(1560,480,f),1270-230*math.sin(math.pi*f),1.16,mix(16,-5,f),1): c.translate(0,224); c.scale(1+k*.5,1-k); c.translate(0,-224); zg.sneaker(c,glanz=gl)
        z=t-a(10,11)+.02; z>0 and preis(c,408,1012,'180 €',t,1.62*aus(z/.25)*(1+.06*feder(z,24,7)),-4)
    satz(c,t,X1,a(10,4)-.17); satz(c,t,X2,a(10,8)-.20); satz(c,t,X3)
# ---------- 16 zurück zum Anfang ----------
Y1=[(w('UND BEVOR DU',700,235),K,a(11,0)+.14),(w('das nächste Mal',760,395,PF,220),R,a(11,4)),(w('SAGST:',440,565),K,a(11,6))]
def ende(c,t):
    raum(c,P); pers(c,'benE',t); fuenfziger(c,AE,t,t-GES); pers(c,'duE',t); satz(c,t,Y1,GES-.32); satz(c,t,[(A[0][0],A[0][1],GES+A[0][2])])
_v={}
def V_(n,f):
    if n not in _v: _v[n]=f()
    return _v[n]
def fahrt(c,t,v,b,f):
    """Kamera atmet je Szene kaum merklich, an beiden Enden steht sie genau auf Anfang, damit der Übergang passt"""
    p=max(0,min(1,(t-v)/(b-v))); d=min(.026,.011*(b-v)); z=1+d*math.sin(math.pi*p); m=300*d
    c.save(); c.translate(540+m*math.sin(2*math.pi*p),960); c.scale(z,z); c.translate(-540,-960); f(); c.restore()
SZ=(eins,zwei,drei,vier,fuenf,sechs,sieben,acht,neun,zehn,elf,zwoelf,dreizehn,vierzehn,fuenfzehn,ende)
def ue_(c,t,n,u):
    i=list(T).index(n); A_=ebene(lambda k:SZ[i](k,t),'a'); N_=ebene(lambda k:SZ[i+1](k,t),'n')
    if n=='muenze': return muenzwurf(c,u,A_,N_)
    if n=='krallen': return ue.krallen(c,u,A_,N_)
    if n=='unternull': return ue.unternull(c,u,ebene(lambda k:drei(k,t,False),'a'),ebene(lambda k:(tief(k,t),satz(k,t,C2,KO-.36),minus(k,t)),'n'),ebene(lambda k:halb(k,t,0),'d'))
    if n=='verwandlung': v=V_(n,lambda:ue.verwandlung(kronding,lambda k:scheinding(k,0),0xFFD9B45B,0xFFC9CDB8,True)); return v(c,u,ebene(lambda k:vier(k,t,False),'a'),ebene(lambda k:fuenf(k,t,False),'n'))
    if n=='kreisfahrt': x,y,z,r=scheinort(t); return ue.kreisfahrt(c,u,lambda k:fuenf(k,t),lambda k:sechs(k,t),(x,y,96*z),PK)
    if n=='blende': return ue.blende(c,u,A_,N_,540,1180)
    if n=='wischkarte': return ue.wischkarte(c,u,A_,N_)
    if n=='buchstabe': return ue.buchstabe(c,u,lambda k:neun(k,t),N_,GR_,V_(n,gloch))
    if n=='flut': return ue.flut(c,u,A_,N_,zeile)
    if n=='kippt': w0,_=neigung(T['kippt']); return ue.waagbalken(c,u,ebene(lambda k:elf(k,T['kippt'],t),'a'),N_,490,1010,w0,299)
    if n=='pupille': return ue.pupille(c,u,lambda k:zwoelf(k,t),lambda k:dreizehn(k,t),*AUG)
    if n=='tippblase': return tippblase(c,t,u)
    if n=='handzug': return ue.handzug(c,u,A_,N_,lambda k:zg.hand(k,spreiz=.9))
    return getattr(ue,n)(c,u,A_,N_)
def muenzwurf(c,u,alt,neu):
    """Er schnippt eine Münze hoch, auf ihrer Rückseite liegt die nächste Szene"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    alt(c); f=seg(u,0,.60); g=ein(seg(u,.46,1))**.8; d=math.pi*3*(f*.5+weich(f)*.5); sx=math.cos(d); x,y=330,1560; yy=y-760*math.sin(math.pi*.62*f)*1.0; r=mix(mix(70,210,aus(f*1.6)),1280,g); cx,cy=mix(mix(x,500,weich(f)),W/2,g),mix(yy,H/2,g); b=max(.03,abs(sx))
    p=sk.Path(); p.addOval(sk.Rect.MakeLTRB(cx-r*b,cy-r,cx+r*b,cy+r)); ue._schatten(c,p,0,18,24,.35)
    if sx>0: c.save(); c.translate(cx,cy); c.scale(b,1); zg.euro(c,r); c.restore()
    else: c.save(); c.clipPath(p,doAntiAlias=True); z=ue._deckt(cx,cy,r,r); c.translate(cx,cy); c.scale(z*mix(b,1,g),z); c.translate(-W/2,-H/2); neu(c); c.restore(); c.drawPath(p,pt(K,mix(44,20,g))); c.drawPath(p,pt(zg.GOLD,mix(24,8,g)))
def alles(c,t):
    t=min(max(t,0),GES-1e-4)
    for n in T:
        if t<T[n]: break
        if t<E[n]: return ue_(c,t,n,(t-T[n])/D[n])
    v=0
    for n,f in zip(T,SZ):
        if t<T[n]: return fahrt(c,t,v,T[n],lambda:f(c,t))
        v=E[n]
    fahrt(c,t,v,GES,lambda:ende(c,t))
FLOTT=((.05,1.2),(KO-.25,KO+.05),(HW-.02,HW+.75),(KS-.08,KS+.5),*((z-.2,z+.1) for _,z in MU))
proben=lambda t:24 if any(T[n]-.01<t<E[n]+.01 for n in T) else 18 if any(x<t<y for x,y in FLOTT) else 6
if __name__=='__main__':
    q=sys.argv
    if q[1]=='film': film(alles,q[4],int(q[2]),int(q[3]),proben)
    elif q[1]=='bogen': bogen(alles,[float(z) for z in q[3:]],q[2])
    elif q[1]=='personen': json.dump({'y_'+n:v for n,v in P_.items()},open(q[2],'w'),ensure_ascii=False); print(*('y_'+n for n in P_),round(sum(v['dauer'] for v in P_.values()),1))
    elif q[1]=='zeiten': print(GES); [print(f'{n:12s} {T[n]:6.2f} bis {E[n]:6.2f}') for n in T]
    else: print(GES)
