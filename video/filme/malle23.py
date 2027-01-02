"""#23 "Wer hier Gast ist, soll sich benehmen." (Malle), 02.01.2027. Alle Zeiten kommen aus timeline.json, a(zeile, wort) = Beginn, e(zeile, wort) = Ende.
Leitmotiv: derselbe Typ, dieselbe Pose, derselbe Stempel, zweimal. Gold ist nur, was er getrunken hat. Rot trägt nur "du".
Aufruf: dauer | personen ZIEL.json | film VON BIS ZIEL | bogen ZIEL ZEIT ... | zeiten"""
import sys,json,os
from pathlib import Path
V=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(V/'baukasten')); sys.path.insert(0,str(V/'filme'))
EP=Path(os.environ.pop('EP',V/'public/ep-malle'))
from ci import *; import uebergaenge as ue, schriftbewegung as mo, zeug as zg, urlaub as ur
import geld22 as g
from geld22 import w,satz,ui,rund,avatar,blase,tauch,WS,UT,UG,UL,HR
from zeug import platz,form
TL=json.load(open(EP/'timeline.json')); GES=round(TL['duration']*60)/60; Z={}
for q in TL['words']: Z.setdefault(q['line'],[]).append((max(0,q['start']),q['end']))
a=lambda l,i:Z[l][i][0]; e=lambda l,i:Z[l][i][1]
D=dict(tuer=.72,kulisse=.92,profil=.70,kopf=.66,buch=.74,kotze=1.22,blatt=.58,riss=.60,eimer=.66,spuelung=.84,loop=.54)
T=dict(tuer=a(1,0)-.40,kulisse=a(2,0)-.40,profil=max(a(3,0)-.46,e(2,9)-.04),kopf=max(a(4,0)-.42,e(3,6)-.08),buch=max(a(5,0)-.44,e(4,13)-.02),kotze=a(6,0)-.42,blatt=max(a(6,7)-.34,e(6,6)-.06),riss=max(a(6,15)-.40,e(6,14)-.12),eimer=max(a(7,0)-.46,e(6,19)-.02),spuelung=max(a(8,0)-.48,e(7,6)-.02),loop=GES-.54)
E={k:v+D[k] for k,v in T.items()}; KOTZ=0xFFC2A54A; NA_=ur.NACHT
# ---------- Personen ----------
P_={}; S0=1.755
def fig(n,wer,von,bis,s=S0,**k):
    d=dict(wer=wer,x=490,y=1910,s=s,ab=round(von,3),dauer=round(bis-von+.1,3),rolle={q:v for q,v in k.items() if q not in('links','rechts','sl','sr','dl','dr')}); d.update({q:k[q] for q in k if q not in d['rolle']}); P_[n]=d
def kp(c,n,t,x,y,s,lang=True):
    """Person so setzen, dass die Kopfmitte bei x, y liegt. lang: Körper läuft unter der Schnittkante weiter"""
    d=P_[n]; z=s/d['s']; c.save(); c.translate(x,y); c.scale(z,z); c.translate(-490,-(1910-372*d['s']))
    person(c,'m_'+n,t-d['ab'])
    if lang: c.save(); c.clipRect(sk.Rect.MakeLTRB(-9,1902,W+9,1902+1500)); c.translate(0,1901); c.scale(1,500); c.translate(0,-1901); person(c,'m_'+n,t-d['ab']); c.restore()
    c.restore()
A1=[{'t':-9,'a':'schildHoch'},{'t':.05,'a':'schildHoch','dx':46,'dy':10,'d':.34},{'t':.48,'a':'schildHoch','dx':6,'dy':-10,'d':.3},{'t':a(0,6)-.1,'a':'schildHoch','dx':56,'dy':6,'d':.3},{'t':a(0,10)-.12,'a':'schildHoch','dx':30,'dy':-16,'d':.34},{'t':a(0,10)+.3,'a':'schildHoch','d':.4}]
fig('du0','du',0,T['tuer']+.5,k=1,miene=[[-9,'ernst'],[a(0,4)-.08,'empoert',.18],[a(0,10)+.2,'ernst',.3]],r=A1,x=[[-9,.45]],roll=[[-9,0],[a(0,6)-.1,4,.3],[a(0,10)+.2,0,.3]])
fig('gast0','tim',0,T['tuer']+.5,k=2,miene=[[-9,'ruhig'],[.08,'ertappt',.2],[a(0,10),'sorge',.3]],x=[[-9,-.5]],roll=[[-9,0],[.05,6,.35],[a(0,8),0,.5]])
AB=a(1,10)
fig('tuer','du',T['tuer'],E['kulisse'],s=1.2,miene=[[-9,'ertappt'],[a(1,3)-.05,'empoert',.25]],x=[[-9,.5]],y=[[-9,.5]])
DU=a(2,8)-.10; KL=a(2,9)+.10
fig('exp','duMalle',DU-.1,E['profil']+.05,miene=[[-9,'grinst'],[KL+.02,'ertappt',.16]],r=[{'t':-9,'a':'prost','dx':26}],rechts='bier',sr=.62,roll=[[-9,0],[KL,-5,.2],[KL+.3,0,.5]])
WO=T['kopf']
fig('kopf','du',WO-.1,a(4,5)-.1,miene=[[-9,'ruhig'],[a(4,0)+.12,'grinst',.3],[a(4,3),'denkt',.3]],y=[[-9,0],[a(4,3),-.5,.4]])
KA=a(4,5)-.24
fig('misst','du',a(4,5)-.1,E['buch'],miene=[[-9,'denkt'],[a(4,6)-.05,'grinst',.25],[a(4,10)-.12,'empoert',.22]],x=[[-9,0],[a(4,5)-.05,-.8,.4],[a(4,10)-.2,.8,.4]],y=[[-9,-.5]])
AUF=a(5,4)-.24; OFF=AUF+.34
fig('liest','du',E['buch']-.05,E['kotze'],s=1.45,miene=[[-9,'empoert'],[AUF+.1,'stolz',.3],[a(5,8)-.05,'lacht',.2]],y=[[-9,.25]],
    l=[{'t':-9,'a':'ruhe','dx':52,'dy':-4},{'t':OFF,'a':'ruhe','dx':184,'dy':-4,'d':.42}],r=[{'t':-9,'a':'ruhe','dx':52,'dy':-4},{'t':OFF,'a':'ruhe','dx':184,'dy':-4,'d':.42}])
WI=a(6,0)+.66; SP=a(6,5)-.14 # SP: er macht den Mund auf
AW=[{'t':-9,'a':'glas','dx':10},{'t':WI,'a':'glas','dx':-36,'d':.24},{'t':WI+.24,'a':'glas','dx':60,'d':.26},{'t':WI+.50,'a':'glas','dx':-30,'d':.26},{'t':WI+.78,'a':'glas','dx':20,'d':.4}]
MS=.80; FS=.82
fig('putz','putz',T['kotze'],E['eimer'],s=1.2,miene=[[-9,'muede'],[a(6,5)+.1,'genervt',.3]],l=AW,links='mopp',sl=MS,dl=[0,0,19],r=[{'t':-9,'a':'haengt','dx':-2,'dy':-118}],x=[[-9,-.5]],y=[[-9,.6]])
fig('putz0','putz',T['kotze'],E['kotze'],s=1.2,miene=[[-9,'muede'],[a(6,5)+.1,'genervt',.3]],l=AW,r=[{'t':-9,'a':'haengt','dx':-2,'dy':-118}],x=[[-9,-.5]],y=[[-9,.6]])
fig('sitz','duMalle',T['kotze'],E['eimer'],s=1.5,miene=[[-9,'zu'],[SP,'grinst',.16],[T['riss'],'grinst',.1],[a(6,17)-.04,'ertappt',.14]],roll=[[-9,13],[SP,-4,.24],[T['riss'],3,.2],[a(6,17)-.04,-4,.2]],y=[[-9,.7],[SP,-.2,.2]],x=[[-9,.2],[SP,.5,.25],[a(6,17)-.04,.1,.2]])
fig('brav','tim',T['blatt']-.05,E['riss'],k=2,miene=[[-9,'ruhig'],[a(6,14)-.1,'stolz',.3]],y=[[-9,.1]])
fig('gate','leon',T['spuelung']-.1,GES,miene=[[-9,'lacht']],r=[{'t':-9,'a':'prost','dx':26}],rechts='bier',sr=.62,roll=[[-9,7]])
# ---------- 1 Hausregeln ----------
DX,GX,KY=240,600,738
def kam(c,q,f):
    """q 1: nah an den beiden, q 0: das ganze Haus"""
    c.save(); c.translate(mix(420,540,q),mix(760,1290,q)); z=ue._loglin(1,1.82,q); c.scale(z,z); c.translate(-420,-760); f(c); c.restore()
A=[(w('HALT DEINE',640,205),K,-.16),(w('Fresse',600,375,PF,300),R,a(0,2),1)]
BL1=sk.Rect.MakeLTRB(80,520,905,842); Q1=[(wort('Wer hier Gast ist,',96,492,612),K,a(0,4)),(wort('soll sich',88,262,740),K,a(0,8)),(wort('benehmen.',88,664,740),R,a(0,10))]
def armort(ks,t):
    """Hand 'schildHoch' rechts in Figurmaßen, gleiche Rechnung wie armBei in Figuren2D.tsx"""
    z=lambda k:(150+k.get('dx',0),-452+k.get('dy',0)); h=z(ks[0])
    for k in ks[1:]:
        if t<=k['t']: break
        n=z(k); u=weich((t-k['t'])/k.get('d',.9)); dx,dy=n[0]-h[0],n[1]-h[1]; l=math.hypot(dx,dy) or 1; h=(mix(h[0],n[0],u)+abs(dy)/l*.12*min(l,420)*math.sin(math.pi*u),mix(h[1],n[1],u))
    return h
def regeln(c,x,y,s=1.,dr=0.,sy=1.,nass=0.):
    """Zettel mit den Hausregeln, Oberkante Mitte im Ursprung, 170 x 215"""
    c.save(); c.translate(x,y); c.rotate(dr); c.scale(s,s*sy); r=sk.Rect.MakeLTRB(-85,-12,85,203); c.drawRect(r,pt(misch(HELL,ur.GOLD,nass*.7))); c.drawRect(r,pt(K,6)); c.drawPath(passt('REGELN',118,0,26).path,pt(R)); c.drawPath(passt('für Gäste',104,0,60,f=PF).path,pt(K))
    for i in range(3): c.drawPath(wort(f'{i+1}.',18,-64,98+i*34,0).path,pt(K)); c.drawPath(wort('Benimm dich',18,-42,98+i*34,0).path,pt(K))
    c.restore()
def gastvorn(c,t): kp(c,'gast0',t,GX,KY,.9)
def dusteht(c,t): kp(c,'du0',t,DX,KY,.9)
def zettelhand(t): h=armort(A1,t); return DX+.9*h[0],KY+.9*372+.9*h[1]
ZB=(330,1586)
def eins(c,t):
    def welt(c):
        ur.haus(c,0,lambda c:None); gastvorn(c,t); x,y=zettelhand(t); dusteht(c,t); regeln(c,x+10,y+30,1,-3+3*math.sin(t*5)*math.exp(-max(0,t-.4)))
    kam(c,1,welt); satz(c,t,A,T['tuer']); blase(c,BL1,t-a(0,4)+.12,(250,985),Q1,t=t,weg=T['tuer'])
# ---------- 2 Vor deiner Haustür ----------
FIG=(652,1612,.90); B1=[(w('PINKELT DIR EIN',760,170),K,a(1,0)),(w('Ausländer',760,345,PF,230),K,a(1,3)+.02,1)]; B2=[(w('VOR DIE',420,160),K,a(1,4)),(w('Haustür,',680,330,PF,230),K,a(1,6)+.02,1)]; B3=[(w('WILLST DU IHN',760,250),K,a(1,7))]
def kopfinfenster(c,t): kp(c,'tuer',t,282,868+40*(1-aus(seg(t,T['tuer']+.3,T['tuer']+.62))),1.02)
STA=a(1,0)-.06
def nass(c,t,x0=300,y0=1590,b=150): ur.pfuetze(c,x0,y0,b*aus(seg(t,STA+.24,STA+2.6)))
def boden2(c,t,pf=True): ur.matte(c); regeln(c,ZB[0],ZB[1]-60,1.0,-12,.42,seg(t,STA+.3,STA+1.2)); pf and nass(c,t)
def stempelt(c,t,t0,txt,x,y,b,dr,s=1.25,seite=1):
    """Der Stempel kommt von der Seite, damit er nie über Schrift läuft, kracht aufs Bild und gibt den Abdruck frei"""
    d=t-t0
    if d>=0:
        with platz(c,x,y,1+.035*feder(d,44,13),dr): ur.abdruck(c,txt,b)
    if -.24<d<.30: f=weich(seg(d,-.24,0)); o=ein(seg(d,.06,.30)); k_=(1-f)+o; platz_=platz(c,x+seite*1500*k_,y+66-90*math.sin(math.pi*f)-120*o,s,dr+seite*14*k_); platz_.__enter__(); ur.stempel(c); platz_.__exit__()
def mann(c,t,art,x,y,s,hut=0.,k=0.):
    with platz(c,x,y,s): ur.rueck(c,art,hut,k)
def zwei(c,t,mit=True):
    ur.haus(c,1,fenster=lambda c:kopfinfenster(c,t)); boden2(c,t,mit)
    if mit: x,y,s=FIG; ur.strahl(c,t,x-58*s,y-440*s,318,1584,150,17,seg(t,STA,STA+.3)); mann(c,t,ur.GR_,x,y,s,0,3*math.sin(t*1.7))
def zweitext(c,t): satz(c,t,B1,a(1,4)-.16); satz(c,t,B2,a(1,7)-.16); satz(c,t,B3,AB-.20) # ABSCHIEBEN steht danach an derselben Stelle
def zweistempel(c,t): stempelt(c,t,AB+.02,'ABSCHIEBEN',490,372,860,-5)
# ---------- 3 Auf Malle ----------
FM=(566,1655,.72); MD=a(2,1); C1=[(w('MACHST DU DAS',760,150),P,a(2,0)),(w('auf Malle,',700,310,PF,230),HELL,a(2,4)-.04,1)]; C2=[(w('HEISST’S',560,240),P,a(2,5))]; C3=[(w('DU',230,165),P,a(2,8)),(w('Export',560,330,PF,250),HELL,a(2,9),1),(w('schaden.',620,520,PF,250),HR,a(2,9)+.24,1)]
def typ(c,t,q=1.):
    """Derselbe Mann bleibt stehen, nur die Welt wechselt. Bei "du" wird er zu dir. q 0: Stelle vor der Haustür, 1: Stelle auf Malle"""
    x,y,s=(mix(i,j,q) for i,j in zip(FIG,FM)); tx,ty=mix(318,428,q),mix(1584,1606,q); ur.pfuetze(c,mix(300,420,q),mix(1590,1612,q),mix(150*aus(seg(t,STA+.24,STA+2.6)),118,q)); ur.strahl(c,t,x-58*s,y-440*s,tx,ty,mix(150,110,q),mix(17,14,q)); d=t-MD; k=3*math.sin(t*1.7); f=weich(seg(d,-.06,.26))
    if f<1: mann(c,t,ur.GR_,x,y,s,0,k)
    if f>0: c.save(); c.clipRect(sk.Rect.MakeLTRB(-99,-99+y-1400*s,W+99,y-1120*s+1180*s*f)); mann(c,t,ur.ROT_,x,y,s,1 if f>=1 else 0,k) if d>.34 else mann(c,t,ur.ROT_,x,y,s,0,k); c.restore()
    if f>0 and d<.40: 
        with platz(c,x,y,s): c.translate(0,-700*(1-ein(seg(d,0,.34)))-0); d>.0 and hutallein(c)
def hutallein(c):
    form(c,'M -66 -994 C -72 -1096 72 -1096 66 -994 Z',ur.STROH,11); form(c,'M -68 -1016 C -30 -1004 30 -1004 68 -1016 L 68 -986 L -68 -986 Z',RT,8); form(c,'M -136 -978 C -90 -1010 90 -1010 136 -978 C 146 -964 120 -954 96 -960 C 40 -972 -40 -972 -96 -960 C -120 -954 -146 -964 -136 -978 Z',ur.STROH,11)
KH=(566,1655-913*.72); ZM=S0/.72
def exp_(c,t,s):
    kp(c,'exp',t,0,0,s); c.save(); c.scale(s/S0,s/S0); c.drawPath(zg._svg('M 120 560 C 170 500 205 466 240 432 L 302 478 C 276 530 250 590 196 640 C 150 660 110 620 120 560 Z'),pt(R)); q=pt(K,11); q.setStrokeCap(sk.Paint.kRound_Cap); c.drawPath(zg._svg('M 302 478 C 282 540 252 600 196 636'),q); form(c,'M 228 440 L 250 418 L 314 466 L 296 496 Z',RT,9); c.restore()
def drei(c,t,kleber=True,text=True):
    v=weich(seg(t,DU-.08,DU+.42)); z=ue._loglin(1,ZM,v); hx,hy=mix(KH[0],490,v),mix(KH[1],1165,v); zb=ue._loglin(1,1.10,v); c.save(); c.translate(hx+72*v,hy-70*v); c.scale(zb,zb); c.translate(-KH[0],-KH[1]); ur.ballermann(c,t); c.restore(); c.save(); c.translate(hx,hy); c.scale(z,z); c.translate(-KH[0],-KH[1])
    sx=math.cos(math.pi*weich(seg(t,DU,DU+.30)))
    if sx>0: 
        if v<=0: typ(c,t)
        else: c.save(); c.translate(KH[0],0); c.scale(max(.02,sx),1); c.translate(-KH[0],0); typ(c,t); c.restore()
    c.restore()
    if sx<=0: c.save(); c.translate(hx,hy); c.scale(max(.02,-sx),1); exp_(c,t,.72*z); c.restore()
    if t<DU+.3: c.save(); c.translate(0,1300*ein(seg(t,DU-.06,DU+.26))); stempelt(c,t,a(2,7)+.02,'URLAUB',490,1215,640,-7,.95); c.restore()
    if kleber: klebt(c,t)
    if text: satz(c,t,C1,a(2,5)-.16); satz(c,t,C2,DU-.12); satz(c,t,C3,T['profil'])
AK=(440,1530,.80,-6); EM=(-205,-65,90)
def avabild(c,x,y,r,t=-1.):
    """Dein Profilbild: du mit Reißverschluss, auf Sand"""
    p=sk.Path(); p.addCircle(x,y,r); c.drawPath(p,pt(0xFFDCCFB9)); c.save(); c.clipPath(p,doAntiAlias=True); z=r/215; duzip(c,WO,x+6*z,y+7*z,1.294*z,0); c.restore(); c.drawPath(p,pt(K,max(3,12*min(1,z*1.6))))
def duzip(c,t,x,y,s,auf,n='kopf'):
    kp(c,n,t,x,y,s)
    if auf<1:
        c.save(); c.translate(x,y+58.5*s); f=seg(auf,.62,1); c.translate(0,900*f*f); c.rotate(40*f); c.scale(s*.94,s*.94); o=seg(auf,0,.62); xs=mix(41,-41,weich(o)); R_=lambda a_,b_: sk.Rect.MakeLTRB(a_,-10.5,b_,10.5)
        if o<1:  # noch geschlossen: links vom Schieber
            r=sk.Path(); r.addRoundRect(R_(-51,xs+4),10,10); c.drawPath(r,pt(K)); c.save(); c.clipPath(r)
            for i in range(9): X=-37+i*8.3; c.drawRoundRect(sk.Rect.MakeXYWH(X-2.2,-7+(2.2 if i%2 else -2.2),4.4,14),1.6,1.6,pt(P))
            c.restore()
        c.save(); c.translate(xs,0); c.rotate(-4); form(c,'M -9 -11.5 L 9 -11.5 L 11 8 Q 0 15 -11 8 Z',zg.GOLD,4.5); q=sk.Rect.MakeXYWH(-5,3,10,31); c.drawRoundRect(q,5,5,pt(zg.GOLD)); c.drawRoundRect(q,5,5,pt(K,4.5)); c.restore(); c.restore()
def klebt(c,t):
    d=t-KL
    if d<-.20: return
    f=aus(seg(d,-.20,.02)); z=mix(1.25,1,f)*(1+.05*feder(d,40,12)); x,y,s,dr=AK
    with platz(c,x-60*(1-f),y+900*(1-f),s*z,dr*f+22*(1-f)): ur.aufkleber(c); avabild(c,*EM)
# ---------- 4 Folgen ----------
PK=(430,800,215); NAME=g.NAME; FO,GF=g.FO,g.GF; TIPP=a(3,1)+.40
FT=[(w('FOLG MIR,',640,200),K,a(3,0)+.02),(w('wenn du die',380,305,PF,120),K,a(3,2)),(w('WAHRHEIT',480,410,IT,125),R,a(3,5)),(w('verträgst.',400,510,PF,125),K,a(3,6))]
def vier(c,t,av=True,tx=True,bg=SAND):
    bg is not None and c.clear(bg); av and avabild(c,*PK); c.drawPath(NAME.path,pt(K)); d=t-TIPP; z=1-.08*math.exp(-max(0,d)*9)*(d>-.03)
    with um(c,PK[0],1235,z):
        r=sk.Rect.MakeLTRB(150,1145,690,1325); c.drawRoundRect(r,60,60,pt(R) if d<0 else pt(0xFFF3EEE4)); c.drawRoundRect(r,60,60,pt(K,10))
        if d<0: c.drawPath(FO.path,pt(HELL))
        else: c.drawPath(GF.path,pt(K)); p=sk.Path(); p.moveTo(580,1235); p.lineTo(608,1266); p.lineTo(660,1202); m=sk.PathMeasure(p,False); s=sk.Path(); m.getSegment(0,m.getLength()*aus(d/.3),s,True); c.drawPath(s,pt(R,18))
    if -.25<d<.45: f=pt(K); f.setAlphaf(.22*(1-seg(d,.05,.45))); c.drawCircle(560,1262,60+(120*aus(d/.4) if d>0 else 0),f)
    for i in range(6):
        x,y=180+(i%3)*360,1620+(i//3)*340; r=sk.Rect.MakeXYWH(x-160,y-150,320,300); c.drawRoundRect(r,18,18,pt(P)); c.save(); c.clipRect(r)
        if i==0:
            with platz(c,x,y+20,.52): ur.krug(c)
        elif i==1:
            with platz(c,x,y+112,.42): ur.stempel(c)
        elif i==2:
            with platz(c,x-16,y+136,.42): ur.palme(c,0,0,600,0)
        elif i==3:
            with platz(c,x,y+120,.85): ur.eimer(c)
        elif i==4: g.geld(c,x,y,.36,-8)
        else:
            with platz(c,x,y+50,.5): zg.krone(c)
        c.restore(); c.drawRoundRect(r,18,18,pt(K,9))
    if tx: satz(c,t,FT,T['kopf']+.02); ue.folgpfeil(c,t,a(3,0)+.30,T['kopf'],start=(790,1500))
# ---------- 5 Dein Kopf misst doppelt ----------
H1=(490,1235,1.95); H2=(490,1530,1.50); ZIP=a(4,0)+.02
G1=[(w('Warum?',820,345,PF,330),R,a(4,0)+.03,1)]; G2=[(w('DEIN KOPF',640,175),K,a(4,1)),(w('MISST',380,310),K,a(4,3))]; DOP=w('doppelt',700,490,PF,240)
G3=[(w("BEI DIR WAR'S",660,130),K,a(4,5)),(w('der Alkohol,',740,285,PF,230),R,a(4,9)-.06,1)]; G4=[(w('BEIM AUSLÄNDER',740,130),K,a(4,10)),(w('die Kultur.',700,285,PF,230),K,a(4,13)-.04,1)]; GW=a(4,10)-.14
KB,KO_,KU=400,520,1020  # Kartenbreite, Oberkante, Unterkante
@functools.lru_cache(4)
def karte(k):
    o=sk.Surface(KB*2,(KU-KO_)*2); c=o.getCanvas(); c.scale(2,2)
    if k=='l': c.translate(200,250); c.scale(.62,.62); c.translate(-560,-1265); ur.ballermann(c,.3); ur.pfuetze(c,420,1612,118); mann(c,0,ur.ROT_,*FM,1)
    else: c.translate(200,250); c.scale(.46,.46); c.translate(-520,-1140); ur.haus(c,1); ur.matte(c); ur.pfuetze(c,300,1590,150); mann(c,0,ur.GR_,*FIG)
    return o.makeImageSnapshot()
def karte_(c,k,t,x,y,al=1.):
    """Karte mit linker oberer Ecke bei x, y und laufendem Strahl"""
    r=sk.Rect.MakeXYWH(x,y,KB,KU-KO_); c.save(); c.clipRect(r); c.drawImageRect(karte(k),r,g.LIN); c.translate(x+200,y+250)
    if k=='l': c.scale(.62,.62); c.translate(-560,-1265); X,Y,s=FM; ur.strahl(c,t,X-58*s,Y-440*s,428,1606,110,14); mann(c,0,ur.ROT_,*FM,1)
    else: c.scale(.46,.46); c.translate(-520,-1140); X,Y,s=FIG; ur.strahl(c,t,X-58*s,Y-440*s,318,1584,150,17); mann(c,0,ur.GR_,*FIG)
    c.restore(); c.drawRect(r,pt(K,12))
def stand(k,t):
    """Anzeige: Bei dir steigt die Schuld kurz und fällt beim Wort Alkohol auf 0, beim anderen läuft sie voll"""
    if k=='l': return .68*aus(seg(t,KA+.30,a(4,9)-.10))*(1-ein(seg(t,a(4,9)-.04,a(4,9)+.24)))
    return weich(seg(t,a(4,11)+.10,a(4,13)+.06))
def messer(c,x,t,k):
    v=stand(k,t); r=sk.Rect.MakeXYWH(x+6,KU+30,KB-12,92); p=sk.Path(); p.addRoundRect(r,46,46); c.drawPath(p,pt(HELL)); c.save(); c.clipPath(p,doAntiAlias=True); c.drawRect(sk.Rect.MakeXYWH(x+6,KU+30,(KB-12)*v,92),pt(R)); q=wort(f'Schuld {round(100*v)} %',50,x+KB/2,KU+78); c.drawPath(q.path,pt(K)); c.clipRect(sk.Rect.MakeXYWH(x+6,KU+30,(KB-12)*v,92)); c.drawPath(q.path,pt(HELL)); c.restore(); c.drawPath(p,pt(K,10))
def karten(c,t):
    """Erst deine Karte groß in der Mitte, dann rückt sie nach links und seine kommt dazu"""
    v=weich(seg(t,GW-.10,GW+.34)); t2=GW+.04
    for k,x,t0 in (('l',82,KA),('r',498,t2)):
        d=t-t0
        if d<=0: continue
        u=aus(d/.34); z=u*(1+.05*feder(d-.1,26,9))*(mix(1.16,1,v) if k=='l' else 1); X,Y=x+KB/2,(KO_+KU)/2; gx,gy=(mix(490,X,v),mix(790,Y,v)) if k=='l' else (X,Y); cx,cy=mix(490 if k=='l' else 1100,gx,u),mix(930 if k=='l' else 1250,gy,u); c.save(); c.translate(cx,cy); c.scale(max(.02,z),max(.02,z)); c.translate(-X,-Y); karte_(c,k,t,x,KO_); messer(c,x,t,k); c.restore()
def kopfort(t): u=weich(seg(t,KA-.05,KA+.45)); return tuple(mix(i,j,u) for i,j in zip(H1,H2))
def funf(c,t,person_=True):
    c.clear(SAND); x,y,s=kopfort(t)
    if person_: duzip(c,t,x,y,s,seg(t,ZIP,ZIP+.60)) if t<a(4,5)-.1 else kp(c,'misst',t,x,y,s)
    satz(c,t,G1,a(4,1)-.17); satz(c,t,G2,KA); d=t-a(4,4)
    if d>-.1 and t<KA+.13:
        o=seg(t,KA,KA+.13); v=aus(seg(d,.10,.36)); c.save(); o>0 and c.saveLayerAlpha(None,round(255*(1-o))); c.translate(0,-70*ein(o)); c.save(); c.translate(26*v,24*v); d>.08 and c.drawPath(DOP.path,pt(0xFFD99B8E)); c.restore(); g.wucht(c,DOP,R,d); o>0 and c.restore(); c.restore()
    karten(c,t); satz(c,t,G3,GW); satz(c,t,G4,T['buch'])
# ---------- 6 Cerveza ----------
L1=(490,845,1.45); BY=1365; SB=.92
I1=[(w('AUSLÄNDER SOLLEN',780,150),K,a(5,0)),(w('Deutsch',640,310,PF,230),R,a(5,2)+.02,1),(w('LERNEN.',410,470),K,a(5,3))]; I2=[(w('DEIN GANZES',660,160),K,a(5,4)),(w('SPANISCH IST',660,290),K,a(5,6)),(w('„Cerveza“.',760,455,PF,230),R,a(5,8)+.02,1)]
def finger(c,x,y,s):
    for i in range(4): yy=y-66+i*44; form(c,f'M {x+s*26} {yy-21} L {x-s*26} {yy-21} C {x-s*56} {yy-21} {x-s*56} {yy+21} {x-s*26} {yy+21} L {x+s*26} {yy+21} Z',P,9)
def leer(c,s,k):
    m=s*(ur.BB/2); 
    if k==0: c.drawPath(wort('Vokabeln',46,m,-205,f=PF).path,pt(G)); c.drawPath(passt('1. Cerveza',260,m,-90).path,pt(K)); [c.drawLine(m-130,-10+i*56,m+130,-10+i*56,pt(SAND,5)) for i in range(5)]
    else: c.drawPath(wort('Grammatik',46,m,-205,f=PF).path,pt(G)); c.drawPath(passt('Brauche ich nicht',280,m,-90).path,pt(K)); [c.drawLine(m-130,-10+i*56,m+130,-10+i*56,pt(SAND,5)) for i in range(5)]
def buch(c,t):
    """Erst Deutsch, dann dreht es sich und ist Spanisch, geht auf und hat genau eine Vokabel"""
    f=weich(seg(t,AUF,AUF+.30)); o=weich(seg(t,OFF,OFF+.42)); z=SB*(1+.05*feder(t-a(5,2)-.02,34,11)); c.save(); c.translate(490,BY); c.scale(z,z); w_=math.cos(math.pi*f)
    if f<1: c.scale(max(.02,abs(w_)),1); c.translate(-ur.BB/2,0); ur.deckel(c,*(('DEUTSCH','Stufe A1',0xFF6B6156) if w_>0 else ('SPANISCH','fließend',R)))
    else:
        c.translate(mix(-ur.BB/2,0,o),0); ur.deckel(c,' ',' ',R); ur.seite(c,False,lambda c:leer(c,1,1)); v=math.cos(math.pi*o); c.save(); c.scale(max(.02,abs(v)),1)
        if v>0: ur.deckel(c,'SPANISCH','fließend',R)
        else: ur.deckel(c,' ',' ',R,True); ur.seite(c,True,lambda c:leer(c,-1,0))
        c.restore()
    c.restore(); b=mix(ur.BB/2*(max(.35,abs(w_)) if f<1 else 1),ur.BB,o)*SB; [finger(c,490+s*b,BY+150*SB,s) for s in (-1,1)]
KR=a(5,8)-.06
def krugort(t): d=t-KR; u=aus(seg(d,0,.28)); return mix(560,668,u),mix(BY+120,BY+62,u),.80*u*(1+.07*feder(d-.14,26,8)),-5*math.sin(d*6)*math.exp(-d*3)
def tresen(c,dy=0):
    r=sk.Rect.MakeLTRB(-60,1640+dy,W+60,H+200); c.drawRect(r,pt(0xFF8C6A4E)); c.drawRect(sk.Rect.MakeLTRB(-60,1640+dy,W+60,1700+dy),pt(0xFFA9835F)); c.drawLine(-60,1700+dy,W+60,1700+dy,pt(K,8)); c.drawRect(r,pt(K,12)); [c.drawLine(x,1700+dy,x,H+200,pt(K,7)) for x in range(60,W,160)]
def sechs(c,t,kr=True):
    g.raum(c,P); kp(c,'liest',t,*L1); tresen(c); buch(c,t); satz(c,t,I1,AUF+.06); satz(c,t,I2,T['kotze']+.05)
    if kr and t>KR: x,y,z,dr=krugort(t); platz_=platz(c,x,y,max(.01,z),dr); platz_.__enter__(); ur.krug(c); platz_.__exit__()
# ---------- 7 Der Morgen danach ----------
PX=772; PH=(PX,1560-913*FS); EI=(585,1588); PF_=(430,1604)
J1=[(w('UND KOMM MIR',700,150),K,a(6,0)),(w('NICHT MIT',500,262),K,a(6,3))]; BJ=sk.Rect.MakeLTRB(70,430,650,800); QJ=[(w('nur',230,548,PF,190,360),K,a(6,5),1),(w('Urlaub',480,700,PF,210,360),R,a(6,6)+.02,1)]; JZ=(262,1040)
J2=[(w('DER AUSLÄNDER',760,140),K,max(a(6,7),E['blatt']-.22)),(w('SOLL SICH',470,246),K,a(6,9)),(w('ein Leben lang',860,392,PF,200),K,a(6,11),1),(w('BENEHMEN,',620,532),K,a(6,14))]; J3=[(w('DU SCHAFFST',700,140),R,a(6,15)),(w('keine fünf Tage.',880,285,PF,210),K,a(6,17),1)]
def mopp_(t):
    """Hand mit Mopp: x, y, Größe, Neigung. Gleiche Rechnung wie in der Figur, damit Stiel und Hand zusammenbleiben"""
    hx=10
    for k in AW[1:]: hx=mix(hx,k['dx'],weich(seg(t,k['t'],k['t']+k['d'])))
    return PH[0]-FS*(92+hx),PH[1]+372*FS-FS*46,.77,19+hx*.10
def frau(c,t,mop=True):
    x,y=PX,1560
    if mop:
        X,Y,s,w_=mopp_(t)
        with platz(c,X,Y,s,w_): c.save(); c.clipRect(sk.Rect.MakeLTRB(-400,-20,400,900)); ur.mopp(c); c.restore()
    form(c,f'M {x-98} 1100 L {x-104} 1530 L {x-20} 1530 L {x} 1230 L {x+20} 1530 L {x+104} 1530 L {x+98} 1100 Z',0xFF4A443B,11)
    for s in (-1,1): form(c,f'M {x+s*62-52} 1566 C {x+s*62-56} 1508 {x+s*62+56} 1508 {x+s*62+52} 1566 Z',0xFF2B2620,11)
    kp(c,'putz' if mop else 'putz0',t,*PH,FS,False); form(c,f'M {x-84} 1098 C {x-40} 1108 {x+40} 1108 {x+84} 1098 L {x+92} 1330 C {x+50} 1352 {x-50} 1352 {x-92} 1330 Z',HELL,10); c.drawPath(zg._svg(f'M {x-34} 1180 L {x+34} 1180 L {x+28} 1250 L {x-28} 1250 Z'),pt(K,6))
def sitzt(c,t):
    """Er lehnt an der Wand und schläft, Knie angezogen, Socken in Sandalen"""
    x=232; kp(c,'sitz',t,x,1198,1.12,False); form(c,f'M {x-176} 1610 C {x-190} 1500 {x-150} 1452 {x-88} 1452 L {x+88} 1452 C {x+150} 1452 {x+190} 1500 {x+176} 1610 Z',0xFFDDD5C6,11)
    for s in (-1,1):
        k=x+s*88; form(c,f'M {k-50} 1470 C {k-54} 1408 {k+54} 1408 {k+50} 1470 L {k+34} 1608 L {k-34} 1608 Z',P,11); form(c,f'M {k-41} 1540 L {k-35} 1618 L {k+35} 1618 L {k+41} 1540 Z',HELL,9); c.drawLine(k-39,1562,k+39,1562,pt(R,8)); form(c,f'M {k-58} 1650 C {k-62} 1590 {k+62} 1590 {k+58} 1650 Z',HELL,10); form(c,f'M {k-62} 1630 L {k+62} 1630 L {k+62} 1656 L {k-62} 1656 Z',0xFF6B6156,9); c.drawLine(k-46,1612,k+46,1612,pt(0xFF6B6156,15))
def wischt(t): return 1-weich(seg(t,WI+.02,WI+.80))
NEBEL=sk.Paint(Shader=sk.GradientShader.MakeLinear([sk.Point(0,560),sk.Point(0,860)],[P,(P&0xFFFFFF)|0x86000000]))
def sieben(c,t,text=True,mop=True,v=0.):
    c.save(); z=mix(1,1.14,v); c.translate(mix(232,300,v),1560); c.scale(z,z); c.translate(-232,-1560); c.save(); c.translate(0,60); ur.ballermann(c,t,0); c.restore(); q=wischt(t); c.drawRect(sk.Rect.MakeLTRB(-900,-900,2400,1562),NEBEL)
    c.drawRect(sk.Rect.MakeLTRB(-900,1562,2400,2600),pt(0xFFE6DECF)); c.drawLine(-900,1560,2400,1560,pt(K,8)); sitzt(c,t); q>.02 and ur.pfuetze(c,PF_[0]-60*(1-q),PF_[1]+40,165*q,KOTZ,1)
    if q<.3: [zg._funkel_(c,PF_[0]+i*62-60,PF_[1]+16+(i%2)*34,24*max(0,math.sin(3.1*(t-WI-.55)-i*.7))) for i in range(3) if t>WI+.55] if hasattr(zg,'_funkel_') else [funkel(c,PF_[0]+i*62-60,PF_[1]+16+(i%2)*34,26*max(0,math.sin(3.1*(t-WI-.55)-i*.7))) for i in range(3) if t>WI+.55]
    with platz(c,*EI,.62): ur.eimer(c,w=misch(misch(0xFFCFC6B5,KOTZ,1-q),0xFFCCD6D6,weich(seg(t,T['eimer']-.45,T['eimer']))))
    frau(c,t,mop); c.restore()
    if text: satz(c,t,J1,T['blatt']); sagt(c,t)
def sagt(c,t): blase(c,BJ,t-SP,JZ,QJ,t=t)
# ---------- 7b Kalender ----------
GX0,GY0=65,690; FH=(540,1395,1.5); CH,CK=190,44
def kalz(t): return ue._loglin(CH,CK,weich(seg(t,a(6,7)+.10,a(6,14)+.10)))
def kalender(c,t,text=True,gast=True):
    """Jeder Tag bekommt einen Haken, die Kamera fährt zurück, es werden immer mehr"""
    c.drawRect(sk.Rect.MakeLTRB(-60,-60,W+60,H+60),pt(P)); z=kalz(t); sp,ze=int((W+40-GX0)/z)+1,int((H+40-GY0)/z)+1; p,h=sk.Path(),sk.Path(); b=z*.9
    for k in range(ze):
        for i in range(sp):
            x,y=GX0+i*z,GY0+k*z; p.addRoundRect(sk.Rect.MakeXYWH(x,y,b,b),z*.09,z*.09); r_=k+i*.42 # Welle von links oben nach rechts unten
            q=seg(haken_w(t)-r_,0,1.1)
            if q>0: f=aus(q); h.moveTo(x+b*.24,y+b*.54); h.lineTo(x+b*.24+b*.18*min(1,f*2.5),y+b*.54+b*.19*min(1,f*2.5)); f>.4 and h.lineTo(x+b*.42+b*.36*(f-.4)/.6,y+b*.73-b*.43*(f-.4)/.6)
    c.drawPath(p,pt(HELL)); c.drawPath(p,pt(K,max(3.5,z*.045))); q=pt(0xFF5E6B4A,max(5,z*.085)); q.setStrokeCap(sk.Paint.kRound_Cap); q.setStrokeJoin(sk.Paint.kRound_Join); c.drawPath(h,q)
    if gast: kp(c,'brav',t,*FH); zaehler(c,t)
    if text: satz(c,t,J2,T['riss'])
def haken_w(t): return .9+64*seg(t,a(6,7)-.05,a(6,14)+.15)**2.1
def zaehler(c,t):
    t=math.floor(t*30-.25)/30 # eine Zahl je Bild, sonst verwischt sie
    n=int(round(ue._loglin(1,18250,seg(t,a(6,7)+.05,a(6,14)+.10)))); r=wort(f'Tag {n:,}'.replace(',','.'),84,540,1735); o=sk.Rect.MakeLTRB(540-270,1655,540+270,1785); c.drawRoundRect(o,65,65,pt(HELL)); c.drawRoundRect(o,65,65,pt(K,11)); c.drawPath(r.path,pt(K))
# ---------- 7c Fünf Tage ----------
BZ,BA=166,178; BO=(540-2.5*BA+(BA-BZ)/2,400); XT=[mix(a(6,16)+.10,a(6,19)+.06,i/4) for i in range(5)]
def tage(c,t,u=1.):
    """Die ersten fünf Kästchen lösen sich aus dem Kalender und werden groß"""
    z=kalz(t)
    for i in range(5):
        v=weich(seg(u,.02+i*.05,.62+i*.05)); x,y,b=mix(GX0+i*z,BO[0]+i*BA,v),mix(GY0,BO[1],v)-120*math.sin(math.pi*v),ue._loglin(z*.9,BZ,v); d=t-XT[i]; s=1+.10*feder(d,30,11) if d>0 else 1
        with platz(c,x+b/2,y+b/2,b/BZ*s,(-2,1.5,-1,2,-1.5)[i]*v):
            r=sk.Rect.MakeLTRB(-BZ/2,-BZ/2,BZ/2,BZ/2); c.drawRoundRect(r,16,16,pt(HELL)); c.save(); c.clipRect(sk.Rect.MakeLTRB(-BZ/2,-BZ/2,BZ/2,-BZ/2+54)); c.drawRoundRect(r,16,16,pt(K)); c.restore(); c.drawRoundRect(r,16,16,pt(K,9)); c.drawPath(wort(f'TAG {i+1}',37,0,-BZ/2+28).path,pt(HELL))
            if d>-.02:
                k=pt(R,20); k.setStrokeCap(sk.Paint.kRound_Cap); q1,q2=aus(seg(d,0,.09)),aus(seg(d,.07,.17)); q1>0 and c.drawLine(-38,-10,-38+76*q1,-10+72*q1,k); q2>0 and c.drawLine(38,-10,38-76*q2,-10+72*q2,k)
def zehn(c,t,text=True,u=1.):
    sieben(c,t,False,True,weich(seg(t,T['riss'],T['riss']+1.1)))
    if u>=1: tage(c,t)
    if text: satz(c,t,J3,T['eimer'])
def funkel(c,x,y,r):
    if r>2: p=sk.Path(); p.moveTo(x,y-r); p.quadTo(x,y,x+r,y); p.quadTo(x,y,x,y+r); p.quadTo(x,y,x-r,y); p.quadTo(x,y,x,y-r); c.drawPath(p,pt(HELL)); c.drawPath(p,pt(K,5))
# ---------- 8 Das Klo ----------
KC=(490,1235,1.0); TR=a(7,3)-.02; M1=[(w('WER DAS',470,150),K,a(7,0)+.17),(w('Klo trifft,',740,305,PF,230),R,a(7,2)+.02,1)]; M2=[(w('IST NICHT',520,150),K,a(7,4)),(w('gemeint.',640,305,PF,230),K,a(7,6),1)]
def acht(c,t,text=True):
    c.clear(0xFFE2DACB)
    for i in range(-20,28): c.drawLine(i*180-50,-4000,i*180-50,6000,pt(0xFFCFC6B5,6))
    for i in range(-20,32): c.drawLine(-4000,i*180+20,5000,i*180+20,pt(0xFFCFC6B5,6))
    d0=a(7,0)-.10; ur.pfuetze(c,880,1572,96*aus(seg(t,d0+.1,d0+.6)),sd=5); ur.pfuetze(c,100,1376,70*aus(seg(t,d0+.5,d0+.85)),sd=7)
    with platz(c,*KC): ur.klo(c,t,ziel=max(0,t-TR)%0.9 if t>TR else 0.)
    # erst rechts daneben, vorn herum nach links, hoch auf die Brille, dann mitten hinein
    P0=[(880,1560),(500,1640),(104,1376),(226,1010),(490,1235)]; zt=[d0,d0+.34,d0+.44,d0+.60,TR]; x,y=P0[0]
    for (X,Y),z in zip(P0[1:],zt[1:]): u=weich(seg(t,z-.22,z+.02)); x,y=mix(x,X,u),mix(y,Y,u)
    en=seg(t,T['spuelung']-.34,T['spuelung']-.06); ur.strahl(c,t,470,2500,x,y,260,22,seg(t,d0-.05,d0+.16),en)
    d=t-TR-.05
    if d>0: 
        r=passt('Niveau +1',330,770,720,f=PF); o=sk.Rect.MakeLTRB(575,650,965,790); z=aus(d/.24)*(1+.06*feder(d,26,9))
        with um(c,620,800,max(.01,z),-5): c.drawRoundRect(o,50,50,pt(HELL)); c.drawRoundRect(o,50,50,pt(K,11)); c.drawPath(r.path,pt(R))
    if text: satz(c,t,M1,a(7,4)-.16); satz(c,t,M2,T['spuelung'])
# ---------- 9 Dein Kumpel ----------
N1=[(w('SCHICK DAS',600,150),K,a(8,0)),(w('dem Kumpel,',700,295,PF,190),K,a(8,3)+.02,1)]; N2=[(w('DER SCHON AM GATE',820,150),K,a(8,4)),(w('besoffen ist,',800,305,PF,210),R,a(8,8)+.02,1)]; N3=[(w('UND SAG IHM:',740,260),K,a(8,10))]
TH=(410,790,940,1500); SE=a(8,0)+.30; AN=a(8,8)-.02
@functools.lru_cache(1)
def erstes():
    o=sk.Surface(W,H); eins(o.getCanvas(),0); return o.makeImageSnapshot()
def sprech(c,txt,y,t,t0,b,uhr,mein=False,f=WS):
    d=t-t0
    if d<=0: return
    z=aus(d/.22)*(1+.04*feder(d-.08,26,9)); x0=70
    with um(c,x0,y+110,max(.01,z)): rund(c,x0,y,x0+b,y+124,44,f); ui(c,txt,62,x0+40,y+84,700); ui(c,uhr,30,x0+b-24,y+108,500,1.,UG)
def foto(c,t):
    """Selfie vom Gate: Abflugtafel, Kumpel, Bier"""
    r=sk.Rect.MakeLTRB(70,352,630,632); rund(c,60,342,640,642,40,WS); p=sk.Path(); p.addRoundRect(r,32,32); c.save(); c.clipPath(p,doAntiAlias=True); c.drawRect(r,pt(SAND)); rund(c,330,376,616,520,12,K); ui(c,'PALMA',52,352,436,800,0.,0xFFF2C14E); ui(c,'20:55   B12',34,352,490,600,0.,HELL); c.drawLine(60,600,640,600,pt(K,6)); kp(c,'gate',t,196,478,.47); c.restore()
def chat(c,t,voll=0.,inh=None):
    c.clear(0xFFE9E2D4); c.drawRect(sk.Rect.MakeLTRB(0,0,W,270),pt(WS)); g.leiste(c,UT); q=pt(UT,9); c.drawLine(96,212,70,186,q) if 0 else None; c.drawPath(zg._svg('M 92 184 L 68 210 L 92 236'),q); avatar(c,'leon',190,206,54); ui(c,'Kumpel Malle',50,270,200,750); ui(c,'online',34,270,244,500,0.,UG); c.drawLine(0,270,W,270,pt(0xFFD5CDBE,4))
    hoch=150*weich(seg(t,AN-.12,AN+.16)); c.save(); c.translate(0,-hoch); c.clipRect(sk.Rect.MakeLTRB(0,272+hoch,W,H+200)); ui(c,'Heute',34,540,330,600,.5,UG)
    foto(c,t); sprech(c,'erst das vierte',652,9,0,560,'20:02')
    d=t-SE
    if d>0:
        s=aus(d/.30); x0,y0,x1,y1=TH; c.save(); c.translate(0,500*(1-s)); rund(c,x0-14,y0-14,x1+14,y1+14,44,0xFFF2C9C2); p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(*TH),34,34); c.save(); c.clipPath(p,doAntiAlias=True); b=(x1-x0)*H/W; c.drawImageRect(erstes(),sk.Rect.MakeLTRB(x0,y0-(b-(y1-y0))*.62,x1,y0-(b-(y1-y0))*.62+b),g.LIN); c.restore(); cx,cy=(x0+x1)/2,(y0+y1)/2-130; c.drawCircle(cx,cy,64,pt(K,Alphaf=.72)); c.drawPath(zg._svg(f'M {cx-20} {cy-30} L {cx+34} {cy} L {cx-20} {cy+30} Z'),pt(WS)); c.restore()
    sprech(c,'is doch nur Urlaub',1540,t,AN,680,'20:15'); c.restore()
    rund(c,50,1745,1030,1850,52,WS); ui(c,'Nachricht',42,100,1812,500,0.,UG)
g.HA=(490,1305,1330,-3)
def neun(c,t,q=None,inh=None):
    tauch(c,1 if q is None else q,inh or (lambda k:chat(k,t)),lambda k:k.clear(SAND),lambda k:(satz(k,t,N1,a(8,4)-.16),satz(k,t,N2,a(8,10)-.16),satz(k,t,N3,T['loop']+.10)))
# ---------- Übergänge ----------
def tuer(c,t,u):
    """Die Tür knallt ihm vor der Nase zu, die Kamera fährt zurück, der Gast dreht sich um"""
    q=1-weich(seg(u,.10,1)); zu=ein(seg(u,0,.40)); zu*=1-.03*abs(feder(u-.40,40,12)); r=math.cos(math.pi*weich(seg(u,.28,.72))); v=weich(seg(u,.25,1)); zx,zy=zettelhand(t); f=seg(u,.16,.92)
    def welt(c):
        ur.haus(c,max(0,zu),lambda c:dusteht(c,t) if u<.42 else None,lambda c:kopfinfenster(c,t)); u>.3 and (c.save(),ur.matte(c),c.restore())
        x=mix(GX,FIG[0],v)
        def blatt(): regeln(c,mix(zx+10,ZB[0],weich(f))+40*math.sin(f*9)*(1-f),mix(zy+30,ZB[1]-60,f**1.6),1,mix(-3,-12,f)+18*math.sin(f*8)*(1-f),mix(1,.42,f**3))
        c.save(); c.translate(x,0); c.scale(max(.02,abs(r)),1); c.translate(-x,0)
        if r>0: kp(c,'gast0',t,x,KY,.9)
        else: mann(c,t,ur.GR_,x,FIG[1],FIG[2],0,3*math.sin(t*1.7))
        c.restore()
        if u<.10: dusteht(c,t)
        blatt()
    kam(c,q,welt); satz(c,t,A,T['tuer']); blase(c,BL1,t-a(0,4)+.12,(250,985),Q1,t=t,weg=T['tuer']); satz(c,t,B1)
def kulisse(c,t,u):
    """Das deutsche Haus war nur Kulisse. Er bleibt stehen, dahinter steht der Ballermann"""
    q=weich(seg(u,.30,1)); ue.kulisse(c,u,lambda c:(c.save(),c.clipRect(sk.Rect.MakeWH(W,H)),zwei(c,t,False),zweistempel(c,t),c.restore()),lambda c:ur.ballermann(c,t),lambda c:typ(c,t,q)); satz(c,t,C1)
def profil(c,t,u):
    """Der Aufkleber wächst und ist das Profil, sein Absender wird das Profilbild"""
    q=weich(u); drei(c,t,False,False); satz(c,t,C3,T['profil']); x,y,s,dr=AK; bx,by=mix(310*s,720,q),mix(190*s,1150,q); cx,cy=mix(x,W/2,q),mix(y,H/2,q); c.save(); c.translate(cx,cy); c.rotate(dr*(1-q)); r=sk.Rect.MakeLTRB(-bx,-by,bx,by); p=sk.Path(); p.addRoundRect(r,mix(21,80,q),mix(21,80,q)); ue._schatten(c,p,0,16,30,.35*(1-q)); c.drawPath(p,pt(misch(HELL,SAND,seg(u,.1,.7)))); c.save(); c.clipPath(p,doAntiAlias=True)
    al=1-sanft(seg(u,.02,.26))
    if al>0: c.saveLayerAlpha(None,round(255*al)); z=bx/310; c.scale(z,z); ur.aufkleber(c); c.restore()
    c.rotate(-dr*(1-q)); c.translate(-cx,-cy); vz=aus(seg(u,.34,1)); c.save(); c.translate(0,900*(1-vz)); vier(c,t,False,False,None); c.restore(); c.restore(); c.drawPath(p,pt(K,10)); c.restore()
    w_=math.radians(dr); ex,ey=x+s*(EM[0]*math.cos(w_)-EM[1]*math.sin(w_)),y+s*(EM[0]*math.sin(w_)+EM[1]*math.cos(w_)); v=weich(seg(u,.06,1)); avabild(c,mix(ex,PK[0],v),mix(ey,PK[1],v),ue._loglin(EM[2]*s,PK[2],v)); satz(c,t,FT)
def kopf(c,t,u):
    """Das Profilbild geht auf, der Typ darin wird lebendig und macht den Mund auf"""
    q=weich(u); vier(c,t,False,False); satz(c,t,FT,T['kopf']+.02); ue.folgpfeil(c,t,a(3,0)+.30,T['kopf'],start=(790,1500)); r=ue._loglin(PK[2],1420,q); v=weich(seg(u,0,1)); cx,cy=mix(PK[0],W/2,v),mix(PK[1],H/2,v); p=sk.Path(); p.addCircle(cx,cy,r); c.drawPath(p,pt(misch(0xFFDCCFB9,SAND,q))); c.save(); c.clipPath(p,doAntiAlias=True); duzip(c,t,mix(PK[0]+6,H1[0],v),mix(PK[1]+7,H1[1],v),mix(1.294,H1[2],v),seg(t,ZIP,ZIP+.60)); c.restore(); c.drawPath(p,pt(K,12)); satz(c,t,G1)
def buch_(c,t,u):
    """Die zwei Karten sind zwei Buchseiten: Das Buch klappt zu und heißt Deutsch"""
    bg=weich(seg(u,.1,.8)); g.raum(c,P); k=pt(SAND); k.setAlphaf(1-bg); c.drawRect(sk.Rect.MakeWH(W,H),k); v=weich(seg(u,.10,.76)); x,y,s=kopfort(t)
    # er taucht hinter dem Buch weg und steht dahinter wieder auf
    kp(c,'misst',t,x,y+900*ein(seg(u,.04,.46)),s) if u<.5 else kp(c,'liest',t,L1[0],L1[1]+1150*(1-aus(seg(u,.66,1))),L1[2])
    tresen(c,420*(1-aus(seg(u,.35,.95)))); th=weich(seg(u,.04,.70)); z=mix(1,SB,v); hw=mix(KB,ur.BB,1); hh=mix((KU-KO_),ur.BH,v); yy=mix((KO_+KU)/2,BY,v); fx=mix(490,490-ur.BB/2*SB,v); m=seg(u,0,.18)
    if m<1:
        for k_,x_ in (('l',82),('r',498)): c.save(); c.translate(0,500*ein(m)); c.saveLayerAlpha(None,round(255*(1-m))); messer(c,x_,t,k_); c.restore(); c.restore()
    c.save(); c.translate(fx,yy); c.scale(z,z*hh/(KU-KO_)); karte_(c,'r',t,4*(1-v),-(KU-KO_)/2); w_=math.cos(math.pi*th); c.save(); c.scale(max(.015,abs(w_)),1)
    if w_>0: karte_(c,'l',t,-KB-4*(1-v),-(KU-KO_)/2)
    else: c.scale(1,(KU-KO_)/ur.BH); ur.deckel(c,'DEUTSCH','Stufe A1',0xFF6B6156)
    c.restore(); c.restore(); f=sanft(seg(u,.78,.96))
    if f>0: [(c.save(),c.translate(490+s_*ur.BB/2*SB,0),c.scale(max(.02,f),1),finger(c,0,BY+150*SB,s_),c.restore()) for s_ in (-1,1)] # Finger greifen um die Kante
    satz(c,t,G3,GW); satz(c,t,G4,T['buch']); satz(c,t,I1)
MW=sk.Path(); MW.moveTo(1420,250); MW.cubicTo(700,190,300,210,-60,330); MW.cubicTo(-420,520,-300,800,60,880); MW.cubicTo(500,930,900,850,1160,960); MW.cubicTo(1500,1130,1380,1480,1020,1560); MW.cubicTo(700,1640,300,1560,-420,1640); MM=sk.PathMeasure(MW,False)
@functools.lru_cache(1)
def _brocken():
    rg=random.Random(21); o=[]
    for i in range(30):
        x,y,r=90+(i%5)*230+rg.uniform(-70,70),90+(i//5)*340+rg.uniform(-110,110),rg.uniform(20,58); n=rg.choice((5,6,7)); Q=[(r*rg.uniform(.7,1.2)*math.cos(2*math.pi*k/n+.3),r*rg.uniform(.6,1.1)*math.sin(2*math.pi*k/n+.3)) for k in range(n)]; p=sk.Path(); p.moveTo((Q[0][0]+Q[-1][0])/2,(Q[0][1]+Q[-1][1])/2)
        for k in range(n): a_,b_=Q[k],Q[(k+1)%n]; p.quadTo(*a_,(a_[0]+b_[0])/2,(a_[1]+b_[1])/2)
        p.close(); o.append((x,y,r,p,(0xFFE08A35,0xFFA98A34,0xFFE0CF8E,0xFF8C9A52,0xFFD97C2E)[i%5]))
    return o
def brocken(c,t,oben):
    """Schlieren und Brocken"""
    for i,(x,y,r,p,f) in enumerate(_brocken()):
        y+=12*math.sin(t*3+i)
        if y<oben+r: continue
        k=pt(0xFFD3B866,26); k.setStrokeCap(sk.Paint.kRound_Cap); c.drawPath(zg._svg(f'M {round(x-120)} {round(y+90)} Q {round(x)} {round(y+50)} {round(x+130)} {round(y+96)}'),k)
        c.save(); c.translate(x,y); c.drawPath(p,pt(f)); c.drawPath(p,pt(K,9)); c.drawLine(-r*.35,-r*.3,0,-r*.42,pt(HELL,8)); c.restore()
def kotze(c,t,u):
    """Das Bier kippt, es kommt wieder hoch, und jemand wischt es vom Bild"""
    f=seg(u,0,.30)
    if f<1:
        sechs(c,t,False); x,y,z,dr=krugort(t); v=weich(seg(f,0,.8)); ob=mix(H+160,-260,weich(seg(f,.16,1))); q=weich(seg(f,.05,1))
        with platz(c,x,mix(y,1010,v),mix(z,2.1,v),mix(dr,-96,v)): ur.krug(c,1-.9*seg(f,.25,.8),1-seg(f,.2,.4))
        def welle(y_,am,ph):
            p=sk.Path(); p.moveTo(-20,H+900); p.lineTo(-20,y_)
            for X in range(-20,W+41,20): p.lineTo(X,y_+am*math.sin(X/170+ph)+am*.45*math.sin(X/71-ph*1.7))
            p.lineTo(W+20,H+900); p.close(); return p
        s=welle(ob-70,40,f*7+.5); c.drawPath(s,pt(HELL)); c.drawPath(s,pt(K,11)); o=welle(ob,40,f*7); c.drawPath(o,pt(misch(ur.GOLD,KOTZ,q))); c.drawPath(o,pt(K,11)); c.save(); c.clipPath(o,doAntiAlias=True); brocken(c,t,ob); c.restore(); return
    h=seg(u,.31,1); v=sanft(h/.86)*.96+.04*h; v=mix(seg(h,0,.9),sanft(h/.9),.55); l=MM.getLength(); c.drawRect(sk.Rect.MakeWH(W,H),pt(KOTZ)); brocken(c,t,-99); p=sk.Path(); MM.getSegment(0,l*v,p,True); B=sk.Path(); q=pt(K,mix(800,1500,ein(seg(h,.74,.98)))); q.setStrokeCap(sk.Paint.kRound_Cap); q.setStrokeJoin(sk.Paint.kRound_Join); q.getFillPath(p,B); B=sk.Simplify(B) or B
    if h>0: ue._in(c,B,lambda c:(sieben(c,t,False,h>=1),satz(c,t,J1,99))); c.drawPath(B,pt(HELL,34)); c.drawPath(B,pt(K,9))
    pos,tan=MM.getPosTan(l*v)[:2] if not isinstance(MM.getPosTan(l*v),bool) else ((0,0),(1,0)); x,y=pos.x(),pos.y(); w_=max(-26,min(26,-tan.x()*24)); s=2.25
    e_=weich(seg(h,.62,1)); X,Y,S_,W_=mopp_(t); s=mix(s,S_,e_); w_=mix(w_,W_,e_); o=math.radians(w_); x,y=mix(x,X-690*S_*math.sin(math.radians(W_)),e_),mix(y+60,Y+690*S_*math.cos(math.radians(W_)),e_)
    if h<1:
        with platz(c,x,y,s,w_): c.translate(0,-690); c.clipRect(sk.Rect.MakeLTRB(-600,mix(-2400,-180,weich(seg(h,.55,.84))),600,1400)); ur.mopp(c)
    if h>.42: satz(c,t,J1,99) # Schrift liegt vor dem Stiel
def blatt(c,t,u):
    """Seine Ausrede wächst und ist das Kalenderblatt"""
    q=weich(u); z=1+.45*q; x,y=BJ.centerX(),BJ.centerY(); c.save(); c.translate(x,y); c.scale(z,z); c.translate(-x,-y); sieben(c,t,False); c.restore(); satz(c,t,J1,T['blatt'])
    l=sk.Rect.MakeLTRB(mix(BJ.left(),-30,q),mix(BJ.top(),-30,q),mix(BJ.right(),W+30,q),mix(BJ.bottom(),H+30,q)); p=sk.Path(); p.addRoundRect(l,mix(64,36,q),mix(64,36,q)); sp=sk.Path(); m=max(BJ.left()+120,JZ[0]); k=1-seg(u,0,.35); yb=l.bottom(); sp.moveTo(m-46,yb-20); sp.lineTo(mix(m,JZ[0],k),yb-20+(JZ[1]-BJ.bottom()+20)*k); sp.lineTo(m+46,yb-20); sp.close(); p=sk.Op(p,sp,sk.kUnion_PathOp)
    ue._schatten(c,p,0,16,30,.3*min(1,u*6)*(1-q)); c.drawPath(p,pt(misch(HELL,P,q))); c.save(); c.clipPath(p,doAntiAlias=True); al=seg(u,.18,.44)
    if u<.17: c.save(); zz=l.width()/BJ.width(); c.translate(l.centerX(),l.centerY()); c.scale(zz,zz); c.translate(-x,-y); c.saveLayerAlpha(None,round(255*(1-seg(u,.01,.16)))); satz(c,t,QJ); c.restore(); c.restore()
    if al>0: k=max(l.width()/(W+60),.01); c.saveLayerAlpha(None,round(255*al)); c.translate(l.centerX(),l.centerY()); c.scale(k,k); c.translate(-W/2,-H/2); kalender(c,t,False); c.restore()
    c.restore(); c.drawPath(p,pt(K,13)); satz(c,t,J2,T['riss'])
def riss(c,t,u):
    """Das Blatt rollt sich nach oben auf, nur die ersten fünf Tage bleiben übrig. Darunter sitzt er noch da"""
    q=weich(seg(u,.03,.70)); ro=mix(46,150,q); yk=mix(H+60,-2*ro-60,q); zehn(c,t,False,0.)
    c.save(); c.clipRect(sk.Rect.MakeLTRB(-20,-20,W+20,yk)); kalender(c,t,False); c.restore()
    c.drawRect(sk.Rect.MakeLTRB(-20,yk+2*ro,W+20,yk+2*ro+46*min(1,u*5)),sk.Paint(Shader=sk.GradientShader.MakeLinear([sk.Point(0,yk+2*ro),sk.Point(0,yk+2*ro+46)],[0x551B1916,0x001B1916])))
    o=sk.Rect.MakeLTRB(-30,yk,W+30,yk+2*ro); c.drawRect(o,sk.Paint(Shader=sk.GradientShader.MakeLinear([sk.Point(0,yk),sk.Point(0,yk+2*ro)],[0xFFFFFDF7,0xFFF3EEE2,0xFFCFC6B5],[0,.55,1]))); c.drawLine(-30,yk,W+30,yk,pt(K,11)); c.drawLine(-30,yk+2*ro,W+30,yk+2*ro,pt(K,11)); [c.drawLine(-30,yk+2*ro*f,W+30,yk+2*ro*f,pt(0xFFD8CFBE,5)) for f in (.34,.62)]
    satz(c,t,J2,T['riss']); tage(c,t,u); satz(c,t,J3)
def eimer(c,t,u):
    """Kamera taucht in den Putzeimer, und der ist ein Klo"""
    q=weich(u); z0=1.14; ex,ey=300+(EI[0]-232)*z0,1560+(EI[1]-232*.62-1560)*z0; gr=ue._loglin(1,5.2,q); cx,cy=mix(ex,KC[0],q),mix(ey,KC[1]+35*KC[2],q); c.save(); c.translate(cx,cy); c.scale(gr,gr); c.translate(-ex,-ey); zehn(c,t); c.restore()
    rx,ry=ue._loglin(130*.62*z0,1500,q),ue._loglin(32*.62*z0,1900,q); p=sk.Path(); p.addOval(sk.Rect.MakeLTRB(cx-rx,cy-ry,cx+rx,cy+ry)); sx,sy=ue._loglin(130*.62*z0/(190*KC[2]),1,q),ue._loglin(32*.62*z0/(205*KC[2]),1,q)
    def drin(c): c.save(); c.translate(cx,cy); c.scale(sx,sy); c.translate(-KC[0],-(KC[1]+35*KC[2])); acht(c,t,False); c.restore()
    ue._in(c,p,drin); c.drawPath(p,pt(K,mix(12,26,q))); satz(c,t,M1)
def spuelung(c,t,u):
    """Gespült: Das ganze Bild dreht sich in den Abfluss, darunter liegt dein Handy"""
    c.save(); ank=aus(seg(u,.30,1)); c.translate(0,H*.0); z=mix(.86,1,ank); c.translate(W/2,H/2); c.scale(z,z); c.translate(-W/2,-H/2); neun(c,t); c.restore(); cx,cy=KC[0],KC[1]+35*KC[2]; h=ein(seg(u,.04,1)) if 0 else weich(seg(u,.03,.97))
    o=sk.Surface(W,H); acht(o.getCanvas(),t); b=o.toarray(colorType=sk.kRGBA_8888_ColorType); RM=1560*(1-h)**1.25
    if RM<6: return
    X,Y=_GIT; dx,dy=X-cx,Y-cy; r=np.hypot(dx,dy); k=r/RM*1560; w_=-(9.5*h)*(1-np.clip(r/RM,0,1))**1.6-2.6*h; co,si=np.cos(w_),np.sin(w_); f=k/np.maximum(r,1e-3); mx,my=(cx+(dx*co-dy*si)*f).astype(np.float32),(cy+(dx*si+dy*co)*f).astype(np.float32); m=cv2.remap(b,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(226,218,203,255)); al=np.clip((RM-r)/3,0,1); rand=np.clip((r-(RM-16))/3,0,1)*(h>.02); m=m.astype(np.float32); m[...,:3]=m[...,:3]*(1-rand[...,None])+np.array([27,25,22],np.float32)*rand[...,None]; m[...,3]=255; m=(m*al[...,None]).astype(np.uint8); m=cv2.resize(m,(W,H)) if m.shape[1]!=W else m; c.drawImage(sk.Image.fromarray(m.copy(),colorType=sk.kRGBA_8888_ColorType,alphaType=sk.kPremul_AlphaType),0,0)
_GIT=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
def loop(c,t,u):
    """Er tippt das Video an, es geht auf, und es ist der Anfang"""
    v=weich(seg(u,0,.72)); x0,y0,x1,y1=TH
    def inh(k):
        chat(k,t); hoch=150; y0_,y1_=y0-hoch,y1-hoch; r=sk.Rect.MakeLTRB(mix(x0,0,v),mix(y0_,0,v),mix(x1,W,v),mix(y1_,H,v)); p=sk.Path(); p.addRoundRect(r,34*(1-v),34*(1-v)); k.save(); k.clipPath(p,doAntiAlias=True); b=(r.width())*H/W; o=r.top()-(b-r.height())*.62; k.translate(r.left(),o); k.scale(r.width()/W,r.width()/W); k.clipRect(sk.Rect.MakeWH(W,H)); eins(k,t-GES); k.restore()
    neun(c,t,1-weich(seg(u,.12,1)),inh)
UE=dict(tuer=tuer,kulisse=kulisse,profil=profil,kopf=kopf,buch=buch_,kotze=kotze,blatt=blatt,riss=riss,eimer=eimer,spuelung=spuelung,loop=loop)
def zweiganz(c,t): zwei(c,t); zweistempel(c,t); zweitext(c,t)
SZ=(eins,zweiganz,drei,vier,funf,sechs,sieben,kalender,zehn,acht,neun)
HART=(a(0,2),a(0,10),a(1,3),a(1,6),AB+.02,a(2,4),a(2,7)+.02,a(2,9),KL,a(4,0),a(4,4),a(4,9),a(4,13),a(5,2),a(5,8),a(6,6),a(6,11),a(6,17),a(7,2))
def stoss(t,v,b): return sum(.030*math.exp(-9*(t-h))*min(1,(t-h)/.03) for h in HART if 0<t-h<.6)*sanft(seg(t,v,v+.08))*(1-sanft(seg(t,b-.12,b)))
def fahrt(c,t,v,b,f):
    p=max(0,min(1,(t-v)/(b-v))); d=min(.026,.011*(b-v)); z=1+d*math.sin(math.pi*p)+stoss(t,v,b); m=300*d; c.save(); c.translate(540+m*math.sin(2*math.pi*p),960); c.scale(z,z); c.translate(-540,-960); f(); c.restore()
def alles(c,t):
    t=min(max(t,0),GES-1e-4); v=0
    for n in T:
        if t<T[n]: break
        if t<E[n]: return UE[n](c,t,(t-T[n])/D[n])
    for n,f in zip(T,SZ):
        if t<T[n]: return fahrt(c,t,v,T[n],lambda:f(c,t))
        v=E[n]
FLOTT=((0,.9),(AB-.24,AB+.45),(a(2,7)-.24,a(2,7)+.45),(DU-.1,DU+.5),(KL-.16,KL+.2),(ZIP,ZIP+.6),(KA,KA+.5),(a(4,10)-.25,a(4,10)+.2),(AUF,OFF+.45),(KR,KR+.3),(WI,WI+.85),(SP,SP+.3),(a(6,7),a(6,14)+.1),(E['riss'],a(6,19)+.3),(a(7,0),TR+.1),(SE,SE+.3),(AN-.1,AN+.2),*((h,h+.2) for h in HART))
proben=lambda t:20 if any(T[n]-.01<t<E[n]+.01 for n in T) else 16 if any(x<t<y for x,y in FLOTT) else 6
if __name__=='__main__':
    q=sys.argv
    if q[1]=='film': film(alles,q[4],int(q[2]),int(q[3]),proben)
    elif q[1]=='bogen': bogen(alles,[float(z) for z in q[3:]],q[2])
    elif q[1]=='personen': json.dump({'m_'+n:v for n,v in P_.items()},open(q[2],'w'),ensure_ascii=False); print(*('m_'+n for n in P_),round(sum(v['dauer'] for v in P_.values()),1))
    elif q[1]=='zeiten': print(GES); [print(f'{n:12s} {T[n]:6.2f} bis {E[n]:6.2f}') for n in T]
    else: print(GES)
