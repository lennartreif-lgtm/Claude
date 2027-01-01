"""#22 "Bekommst du noch, Bruder." (02.01.2027), zweite Fassung, 35 statt 44 s. Alle Zeiten kommen aus timeline.json, a(zeile, wort) = Beginn, e(zeile, wort) = Ende.
Leitmotiv: derselbe Fünfziger. Rot trägt nur, wer das Geld schuldet. Übergänge: eine ruhige Kamera, jedes Mal führt ein Gegenstand in die nächste Szene.
Aufruf: dauer | personen ZIEL.json | film VON BIS ZIEL | bogen ZIEL ZEIT ... | zeiten"""
import sys,json,os
from pathlib import Path
V=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(V/'baukasten'))
from ci import *; import uebergaenge as ue, schriftbewegung as mo, zeug as zg
from zeug import platz
EP=Path(os.environ.get('EP',V/'public/ep-geld')); TL=json.load(open(EP/'timeline.json')); GES=round(TL['duration']*60)/60; Z={}
for q in TL['words']: Z.setdefault(q['line'],[]).append((max(0,q['start']),q['end']))
a=lambda l,i:Z[l][i][0]; e=lambda l,i:Z[l][i][1]

D=dict(wende=.80,linse=.80,auszug=.80,krone=.75,teilung=.80,sammeln=.80,muenzen=.70,rotpunkt=.70,pullover=.70,handy=.85,loop=.62)
T=dict(wende=a(1,0)-.42,linse=a(2,0)-.44,auszug=a(2,9)-.44,krone=a(3,0)-.50,teilung=a(4,0)-.48,sammeln=a(4,7)-.42,muenzen=a(5,0)-.40,rotpunkt=a(6,3)-.54,pullover=a(7,0)-.40,handy=a(8,0)-.46,loop=GES-.62)
E={k:v+D[k] for k,v in T.items()}; BODEN=1500; TIEF=0xFF2C2824; HR=0xFFE4574B
def raum(c,f):
    c.clear(f); c.drawRect(sk.Rect.MakeLTRB(-3000,BODEN,4000,5000),pt({P:0xFFE6DECF,SAND:0xFFCFC6B5,R:0xFFB52F26,TIEF:0xFF211E1A}[f])); c.drawLine(-3000,BODEN,4000,BODEN,pt(P if f in(R,TIEF) else K,6 if f in(R,TIEF) else 8))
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
P_={}
def pers(c,n,t,lang=False):
    """lang: der Körper geht unter dem Bildrand weiter, nötig, wenn die Szene im Übergang verkleinert zu sehen ist"""
    person(c,'z_'+n,t-P_[n]['ab'])
    if lang: c.save(); c.clipRect(sk.Rect.MakeLTRB(-9,H-3,W+9,H+1400)); c.translate(0,H-4); c.scale(1,360); c.translate(0,-(H-4)); person(c,'z_'+n,t-P_[n]['ab']); c.restore()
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
T0=0; E0=E['wende']
POS={'schildHoch':(150,-452)}
def handort(ks,t,x,y,s):
    """Rechte Hand einer Person in Bildpunkten, gleiche Rechnung wie armBei in Figuren2D.tsx"""
    z=lambda k:(POS[k['a']][0]+k.get('dx',0),POS[k['a']][1]+k.get('dy',0)); h=z(ks[0])
    for k in ks[1:]:
        if t<=k['t']: break
        n=z(k); u=weich((t-k['t'])/k.get('d',.9)); dx,dy=n[0]-h[0],n[1]-h[1]; l=math.hypot(dx,dy) or 1; h=(mix(h[0],n[0],u)+abs(dy)/l*.12*min(l,420)*math.sin(math.pi*u),mix(h[1],n[1],u))
    return x+s*h[0],y+s*h[1]
A1=[{'t':-9,'a':'schildHoch'},{'t':.06,'a':'schildHoch','dx':40,'dy':4,'d':.42},{'t':.56,'a':'schildHoch','dx':-66,'dy':-56,'d':.34},{'t':1.14,'a':'schildHoch','d':.5}]
fig('du1','du',320,1910,1.62,0,E0,miene=[[-9,'grinst'],[a(0,4)-.1,'lacht',.2],[a(0,7)+.1,'grinst',.3]],r=A1,x=[[-9,.35]],roll=[[-9,0],[.5,-4,.4],[1.1,0,.4],[a(0,4)+.3,-4,.4]])
fig('ben1','ben',815,1850,1.38,0,E0,miene=[[-9,'ernst'],[a(0,2),'genervt',.2],[a(0,6),'sorge',.3]],l=[{'t':-9,'a':'offen'}],r=[{'t':-9,'a':'ruhe'},{'t':.08,'a':'hoch','dx':-58,'dy':6,'dw':-28,'d':.48},{'t':.92,'a':'ruhe','d':.55}],x=[[-9,-.6]],roll=[[-9,0],[a(0,6),5,.4]])
CH=a(1,8)-.26  # Kalender fällt, er kommt dahinter hoch
fig('chill','du',490,1910,1.8,CH-.1,E['linse'],miene=[[-9,'froh'],[a(1,10)-.05,'grinst',.25]],r=[{'t':-9,'a':'prost'}],rechts='cocktail',sr=.62,roll=[[-9,0]])
fig('autob','ben',300,1500,1.38,T['linse'],E['auszug'],miene=[[-9,'froh'],[a(2,6),'ruhig',.3],[a(2,8)+.1,'sorge',.3]])
fig('fang','du',775,1905,1.36,T['linse'],E['auszug'],miene=[[-9,'froh'],[a(2,8)-.05,'lacht',.25]],l=[{'t':-9,'a':'offen'}],x=[[-9,-.55]])
KO=e(2,16)-.46
HM=[[-9,'ruhig'],[a(2,10),'angst',.25],[a(2,12),'ertappt',.3],[KO,'stolz',.25]]
fig('hdu','du',490,1910,1.8,T['auszug'],E['krone'],miene=HM)
fig('hsie','sie',490,1910,1.8,T['auszug'],E['krone'],miene=HM)
ND=a(4,7)
fig('ben9','ben',490,1910,1.62,T['sammeln'],E['muenzen'],miene=[[-9,'sorge'],[a(4,8),'angst',.3],[a(4,12),'traurig',.4]],r=[{'t':-9,'a':'ruhe'},{'t':a(4,8)-.1,'a':'kopf','d':.6}],roll=[[-9,0],[a(4,8),-4,.5]])
LEUTE=('cousine','leon','tante','finn','ben','papa','bruder','opa','fremd','match')
for i,n in enumerate((*LEUTE,'du')): fig('k_'+n,n,490,1500,1,0,1.5,miene=[[-9,'ruhig'],[.25,'sorge' if i<7 else 'froh',.35]],roll=[[-9,0],[.25,(-5,4,-4,5,0,4,-4,0,0,0,0)[i],.5]])
KS=a(5,6)-.20
fig('gier','du',490,1910,1.5,T['muenzen'],KS+.7,miene=[[-9,'ernst'],[a(5,2)-.05,'empoert',.25]],l=[{'t':-9,'a':'ruhe'},{'t':a(5,3),'a':'offen','d':.5}],r=[{'t':-9,'a':'ruhe'},{'t':a(5,3),'a':'offen','d':.5}])
fig('warum','du',490,1910,1.8,T['pullover'],E['handy'],miene=[[-9,'grinst'],[a(7,1)-.05,'ertappt',.25]])
# ---------- 1 Er hat mein Geld ----------
GX,GY=655,1085
A=[(w('HALT DEINE',640,205),K,-.16),(w('Fresse',600,375,PF,300),R,a(0,2),1)]
BL1=sk.Rect.MakeLTRB(80,505,905,850); Q1=[(wort('Bekommst du',112,492,605),K,a(0,4)),(wort('noch, Bruder.',112,492,735),R,a(0,6))]
def fuenfziger(c,ks,t,w):
    """Der Schein klemmt in seiner Faust und geht jede Bewegung mit"""
    x,y=handort(ks,t,320,1910,1.62); geld(c,x+GX-563,y+GY-1177.8+4.5*math.sin(w*5),.66,-9+2.5*math.sin(w*2.6))
def eins(c,t,w=None): raum(c,P); pers(c,'ben1',t); fuenfziger(c,A1,t,t if w is None else w); pers(c,'du1',t); satz(c,t,A,T['wende']); blase(c,BL1,t-a(0,4)+.12,(330,1030),Q1,t=t,weg=T['wende'])
# ---------- 2 Vier Monate ----------
B1=[(w('GELD',380,210),K,a(1,0)+.04),(w('leihen',600,390,PF,300),R,a(1,1)+.02,1)]; B2=[(w('NACH',360,205),K,a(1,4)-.05),(w('vier',420,370,PF,300),R,a(1,5)+.02,1),(w('MONATEN',620,545),K,a(1,6))]; B3=[(w('ICH SOLL',560,215),K,a(1,8)),(w('chillen.',680,400,PF,300),R,a(1,10)+.02,1)]
MON=('SEPTEMBER','OKTOBER','NOVEMBER','DEZEMBER','JANUAR'); KB,KH=620,690; KX0,KY0=490,1105
MR=[passt(m,470,0,-KH/2+92) for m in MON]; GE=wort('geliehen',74,0,250),wort('immer noch weg',62,0,250); BL=[a(1,4)-.12+i*.165 for i in range(4)]
def blatt(c,i):
    r=sk.Rect.MakeLTRB(-KB/2,-KH/2,KB/2,KH/2); p=sk.Path(); p.addRoundRect(r,34,34); c.drawPath(p,pt(HELL)); c.save(); c.clipPath(p,doAntiAlias=True); c.drawRect(sk.Rect.MakeLTRB(-KB/2,-KH/2,KB/2,-KH/2+172),pt(R)); c.restore(); c.drawLine(-KB/2,-KH/2+172,KB/2,-KH/2+172,pt(K,10)); c.drawPath(p,pt(K,13)); c.drawPath(MR[i].path,pt(HELL))
    with platz(c,0,48,.62,-4): zg.schein(c)
    c.drawPath(GE[i>0].path,pt(K if i==0 else R))
KW=lambda t:1.2*math.sin((t-E['wende'])*2.2)
def haken(c,t,u=1.):
    with platz(c,KX0,KY0,1.,KW(t)):
        q=pt(K,10); q.setAlphaf(u); c.drawPath(zg._svg(f'M -190 {-KH/2-4} L 0 {-KH/2-110} L 190 {-KH/2-4}'),q); q=pt(K); q.setAlphaf(u); c.drawCircle(0,-KH/2-112,15*u,q)
def kalender(c,t):
    haken(c,t)
    with platz(c,KX0,KY0,1.,KW(t)):
        n=sum(1 for z in BL if t>=z); blatt(c,n)
    for i,z in enumerate(BL):  # abgerissene Blätter fallen nach unten weg
        d=t-z
        if 0<=d<.75: c.save(); c.translate(KX0+(-1)**i*190*d,KY0+2600*d*d+40*d); c.rotate((-1)**i*26*d); ue._schatten(c,_BP,0,14,24,.3); blatt(c,i); c.restore()
_BP=sk.Path(); _BP.addRoundRect(sk.Rect.MakeLTRB(-KB/2,-KH/2,KB/2,KH/2),34,34)
LX,LY=547,1238
def brille(c,x,y):
    c.save(); c.translate(x,y); c.drawPath(zg._svg('M -128 -14 L -172 -26 M 128 -14 L 166 -26 M -12 -18 C -6 -30 6 -30 12 -18'),pt(K,13))
    for s in (-1,1):
        p=sk.Path(); p.addRoundRect(sk.Rect.MakeXYWH(s*66-60,-44,120,88),40,40); c.drawPath(p,pt(K)); c.drawLine(s*66-26,-22,s*66-38,8,pt(0xFF6B6156,9))
    c.restore()
def zwei(c,t):
    """Der Kalender fällt vom Nagel, dahinter kommt er hoch"""
    raum(c,P); v=aus(seg(t,CH+.05,CH+.56))
    if v>0:
        c.save(); c.translate(0,1150*(1-v)); pers(c,'chill',t); d=t-a(1,10)+.16
        if d>0: u=aus(d/.24); brille(c,481,mix(760,LY,u)+9*feder(d-.24,30,9))
        c.restore()
    f=t-CH
    if f<.5: c.save(); c.translate(0,-26*math.sin(math.pi*seg(f,-.10,.06))+(7600*(f-.02)**2 if f>.02 else 0)); c.translate(KX0,KY0); c.rotate(-34*max(0,f)); c.translate(-KX0,-KY0); kalender(c,t); c.restore()
    satz(c,t,B1,a(1,4)-.24); satz(c,t,B2,CH+.02); satz(c,t,B3,T['linse']+.02)
# ---------- 3 Geldautomat ----------
C1=[(w('BRUDER',560,210),K,a(2,0)),(w('bin ich für dich nur,',760,365,PF,190),K,a(2,1)+.05)]; C2=[(w('SOLANGE ICH',640,210),K,a(2,6)),(w('zahle.',520,390,PF,300),R,a(2,8)+.02,1)]
SCH=(72,792,528,1204); SB=passt('BRUDER',300,300,694); HX,HY=484,1700; NO=(a(2,1)+.1,a(2,5),a(2,8)-.10)
def automat(c,t,innen=True):
    zg.form(c,'M 30 2000 L 30 660 C 30 622 52 600 90 600 L 510 600 C 548 600 570 622 570 660 L 570 2000 Z',0xFFB9AF9E,13); r=sk.Rect.MakeLTRB(118,640,482,748); c.drawRoundRect(r,26,26,pt(R)); c.drawRoundRect(r,26,26,pt(K,10)); c.drawPath(SB.path,pt(HELL))
    r=sk.Rect.MakeLTRB(*SCH); p=sk.Path(); p.addRoundRect(r,30,30)
    if innen: ue._in(c,p,lambda k:automatbild(k,t)); c.drawPath(p,pt(K,13))
    c.drawRoundRect(sk.Rect.MakeLTRB(120,1268,480,1312),20,20,pt(K))
    for i in range(3):
        for j in range(3): c.drawRoundRect(sk.Rect.MakeXYWH(84+j*66,1470+i*62,50,46),12,12,pt(HELL)); c.drawRoundRect(sk.Rect.MakeXYWH(84+j*66,1470+i*62,50,46),12,12,pt(K,7))
def automatbild(c,t): c.drawRect(sk.Rect.MakeLTRB(*SCH),pt(SAND)); pers(c,'autob',t)
def drei(c,t,innen=True):
    raum(c,P); automat(c,t,innen)
    for i,z in enumerate(NO):  # Scheine kommen aus dem Schlitz und landen auf seiner Hand
        d=t-z
        if d<=0: continue
        u=aus(d/.34); f=weich(seg(d,.34,.66)); x,y=mix(330,HX-26+i*14,f),mix(1160,1400,u)+(HY-64-i*12-1400)*f; c.save(); f<=0 and c.clipRect(sk.Rect.MakeLTRB(-9,1290,W,H)); geld(c,x,y,.40,mix(90,-6+i*7,f)); c.restore()
    pers(c,'fang',t); satz(c,t,C1,a(2,6)-.22); satz(c,t,C2,T['auszug']+.02)
# ---------- 4 Im Dispo ----------
DD=a(2,10)-.05; KX,KY=490,1085
D1=[(w('CHARAKTER',700,210),P,a(2,9)),(w('im Dispo',640,380,PF,290),HR,a(2,11)+.02,1)]; D2=[(w('EHRE AUF',560,210),P,a(2,12)),(w('Raten',560,385,PF,300),HR,a(2,14)+.02,1)]; D3=[(w('DU',210,210),P,a(2,15)),(w('König',600,410,PF,320),HELL,KO+.06,1)]
def halb(c,t,sp=None):
    g=(1-aus(seg(t,ZU-.42,ZU)))*210 if sp is None else sp
    # gerissene Kante statt gerader Schnitt, jede Hälfte trägt ihren Riss mit
    Zk=[(490,1000)]+[(490+(9 if k%2 else -9),1010+k*36) for k in range(1,27)]
    for n,s in (('hdu',-1),('hsie',1)):
        k=sk.Path(); k.moveTo(490+s*890,-9); k.lineTo(490,-9); [k.lineTo(*q) for q in Zk]; k.lineTo(490+s*890,H+9); k.close(); p=sk.Path(); p.moveTo(*Zk[0]); [p.lineTo(*q) for q in Zk[1:]]
        c.save(); c.translate(s*g+2*s*feder(t-ZU,40,12)*3,0); c.save(); c.clipPath(k,doAntiAlias=True); pers(c,n,t); c.restore(); c.drawPath(p,pt(HELL,15)); c.drawPath(p,pt(K,6)); c.restore()
def tief(c,t,hoch=True):
    c.clear(TIEF)
    for i in range(9): y=260+i*190; c.drawLine(0,y,W,y,pt(0xFF3A352F,5))
def minus(c,t):
    d=t-DD
    if d<0: return
    v=1284*aus(seg(math.floor(d*30)/30,0,.55)); o=ein(seg(t,a(2,12)-.22,a(2,12)-.06)); 
    if o<1: c.save(); c.translate(0,-120*o); q=pt(HELL); q.setAlphaf((1-o)*sanft(d/.1)); c.drawPath(wort(f'−{int(v):,} €'.replace(',','.'),150,490,600).path,q); c.restore()
def kronding(c,t=None):
    d=9 if t is None else t-KO
    if d<-.22: return
    f=ein(seg(d,-.22,0)); z=1+.10*feder(d,38,12)
    with platz(c,mix(-330,KX,f),KY-330*(1-f*f)+(0 if d<0 else 10*feder(d,38,12)),1.02,mix(-64,-4,f),2-z): c.scale(1,z); zg.krone(c)
BON=[('1 x Ehre',74,K,88,0),('0 % Anzahlung',42,K,168,0),('-',0,0,232,0),('Rate 3 von 24',58,R,300,0)]
def rate(c,t):
    d=t-a(2,14)+.08
    if d>0:
        l=mix(30,380,aus(d/.34))
        with platz(c,893,606,.77,-4+1.5*math.sin(t*4)): zg.zettel(c,392,BON,l)
ZU=-99
def vier(c,t,kr=True):
    v=T['krone']; tief(c,t); satz(c,t,D1,a(2,12)-.20); minus(c,t); satz(c,t,D2,a(2,15)-.18); satz(c,t,D3,v)
    if t<v+.25: c.save(); c.translate(900*ein(seg(t,v,v+.25)),0); rate(c,t); c.restore()
    c.save(); c.translate(0,1100*ein(seg(t,v-.02,v+.34*D['krone']))); halb(c,t,0); c.restore(); kr and kronding(c,t)
# ---------- 5 Folgen ----------
PK=(430,800,215); KL=wort('Halt deine',70,PK[0],PK[1]-48),wort('Fresse',140,PK[0],PK[1]+56,f=PF); NAME=passt('@haltdeinefresse.psyche',640,PK[0],1085); FO,GF=wort('Folgen',104,PK[0],1235),wort('Gefolgt',98,PK[0]-52,1235); TIPP=a(3,1)+.42
FT=[(w('FOLG MIR,',640,200),K,a(3,0)+.02),(w('wenn du die',380,305,PF,120),K,a(3,2)),(w('WAHRHEIT',480,410,IT,125),R,a(3,5)),(w('verträgst.',400,510,PF,125),K,a(3,6))]
def profil(c,al=1.): c.drawCircle(*PK,pt(K)); al>0 and [c.drawPath(r.path,pt(f,Alphaf=al)) for r,f in zip(KL,(HELL,HR))]
def fuenf(c,t,pr=True,tx=True,kr=True,bg=SAND):
    bg is not None and c.clear(bg); pr and profil(c); c.drawPath(NAME.path,pt(K)); d=t-TIPP; z=1-.08*math.exp(-max(0,d)*9)*(d>-.03)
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
        elif i==3 or kr:
            with platz(c,x,y+50,.5): zg.krone(c)
        c.restore(); c.drawRoundRect(sk.Rect.MakeXYWH(x-160,y-150,320,300),18,18,pt(K,9))
    if tx: satz(c,t,FT,T['teilung']+.03); ue.folgpfeil(c,t,a(3,0)+.30,T['teilung'],start=(790,1500))
# ---------- 6 Sieben von zehn ----------
RR=97; OR=[(275+i*215,765) for i in range(3)]+[(167.5+i*215,985) for i in range(4)]+[(275+i*215,1205) for i in range(3)]; ZI=a(4,0)+.05
def kopf(c,i,x,y,z,t):
    n=LEUTE[i]; rot=i<7; d=t-ZI-.05*i; c.save(); c.translate(x,y); c.scale(z,z); p=sk.Path(); p.addCircle(0,0,RR); al=1-.5*sanft(seg(t,ZI+.2,ZI+.5)) if not rot else 1; al<1 and c.saveLayerAlpha(None,round(255*al)); c.drawPath(p,pt(misch(SAND,0xFFE9B9AF,seg(d,0,.2)) if rot else SAND)); c.save(); c.clipPath(p,doAntiAlias=True); c.scale(.56,.56); c.translate(-490,-1130); person(c,'z_k_'+n,max(0,min(1.5,d+.2))); c.restore(); c.drawPath(p,pt(R if rot and d>0 else K,13 if rot and d>0 else 10)); al<1 and c.restore(); c.restore()
QU=wort('Forsa, 2017',42,490,1492); NU=w('Nachfragen unangenehm',790,1395,PF,120)
U1=[(w('sieben',600,275,PF,320),R,a(4,0)+.04,1),(w('VON ZEHN',560,485),K,a(4,1))]
def sechs(c,t,kp=True):
    c.clear(P); kp and [kopf(c,i,x,y+4*math.sin(t*2.2+i),1+.07*feder(t-ZI-.05*i,22,7)*(i<7),t) for i,(x,y) in enumerate(OR)]
    o=seg(t,T['sammeln'],T['sammeln']+.15); q=pt(0xFF6B6156); q.setAlphaf(sanft(seg(t,a(4,2)-.1,a(4,2)+.2))*(1-o)); c.drawPath(QU.path,q); satz(c,t,U1+[(NU,R,a(4,5))],T['sammeln']+.02)
# ---------- 7 Keiner redet ----------
V1=[(w('WEIL KEINER',700,205),K,a(4,7)),(w('über Geld',720,365,PF,250),R,a(4,10)-.06,1),(w('REDEN WILL.',640,530),K,a(4,11))]
BT=sk.Rect.MakeLTRB(110,660,870,880); TXT=wort('Hey, wegen den 50',78,165,770,0); BP=sk.Path(); BP.addRoundRect(BT,70,70); _z=sk.Path(); _z.moveTo(440,860); _z.lineTo(490,985); _z.lineTo(540,860); _z.close(); BP=sk.Op(BP,_z,sk.kUnion_PathOp); ND=a(4,10)+.05
def getippt(t): n=len(TXT.clusters); return int(round(n*seg(t,a(4,7)+.42,ND)-n*seg(t,ND+.28,T['muenzen']-.06)))
def punkte(t): return [(490+(k-1)*92,770-20*max(0,math.sin(t*9-k*.9)),25) for k in range(3)]
def blasen(c,z):
    if z>.01: c.save(); c.translate(490,980); c.scale(z,z); c.translate(-490,-980); c.drawPath(BP,pt(HELL)); c.drawPath(BP,pt(K,13)); c.restore()
def sieben(c,t,bl=True):
    raum(c,P); pers(c,'ben9',t)
    if bl:
        blasen(c,1.); n=getippt(t)
        if n>0: [c.drawPath(k.path,pt(K)) for k in TXT.clusters[:n]]; x=TXT.clusters[n-1].ink[2]+12; c.drawRoundRect(sk.Rect.MakeXYWH(x,722,9,92),4,4,pt(R))
        else: [c.drawCircle(x,y,r,pt(G)) for x,y,r in punkte(t)]
    satz(c,t,V1,T['muenzen'])
# ---------- 8 Drei Euro und die Anfrage ----------
WS,UT,UG,UL,BLAU=0xFFFFFFFF,0xFF1B1F27,0xFF6C7378,0xFFEEF1F6,0xFF12307F
@functools.lru_cache(400)
def ut(txt,size,x,y,g=600,al=0.): return lt.shape(IT,txt,tracking=-.015,axes={'wght':g}).place(size,x,y,align=al,center_ink=False).path
def ui(c,txt,size,x,y,g=600,al=0.,f=UT,deck=1.): q=pt(f); q.setAlphaf(deck); c.drawPath(ut(txt,size,x,y,g,al),q)
def rund(c,x0,y0,x1,y1,r,f): c.drawRoundRect(sk.Rect.MakeLTRB(x0,y0,x1,y1),r,r,pt(f))
def avatar(c,n,x,y,r,bg=0xFFDDE3EC,d=0.):
    p=sk.Path(); p.addCircle(x,y,r); c.drawPath(p,pt(bg)); c.save(); c.clipPath(p,doAntiAlias=True); c.translate(x,y); z=.56*r/97; c.scale(z,z); c.translate(-490,-1130); person(c,'z_k_'+n,max(0,min(1.5,d))); c.restore()
def leiste(c,f):
    ui(c,'20:15',40,120,128,700,0.,f); [rund(c,812+i*18,126-10-i*7,824+i*18,128,3,f) for i in range(4)]; c.drawRoundRect(sk.Rect.MakeLTRB(905,96,965,128),9,9,pt(f,4)); rund(c,911,102,950,122,5,f); rund(c,968,106,973,118,2,f)
def symbol(c,x,y,g): rund(c,x-g/2,y-g/2,x+g/2,y+g/2,g*.24,BLAU); c.drawPath(wort('€',g*.62,x,y).path,pt(WS))
TN=a(5,7)+.02; TO=max(TN+.62,a(5,9)-.02); TS=max(TO+.62,e(5,9)-.02); TV=max(TS+.16,a(6,0)-.16); KS=min(a(5,6)-.20,TN-.45)
KARTE=(70,560,1010,790)
def sperre(c,t):
    c.clear(0xFF3A3530); c.drawCircle(540,1500,760,pt(0xFF49433C)); c.drawCircle(540,1700,620,pt(0xFF575046)); leiste(c,HELL); ui(c,'Samstag, 2. Januar',46,540,300,600,.5,HELL); ui(c,'20:15',220,540,500,700,.5,HELL)
def hinweis(c,t):
    d=t-TN; x0,y0,x1,y1=KARTE; rund(c,x0,y0,x1,y1,52,0xFFF6F2EA); symbol(c,x0+110,(y0+y1)/2,128); ui(c,'ZAHLUNGSANFRAGE',32,x0+205,y0+72,700,0.,UG); ui(c,'jetzt',34,x1-40,y0+72,500,1.,UG); ui(c,'Bruder möchte 3,00 €',56,x0+205,y0+136,750); ui(c,'Für: Döner, extra Soße',42,x0+205,y0+192,500,0.,UG)
def anfrage(c,t):
    c.clear(WS); leiste(c,UT); ui(c,'Anfrage',50,540,236,700,.5); q=pt(UT,8); c.drawLine(92,202,126,236,q); c.drawLine(126,202,92,236,q)
    avatar(c,'du',540,400,122); ui(c,'Bruder',60,540,592,750,.5); ui(c,'möchte Geld von dir',42,540,654,500,.5,UG); ui(c,'3,00 €',200,540,850,750,.5); rund(c,300,892,780,968,38,UL); ui(c,'Döner, extra Soße',40,540,944,550,.5)
    s=t-TS; z=1-.05*math.exp(-max(0,s)*9)*(s>-.03)
    with um(c,540,1085,z):
        rund(c,90,1020,990,1150,65,BLAU); g=seg(s,.10,.18); g0=1-seg(s,.02,.09)
        if g0>0: ui(c,'Senden',56,540,1104,750,.5,WS,g0)
        if g>0: ui(c,'Gesendet',56,575,1104,750,.5,WS,g); m=sk.Path(); m.moveTo(385,1086); m.lineTo(403,1104); m.lineTo(437,1066); q=pt(WS,11); q.setAlphaf(g); c.drawPath(m,q)
    ui(c,'Ablehnen',46,540,1236,650,.5,BLAU)
    if -.25<s<.4: q=pt(UT); q.setAlphaf(.22*(1-seg(s,.05,.4))); c.drawCircle(700,1092,58+(120*aus(s/.4) if s>0 else 0),q)
ROT0=(132,870)
def verlauf(c,t):
    c.clear(UL); leiste(c,UT); ui(c,'Aktivität',74,80,262,800); d=t-a(6,1)+.1; z=1+.045*feder(t-a(6,2),22,7)+.02*aus(d/.3)
    rund(c,50,320,1030,500,44,WS); avatar(c,'du',150,410,64); ui(c,'Bruder',50,245,400,700); ui(c,'Gerade eben, bezahlt',38,245,452,500,0.,UG); ui(c,'−3,00 €',54,985,428,700,1.)
    with um(c,540,760,z):
        r=sk.Rect.MakeLTRB(50,540,1030,1010); rund(c,50,540,1030,1010,44,WS); c.drawRoundRect(r,44,44,pt(R,8,Alphaf=sanft(d/.3))); avatar(c,'du',150,640,64); ui(c,'Deine Anfrage an Bruder',46,245,628,700); ui(c,'vor 4 Monaten',38,245,682,500,0.,UG); ui(c,'50,00 €',132,110,826,800,0.,UT)
        pu=1+.18*max(0,math.sin((t-TV)*7)); c.drawCircle(ROT0[0],ROT0[1]+54,24*pu,pt(R)); ui(c,'Offen',50,178,942,750,0.,R); ui(c,'3 x erinnert, gelesen',42,985,942,550,1.,UG)
    for i,(n,x,b) in enumerate((('ben','Kino','6,50 €'),('cousine','Geburtstag Tim','10,00 €'),('leon','Tanken','15,00 €'))): y=1060+i*200; rund(c,50,y,1030,y+176,44,WS); avatar(c,n,150,y+88,60); ui(c,x,46,245,y+80,650); ui(c,'bezahlt',36,245,y+128,500,0.,UG); ui(c,b,48,985,y+104,650,1.)
def schirm(c,t):
    """Was das Handy zeigt: Sperrbildschirm, Meldung, Anfrage, dann der Verlauf mit seinen fünfzig"""
    v=weich(seg(t,TV,TV+.36)); o=weich(seg(t,TO,TO+.34))
    if v<1:
        c.save(); c.translate(-360*v,0)
        if o<1:
            sperre(c,t); d=t-TN
            if d>0: s=aus(d/.28); c.save(); c.translate(540,675); z=mix(.5,1,s)*(1+.03*feder(d-.1,26,9)); c.scale(z,z); c.translate(-540,-675); hinweis(c,t); c.restore()
        if o>0:
            r=sk.Rect.MakeLTRB(*(mix(i,j,o) for i,j in zip(KARTE,(0,0,W,H)))); p=sk.Path(); p.addRoundRect(r,mix(52,112,o),mix(52,112,o)); c.save(); c.clipPath(p,doAntiAlias=True); c.saveLayerAlpha(None,round(255*sanft(seg(o,0,.35)))); c.translate(0,mix(KARTE[1]-60,0,o)); anfrage(c,t); c.restore(); c.restore()
        c.restore()
    if v>0: c.save(); c.translate(W*(1-v),0); c.clipRect(sk.Rect.MakeWH(W,H)); verlauf(c,t); c.restore()
TEL=(490,1310,1560)
G1=[(w('SCHULDE ICH DIR',740,205),K,a(5,1)),(w('drei Euro,',680,360,PF,260),R,a(5,4)+.02,1)]; G2=[(w('KOMMT SOFORT',700,195),K,a(5,6)),(w('die Anfrage.',740,355,PF,250),R,a(5,8)+.06,1)]; G3=[(w('UND MEINE',560,195),K,a(6,0)),(w('fünfzig?',600,360,PF,280),R,a(6,2)+.02,1)]
MU=((188,a(5,1)),(490,a(5,3)),(792,a(5,4)))
def acht(c,t,mu=True):
    raum(c,P); q=aus(seg(t,KS,KS+.55)); z=ein(seg(t,KS-.05,KS+.34)); z<1 and (c.save(),c.translate(0,900*z),pers(c,'gier',t),c.restore())
    for i,(x,zt) in enumerate(MU):
        o=ein(seg(t,KS,KS+.34)); d=t-zt
        if mu and o<1: c.save(); c.translate(x,885-44*max(0,math.sin(math.pi*seg(d,0,.34)))+1200*o); c.rotate(6*feder(d,18,5)+30*o*(i-1)); zg.euro(c,150); c.restore()
    if q>0: wa=math.sin(t*95)*8*math.exp(-9*max(0,t-TN))*(t>TN); ue.telefon(c,TEL[0]+wa,mix(2750,TEL[1],q),TEL[2],0,lambda k:schirm(k,t))
    satz(c,t,G1,min(KS+.1,a(5,6)-.22)); satz(c,t,G2,a(6,0)-.22); satz(c,t,G3,T['rotpunkt'])
# ---------- 9 Freundschaft gegen Fünfziger ----------
FR=a(6,9); WEGS=a(6,13)-.22; FALL=a(6,16)
M1=[(w('DA HOFFST DU,',680,200),P,a(6,3)+.05),(w('dass dir unsere' if 0 else 'dass mir unsere',560,310,PF,130),P,a(6,6)),(w('Freundschaft',780,450,PF,230),HELL,FR+.04,1),(w('MEHR WERT IST',600,600),P,a(6,10))]; M2=[(w('UND DU DAS GELD',740,210),P,a(6,13)),(w('behalten',720,380,PF,290),HELL,a(6,17)+.04,1),(w('KANNST.',480,560),P,a(6,18))]
def neigung(t): return 9-25*weich(seg(t,FR-.12,FR+.40))-5*sanft(seg(t,FR+.5,FALL+.1))+4*feder(t-FR-.3,16,4)
def paarkopf(c,n,x,y,r,d):
    p=sk.Path(); p.addCircle(x,y,r); avatar(c,n,x,y,r,SAND,d); c.drawPath(p,pt(K,11))
def waagding(c,t,g=1.):
    n=neigung(t); d=t-FALL
    def rechts(q):
        u=ein(seg(d,-.02,.16)); s=max(0,d-.14)
        if d<.9: v=ein(seg(t,WEGS-.15,FALL)); geld(q,34*v+116*u+260*s,-62-10*u+2600*s*s,.40,-4+7*v+19*u+220*s)
    c.save(); c.translate(490,1010+1000*(1-g)); c.scale(.98,.98); zg.waage(c,n,305,HELL,lambda q:(paarkopf(q,'du',-66,-76,90,t-FR+.2),paarkopf(q,'ben',66,-76,90,t-FALL+.2)),rechts); c.restore()
def neun(c,t): c.clear(R); waagding(c,t,aus(seg(t,T['rotpunkt']+.26,E['rotpunkt']+.12))); satz(c,t,M1,WEGS); satz(c,t,M2,T['pullover'])
# ---------- 10 Peinlich ----------
W1=[(w('EINFACH',560,215),K,a(7,0)+.03),(w('peinlich.',780,410,PF,330),R,a(7,1)+.02,1)]
REIN=T['pullover']+.64
def tasche(c,t):
    """Der Fünfziger, der eben von der Waage gerutscht ist, fällt in seine Bauchtasche"""
    c.save(); k=sk.Path(); k.addRect(sk.Rect.MakeLTRB(-99,-3000,W+99,1816)); c.clipPath(k); f=seg(t,REIN-.30,REIN); geld(c,496+430*(1-f**4),1735+5*math.sin(t*3)-1750*(1-f*f)+16*feder(t-REIN,30,10),.66,-84+1.5*math.sin(t*2)+70*(1-f**3)); c.restore(); q=zg._svg('M 330 1930 L 352 1812 L 640 1812 L 662 1930'); c.drawPath(q,pt(0xFFB52F26)); c.drawPath(q,pt(K,12))
def zehn(c,t): raum(c,P); pers(c,'warum',t); tasche(c,t); satz(c,t,W1)
# ---------- 11 Weiterschicken ----------
HA=(490,1215,1210,-3); TG=a(8,3)+.18; SW=T['loop']-.02
Y1=[(w('SCHICK DAS',600,200),K,a(8,0)),(w('der Person,',660,350,PF,240),R,a(8,3)+.02,1)]; Y2=[(w('DER DU SCHON',640,200),K,a(8,4)),(w('lange',480,345,PF,260),R,a(8,7)+.02,1),(w('SAGEN WILLST:',600,495),K,a(8,8))]
NA=(('du','Bruder'),('cousine','Lea'),('leon','Leon'))
def teilen(c,t):
    """Video im Handy, von unten kommt das Feld zum Weiterschicken"""
    zehn(c,t) if t<E['handy']+.1 else ebene(lambda k:zehn(k,t),'v')(c); q=aus(seg(t,a(8,0)+.10,a(8,0)+.48)); g=pt(K); g.setAlphaf(.38*q); c.drawRect(sk.Rect.MakeWH(W,H),g); y=mix(H+40,945,q); rund(c,0,y,W,H+200,70,WS); rund(c,470,y+24,610,y+34,5,0xFFC9CED6); ui(c,'Senden an',50,540,y+110,750,.5); s=t-TG
    for i,(n,x) in enumerate(NA):
        X=230+i*310; z=1-.10*math.exp(-max(0,s)*9)*(s>-.03) if i==0 else 1
        with um(c,X,y+270,z): avatar(c,n,X,y+270,98); i==0 and s>0 and c.drawCircle(X,y+270,104,pt(R,13)); ui(c,x,40,X,y+430,650,.5)
        if i==0 and s>0:
            k=aus(s/.25); c.drawCircle(X+72,y+340,38*k,pt(R)); m=sk.Path(); m.moveTo(X+55,y+341); m.lineTo(X+68,y+355); m.lineTo(X+91,y+326); k>.5 and c.drawPath(m,pt(WS,9))
    u=sanft(seg(s,.0,.2)); rund(c,70,y+510,1010,y+640,65,misch(0xFFD5DAE2,R,u)); ui(c,'Gesendet' if s>.12 else 'Senden',56,540,y+594,750,.5,WS)
    if -.25<s<.4: q=pt(UT); q.setAlphaf(.22*(1-seg(s,.05,.4))); c.drawCircle(250,y+290,58+(120*aus(s/.4) if s>0 else 0),q)
def hinten(c):
    """Handfläche und Ärmel hinter dem Handy. Ursprung Handymitte, Handy 681 x 1210"""
    zg.form(c,'M -424 190 C -446 380 -410 560 -262 668 L -262 1000 L 300 1000 L 300 560 L 372 120 L -300 120 Z',HELL,13); zg.form(c,'M -330 640 L 372 622 L 440 1300 L -400 1300 Z',0xFFB9AF9E,14); zg.form(c,'M -344 606 C -346 596 -340 590 -330 590 L 366 572 C 376 572 382 578 382 588 L 388 664 L -338 684 Z',SAND,13)
def vorne(c):
    """Daumen links, vier Fingerkuppen rechts greifen um den Rand"""
    zg.form(c,'M -424 190 C -430 80 -380 -30 -322 -86 C -286 -118 -246 -84 -262 -38 C -276 10 -300 60 -306 130 C -310 190 -330 240 -352 262 C -400 280 -424 250 -424 190 Z',HELL,13); c.drawPath(zg._svg('M -300 -72 C -276 -84 -262 -66 -270 -40'),pt(K,8))
    for i in range(4): y=-250+i*112; zg.form(c,f'M 372 {y-46} C 330 {y-56} 284 {y-44} 280 {y} C 278 {y+40} 330 {y+52} 372 {y+46} C 398 {y+40} 398 {y-40} 372 {y-46} Z',HELL,12)
def tauch(c,q,inhalt,grund,obendrauf=lambda c:None):
    """q 0: der Bildschirm füllt das Bild. q 1: das Handy liegt in der Hand"""
    x,y,h,dr=HA; z=ue._loglin(1,h/H,q); cx,cy=mix(W/2,x,q),mix(H/2,y,q); grund(c)
    def hand(f):
        if q>.004: c.save(); c.translate(cx,cy); c.rotate(dr*q); g=z*H/h*(1+.75*(1-seg(q,0,.45))**2); c.scale(g,g); f(c); c.restore()
    hand(hinten); c.save(); c.translate(cx,cy); c.rotate(dr*q); c.scale(z,z); c.translate(-W/2,-H/2); r=mix(44,0,min(1,2*q)); p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(-r,-r,W+r,H+r),150*min(1,3*q),150*min(1,3*q)); i=sk.Path(); b=44*min(1,2*q); g=112*min(1,3*q); i.addRoundRect(sk.Rect.MakeLTRB(b,b,W-b,H-b),g,g); c.drawPath(p,pt(K)); ue._in(c,i,inhalt); k=pt(K); k.setAlphaf(seg(q,.3,.7)); c.drawRoundRect(sk.Rect.MakeXYWH(W/2-130,84,260,56),28,28,k); c.restore(); hand(vorne); obendrauf(c)
def elf(c,t,q=None,inh=None):
    sw=1+0*t; x=3*math.sin(t*1.6)
    tauch(c,1 if q is None else q,inh or (lambda k:teilen(k,t)),lambda k:k.clear(SAND),lambda k:(satz(k,t,Y1,a(8,4)-.2),satz(k,t,Y2,T['loop']+.10)))
# ---------- Übergänge ----------
def wende(c,t,u):
    """Der Schein dreht sich um und ist ein Kalenderblatt, die beiden treten zur Seite"""
    raum(c,P); q=ein(seg(u,0,.55)); c.save(); c.translate(1000*q,0); pers(c,'ben1',t); c.restore(); v=weich(seg(u,.06,1)); d=math.pi*v; sx=math.cos(d); x0,y0=handort(A1,t,320,1910,1.62); x0+=GX-563; y0+=GY-1177.8+4.5*math.sin(t*5); x,y=mix(x0,KX0,v),mix(y0,KY0,v)-70*math.sin(math.pi*v); haken(c,t,sanft(seg(u,.80,1)))
    c.save(); c.translate(x,y)
    if sx>0: c.rotate(mix(-9+2.5*math.sin(t*2.6),0,min(1,2*v))); z=mix(.66,.97,min(1,2*v)); c.scale(max(.012,sx)*z,z*mix(1,1.45,min(1,2*v))); zg.schein(c)
    else: f=weich(seg(v,.5,1)); c.rotate(KW(t)*f); c.scale(max(.012,-sx),mix(.65,1,f)); blatt(c,0)
    c.restore(); c.save(); c.translate(-1000*q,0); pers(c,'du1',t); c.restore(); satz(c,t,A,T['wende']); blase(c,BL1,t-a(0,4)+.12,(330,1030),Q1,t=t,weg=T['wende']); satz(c,t,B1)
def linse(c,t,u):
    """Kamera fährt in das rechte Brillenglas, darin spiegelt sich der Geldautomat"""
    q=weich(u); g=ue._loglin(1,9,q); m=q**4; cx,cy=mix(LX,W/2,q),mix(LY,H/2,q)
    c.save(); c.translate(cx,cy); c.scale(g,g); c.translate(-LX,-LY); zwei(c,t); c.restore(); b,h=60*g+40*m,ue._loglin(44,960,q)+40*m; s=ue._loglin(1/9,1,q); k=min(40*g,h)*(1-m); p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(cx-b,cy-h,cx+b,cy+h),k,k)
    def drin(c): c.drawRect(sk.Rect.MakeWH(W,H),pt(K)); c.saveLayerAlpha(None,round(255*sanft(seg(u,.02,.35)))); c.translate(cx,cy); c.scale(s,s); c.translate(-W/2,-H/2); ebene(lambda k:drei(k,t),'n')(c); c.restore()
    ue._in(c,p,drin); c.drawPath(p,pt(K,9*g*(1-.6*q)))
def auszug(c,t,u):
    """Aus dem Schlitz kommt der Kontoauszug, er ist die nächste Szene"""
    ebene(lambda k:drei(k,t),'a')(c); a_=weich(seg(u,0,.56)); b=weich(seg(u,.36,1)); s=mix(.333,1,b); cx=mix(300,W/2,b); o=mix(1290-640*(1-a_),0,b); c.save(); c.clipRect(sk.Rect.MakeLTRB(-9,mix(1290,-9,sanft(seg(b,0,.5))),W+9,H+9)); c.translate(cx-W/2*s,o); c.scale(s,s); r=mix(26,0,b); p=sk.Path(); p.addRoundRect(sk.Rect.MakeWH(W,H),r,r); ue._schatten(c,p,0,40,60,.45*(1-b)); ue._in(c,p,ebene(lambda k:vier(k,t),'n')); b<.97 and c.drawPath(p,pt(K,mix(34,0,b)+.5)); c.restore()
def iris(c,t,u):
    """Die dunkle Welt schrumpft auf das Profilbild, die Krone fällt auf ihren Platz"""
    q=weich(u); fuenf(c,t,False,True,False); r=ue._loglin(1240,PK[2],q); cx,cy=mix(W/2,PK[0],q),mix(H/2,PK[1],q); p=sk.Path(); p.addCircle(cx,cy,r); ue._in(c,p,ebene(lambda k:vier(k,t,False),'a')); d=sanft(seg(u,.45,.85)); g=pt(K); g.setAlphaf(d); c.drawPath(p,g); d=sanft(seg(u,.72,1)); [c.drawPath(x.path,pt(f,Alphaf=d)) for x,f in zip(KL,(HELL,HR))]
    v=weich(seg(u,.0,.96)); x,y,z=mix(KX,900,v),mix(KY,1670,v)-150*math.sin(math.pi*v),mix(1.02,.5,v); c.save(); v>.98 and c.clipRect(sk.Rect.MakeXYWH(740,1470,320,300))
    with platz(c,x,y,z,-4+364*v): zg.krone(c)
    c.restore()
def teilung(c,t,u):
    """Der Kreis teilt sich in zehn Leute"""
    c.clear(misch(SAND,P,weich(seg(u,0,.6)))); q=ein(seg(u,0,.5)); q<1 and (c.save(),c.translate(0,1400*q),fuenf(c,t,False,False,True,None),c.restore()); satz(c,t,FT,T['teilung']+.03); ue.folgpfeil(c,t,a(3,0)+.30,T['teilung'],start=(790,1500))
    for i in (7,0,9,3,2,6,1,8,4,5)[::1]:
        x,y=OR[i]; w_=.022*((i*7)%10); v=weich(seg(u,.02+w_,.78+w_)); X,Y=mix(PK[0],x,v),mix(PK[1],y+4*math.sin(t*2.2+i),v); r=mix(PK[2],RR,weich(seg(u,.02+w_,.44+w_))); al=sanft(seg(v,.74,1)); al>0 and kopf(c,i,X,Y,r/RR,t)
        if al<1: g=pt(K); g.setAlphaf(1-al); c.drawCircle(X,Y,r+5,g)
    d=sanft(seg(u,.0,.14)); d<1 and [c.drawPath(x.path,pt(f,Alphaf=1-d)) for x,f in zip(KL,(HELL,HR))]; satz(c,t,U1)
def sammeln(c,t,u):
    """Zehn Köpfe laufen in die drei Punkte einer leeren Sprechblase zusammen"""
    sechs(c,t,False); v=aus(seg(u,.30,1)); c.save(); c.translate(0,1000*(1-v)); c.clipRect(sk.Rect.MakeLTRB(-9,BODEN-10 if 0 else -9,W+9,H+1000)); c.drawRect(sk.Rect.MakeLTRB(-9,BODEN,W+9,H+1000),pt(0xFFE6DECF)); c.drawLine(-9,BODEN,W+9,BODEN,pt(K,8)); pers(c,'ben9',t); c.restore(); blasen(c,aus(seg(u,.34,.86))); Q=punkte(t)
    for i,(x,y) in enumerate(OR):
        k=0 if i in(0,3,4,7) else 1 if i in(1,8,5) else 2; z=.03*(i%4); v=weich(seg(u,z,.80+z)); X,Y=mix(x,Q[k][0],v),mix(y+4*math.sin(t*2.2+i),Q[k][1],v)-50*math.sin(math.pi*v); r=mix(RR,25,weich(seg(v,0,.85))); al=sanft(seg(v,.12,.5)); al<1 and kopf(c,i,X,Y,r/RR,t); g=pt(G); g.setAlphaf(al); c.drawCircle(X,Y,r+4*(1-v),g)
    satz(c,t,V1)
def muenzen(c,t,u):
    """Aus den drei Punkten werden drei Münzen"""
    raum(c,P); q=ein(seg(u,0,.5)); z=aus(seg(u,.38,1)); q<1 and (c.save(),c.translate(-1000*q,0),pers(c,'ben9',t),c.restore()); z>0 and (c.save(),c.translate(1000*(1-z),0),pers(c,'gier',t),c.restore()); blasen(c,1-ein(seg(u,.0,.34)))
    for i,(x,y,r) in enumerate(punkte(t)):
        w_=.05*i; v=weich(seg(u,.02+w_,.84+w_)); X,Y=mix(x,MU[i][0],v),mix(y,885,v)-110*math.sin(math.pi*v); d=math.pi*(1-v)*2; sx=max(.05,abs(math.cos(d))); al=sanft(seg(v,.10,.42)); rr=mix(r,150,v); c.save(); c.translate(X,Y); c.scale(mix(1,sx,min(1,3*v)),1)
        al>0 and zg.euro(c,rr)
        if al<1: g=pt(G); g.setAlphaf(1-al); c.drawCircle(0,0,rr+2,g)
        c.restore()
    satz(c,t,V1,T['muenzen']); satz(c,t,G1)
def rotpunkt(c,t,u):
    """Der rote Punkt neben Offen wächst über das ganze Bild"""
    q=weich(u); s=TEL[2]/H; x0,y0=TEL[0]+(ROT0[0]-540)*s,TEL[1]+(ROT0[1]+54-960)*s; ebene(lambda k:acht(k,t),'a')(c); r=ue._loglin(20,1900,q); k_=(r-20)/1880; p=sk.Path(); p.addCircle(mix(x0,W/2,k_),mix(y0,H/2,k_),r); ue._in(c,p,ebene(lambda k:neun(k,t),'n'))
def ue_(c,t,n,u):
    if n=='pullover':
        if u<.26: c.clear(R); c.save(); c.translate(0,1150*ein(seg(u,0,.24))); waagding(c,t); c.restore(); satz(c,t,M2,T['pullover'])
        else: ue.pullover(c,seg(u,.22,1),lambda k:k.clear(R),lambda k:zehn(k,t),620,1560,34,decke=False)
        return
    if n=='handy': return elf(c,t,weich(u))
    if n=='loop':
        s=weich(seg(u,0,.62))
        def inh(k): s<1 and (k.save(),k.translate(0,-H*s),k.clipRect(sk.Rect.MakeWH(W,H)),teilen(k,t),k.restore()); k.save(); k.translate(0,H*(1-s)); k.clipRect(sk.Rect.MakeWH(W,H)); eins(k,t-GES); k.restore()
        return elf(c,t,1-weich(u),inh)
    return dict(wende=wende,linse=linse,auszug=auszug,krone=iris,teilung=teilung,sammeln=sammeln,muenzen=muenzen,rotpunkt=rotpunkt)[n](c,t,u)
SZ=(eins,zwei,drei,vier,fuenf,sechs,sieben,acht,neun,zehn,elf)
def fahrt(c,t,v,b,f):
    """Kamera atmet je Szene kaum merklich, an beiden Enden steht sie genau auf Anfang, damit der Übergang passt"""
    p=max(0,min(1,(t-v)/(b-v))); d=min(.026,.011*(b-v)); z=1+d*math.sin(math.pi*p); m=300*d
    c.save(); c.translate(540+m*math.sin(2*math.pi*p),960); c.scale(z,z); c.translate(-540,-960); f(); c.restore()
def alles(c,t):
    t=min(max(t,0),GES-1e-4)
    for n in T:
        if t<T[n]: break
        if t<E[n]: return ue_(c,t,n,(t-T[n])/D[n])
    v=0
    for n,f in zip(T,SZ):
        if t<T[n]: return fahrt(c,t,v,T[n],lambda:f(c,t))
        v=E[n]
FLOTT=((.05,1.2),(CH-.02,CH+.66),(KO-.25,KO+.05),(KS-.08,KS+.6),(TN,TN+.3),(TO,TO+.36),(TV,TV+.38),(FR-.12,FR+.4),(FALL,FALL+.8),(REIN-.3,REIN+.25),(a(8,0)+.1,a(8,0)+.5),*((z,z+.7) for z in BL))
proben=lambda t:24 if any(T[n]-.01<t<E[n]+.01 for n in T) else 18 if any(x<t<y for x,y in FLOTT) else 6
if __name__=='__main__':
    q=sys.argv
    if q[1]=='film': film(alles,q[4],int(q[2]),int(q[3]),proben)
    elif q[1]=='bogen': bogen(alles,[float(z) for z in q[3:]],q[2])
    elif q[1]=='personen': json.dump({'z_'+n:v for n,v in P_.items()},open(q[2],'w'),ensure_ascii=False); print(*('z_'+n for n in P_),round(sum(v['dauer'] for v in P_.values()),1))
    elif q[1]=='zeiten': print(GES); [print(f'{n:12s} {T[n]:6.2f} bis {E[n]:6.2f}') for n in T]
    else: print(GES)
