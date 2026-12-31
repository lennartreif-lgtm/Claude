"""#21 "Für meine Freunde würd ich sterben." (01.01.2027). Alle Zeiten kommen aus timeline.json, a(zeile, wort) = Beginn, e(zeile, wort) = Ende.
Aufruf: dauer | personen ZIEL.json | film VON BIS ZIEL | bogen ZIEL ZEIT ... | geraeusche ZIEL.wav | zeiten"""
import sys,json,os
from pathlib import Path
V=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(V/'baukasten'))
from ci import *; import uebergaenge as ue, schriftbewegung as mo
EP=Path(os.environ.get('EP',V/'public/ep-freunde')); TL=json.load(open(EP/'timeline.json')); GES=round(TL['duration']*60)/60; Z={}
for q in TL['words']: Z.setdefault(q['line'],[]).append((q['start'],q['end']))
a=lambda l,i:Z[l][i][0]; e=lambda l,i:Z[l][i][1]
D={**ue.DAUER,'kulisse':1.,'zeiger':1.05,'verwandlung':.9,'strich':1.25,'falten':1.1,'balken':.85}
T=dict(kulisse=e(0,9)+.05,zeiger=max(a(1,4)-.35,e(0,9)+1.25),verwandlung=a(2,0)-.72,blase=max(e(2,2)-.05,a(2,3)-.45),strich=e(2,8)-.05,falten=a(4,0)-.75,hinein=a(5,0)-.6,kreise=a(6,2)-.45,riss=a(7,3)+.25,ausschlag=a(8,0)-.3,pullover=a(9,0)-.55,balken=a(10,0)-.35,tueren=a(11,0)-.5,lichtkegel=a(12,0)-.7)
E={k:v+D[k] for k,v in T.items()}; BODEN=1500; NACHT=0xFF2C2824
def raum(c,f):
    c.clear(f); c.drawRect(sk.Rect.MakeXYWH(0,BODEN,W,H-BODEN),pt({P:0xFFE6DECF,SAND:0xFFCFC6B5,R:0xFFB52F26,NACHT:0xFF211E1A}[f])); c.drawLine(-9,BODEN,W+9,BODEN,pt(P if f in(R,NACHT) else K,6 if f in(R,NACHT) else 8))
w=lambda s,b,y,f=IT,mx=250: passt(s,b,490,y,f=f,mx=mx)
def satz(c,t,teile,weg=99.):
    """teile: (Wort, Farbe, Zeit, Art). weg: ab dann steigt der Satz aus dem Bild"""
    o=(t-weg)/.17
    if o>=1: return
    if o>0: c.saveLayerAlpha(None,round(255*(1-sanft(o)))); c.translate(0,-70*ein(o))
    for r,f,s,*art in teile: (mo.einschlag if art else mo.pop)(c,r,f,t-s+(0 if art else .06))
    if o>0: c.restore()
P_={}; pers=lambda c,n,t: person(c,'x_'+n,t-P_[n]['ab'])
# ---------- Personen ----------
def fig(n,wer,px,py,ps,von,bis,**k):
    d=dict(wer=wer,x=px,y=py,s=ps,ab=round(von,3),dauer=round(bis-von+.1,3),rolle={q:v for q,v in k.items() if q not in('links','rechts','sl','sr','dl','dr')}); d.update({q:k[q] for q in k if q not in d['rolle']})
    P_[n]=d
bier=dict(rechts='bier',sr=.72,dr=[-54,0,0]); G_=lambda t,z:[{'t':-9,'a':'glas'},{'t':t,'a':z,'d':.8}]
K0,Z0,V0=T['kulisse'],T['zeiger'],T['verwandlung']
fig('du1','du',330,1910,1.62,0,E['zeiger'],miene=[[-9,'lacht'],[a(0,4)-.15,'stolz',.25],[e(0,9)+.12,'ertappt',.25],[a(1,1)-.1,'weich'],[a(1,1)+.5,'froh']],r=[{'t':-9,'a':'ruhe'},{'t':a(0,7)-.1,'a':'herz','d':.6},{'t':K0+.75,'a':'ruhe','d':.7}],x=[[K0+.6,.6]],roll=[[K0+.9,3]])
fig('ben1','ben',690,1800,1.3,0,E['kulisse'],miene=[[-9,'lacht'],[a(0,4),'froh'],[a(0,9),'lacht']],r=[{'t':-9,'a':'glas'},{'t':a(0,9)-.3,'a':'prost','d':.7}],**bier)
fig('tim1','tim',960,1760,1.2,0,E['kulisse'],miene=[[-9,'froh'],[a(0,8),'grinst']],x=[[a(0,5),-.5]])
fig('schatz1','schatz',765,1910,1.52,K0+.4,E['zeiger'],miene=[[-9,'weich'],[a(1,1)-.05,'zu'],[a(1,1)+.5,'froh']],roll=[[a(1,1)-.1,-9,.35],[a(1,1)+.55,-4]],x=[[a(1,1)-.1,-.8]])
fig('ben2','ben',205,1880,1.28,Z0,E['verwandlung'],miene=[[-9,'ernst'],[a(1,7),'traurig']],x=[[a(1,7),.5]],y=[[a(1,7),.4]])
fig('tim2','tim',800,1880,1.28,Z0,E['verwandlung'],miene=[[-9,'ernst'],[a(1,7)+.1,'genervt']],x=[[a(1,7)+.1,-.5]],y=[[a(1,7),.4]])
fig('frag','ben',490,1910,1.75,T['blase'],E['strich'],miene=[[-9,'ernst'],[a(2,5)-.1,'empoert']],r=[{'t':-9,'a':'ruhe'},{'t':a(2,5)-.45,'a':'finger','d':.6}])
fig('paar1','du',330,1910,1.6,T['strich'],E['falten'],miene=[[-9,'zu'],[a(3,9)-.1,'muedefroh',.3]],roll=[[-9,7],[a(3,7),9]],biegen=[[-9,2.2]])
fig('paar2','schatz',620,1910,1.5,T['strich'],E['falten'],miene=[[-9,'zu']],roll=[[-9,-7],[a(3,7),-9]],biegen=[[-9,-2.2]])
fig('folg','du',330,1910,1.62,T['falten'],E['hinein'],miene=[[-9,'ruhig'],[a(4,0)+.3,'sorge'],[a(4,5),'ertappt']],r=[{'t':-9,'a':'schildHoch','dx':10,'dy':-14}],x=[[-9,.7]],y=[[-9,-.2]])
for n,m in (('cousine','froh'),('tante','froh'),('opa','froh'),('ben','froh'),('tim','grinst'),('schatz','weich')): fig('k_'+n,n,490,1500,1,0,1.4,miene=[[-9,m]])
fig('ben3','ben',270,1900,1.42,T['kreise'],E['riss'],miene=[[-9,'ernst'],[a(6,3)+.3,'traurig']],r=[{'t':-9,'a':'ruhe'},{'t':a(6,3)-.35,'a':'herz','d':.55}])
fig('tim3','tim',720,1900,1.42,T['kreise'],E['riss'],miene=[[-9,'ernst'],[a(6,3)+.2,'genervt']],x=[[a(6,3),-.4]])
fig('nacht','du',350,1910,1.62,T['riss'],E['ausschlag'],miene=[[-9,'traurig'],[a(7,6),'heult',.3],[a(7,10)-.05,'empoert',.25]],heult=[[a(7,6)-.1,1],[a(7,10)-.1,0]],y=[[a(7,6),.4],[a(7,10),0]])
fig('warum','du',490,1910,1.75,T['pullover'],E['balken'],miene=[[-9,'stolz'],[a(9,1),'ertappt',.35]])
fig('ben4','ben',270,1900,1.42,T['balken'],E['lichtkegel'],miene=[[-9,'ernst'],[a(10,7),'traurig'],[a(11,2),'ernst'],[a(11,5)+.1,'genervt',.25]])
fig('tim4','tim',720,1900,1.42,T['balken'],E['lichtkegel'],miene=[[-9,'ernst'],[a(10,7)+.1,'sorge'],[a(11,5)+.15,'muede',.25]])
L0=T['lichtkegel']; s13=a(13,0)
fig('du5','du',330,1910,1.62,L0,GES,miene=[[-9,'lacht'],[a(12,5),'froh'],[s13+.2,'lacht']],r=[{'t':-9,'a':'ruhe'}])
fig('ben5','ben',690,1800,1.3,L0,GES,miene=[[-9,'froh'],[a(12,5),'lacht']],r=[{'t':-9,'a':'glas'},{'t':a(12,8)-.3,'a':'prost','d':.7},{'t':s13+.1,'a':'glas','d':.7}],**bier)
fig('tim5','tim',960,1760,1.2,L0,GES,miene=[[-9,'froh']])
fig('schatz5','schatz',535,1820,1.25,L0,s13+1.,miene=[[-9,'froh'],[a(12,5),'lacht'],[a(12,8),'froh']],roll=[[a(12,2),4]])
# ---------- 1 Kneipe ----------
A=[(w('HALT DEINE',720,270),K,-.05),(w('Fresse',760,480,PF,330),R,a(0,2),1)]
A2=[(w('FÜR MEINE FREUNDE',760,250),K,a(0,4)),(w('würd ich',420,370,PF),K,a(0,7)),(w('sterben',680,520,PF,300),R,a(0,9)+.12,1)]
LX,LY=940,600
def theke(c): c.drawRect(sk.Rect.MakeXYWH(-20,1690,W+40,400),pt(0xFFA79F92)); c.drawRect(sk.Rect.MakeXYWH(-20,1690,W+40,46),pt(0xFFCFC6B5)); c.drawLine(-20,1690,W+20,1690,pt(K,9)); c.drawLine(-20,1738,W+20,1738,pt(K,7))
def kneipe(c,t):
    raum(c,P); ue.lampe(c,LX,LY); pers(c,'tim1',t); pers(c,'ben1',t); theke(c); satz(c,t,A,a(0,3)); satz(c,t,A2)
def du(c,t): pers(c,'du1',t)
def schatz(c,t): c.save(); c.translate(720*(1-aus((t-K0-.55)/.6)),0); pers(c,'schatz1',t); c.restore()
# ---------- 2 vergeben ----------
UX,UY,UR=490,720,120; B=[(w('KAUM',400,250),K,a(1,0)+.05),(w('küsst',480,385,PF,200),R,a(1,1)),(w('DICH JEMAND,',620,500),K,a(1,2))]
def liebe(c,t,vorn=True):
    raum(c,SAND); satz(c,t,B); ue.uhr(c,UX,UY,UR,-60,0); vorn and schatz(c,t)
    for k in range(3):
        d=t-a(1,1)-.2-.18*k
        if d>0: z=.10*aus(d/.4); ding(c,'herz',545+(-60,70,10)[k]+14*math.sin(d*3+k),1130-150*d,z*2.2,8*math.sin(d*3+k),1-seg(d,.9,1.5))
    if vorn: du(c,t)
# ---------- 3 Freitag, leerer Stuhl ----------
C=[(w('SIND',300,250),K,a(1,4)),(w('wir',330,410,PF,280),R,a(1,5),1),(w('DIR',230,540),K,a(1,6)),(w('scheißegal.',780,690,PF),R,a(1,7),1)]
def stuhl(c): ding(c,'stuhl',500,1330,1.42)
def freitag(c,t,mit=True):
    raum(c,P); g=ein((t-V0)/.5)*620
    for n,s in (('ben2',-1),('tim2',1)): c.save(); c.translate(s*g,0); pers(c,n,t); c.restore()
    satz(c,t,C,V0); mit and stuhl(c)
# ---------- 4 Chat ----------
TX,TY,TH=490,900,1420; TS=TH/H; BL=sk.Rect.MakeLTRB(250,1010,990,1330); ANT=wort('Wir',170,300,1105,0,PF),wort('schauen mal.',92,300,1238,0); FR=wort('Kommst du',92,140,610,0),wort('am Freitag?',92,140,730,0); BEN=wort('Ben',76,260,240,0)
def antwort(c): [c.drawPath(r.path,pt(HELL)) for r in ANT]
def chat(c,t,blase=True):
    c.clear(P); c.drawRect(sk.Rect.MakeWH(W,330),pt(HELL)); c.drawLine(0,330,W,330,pt(SAND,6)); c.drawCircle(170,240,56,pt(G)); c.drawPath(BEN.path,pt(K))
    def bl(x0,y0,x1,y1,f,d,li):
        if d<=0: return False
        z=aus(d/.26)*(1+.04*feder(d,26,9)); x=x0 if li else x1; c.save(); c.translate(x,y1); c.scale(z,z); c.translate(-x,-y1); p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(x0,y0,x1,y1),66,66); c.drawPath(p,pt(f)); return True
    if bl(90,500,760,840,HELL,t-E['verwandlung']+.22,True): [c.drawPath(r.path,pt(K)) for r in FR]; c.restore()
    if blase and bl(*BL,R,t-a(2,0)-.1,False): antwort(c); c.restore()
def tel(c,t,blase=True): ue.telefon(c,TX,TY,TH,0,lambda k:chat(k,t,blase))
def zubild(c,f): c.save(); c.translate(TX,TY); c.scale(TS,TS); c.translate(-W/2,-H/2); f(c); c.restore()
_p=lambda x,y:(TX+(x-W/2)*TS,TY+(y-H/2)*TS); BR=sk.Rect.MakeLTRB(*_p(BL.left(),BL.top()),*_p(BL.right(),BL.bottom()))
# ---------- 5 gefragt ----------
F=[(w('ICH HAB',420,270),P,a(2,3)),(w('dich',520,450,PF,330),HELL,a(2,5)+.05,1),(w('GEFRAGT',620,660),P,a(2,6))]; F2=[(w('NICHT',520,330),P,a(2,7)+.02),(w('euch',560,550,PF,330),HELL,a(2,8)+.05,1)]
def gefragt(c,t): raum(c,R); o=ein((t-T['strich'])/.45); c.save(); c.translate(0,900*o); pers(c,'frag',t); c.restore(); satz(c,t,F,a(2,7)-.14); satz(c,t,F2,T['strich'])
# ---------- 6 Sofa ----------
def _rr(c,l,o,r,u,q,f): z=sk.Rect.MakeLTRB(l,o,r,u); c.drawRoundRect(z,q,q,pt(f)); c.drawRoundRect(z,q,q,pt(K,12))
def paar(c,t): _rr(c,60,1290,920,1990,90,G); pers(c,'paar2',t); pers(c,'paar1',t); [_rr(c,l,1560,l+170,2000,70,0xFFA79F92) for l in (-10,820)]
S1=[(w('ICH HAB GRAD',700,290),K,a(3,1)),(w('Stress.',660,470,PF,300),R,a(3,3)+.05,1)]; S0=[(w('KLAR.',420,330),K,a(3,4))]; S2=[(w('DREI STAFFELN',760,260),K,a(3,5)),(w('kuscheln',620,410,PF),R,a(3,7)),(w('IST SCHWERSTARBEIT',780,540),K,a(3,8))]
def tropfen(c,x,y,z): p=sk.Path(); p.moveTo(x,y-34*z); p.cubicTo(x+8*z,y-12*z,x+22*z,y+2*z,x+22*z,y+16*z); p.cubicTo(x+22*z,y+44*z,x-22*z,y+44*z,x-22*z,y+16*z); p.cubicTo(x-22*z,y+2*z,x-8*z,y-12*z,x,y-34*z); c.drawPath(p,pt(HELL)); c.drawPath(p,pt(K,6))
def stress(c,t):
    raum(c,P); paar(c,t); satz(c,t,S1,a(3,4)-.12); satz(c,t,S0,a(3,5)-.12); satz(c,t,S2,T['falten']); d=t-a(3,9)-.1
    if d>0: tropfen(c,205,1150+120*ein(d/1.1),aus(d/.3))
# ---------- 7 Folgen ----------
ZIEL=(655,885,790,6); KL=wort('Halt deine',74,540,470),wort('Fresse',150,540,580,f=PF); NAME=passt('@haltdeinefresse.psyche',820,540,860); FO,GF=wort('Folgen',130,540,1135),wort('Gefolgt',120,480,1135); TIPP=a(4,1)+.25
def profil(c,t):
    c.clear(P); c.drawCircle(540,520,230,pt(K)); [c.drawPath(r.path,pt(f)) for r,f in zip(KL,(HELL,0xFFE4574B))]; c.drawPath(NAME.path,pt(K)); d=t-TIPP; z=1-.07*math.exp(-max(0,d)*9)*(d>-.03)
    with um(c,540,1135,z):
        r=sk.Rect.MakeLTRB(170,1020,910,1250); q=pt(R) if d<0 else pt(0xFFE6DECF); c.drawRoundRect(r,70,70,q)
        if d<0: c.drawPath(FO.path,pt(HELL))
        else: c.drawRoundRect(r,70,70,pt(K,9)); c.drawPath(GF.path,pt(K)); u=aus(d/.3); p=sk.Path(); p.moveTo(745,1135); p.lineTo(780,1172); p.lineTo(845,1092); m=sk.PathMeasure(p,False); s=sk.Path(); m.getSegment(0,m.getLength()*u,s,True); c.drawPath(s,pt(R,20))
    if -.25<d<.45: f=pt(K); f.setAlphaf(.22*(1-seg(d,.05,.45))); c.drawCircle(600,1160,70+(130*aus(d/.4) if d>0 else 0),f)
    for i in range(6): x,y=205+(i%3)*335,1540+(i//3)*330; c.drawRoundRect(sk.Rect.MakeXYWH(x-150,y-140,300,300),18,18,pt((SAND,0xFFCFC6B5,SAND,0xFFCFC6B5,SAND,0xFFCFC6B5)[i]))
FT=[(w('FOLG MIR',600,220),K,a(4,0)+.1),(w('wenn du die',360,330,PF,120),K,a(4,2)),(w('Wahrheit',560,430,PF,150),R,a(4,5))]
def folg(c,t,handy=True):
    raum(c,SAND); pers(c,'folg',t); satz(c,t,FT,T['hinein']); handy and ue.telefon(c,*ZIEL,lambda k:profil(k,t))
# ---------- 8 fünf enge Leute ----------
KR=135; KP=[('cousine',195,745),('tante',490,745),('opa',785,745),('ben',342,1050),('tim',638,1050)]; LEER=[(342,1050),(638,1050)]
E1=[(w('SINGLES',560,250),K,a(5,0)),(w('fünf',400,430,PF,260),R,a(5,4),1)]; E2=[(w('VERGEBENE',700,250),K,a(5,7)),(w('drei',360,430,PF,260),R,a(5,9),1)]; E3=[(w('ZWEI',430,250),K,a(6,0)),(w('fehlen',560,430,PF,260),R,a(6,1),1)]
KLEIN=w('Durchschnitt, Freunde und Familie, Dunbar, 540 Befragte',760,1500)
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
        s=E['hinein']-.35+.09*i; d=t-s; z=aus(d/.3)*(1+.05*feder(d,24,8)) if d>0 else 0; y+=5*math.sin(t*2.1+i)
        if i<3: portrait(c,n,x,y,z,0,al,t+i*.4)
        else:
            k=(t-v-.08*(i-3))/.42
            if k<1: portrait(c,n,x,y,z,330*ein(k),1,t+i*.4)
            if k>.55: leerkreis(c,x,y-5*math.sin(t*2.1+i),(1+.07*feder(t-a(6,1),20,5)),t)
    d=t-a(5,11)+.05
    if d>0:
        z=aus(d/.3)*(1+.06*feder(d,24,8)); portrait(c,'schatz',490,1330,z*.92,0,al,t,R)
        if al>.9: ding(c,'herz',600,1235,.2*z)
    satz(c,t,E1,a(5,7)-.17); satz(c,t,E2,a(6,0)-.17); satz(c,t,E3,T['kreise']); g=pt(0xFF6B6156); g.setAlphaf(sanft((t-a(5,2))/.3)*al); c.drawPath(KLEIN.path,g)
# ---------- 9 nämlich wir ----------
H1=[(w('NÄMLICH',600,270),K,a(6,2)),(w('wir',480,480,PF,340),R,a(6,3)+.08,1)]; H2=[(w('ABER KAUM IST',760,290),K,a(7,1)),(w('Schluss',700,480,PF,300),R,a(7,3)+.08,1)]
def wir(c,t): raum(c,SAND); pers(c,'tim3',t); pers(c,'ben3',t); satz(c,t,H1,a(7,0)-.05); satz(c,t,H2)
# ---------- 10 nachts ----------
N=[(w('NACHTS',560,270),P,a(7,6)),(w('acht Minuten',760,430,PF),0xFFE4574B,a(7,7))]; N2=[(w('WEHE,',460,270),P,a(7,10)),(w('keiner antwortet.',780,430,PF),0xFFE4574B,a(7,11))]; BY=750; rg=random.Random(5); BA=[(285+i*36,rg.uniform(28,100)) for i in range(16)]
def zeitwort(m): m=int(m); return wort(f'{m//60}:{m%60:02d}',62,850,872,1)
def ausschlaege(t): d=t-a(7,5); return [(x,BY,max(9,h*aus((d-.05*i)/.3)*(.78+.22*math.sin(t*11+i*1.7))),18) for i,(x,h) in enumerate(BA)]
def nacht(c,t):
    raum(c,NACHT); ue.uhr(c,815,1190,105,90,0); pers(c,'nacht',t); d=t-a(7,4)+.1
    if d>0:
        z=aus(d/.3)*(1+.04*feder(d,24,8)); c.save(); c.translate(380,1010); c.scale(z,z); c.translate(-380,-1010); p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(90,600,890,925),70,70); q=sk.Path(); q.moveTo(330,900); q.lineTo(375,1010); q.lineTo(450,900); q.close(); c.drawPath(sk.Op(p,q,sk.kUnion_PathOp),pt(HELL))
        m=sk.Path(); m.moveTo(160,BY-48); m.lineTo(160,BY+48); m.lineTo(236,BY); m.close(); c.drawPath(m,pt(K)); c.drawPath(m,pt(K,12)); c.drawPath(zeitwort(480*sanft(seg(t,a(7,7)-.1,e(7,9)-.1))).path,pt(K))
        for x,y,h,b in ausschlaege(t): c.drawRoundRect(sk.Rect.MakeLTRB(x-b/2,y-h,x+b/2,y+h),9,9,pt(R))
        c.restore()
    satz(c,t,N,a(7,10)-.14); satz(c,t,N2,T['ausschlag']-.05)
# ---------- 11 Doppelmoral ----------
M1=[(w('DAS IST',420,250),P,a(8,0)),(w('Doppelmoral',780,420,PF),HELL,a(8,2)+.1,1)]
KA=[('WIR FÜR DICH','8 Minuten',760,K),('DU FÜR UNS','0 Minuten',1130,R)]; KA=[(wort(x,64,490,y-95),passt(z,620,490,y+45,f=PF,mx=170),y,f) for x,z,y,f in KA]
def doppel(c,t):
    c.clear(R); o=ein((t-T['pullover']+.2)/.24); satz(c,t,M1,T['pullover']-.2)
    for i,(l,z,y,f) in enumerate(KA):
        d=t-a(8,2)-.28-.24*i; q=aus(d/.32)
        if d<=0 or o>=1: continue
        c.save(); c.translate((-1 if i==0 else 1)*(1000*(1-q)+1100*o),0); r=sk.Rect.MakeLTRB(110,y-160,870,y+155); p=sk.Path(); p.addRoundRect(r,40,40); c.drawPath(p,pt(HELL)); c.drawPath(p,pt(K,12)); c.drawPath(l.path,pt(K)); c.drawPath(z.path,pt(f)); c.restore()
def nurrot(c): c.clear(R)
# ---------- 12 Warum ----------
Q1=[(w('WARUM',620,280),K,a(9,0)+.05),(w('tust du das?',760,450,PF),R,a(9,1)+.05)]
def warum(c,t,text=True): raum(c,P); pers(c,'warum',t); text and satz(c,t,Q1,T['balken']-.05)
KORD=[sk.Rect.MakeLTRB(*q) for q in ((441,1548,455,1640),(525,1548,539,1640))]
# ---------- 13 Pause ----------
BK=[sk.Rect.MakeLTRB(260,700,460,1440),sk.Rect.MakeLTRB(520,700,720,1440)]; MI=(360,620)
O1=[(w('WIR SIND NUR DEIN',700,250),P,a(10,1)),(w('Pausenprogramm.',800,420,PF),HELL,a(10,4)+.05,1)]
def innen(c,i,q,t): c.save(); raum(c,P); c.translate((MI[i]-(270,720)[i])*(1-q),-70*(1-q)); pers(c,('ben4','tim4')[i],t); c.restore()
def herz(c,x,y,z,dr=0):
    if z<=0: return
    c.save(); c.translate(x,y); c.rotate(dr); c.scale(z,z); p=sk.Path(); p.moveTo(0,70); p.cubicTo(-130,-20,-75,-110,0,-45); p.cubicTo(75,-110,130,-20,0,70); p.close(); c.drawPath(p,pt(HELL)); c.drawPath(p,pt(K,11)); c.restore()
def pause(c,t,offen=False):
    c.clear(R); d=t-a(10,7); o=T['tueren']
    for i,x in enumerate((135,845)): herz(c,x+(-1,1)[i]*400*ein((t-o)/.3),1070+7*math.sin(t*3+i),aus((d-.12*i)/.3)*1.12*(1+.05*math.sin(t*5+i)),(-8,8)[i])
    if not offen:
        for i,r in enumerate(BK): p=sk.Path(); p.addRoundRect(r,44,44); c.save(); c.clipPath(p,doAntiAlias=True); innen(c,i,0,t); c.restore(); c.drawPath(p,pt(K,14))
    satz(c,t,O1,o-.05)
# ---------- 14 Notdienst ----------
U1=[(w('FREUNDE',600,240),K,a(11,2)),(w('oder',230,365,PF),K,a(11,3)),(w('NOTDIENST?',760,510),R,a(11,5)+.08,1)]; SI=a(11,5)+.12; KOPF=((270,1166),(720,1166))
def sirene(c,x,y,t):
    y=y-900*(1-ein(seg(t,SI-.3,SI))) if t<SI else y+16*feder(t-SI,34,10); q=sk.Path(); q.moveTo(x-52,y); q.lineTo(x-52,y-52); q.arcTo(sk.Rect.MakeLTRB(x-52,y-112,x+52,y-8),180,180,False); q.lineTo(x+52,y); q.close(); c.drawPath(q,pt(R)); c.drawPath(q,pt(K,11)); v=math.sin(t*9); c.drawOval(sk.Rect.MakeXYWH(x-14+24*v-9,y-78,26,40),pt(HELL)); _rr(c,x-74,y-6,x+74,y+26,12,0xFF8E877C)
def strahl(c,x,y,t):
    d=t-SI
    if d<=0: return
    for s in (0,math.pi):
        w_=t*4.2+s; p=sk.Path(); p.moveTo(x,y); [p.lineTo(x+2400*math.cos(w_+k),y+2400*math.sin(w_+k)) for k in (-.2,-.1,0,.1,.2)]; p.close(); g=pt(R); g.setAlphaf(.17*seg(d,0,.2)); c.drawPath(p,g)
def notdienst(c,t):
    raum(c,P); [strahl(c,x,y-60,t+.35*i) for i,(x,y) in enumerate(KOPF)]; g=6*feder(t-SI,34,10); c.save(); c.translate(0,g); pers(c,'ben4',t); pers(c,'tim4',t); c.restore(); t>SI-.3 and [sirene(c,x,y+(0,-8)[i],t) for i,(x,y) in enumerate(KOPF)]; satz(c,t,U1,L0)
# ---------- 15 wieder Kneipe ----------
X1=[(w('VERGEBEN UND',720,250),K,a(12,0)),(w('trotzdem',620,400,PF),R,a(12,2)),(w('NOCH DA?',480,530),K,a(12,3))]; X2=[(w('FÜR DICH WÜRDEN',760,250),K,a(12,5)),(w('wir',330,420,PF,280),R,a(12,8),1),(w('STERBEN.',560,560),K,a(12,9))]; X3=[(w('DAS NÄCHSTE MAL',760,270),K,a(13,3)),(w('sagst',480,430,PF,240),R,a(13,6))]
def ende(c,t):
    raum(c,P); ue.lampe(c,LX,LY); pers(c,'tim5',t); pers(c,'ben5',t); o=ein((t-s13-.05)/.5)
    if o<1: c.save(); c.translate(0,800*o); pers(c,'schatz5',t); c.restore()
    theke(c); satz(c,t,X1,a(12,5)-.15); satz(c,t,X2,s13-.05); satz(c,t,X3,GES-.2); pers(c,'du5',t)
_v={}
def V_(n,f):
    if n not in _v: _v[n]=f()
    return _v[n]
def alles(c,t):
    t=min(max(t,0),GES)
    for n in T:
        if t<T[n]: break
        if t<E[n]:
            u=(t-T[n])/D[n]; A_=lambda f:ebene(f,'a'); N_=lambda f:ebene(f,'n')
            if n=='kulisse': return ue.kulisse(c,u,A_(lambda k:kneipe(k,t)),N_(lambda k:liebe(k,t,False)),ebene(lambda k:(schatz(k,t),du(k,t)),'d'))
            if n=='zeiger': return ue.zeiger(c,u,A_(lambda k:liebe(k,t)),N_(lambda k:freitag(k,t)),UX,UY,UR)
            if n=='verwandlung': return V_(n,lambda:ue.verwandlung(stuhl,lambda k:tel(k,0)))(c,u,A_(lambda k:freitag(k,t,False)),lambda k:raum(k,SAND)) or (u>.66 and None)
            if n=='blase': return ue.blase(c,u,lambda k:(raum(k,SAND),tel(k,t,u<.02)),N_(lambda k:gefragt(k,t)),BR,66*TS,lambda k:zubild(k,antwort))
            if n=='strich': return V_(n,lambda:ue.strich(lambda k:paar(k,E[n])))(c,u,A_(lambda k:gefragt(k,t)),N_(lambda k:stress(k,t)))
            if n=='falten': return ue.falten(c,u,A_(lambda k:stress(k,t)),N_(lambda k:folg(k,t,False)),ZIEL,lambda k:ue.telefon_flach(k,lambda q:profil(q,t)))
            if n=='hinein': return ue.hinein(c,u,lambda k:folg(k,t,False),lambda k:enge(k,t),ZIEL,lambda k:profil(k,t))
            if n=='kreise': return ue.kreise(c,u,A_(lambda k:enge(k,t)),N_(lambda k:wir(k,t)),LEER,KR)
            if n=='riss': return ue.riss(c,u,A_(lambda k:wir(k,t)),N_(lambda k:nacht(k,t)))
            if n=='ausschlag': return ue.ausschlag(c,u,A_(lambda k:nacht(k,t)),N_(lambda k:doppel(k,t)),ausschlaege(t))
            if n=='pullover': return ue.pullover(c,u,nurrot,lambda k:warum(k,t,False),490,1790) or satz(c,t,Q1,T['balken']-.05)
            if n=='balken': return ue.balken(c,u,lambda k:warum(k,t),N_(lambda k:pause(k,t)),KORD,BK)
            if n=='tueren': return ue.tueren(c,u,lambda k:pause(k,t,True),lambda k,i,q:innen(k,i,q,t),BK) or satz(c,t,U1)
            if n=='lichtkegel': return ue.lichtkegel(c,u,A_(lambda k:notdienst(k,t)),N_(lambda k:ende(k,t)),LX,LY)
    S=(('kulisse',lambda:(kneipe(c,t),du(c,t))),('zeiger',lambda:liebe(c,t)),('verwandlung',lambda:freitag(c,t)),('blase',lambda:(raum(c,SAND),tel(c,t))),('strich',lambda:gefragt(c,t)),('falten',lambda:stress(c,t)),('hinein',lambda:folg(c,t)),('kreise',lambda:enge(c,t)),('riss',lambda:wir(c,t)),('ausschlag',lambda:nacht(c,t)),('pullover',lambda:doppel(c,t)),('balken',lambda:warum(c,t)),('tueren',lambda:pause(c,t)),('lichtkegel',lambda:notdienst(c,t)))
    for n,f in S:
        if t<T[n]: return f()
    ende(c,t)
proben=lambda t:20 if any(T[n]-.01<t<E[n]+.01 for n in T) else 6
if __name__=='__main__':
    q=sys.argv
    if q[1]=='film': film(alles,q[4],int(q[2]),int(q[3]),proben)
    elif q[1]=='bogen': bogen(alles,[float(z) for z in q[3:]],q[2])
    elif q[1]=='personen': json.dump({'x_'+n:v for n,v in P_.items()},open(q[2],'w'),ensure_ascii=False); print(*('x_'+n for n in P_),round(sum(v['dauer'] for v in P_.values()),1))
    elif q[1]=='zeiten': print(GES); [print(f'{n:12s} {T[n]:6.2f} bis {E[n]:6.2f}') for n in T]
    else: print(GES)
