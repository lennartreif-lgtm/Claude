"""Musterfilm: alle Übergänge und Schriftbewegungen hintereinander. demo.py film VON BIS ZIEL | bogen ZIEL ZEIT... | dauer"""
import sys
from ci import *; import uebergaenge as ue, schriftbewegung as mo
def flaeche(c,f,boden=1500):
    c.clear(f); d={P:0xFFE6DECF,SAND:0xFFCFC6B5,R:0xFFB52F26,K:0xFF2A2722,HELL:0xFFECE5D8}[f]; c.drawRect(sk.Rect.MakeXYWH(0,boden,W,H-boden),pt(d)); c.drawRect(sk.Rect.MakeXYWH(0,boden-5,W,10),pt(K if f!=K else 0xFF4A443B))
NR=[('Zündschnur',P,'zuendet'),('Handy',SAND,'laestert'),('Wischen',P,'zeigt'),('Münzwurf',SAND,'geizig'),('Schwapp',P,'stammtisch'),('Rauch',SAND,'vape'),('Riss',P,'kellner'),('Schere',SAND,'warten'),('Umblättern',P,'gym'),('Buchstabe',R,None),('Tinte',SAND,'laestert'),('Bleibt stehen',P,'stuhl')]
VOLL=1.0; ANF=[]; x=0.
ART=['zuendschnur','handy','wischkarte','muenze','schwapp','rauch','riss','schere','blatt','buchstabe','tinte','bleibt']
for a in ART: ANF.append(x); x+=VOLL+ue.DAUER[a]
TEIL2=x; TITEL=[passt(n,760,490,330,f=PF if i%2 else IT,mx=230) for i,(n,_,_) in enumerate(NR)]; ZAHL=[wort(str(i+1),92,130,150,0) for i in range(12)]
SCHNUR=sk.Path(); SCHNUR.moveTo(110,540); SCHNUR.lineTo(790,540); SCHNUR.cubicTo(1010,540,1010,700,860,712); SCHNUR.cubicTo(770,720,752,750,745,838)
WOW=wort('WOW',360,490,800); TEL=dict(x=775,y=965,h=640)
def szene(i,t,tel=True):
    n,f,wer=NR[i]; tc=P if f in(R,K) else K
    def m(c):
        flaeche(c,f); c.drawPath(ZAHL[i].path,pt(R if f!=R else P)); d=t-ANF[i]
        c.drawPath(TITEL[i].path,pt(tc))
        if i==9: c.drawPath(WOW.path,pt(P)); ding(c,'glocke',490,1310,1.,3*math.sin(d*3)); return
        if wer=='stuhl': return
        person(c,wer,cl(d/1.6)*1.6)
        if i==2 and tel: ue.handy(c,1,szene(1,t),lambda c:None,**TEL)
    return m
def ende(c): flaeche(c,SAND); c.drawPath(E1.path,pt(K)); c.drawPath(E2.path,pt(R)); 
E1=passt('Schrift',700,490,330,f=PF,mx=230); E2=wort('in Bewegung',110,490,500)
def bleibt_ding(c,u=0.): ding(c,'stuhl',490,1180,1.75)
SM=[('FRESSE','einschlag'),('Freunde','pop'),('Vermiss dich','tippen'),('PEINLICH','stempel'),('STRESS','faelltum'),('TRADITION','schnipsen'),('FREUNDE','zerschnitten'),('nur kurz','durchstreichen'),('1.085.000','zaehler'),('WAHRHEIT','tinte')]
SN=['Einschlag','Aufsteigen','Tippen','Stempel','Umfallen','Wegschnipsen','Durchschneiden','Durchstreichen','Hochzählen','Tinte fließt um']
SD=1.05; T2=TEIL2+.75; GES=T2+SD*len(SM)+.25
RUN=[passt(w,800,490,860,f=PF if k in('pop','durchstreichen') else IT,mx=330) for w,k in SM]; UNT=[wort(n,74,490,1250) for n in SN]; FL=mo.tinte_fliesst(wort('LÜGE',330,490,860),passt('Wahrheit',800,490,860,f=PF),R)
def schrift(c,t):
    k=min(len(SM)-1,int((t-T2)/SD)); d=t-T2-k*SD-.22; run=RUN[k]; a=SM[k][1]; c.clear(SAND); c.save(); c.translate(0,mo.beben(d) if a in('einschlag','stempel') else 0)
    if a=='tinte': FL(c,d-.1)
    elif a=='zaehler': mo.zaehler(c,1085000,200,490,860,R,d,.55)
    elif a in('faelltum','schnipsen','zerschnitten','durchstreichen'): mo.pop(c,run,K,d+.2,.16) if d<0 else getattr(mo,a)(c,run,K,d-.12)
    else: getattr(mo,a)(c,run,R if a in('einschlag','stempel') else K,d)
    c.restore(); mo.pop(c,UNT[k],G,d+.2,.2,20)
def alles(c,t):
    if t>=T2: return schrift(c,t)
    if t>=TEIL2: return ende(c)
    i=max(j for j,a in enumerate(ANF) if a<=t); a=ART[i]; u=cl((t-ANF[i]-VOLL)/ue.DAUER[a]); alt=szene(i,t) if i==9 else ebene(szene(i,t),'a'); neu=ebene(szene(i+1,t,i!=1) if i<11 else ende,'n')
    if i==10: neu=ebene(lambda c:(szene(11,t)(c),bleibt_ding(c)),'n')
    if i==11: return ue.bleibt(c,u,alt,neu,lambda c,u:bleibt_ding(c))
    if u<=0: return alt(c)
    k={0:dict(schnur=SCHNUR,t=t),1:TEL,4:dict(t=t),9:dict(run=WOW,i=1)}.get(i,{}); ue.ALLE[a](c,u,alt,neu,**k)
def proben(t):
    if t>=T2: return 14
    if t>=TEIL2: return 1
    i=max(j for j,a in enumerate(ANF) if a<=t); return 20 if t>ANF[i]+VOLL-.02 else 1
if __name__=='__main__':
    if sys.argv[1]=='film': film(alles,sys.argv[4],int(sys.argv[2]),int(sys.argv[3]),proben)
    elif sys.argv[1]=='bogen': bogen(alles,[float(z) for z in sys.argv[3:]],sys.argv[2])
    else: print(round(GES,3),round(TEIL2,3),[round(a+VOLL,2) for a in ANF],round(T2,2))
    if sys.argv[1]=='ton':
        import ton
        P_=dict(zuendschnur=[('schnur',.22,.35),('knall',.77,.9)],handy=[('klick',.02,.5),('wusch',.42,.5)],wischkarte=[('wusch2',.6,.55)],muenze=[('muenze',.03,.45),('wusch',.8,.45)],schwapp=[('fluessig',.12,.4),('wusch2',.5,.4)],rauch=[('atem',.02,.45)],riss=[('papier',.18,.7),('papier',.6,.7)],schere=[('besteck',.12,.35),('besteck',.32,.35),('papier',.5,.4),('wusch',.78,.4)],blatt=[('papier',.4,.8)],buchstabe=[('wusch2',.62,.6)],tinte=[('korken',.27,.4),('wusch',.62,.4)],bleibt=[('wusch',.45,.5)])
        l=[(n,ANF[i]+VOLL+u*ue.DAUER[a],g) for i,a in enumerate(ART) for n,u,g in P_[a]]
        S_=[('stempel',0,.8),('wusch',.05,.25),('tippen',0,.5),('stempel',0,.9),('hinstellen',.3,.6),('wusch2',.22,.55),('papier',.14,.7),('stift',.12,.6),('tippen',0,.35),('radieren',.12,.45)]
        ton.legen(l+[(n,T2+k*SD+.22+d,g) for k,(n,d,g) in enumerate(S_)],GES,sys.argv[2])
