"""#21 "Für meine Freunde würd ich sterben." (01.01.2027). Alle Zeiten kommen aus timeline.json, a(zeile, wort) = Beginn, e(zeile, wort) = Ende.
Aufruf: dauer | personen ZIEL.json | film VON BIS ZIEL | bogen ZIEL ZEIT ... | geraeusche ZIEL.wav | zeiten"""
import sys,json,os
from pathlib import Path
V=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(V/'baukasten'))
from ci import *; import uebergaenge as ue, schriftbewegung as mo
EP=Path(os.environ.get('EP',V/'public/ep-freunde')); TL=json.load(open(EP/'timeline.json')); GES=round(TL['duration']*60)/60; Z={}
for q in TL['words']: Z.setdefault(q['line'],[]).append((q['start'],q['end']))
a=lambda l,i:Z[l][i][0]; e=lambda l,i:Z[l][i][1]
D={**ue.DAUER,'schwapp':.7,'kulisse':.8,'verwandlung':.65,'kreise':.6,'strich':1.08,'falten':.8,'balken':.85,'pullover':.62,'platz':.95}
T=dict(schwapp=a(0,9)+.2,kulisse=a(1,4)-.28,verwandlung=a(2,0)-.475,blase=max(e(2,2)-.05,a(2,3)-.12),strich=e(2,8)+.1,falten=a(4,0)-.55,hinein=a(5,0)-.6,kreise=a(6,2)-.28,riss=a(7,3)+.25,ausschlag=a(8,0)-.3,pullover=a(9,0)-.5,balken=a(10,0)-.28,tueren=a(11,0)-.5,platz=a(12,0)-.62)
E={k:v+D[k] for k,v in T.items()}; BODEN=1500; NACHT=0xFF2C2824
def raum(c,f):
    c.clear(f); c.drawRect(sk.Rect.MakeXYWH(0,BODEN,W,H-BODEN),pt({P:0xFFE6DECF,SAND:0xFFCFC6B5,R:0xFFB52F26,NACHT:0xFF211E1A}[f])); c.drawLine(-9,BODEN,W+9,BODEN,pt(P if f in(R,NACHT) else K,6 if f in(R,NACHT) else 8))
w=lambda s,b,y,f=IT,mx=250: passt(s,b,490,y,f=f,mx=mx)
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
P_={}; pers=lambda c,n,t: person(c,'x_'+n,t-P_[n]['ab'])
# ---------- Personen ----------
def fig(n,wer,px,py,ps,von,bis,**k):
    d=dict(wer=wer,x=px,y=py,s=ps,ab=round(von,3),dauer=round(bis-von+.1,3),rolle={q:v for q,v in k.items() if q not in('links','rechts','sl','sr','dl','dr')}); d.update({q:k[q] for q in k if q not in d['rolle']})
    P_[n]=d
bier=dict(rechts='bier',sr=.72,dr=[-54,0,0]); G_=lambda t,z:[{'t':-9,'a':'glas'},{'t':t,'a':z,'d':.8}]
K0,V0,KU=T['kulisse'],T['verwandlung'],a(1,1)
fig('du1','du',400,1910,1.62,0,E['verwandlung'],miene=[[-9,'lacht'],[a(0,4)-.15,'stolz',.25],[a(1,0),'froh',.3],[KU,'zu',.18],[KU+.5,'weich',.3]],r=[{'t':-9,'a':'ruhe'},{'t':a(0,7)-.1,'a':'herz','d':.6},{'t':a(1,0)-.05,'a':'ruhe','d':.6}],x=[[-9,.3],[a(1,0)-.1,-.6,.4]],roll=[[-9,0],[KU-.22,-8,.28],[KU+.55,-4]])
fig('schatz1','schatz',227,1920,1.5,a(1,0)-.35,E['verwandlung'],miene=[[-9,'froh'],[KU-.18,'kuss',.16],[KU+.5,'weich',.3]],roll=[[-9,0],[KU-.22,13,.28],[KU+.5,5,.5]],x=[[-9,.8],[KU-.22,1.,.25]])
fig('ben1','ben',715,1800,1.3,0,E['kulisse'],miene=[[-9,'lacht'],[a(0,4),'froh'],[a(0,9),'lacht'],[KU+.05,'ernst',.2],[KU+.4,'traurig',.2]],r=[{'t':-9,'a':'glas'},{'t':a(0,9)-.3,'a':'prost','d':.7},{'t':a(1,0),'a':'glas','d':.7}],x=[[-9,-.4]],**bier)
fig('tim1','tim',935,1760,1.2,0,E['kulisse'],miene=[[-9,'froh'],[a(0,8),'grinst'],[KU+.15,'genervt',.25]],x=[[-9,-.5]])
fig('frag','ben',490,1910,1.75,T['blase'],E['strich'],miene=[[-9,'ernst'],[a(2,5)-.1,'empoert']],r=[{'t':-9,'a':'ruhe'},{'t':a(2,5)-.45,'a':'finger','d':.6}])
fig('paar1','du',330,1910,1.6,T['strich'],E['falten'],miene=[[-9,'grinst'],[a(3,9)-.1,'muedefroh',.3]],roll=[[-9,7],[a(3,7),9]],biegen=[[-9,2.2]])
fig('paar2','schatz',620,1910,1.5,T['strich'],E['falten'],miene=[[-9,'weich'],[a(3,7)-.1,'zu',.3]],roll=[[-9,-7],[a(3,7),-9]],biegen=[[-9,-2.2]])
fig('folg','du',330,1910,1.62,T['falten'],E['hinein'],miene=[[-9,'ruhig'],[a(4,0)+.3,'sorge'],[a(4,5),'ertappt']],r=[{'t':-9,'a':'schildHoch','dx':-5,'dy':69}],x=[[-9,.7]],y=[[-9,-.2]])
for n,m in (('cousine','froh'),('tante','froh'),('opa','froh'),('ben','froh'),('tim','grinst'),('schatz','weich')): fig('k_'+n,n,490,1500,1,0,1.4,miene=[[-9,m]])
fig('ben3','ben',270,1900,1.42,T['kreise'],E['riss'],miene=[[-9,'ernst'],[a(6,3)+.3,'traurig']],r=[{'t':-9,'a':'ruhe'},{'t':a(6,3)-.35,'a':'herz','d':.55}])
fig('tim3','tim',720,1900,1.42,T['kreise'],E['riss'],miene=[[-9,'ernst'],[a(6,3)+.2,'genervt']],x=[[a(6,3),-.4]])
fig('nacht','du',350,1910,1.62,T['riss'],E['ausschlag'],miene=[[-9,'traurig'],[a(7,6),'heult',.3],[a(7,10)-.05,'empoert',.25]],heult=[[a(7,6)-.1,1],[a(7,10)-.1,0]],y=[[a(7,6),.4],[a(7,10),0]])
fig('warum','du',490,1910,1.75,T['pullover'],E['balken'],miene=[[-9,'ertappt'],[a(9,1)+.1,'sorge',.3]])
fig('ben4','ben',270,1900,1.42,T['balken'],E['platz'],miene=[[-9,'ernst'],[a(10,7),'traurig'],[a(11,2),'ernst'],[a(11,5)+.1,'genervt',.25],[T['platz']+.02,'froh',.3]],x=[[-9,0],[T['platz'],-.4,.35]])
fig('tim4','tim',720,1900,1.42,T['balken'],E['platz'],miene=[[-9,'ernst'],[a(10,7)+.1,'sorge'],[a(11,5)+.15,'genervt',.25],[T['platz']+.05,'froh',.3]],x=[[-9,0],[T['platz']+.02,-.5,.35]])
L0=T['platz']; s13=a(13,0)
fig('du5','du',400,1910,1.62,GES-7.55,GES,miene=[[-9,'lacht'],[a(12,5),'froh'],[s13+.2,'lacht']],r=[{'t':-9,'a':'ruhe'}],x=[[-9,.3]])
fig('ben5','ben',715,1800,1.3,L0,GES,miene=[[-9,'froh'],[a(12,5),'lacht']],r=[{'t':-9,'a':'glas'},{'t':a(12,8)-.3,'a':'prost','d':.7},{'t':s13+.1,'a':'glas','d':.7}],x=[[-9,-.4]],**bier)
fig('tim5','tim',835,1760,1.2,L0,GES,miene=[[-9,'froh']],x=[[-9,-.5]])
fig('schatz5','schatz',165,1900,1.5,L0,s13+1.,miene=[[-9,'froh'],[a(12,5),'lacht'],[a(12,8),'froh']],roll=[[a(12,2),4],[s13-.05,-5,.3]],x=[[-9,.5],[s13-.1,-1,.3]])
# ---------- 1 Kneipe ----------
A=[(w('HALT DEINE',720,270),K,-.05),(w('Fresse',760,480,PF,330),R,a(0,2),1)]
A2=[(w('FÜR MEINE FREUNDE',760,250),K,a(0,4)),(w('würd ich',420,370,PF),K,a(0,7)),(w('sterben',680,520,PF,300),R,a(0,9)+.02,1)]
LX,LY=940,545
def theke(c): c.drawRect(sk.Rect.MakeXYWH(-20,1690,W+40,400),pt(0xFFA79F92)); c.drawRect(sk.Rect.MakeXYWH(-20,1690,W+40,46),pt(0xFFCFC6B5)); c.drawLine(-20,1690,W+20,1690,pt(K,9)); c.drawLine(-20,1738,W+20,1738,pt(K,7))
def kneipe(c,t,neu=0):
    raum(c,P); ue.lampe(c,LX,LY); pers(c,'tim1',t); pers(c,'ben1',t); theke(c); neu or satz(c,t,A,a(0,3)); neu or satz(c,t,A2); neu and satz(c,t,B)
def abdruck(c,x,y,z,dr):
    """Roter Lippenabdruck"""
    if z<=0: return
    c.save(); c.translate(x,y); c.rotate(dr); c.scale(z,z); o,u=sk.Path(),sk.Path()
    o.moveTo(-40,0); o.cubicTo(-26,-14,-18,-27,-9,-26); o.cubicTo(-4,-25,-2,-20,0,-19); o.cubicTo(2,-20,4,-25,9,-26); o.cubicTo(18,-27,26,-14,40,0); o.cubicTo(20,-7,-20,-7,-40,0); o.close()
    u.moveTo(-37,5); u.cubicTo(-18,2,18,2,37,5); u.cubicTo(24,27,-24,27,-37,5); u.close(); [c.drawPath(q,pt(R)) for q in (o,u)]; c.restore()
def du(c,t): c.save(); c.translate(70*sanft(seg(t,KU+.42,KU+.9)),0); pers(c,'du1',t); d=t-KU-.2; abdruck(c,468+7*sanft(seg(t,KU+.5,KU+1.1)),1382,(.95*aus(d/.2)*(1+.12*feder(d,24,8))) if d>0 else 0,-22); c.restore()
def schatz(c,t): k=sanft(seg(t,KU-.2,KU+.04))*62-sanft(seg(t,KU+.5,KU+.85))*40; c.save(); c.translate(k-62,14-.12*k); pers(c,'schatz1',t); c.restore()
B=[(w('KAUM',420,240),K,a(1,0)+.02),(w('küsst',500,390,PF,200),R,KU),(w('DICH JEMAND,',660,570),K,a(1,2))]
C=[(w('SIND',230,235),K,a(1,4)-.02),(w('wir',290,385,PF,240),R,a(1,5)+.05,1),(w('DIR',180,555),K,a(1,6)),(w('scheißegal.',790,715,PF),R,a(1,7)+.03,1)]
# ---------- 2 Die Freunde fallen um, das Paar bleibt stehen ----------
HZ=(785,1040,1.12)
def herzding(c,t=None):
    d=9 if t is None else t-E['kulisse']+.3
    if d>0: z=aus(d/.3)*(1+.06*feder(d,20,5)*(t is not None)); ding(c,'herz',HZ[0],HZ[1],HZ[2]*z)
def kuss(c,t):
    for k in range(3):
        d=t-KU-.12-.14*k
        if 0<d<.95: ding(c,'herz',300+(-90,75,0)[k]+12*math.sin(d*3+k),1075-(150,190,250)[k]*d,.32*aus(d/.3),8*math.sin(d*3+k),1-seg(d,.6,.92))
def paar1(c,t,x=1): du(c,t); x and schatz(c,t); kuss(c,t)
def liebe(c,t,vorn=True):
    raum(c,SAND); herzding(c,t); g=ein((t-V0+.06)/.27)*900
    if vorn: c.save(); c.translate(-g,0); paar1(c,t); c.restore()
    vorn and satz(c,t,C,V0)
def liebe_ohne(c,t): raum(c,SAND); g=ein((t-V0+.06)/.27)*900; c.save(); c.translate(-g,0); paar1(c,t); c.restore(); satz(c,t,C,V0)
# ---------- 4 Chat ----------
TX,TY,TH=490,900,1420; TS=TH/H; BL=sk.Rect.MakeLTRB(250,1010,990,1330); ANT=wort('Wir',170,300,1105,0,PF),wort('schauen mal.',92,300,1238,0); FR=wort('Kommst du',92,140,610,0),wort('am Freitag?',92,140,730,0); BEN=wort('Ben',76,260,240,0)
def antwort(c): [c.drawPath(r.path,pt(HELL)) for r in ANT]
def chat(c,t,blase=True):
    c.clear(P); c.drawRect(sk.Rect.MakeWH(W,330),pt(HELL)); c.drawLine(0,330,W,330,pt(SAND,6)); c.drawCircle(170,240,56,pt(G)); c.drawPath(BEN.path,pt(K))
    def bl(x0,y0,x1,y1,f,d,li):
        if d<=0: return False
        z=aus(d/.26)*(1+.04*feder(d,26,9)); x=x0 if li else x1; c.save(); c.translate(x,y1); c.scale(z,z); c.translate(-x,-y1); p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(x0,y0,x1,y1),66,66); c.drawPath(p,pt(f)); return True
    if bl(90,500,760,840,HELL,t-E['verwandlung']+.14,True): [c.drawPath(r.path,pt(K)) for r in FR]; c.restore()
    if blase and bl(*BL,R,t-E['verwandlung']+.01,False): antwort(c); c.restore()
def tel(c,t,blase=True): ue.telefon(c,TX,TY,TH,0,lambda k:chat(k,t,blase))
def zubild(c,f): c.save(); c.translate(TX,TY); c.scale(TS,TS); c.translate(-W/2,-H/2); f(c); c.restore()
_p=lambda x,y:(TX+(x-W/2)*TS,TY+(y-H/2)*TS); BR=sk.Rect.MakeLTRB(*_p(BL.left(),BL.top()),*_p(BL.right(),BL.bottom()))
# ---------- 5 gefragt ----------
F=[(w('ICH HAB',420,270),P,T['blase']+.47),(w('dich',520,450,PF,330),HELL,a(2,5)+.05,1),(w('GEFRAGT',620,660),P,a(2,6))]; F2=[(w('NICHT',520,330),P,a(2,7)+.02),(w('euch',560,550,PF,330),HELL,a(2,8)+.05,1)]
def euch(c,t):
    d=t-T['strich']+.1  # das Wort wird aus dem Bild geschnippt
    if d<=0: return satz(c,t,F2[1:])
    q=d/.3
    if q<1: b=F2[1][0].path.getBounds(); c.save(); c.translate(b.centerX()+1050*q*q+60*q,b.bottom()+70*q*q); c.rotate(38*q*q); c.translate(-b.centerX(),-b.bottom()); c.drawPath(F2[1][0].path,pt(HELL)); c.restore()
def fragend(c,t): o=ein((t-T['strich'])/.36); h=1-aus(seg(t,T['blase']+.22,T['blase']+.62)); o<1 and (c.save(),c.translate(0,900*o+800*h),pers(c,'frag',t),c.restore())
def gefragt(c,t): raum(c,R); fragend(c,t); satz(c,t,F,a(2,7)-.18); satz(c,t,F2[:1],T['strich']); euch(c,t)
# ---------- 6 Sofa ----------
def _rr(c,l,o,r,u,q,f): z=sk.Rect.MakeLTRB(l,o,r,u); c.drawRoundRect(z,q,q,pt(f)); c.drawRoundRect(z,q,q,pt(K,12))
def paar(c,t): _rr(c,60,1290,920,1990,90,G); pers(c,'paar2',t); pers(c,'paar1',t); [_rr(c,l,1560,l+170,2000,70,0xFFA79F92) for l in (-10,820)]
S1=[(w('ICH HAB GRAD',700,290),K,a(3,1)),(w('Stress.',660,470,PF,300),R,a(3,3)+.05,1)]; S0=[(w('KLAR.',420,330),K,a(3,4))]; S2=[(w('DREI STAFFELN',760,260),K,a(3,5)),(w('kuscheln',620,410,PF),R,a(3,7)),(w('IST SCHWERSTARBEIT',780,540),K,a(3,8))]
def tropfen(c,x,y,z): p=sk.Path(); p.moveTo(x,y-34*z); p.cubicTo(x+8*z,y-12*z,x+22*z,y+2*z,x+22*z,y+16*z); p.cubicTo(x+22*z,y+44*z,x-22*z,y+44*z,x-22*z,y+16*z); p.cubicTo(x-22*z,y+2*z,x-8*z,y-12*z,x,y-34*z); c.drawPath(p,pt(HELL)); c.drawPath(p,pt(K,6))
ST=[wort(x,84,210+280*i,775) for i,x in enumerate(('S1','S2','S3'))]
def staffeln(c,t):
    for i,q in enumerate(ST):
        d=t-a(3,5)-.1-.2*i; o=ein((t-T['falten']+.02)/.2)
        if d<=0 or o>=1: continue
        x=210+280*i; z=aus(d/.28)*(1+.06*feder(d,24,8))*(1-o); c.save(); c.translate(x,775); c.scale(z,z); c.translate(-x,-775); b=sk.Rect.MakeLTRB(x-120,690,x+120,860); c.drawRoundRect(b,26,26,pt(HELL)); m=aus((d-.22)/.34); c.save(); e_=sk.Path(); e_.addRoundRect(b,26,26); c.clipPath(e_,doAntiAlias=True); c.drawRect(sk.Rect.MakeLTRB(x-120,838,x-120+240*m,860),pt(R)); c.restore(); c.drawRoundRect(b,26,26,pt(K,10)); c.drawPath(q.path,pt(K)); c.restore()
def stress(c,t):
    raum(c,P); paar(c,t); satz(c,t,S1,a(3,4)-.19); satz(c,t,S0,a(3,5)-.2); satz(c,t,S2,T['falten']); staffeln(c,t); d=t-a(3,9)-.1
    if d>0: tropfen(c,205,1150+120*ein(d/1.1),aus(d/.3))
# ---------- 7 Folgen ----------
ZIEL=(640,870,620,6); KL=wort('Halt deine',74,540,470),wort('Fresse',150,540,580,f=PF); NAME=passt('@haltdeinefresse.psyche',820,540,860); FO,GF=wort('Folgen',130,540,1135),wort('Gefolgt',120,480,1135); TIPP=a(4,1)+.25
def profil(c,t):
    c.clear(P); c.drawCircle(540,520,230,pt(K)); [c.drawPath(r.path,pt(f)) for r,f in zip(KL,(HELL,0xFFE4574B))]; c.drawPath(NAME.path,pt(K)); d=t-TIPP; z=1-.07*math.exp(-max(0,d)*9)*(d>-.03)
    with um(c,540,1135,z):
        r=sk.Rect.MakeLTRB(170,1020,910,1250); q=pt(R) if d<0 else pt(0xFFE6DECF); c.drawRoundRect(r,70,70,q)
        if d<0: c.drawPath(FO.path,pt(HELL))
        else: c.drawRoundRect(r,70,70,pt(K,9)); c.drawPath(GF.path,pt(K)); u=aus(d/.3); p=sk.Path(); p.moveTo(745,1135); p.lineTo(780,1172); p.lineTo(845,1092); m=sk.PathMeasure(p,False); s=sk.Path(); m.getSegment(0,m.getLength()*u,s,True); c.drawPath(s,pt(R,20))
    if -.25<d<.45: f=pt(K); f.setAlphaf(.22*(1-seg(d,.05,.45))); c.drawCircle(600,1160,70+(130*aus(d/.4) if d>0 else 0),f)
    for i in range(6): x,y=205+(i%3)*335,1540+(i//3)*330; c.drawRoundRect(sk.Rect.MakeXYWH(x-150,y-140,300,300),18,18,pt((SAND,0xFFCFC6B5,SAND,0xFFCFC6B5,SAND,0xFFCFC6B5)[i]))
def aufdruck(c):
    """Das gefaltete Blatt trägt schon das Kanalzeichen, aus ihm wird das Profil"""
    c.save(); c.scale(.5,.5); c.drawCircle(540,760,300,pt(K)); c.translate(540,760); c.scale(1.3,1.3); c.translate(-540,-520); [c.drawPath(q.path,pt(f)) for q,f in zip(KL,(HELL,0xFFE4574B))]; c.restore()
FT=[(w('FOLG MIR',600,190),K,a(4,0)+.15),(w('wenn du die',340,290,PF,110),K,a(4,2)),(w('Wahrheit',460,380,PF,125),R,a(4,5)),(w('VERTRÄGST.',330,468),K,a(4,6)-.25)]
def folg(c,t,handy=True):
    raum(c,SAND); pers(c,'folg',t); satz(c,t,FT,T['hinein']); handy and ue.telefon(c,*ZIEL,lambda k:profil(k,t)); ue.folgpfeil(c,t,a(4,0)+.32,T['hinein'])
# ---------- 8 fünf enge Leute ----------
KR=135; KP=[('cousine',195,745),('tante',490,745),('opa',785,745),('ben',342,1050),('tim',638,1050)]; LEER=[(342,1050),(638,1050)]
E1=[(w('SINGLES',540,215),K,a(5,0)),(w('fünf',330,375,PF,225),R,a(5,4),1),(w('ENGE LEUTE',470,530),K,a(5,5))]; E2=[(w('VERGEBENE',680,215),K,a(5,7)),(w('drei',300,375,PF,225),R,a(5,9),1),(w('PLUS SCHATZ',510,530),K,a(5,10))]; E3=[(w('ZWEI',430,250),K,a(6,0)),(w('fehlen',560,430,PF,260),R,a(6,1),1)]
KLEIN=[w('Durchschnitt, Freunde und Familie',700,1515),w('Dunbar, 540 Befragte',440,1568)]
def portrait(c,n,x,y,z=1,runter=0,al=1.,t=0,rand=K):
    if z<=.01: return
    c.save(); c.translate(x,y); c.scale(z,z); p=sk.Path(); p.addCircle(0,0,KR); 
    if al<1: c.saveLayerAlpha(None,round(255*al))
    c.drawPath(p,pt(SAND)); c.save(); c.clipPath(p,doAntiAlias=True); c.translate(0,runter); c.scale(.74,.74); c.translate(-490,-1130); q=abs((t%2.4)-1.2); person(c,'x_k_'+n,q); c.restore(); c.drawPath(p,pt(rand,11))
    if al<1: c.restore()
    c.restore()
def leerkreis(c,x,y,z=1.,t=0): c.save(); c.translate(x,y); c.rotate(t*14); c.drawCircle(0,0,KR*z,pt(P)); c.drawCircle(0,0,KR*z,pt(K,11,PathEffect=sk.DashPathEffect.Make([34,29.5],0))); c.restore()
def enge(c,t):
    c.clear(P); al=1-.72*sanft((t-a(6,0))/.35); v=a(5,9)-.1
    for i,(n,x,y) in enumerate(KP):
        s=T['hinein']+.16+.06*i; d=t-s; z=aus(d/.3)*(1+.05*feder(d,24,8)) if d>0 else 0; y+=5*math.sin(t*2.1+i)
        if i<3: portrait(c,n,x,y,z,0,al,t+i*.4)
        else:
            k=(t-v-.08*(i-3))/.42
            if k<1: portrait(c,n,x,y,z,330*ein(k),1,t+i*.4)
            if k>.55 and t<T['kreise']: leerkreis(c,x,y-5*math.sin(t*2.1+i),(1+.07*feder(t-a(6,1),20,5)),t)
    d=t-a(5,11)+.05
    if d>0:
        z=aus(d/.3)*(1+.06*feder(d,24,8)); portrait(c,'schatz',490,1330,z*.92,0,al,t,R)
        if al>.9: ding(c,'herz',600,1235,.2*z)
    satz(c,t,E1,a(5,7)-.21); satz(c,t,E2,a(6,0)-.21); satz(c,t,E3,T['kreise']); g=pt(0xFF6B6156); g.setAlphaf(sanft((t-a(5,2))/.3)*al); [c.drawPath(k.path,g) for k in KLEIN]
# ---------- 9 nämlich wir ----------
H1=[(w('NÄMLICH',600,270),K,E['kreise']-.14),(w('wir',480,480,PF,340),R,a(6,3)+.08,1)]; H2=[(w('ABER KAUM IST',760,290),K,a(7,1)),(w('Schluss',700,480,PF,300),R,a(7,3)+.08,1)]
def wir(c,t): raum(c,SAND); pers(c,'tim3',t); pers(c,'ben3',t); d=t-a(7,0)-.05; d>0 and ding(c,'herz',490,850,.66*aus(d/.3)*(1+.05*feder(d,22,6))); satz(c,t,H1,a(7,0)-.05); satz(c,t,H2)
# ---------- 10 nachts ----------
N=[(w('NACHTS',560,270),P,a(7,6)),(w('acht Minuten',760,430,PF),0xFFE4574B,a(7,7))]; N2=[(w('WEHE,',460,270),P,a(7,10)),(w('keiner antwortet.',780,430,PF),0xFFE4574B,a(7,11))]; BY=750; rg=random.Random(5); BA=[(285+i*36,rg.uniform(28,100)) for i in range(16)]
def zeitwort(m): m=int(m); return wort(f'{m//60}:{m%60:02d}',62,850,872,1)
def ausschlaege(t): d=t-a(7,5); return [(x,BY,max(9,h*aus((d-.05*i)/.3)*(.78+.22*math.sin(t*11+i*1.7))),18) for i,(x,h) in enumerate(BA)]
def nacht(c,t):
    raum(c,NACHT); ue.uhr(c,815,1190,105,90,0); pers(c,'nacht',t); d=t-a(7,4)+.1
    if d>0:
        z=aus(d/.3)*(1+.04*feder(d,24,8)); c.save(); c.translate(380,1010); c.scale(z,z); c.translate(-380,-1010); p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(90,600,890,925),70,70); q=sk.Path(); q.moveTo(330,900); q.lineTo(375,1010); q.lineTo(450,900); q.close(); c.drawPath(sk.Op(p,q,sk.kUnion_PathOp),pt(HELL))
        m=sk.Path(); m.moveTo(160,BY-48); m.lineTo(160,BY+48); m.lineTo(236,BY); m.close(); c.drawPath(m,pt(K)); c.drawPath(m,pt(K,12)); c.drawPath(zeitwort(480*sanft(seg(math.floor(t*20+.5)/20,a(7,7)-.1,e(7,9)-.1))).path,pt(K))
        for x,y,h,b in ausschlaege(t): c.drawRoundRect(sk.Rect.MakeLTRB(x-b/2,y-h,x+b/2,y+h),9,9,pt(R))
        c.restore()
    satz(c,t,N,a(7,10)-.2); satz(c,t,N2,T['ausschlag']-.05)
# ---------- 11 Doppelmoral ----------
M1=[(w('DAS IST',460,560),P,a(8,0)),(w('Doppel-',760,800,PF),HELL,a(8,2)+.08,1),(w('moral.',720,1060,PF),HELL,a(8,2)+.26,1)]
def moral(c,t,weg=99.): z=1+.05*seg(t,E['ausschlag'],E['pullover']); c.save(); c.translate(490,830); c.scale(z,z); c.translate(-490,-830); satz(c,t,M1,weg); c.restore()
def doppel(c,t): c.clear(R); moral(c,t)
def nurrot(c): c.clear(R)
# ---------- 12 Warum ----------
Q1=[(w('WARUM',620,280),K,a(9,0)+.05),(w('tust du das?',760,450,PF),R,a(9,1)+.05)]
def warum(c,t,text=True): raum(c,P); pers(c,'warum',t); text and satz(c,t,Q1,T['balken']-.05)
KORD=[sk.Rect.MakeLTRB(*q) for q in ((437,1586,452,1734),(527,1586,542,1734))]
# ---------- 13 Pause ----------
BK=[sk.Rect.MakeLTRB(260,700,460,1440),sk.Rect.MakeLTRB(520,700,720,1440)]; MI=(360,620)
O1=[(w('WIR SIND NUR DEIN',720,250),P,a(10,0)+.05),(w('Pausenprogramm.',800,420,PF),HELL,a(10,4)+.05,1)]
def innen(c,i,q,t): c.save(); raum(c,P); c.translate((MI[i]-(270,720)[i])*(1-q),-70*(1-q)+520*(1-aus(seg(t,E['balken']+.22+.08*i,E['balken']+.75+.08*i)))); pers(c,('ben4','tim4')[i],t); c.restore()
def herz(c,x,y,z,dr=0):
    if z<=0: return
    c.save(); c.translate(x,y); c.rotate(dr); c.scale(z,z); p=sk.Path(); p.moveTo(0,70); p.cubicTo(-130,-20,-75,-110,0,-45); p.cubicTo(75,-110,130,-20,0,70); p.close(); c.drawPath(p,pt(HELL)); c.drawPath(p,pt(K,11)); c.restore()
def pause(c,t,offen=False):
    c.clear(R); d=t-a(10,7); o=T['tueren']
    d=t-a(10,5)+.1  # Zeitleiste: links eine Beziehung, rechts die nächste, dazwischen Pause
    if d>0:
        q=aus(d/.4); g=pt(HELL,12); g.setStrokeCap(sk.Paint.kRound_Cap); c.save(); c.translate(0,520*ein((t-o)/.28)); c.drawLine(490-330*q,1545,490+330*q,1545,g); c.drawCircle(490,1545,24*aus(d/.25),pt(HELL)); [herz(c,x,1545,.8*aus((t-z)/.3)*(1+.05*feder(t-z,24,8)),dr) for x,z,dr in ((160,a(10,6),-6),(820,a(10,7),6))]; c.restore()
    if not offen:
        for i,r in enumerate(BK): p=sk.Path(); p.addRoundRect(r,44,44); c.save(); c.clipPath(p,doAntiAlias=True); innen(c,i,0,t); c.restore(); c.drawPath(p,pt(K,14))
    satz(c,t,O1,o-.05)
# ---------- 14 Notdienst ----------
U1=[(w('FREUNDE',600,240),K,a(11,2)),(w('oder',230,365,PF),K,a(11,3)),(w('NOTDIENST?',760,510),R,a(11,5)+.08,1)]; SI=a(11,5)+.12; KOPF=((270,1180),(720,1166))
def sirene(c,x,y,t):
    d_=t-SI+.14; z_=aus(d_/.24)*(1+.1*feder(d_,26,8)); c.save(); c.translate(x,y+26); c.scale(z_,z_); c.translate(-x,-y-26); q=sk.Path(); q.moveTo(x-52,y); q.lineTo(x-52,y-52); q.arcTo(sk.Rect.MakeLTRB(x-52,y-112,x+52,y-8),180,180,False); q.lineTo(x+52,y); q.close(); c.drawPath(q,pt(R)); c.drawPath(q,pt(K,11)); v=math.sin(t*9); c.drawOval(sk.Rect.MakeXYWH(x-14+24*v-9,y-78,26,40),pt(HELL)); _rr(c,x-74,y-6,x+74,y+26,12,0xFF8E877C); c.restore()
def strahl(c,x,y,t,ph=0):
    d=t-SI-.04
    if d<=0: return
    for s in (0,math.pi):
        w_=t*4.2+ph+s; p=sk.Path(); p.moveTo(x,y); [p.lineTo(x+620*math.cos(w_+k),y+620*math.sin(w_+k)) for k in (-.3,-.15,0,.15,.3)]; p.close(); g=pt(R); al=round(120*seg(d,0,.25)*(1-seg(t,L0,L0+.15))); rr=R&0xFFFFFF; g.setShader(sk.GradientShader.MakeRadial((x,y),470,[(al<<24)|rr,((al//2)<<24)|rr,rr],[0,.55,1])); p.close(); c.drawPath(p,g)
def notdienst(c,t):
    raum(c,P); [strahl(c,x,y-60,t,1.5*i) for i,(x,y) in enumerate(KOPF)]; g=6*feder(t-SI,34,10); c.save(); c.translate(0,g); pers(c,'ben4',t); pers(c,'tim4',t); c.restore(); t>SI-.13 and [sirene(c,x,y+(0,-8)[i],t) for i,(x,y) in enumerate(KOPF)]; satz(c,t,U1,L0)
# ---------- 15 wieder Kneipe ----------
X1=[(w('VERGEBEN UND',720,250),K,a(12,0)),(w('trotzdem',620,400,PF),R,a(12,2)),(w('NOCH DA?',480,530),K,a(12,3))]; X2=[(w('FÜR DICH WÜRDEN',760,250),K,a(12,5)),(w('wir',310,400,PF,250),R,a(12,8),1),(w('STERBEN.',560,600),K,a(12,9))]; X3=[(w('DAS NÄCHSTE MAL',760,270),K,a(13,3)),(w('sagst',480,430,PF,240),R,a(13,6))]
ANK={'ben4':(270,1900,1.42),'tim4':(720,1900,1.42),'ben5':(715,1800,1.3),'tim5':(935,1760,1.2)}; EBX={'tim5':-100}  # Ebene liegt weiter links, sonst schneidet der Bildrand den Ärmel ab
def platz(c,t,u):
    """Die zwei Freunde rücken an ihren Platz am Tresen, er und seine Freundin kommen dazu"""
    raum(c,P); q=weich(seg(u,.14,.8)); k=seg(q,.3,.6); ue.lampe(c,LX,mix(LY-900,LY,aus(seg(u,.32,.95)))); u<.2 and [strahl(c,x,y-60,t,1.5*i) for i,(x,y) in enumerate(KOPF)]
    for n in ('tim','ben'):
        A0,A1=ANK[n+'4'],ANK[n+'5']; x,y,z=(mix(i,j,q) for i,j in zip(A0,A1))
        for m,al in ((n+'4',1 if k<1 else 0),(n+'5',k)):
            if al<=0: continue
            X=ANK[m]; c.save(); c.translate(x,y); c.scale(z/X[2],z/X[2]); c.translate(-X[0]-EBX.get(m,0),-X[1])
            if al<1: c.saveLayerAlpha(None,round(255*al))
            pers(c,m,t)
            if al<1: c.restore()
            c.restore()
    for i,(x,y) in enumerate(KOPF):
        z=1-ein(seg(u,.0,.2))
        if z>.02: c.save(); c.translate(x,y+26); c.scale(z,z); c.translate(-x,-y-26); sirene(c,x,y+(0,-8)[i],t); c.restore()
    c.save(); c.translate(0,330*(1-aus(seg(u,.1,.6)))); theke(c); c.restore()
    for n,v in (('schatz5',.34),('du5',.22)): c.save(); c.translate(-900*(1-aus(seg(u,v,v+.66))),0); pers(c,n,t); c.restore()
    satz(c,t,U1,L0); satz(c,t,X1)
def ende(c,t):
    raum(c,P); ue.lampe(c,LX,LY); c.save(); c.translate(100,0); pers(c,'tim5',t); c.restore(); pers(c,'ben5',t); o=ein((t-s13)/.72)
    theke(c); satz(c,t,X1,a(12,5)-.21); satz(c,t,X2,s13-.05); satz(c,t,X3,GES-.31); satz(c,t,[(A[0][0],A[0][1],GES+A[0][2]-.045)])
    if o<1: c.save(); c.translate(-520*o,-16*abs(math.sin(o*9.4))); pers(c,'schatz5',t); c.restore()
    pers(c,'du5',t)
_v={}
def V_(n,f):
    if n not in _v: _v[n]=f()
    return _v[n]
def fahrt(c,t,v,b,f):
    """Kamera atmet je Szene kaum merklich, an beiden Enden steht sie genau auf Anfang, damit der Übergang passt"""
    p=max(0,min(1,(t-v)/(b-v))); d=min(.026,.011*(b-v)); z=1+d*math.sin(math.pi*p); m=300*d
    c.save(); c.translate(540+m*math.sin(2*math.pi*p),960); c.scale(z,z); c.translate(-540,-960); f(); c.restore()
def alles(c,t):
    t=min(max(t,0),GES)
    for n in T:
        if t<T[n]: break
        if t<E[n]:
            u=(t-T[n])/D[n]; A_=lambda f:ebene(f,'a'); N_=lambda f:ebene(f,'n')
            if n=='schwapp': return ue.schwapp(c,u,A_(lambda k:(kneipe(k,t),paar1(k,t,0))),N_(lambda k:(kneipe(k,t,1),paar1(k,t))),0xFFE0A437,t,hoch=True)
            if n=='kulisse': ue.kulisse(c,u,A_(lambda k:kneipe(k,t,1)),N_(lambda k:liebe(k,t,False)),ebene(lambda k:paar1(k,t),'d'),staub=False); return satz(c,t,C,V0)
            if n=='verwandlung': v=V_(n,lambda:ue.verwandlung(herzding,lambda k:tel(k,0),R)); v.b=lambda k:tel(k,t); return v(c,u,A_(lambda k:liebe_ohne(k,t)),lambda k:raum(k,SAND))
            if n=='blase': return ue.blase(c,u,lambda k:(raum(k,SAND),tel(k,t,u<.02)),N_(lambda k:gefragt(k,t)),BR,66*TS,lambda k:zubild(k,antwort))
            if n=='strich': return V_(n,lambda:ue.strich(lambda k:paar(k,E[n])))(c,u,A_(lambda k:gefragt(k,t)),N_(lambda k:stress(k,t))) or fragend(c,t)
            if n=='falten': return ue.falten(c,u,A_(lambda k:stress(k,t)),N_(lambda k:folg(k,t,False)),ZIEL,lambda k:ue.telefon_flach(k,lambda q:profil(q,t)),druck=aufdruck)
            if n=='hinein': return ue.hinein(c,u,lambda k:folg(k,t,False),lambda k:enge(k,t),ZIEL,lambda k:profil(k,t))
            if n=='kreise': return ue.kreise(c,u,A_(lambda k:enge(k,t)),N_(lambda k:wir(k,t)),LEER,KR)
            if n=='riss': return ue.riss(c,u,A_(lambda k:wir(k,t)),N_(lambda k:nacht(k,t)))
            if n=='ausschlag': return ue.ausschlag(c,u,A_(lambda k:nacht(k,t)),N_(lambda k:doppel(k,t)),ausschlaege(t))
            if n=='pullover': return ue.pullover(c,u,nurrot,lambda k:warum(k,t,False),400,1640) or moral(c,t,T[n]-.01) or satz(c,t,Q1,T['balken']-.05)
            if n=='balken': return ue.balken(c,u,lambda k:warum(k,t),N_(lambda k:pause(k,t,True)),KORD,BK)
            if n=='tueren': return ue.tueren(c,u,lambda k:pause(k,t,True),lambda k,i,q:innen(k,i,q,t),BK) or satz(c,t,U1)
            if n=='platz': return platz(c,t,u)
    S=(('schwapp',lambda:(kneipe(c,t),paar1(c,t,0))),('kulisse',lambda:(kneipe(c,t,1),paar1(c,t))),('verwandlung',lambda:liebe(c,t)),('blase',lambda:(raum(c,SAND),tel(c,t))),('strich',lambda:gefragt(c,t)),('falten',lambda:stress(c,t)),('hinein',lambda:folg(c,t)),('kreise',lambda:enge(c,t)),('riss',lambda:wir(c,t)),('ausschlag',lambda:nacht(c,t)),('pullover',lambda:doppel(c,t)),('balken',lambda:warum(c,t)),('tueren',lambda:pause(c,t)),('platz',lambda:notdienst(c,t)))
    v=0
    for n,f in S:
        if t<T[n]: return fahrt(c,t,v,T[n],f)
        v=E[n]
    fahrt(c,t,v,GES,lambda:ende(c,t))
proben=lambda t:20 if any(T[n]-.01<t<E[n]+.01 for n in T) else 6
if __name__=='__main__':
    q=sys.argv
    if q[1]=='film': film(alles,q[4],int(q[2]),int(q[3]),proben)
    elif q[1]=='bogen': bogen(alles,[float(z) for z in q[3:]],q[2])
    elif q[1]=='personen': json.dump({'x_'+n:v for n,v in P_.items()},open(q[2],'w'),ensure_ascii=False); print(*('x_'+n for n in P_),round(sum(v['dauer'] for v in P_.values()),1))
    elif q[1]=='zeiten': print(GES); [print(f'{n:12s} {T[n]:6.2f} bis {E[n]:6.2f}') for n in T]
    else: print(GES)
