"""Ausschnitt "Meine Freunde kommen zuerst" als eine durchgehende Bewegung, sechs Verwandlungen. Aufruf wie demo.py: dauer | film VON BIS ZIEL | bogen ZIEL ZEIT ... | ton ZIEL"""
import sys
from ci import *; import uebergaenge as ue, schriftbewegung as mo
T=dict(kulisse=1.75,zeiger=3.95,verwandlung=5.95,blase=8.3,strich=10.1,falten=12.5); GES=15.3
E={k:v+ue.DAUER[k] for k,v in T.items()}; BODEN=1500
def raum(c,f):
    c.clear(f); c.drawRect(sk.Rect.MakeXYWH(0,BODEN,W,H-BODEN),pt({P:0xFFE6DECF,SAND:0xFFCFC6B5,R:0xFFB52F26}[f])); c.drawLine(-9,BODEN,W+9,BODEN,pt(K if f!=R else P,8 if f!=R else 6))
w=lambda s,b,y,f=IT,mx=250: passt(s,b,490,y,f=f,mx=mx)
A1,A2=w('MEINE FREUNDE',760,290),w('kommen zuerst',760,440,PF); B1,B2=w('DREI WOCHEN',620,250),w('verliebt',520,400,PF); C1,C2=w('NUR NOCH AUS',700,290),w('deiner Story',760,440,PF)
D1,D2,D3=w('ICH HAB',420,270),w('dich',520,450,PF,330),w('GEFRAGT',620,660); F1,F2=w('ICH HAB GRAD SO VIEL',760,290),w('Stress',620,470,PF,300); G1,G2=w('NACHTS',520,270),w('acht Minuten',760,430,PF)
UX,UY,UR=490,680,140
# 1 Kneipe (Pappwand)
def kneipe(c,t):
    raum(c,P); c.drawPath(A1.path,pt(K)); mo.pop(c,A2,R,t-.35,.3)
    c.drawLine(965,0,965,600,pt(K,7))
    for x,y in ((965,600),): p=sk.Path(); p.moveTo(x-34,y); p.lineTo(x+34,y); p.lineTo(x+92,y+92); p.lineTo(x-92,y+92); p.close(); c.drawPath(p,pt(K)); c.drawCircle(x,y+98,26,pt(HELL)); c.drawCircle(x,y+98,26,pt(K,7))
    person(c,'f_tim',t); person(c,'f_ben',t); theke(c)
def theke(c): c.drawRect(sk.Rect.MakeXYWH(-20,1690,W+40,400),pt(0xFFA79F92)); c.drawRect(sk.Rect.MakeXYWH(-20,1690,W+40,46),pt(0xFFCFC6B5)); c.drawLine(-20,1690,W+20,1690,pt(K,9)); c.drawLine(-20,1738,W+20,1738,pt(K,7))
def schatz(c,t): c.save(); c.translate(720*(1-aus((t-2.3)/.55)),0); person(c,'f_schatz',t-1.9); c.restore()
def du(c,t): person(c,'f_du',t)
# 2 verliebt
def liebe(c,t,mit_du=True):
    raum(c,SAND); mo.pop(c,B1,K,t-2.55); mo.pop(c,B2,R,t-2.8); ue.uhr(c,UX,UY,UR,-60,0); mit_du and schatz(c,t)
    for k in range(3):
        d=t-2.9-.28*k
        if d>0: z=.10*aus(d/.4); ding(c,'herz',545+(-60,70,10)[k]+14*math.sin(d*3+k),1130-150*d,z*2.2,8*math.sin(d*3+k),1-seg(d,.9,1.5))
    if mit_du: du(c,t)
# 3 leerer Stuhl
def leer(c,t): raum(c,P); mo.pop(c,C1,K,t-4.98); mo.pop(c,C2,R,t-5.2)
def leer_weg(c,t): raum(c,P); o=sanft((t-T['verwandlung'])/.22); c.saveLayerAlpha(None,round(255*(1-o))); c.translate(0,-60*o); c.drawPath(C1.path,pt(K)); c.drawPath(C2.path,pt(R)); c.restore()
def stuhl(c): ding(c,'stuhl',490,1160,1.8)
# 4 Handy mit Chat
TX,TY,TH=490,900,1420; TS=TH/H
BL=sk.Rect.MakeLTRB(250,1010,990,1330); ANT1,ANT2=wort('Wir',170,300,1105,0,PF),wort('schauen mal.',92,300,1238,0)
FR1,FR2=wort('Kommst du',92,140,610,0),wort('am Freitag?',92,140,730,0)
def chat(c,t,blase=True):
    c.clear(P); c.drawRect(sk.Rect.MakeWH(W,330),pt(HELL)); c.drawLine(0,330,W,330,pt(SAND,6)); c.drawCircle(170,240,56,pt(G)); c.drawPath(wort('Ben',76,260,240,0).path,pt(K))
    def bl(x0,y0,x1,y1,f,d,li):
        if d<=0: return False
        z=aus(d/.26)*(1+.04*feder(d,26,9)); x=x0 if li else x1; c.save(); c.translate(x,y1); c.scale(z,z); c.translate(-x,-y1); p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(x0,y0,x1,y1),66,66); c.drawPath(p,pt(f)); return True
    if bl(90,500,760,840,HELL,t-6.75,True): c.drawPath(FR1.path,pt(K)); c.drawPath(FR2.path,pt(K)); c.restore()
    if blase and bl(BL.left(),BL.top(),BL.right(),BL.bottom(),R,t-7.4,False): antwort(c); c.restore()
def antwort(c): c.drawPath(ANT1.path,pt(HELL)); c.drawPath(ANT2.path,pt(HELL))
def tel(c,t,blase=True): ue.telefon(c,TX,TY,TH,0,lambda k:chat(k,t,blase))
def zubild(c,f): c.save(); c.translate(TX,TY); c.scale(TS,TS); c.translate(-W/2,-H/2); f(c); c.restore()
_p=lambda x,y:(TX+(x-W/2)*TS,TY+(y-H/2)*TS); BR=sk.Rect.MakeLTRB(*_p(BL.left(),BL.top()),*_p(BL.right(),BL.bottom()))
def nurraum(c): raum(c,SAND)
# 5 gefragt
def gefragt(c,t):
    raum(c,R); o=ein((t-T['strich'])/.5); c.save(); c.translate(0,900*o); person(c,'f_frag',t-8.45); c.restore(); c.save(); c.translate(0,-900*o); mo.pop(c,D1,P,t-8.75); mo.einschlag(c,D2,HELL,t-9.12); mo.pop(c,D3,P,t-9.3); c.restore()
# 6 Sofa
def sofa(c):
    q=lambda l,o,r,u,e,f:(c.drawRoundRect(sk.Rect.MakeLTRB(l,o,r,u),e,e,pt(f)),c.drawRoundRect(sk.Rect.MakeLTRB(l,o,r,u),e,e,pt(K,12)))
    q(60,1290,920,1990,90,G)
def paar(c,t): sofa(c); person(c,'f_paar2',t-10.6); person(c,'f_paar1',t-10.6); [ (c.drawRoundRect(sk.Rect.MakeLTRB(l,1560,l+170,2000),70,70,pt(0xFFA79F92)),c.drawRoundRect(sk.Rect.MakeLTRB(l,1560,l+170,2000),70,70,pt(K,12))) for l in (-10,820)]
def stress(c,t): raum(c,P); paar(c,t); mo.pop(c,F1,K,t-11.35); mo.pop(c,F2,R,t-11.6)
# 7 Tippt am Tisch
ZIEL=(640,1010,560,7)
def vermiss(c):
    c.clear(P); c.drawRect(sk.Rect.MakeWH(W,330),pt(HELL)); c.drawLine(0,330,W,330,pt(SAND,6)); c.drawCircle(170,240,56,pt(R)); c.drawPath(wort('Du',84,260,240,0).path,pt(K))
    c.drawRoundRect(sk.Rect.MakeLTRB(150,560,990,1190),90,90,pt(R)); p=sk.Path(); p.moveTo(235,700); p.lineTo(235,860); p.lineTo(370,780); p.close(); c.drawPath(p,pt(HELL)); c.drawPath(p,pt(HELL,22)); [c.drawLine(450+k*46,780-h,450+k*46,780+h,pt(HELL,22)) for k,h in enumerate((30,70,110,55,95,40,120,80,35,60,25))]; c.drawPath(V1.path,pt(HELL))
V1=wort('8:00',230,570,1040)
def abend(c,t,handy=True):
    raum(c,SAND); person(c,'f_tippt',t-12.9); mo.pop(c,G1,K,t-13.75); mo.pop(c,G2,R,t-14.0)
    if handy: ue.telefon(c,*ZIEL,vermiss)
_v={}
def V(n,f): 
    if n not in _v: _v[n]=f()
    return _v[n]
def alles(c,t):
    for n in T:
        if t<T[n]: break
        if t<E[n]:
            u=(t-T[n])/ue.DAUER[n]
            if n=='kulisse': return ue.kulisse(c,u,ebene(lambda k:kneipe(k,t),'a'),ebene(lambda k:liebe(k,t,False),'n'),ebene(lambda k:(schatz(k,t),du(k,t)),'d'))
            if n=='zeiger': return ue.zeiger(c,u,ebene(lambda k:liebe(k,t),'a'),ebene(lambda k:(leer(k,t),stuhl(k)),'n'),UX,UY,UR)
            if n=='verwandlung': return V(n,lambda:ue.verwandlung(stuhl,lambda k:tel(k,6.4)))(c,u,lambda k:leer_weg(k,t),nurraum)
            if n=='blase': return ue.blase(c,u,lambda k:(nurraum(k),tel(k,t,u<.02)),ebene(lambda k:gefragt(k,t),'n'),BR,66*TS,lambda k:zubild(k,antwort))
            if n=='strich': return V(n,lambda:ue.strich(lambda k:paar(k,T[n]+ue.DAUER[n])))(c,u,ebene(lambda k:gefragt(k,t),'a'),ebene(lambda k:stress(k,t),'n'))
            if n=='falten': return ue.falten(c,u,ebene(lambda k:stress(k,t),'a'),ebene(lambda k:abend(k,t,False),'n'),ZIEL,lambda k:ue.telefon_flach(k,vermiss))
    if t<T['kulisse']: kneipe(c,t); du(c,t)
    elif t<T['zeiger']: liebe(c,t)
    elif t<T['verwandlung']: leer(c,t); stuhl(c)
    elif t<T['blase']: nurraum(c); tel(c,t)
    elif t<T['strich']: gefragt(c,t)
    elif t<T['falten']: stress(c,t)
    else: abend(c,t)
def proben(t):
    return 22 if any(T[n]-.01<t<E[n]+.01 for n in T) else 6
if __name__=='__main__':
    a=sys.argv
    if a[1]=='film': film(alles,a[4],int(a[2]),int(a[3]),proben)
    elif a[1]=='bogen': bogen(alles,[float(z) for z in a[3:]],a[2])
    elif a[1]=='ton':
        import ton; t=T; D=ue.DAUER
        ton.legen([('besteck',.35,.25),('wusch',t['kulisse']+.35,.45),('knall',t['kulisse']+.56*D['kulisse'],.75),('klick',t['zeiger']+.05,.5),('wusch2',t['zeiger']+.55,.5),('wusch',t['verwandlung']+.4,.35),('korken',t['verwandlung']+.72,.35),('klick',6.75,.4),('tippen',6.95,.3),('klick',7.4,.5),('korken',t['blase']+.1,.35),('wusch2',t['blase']+.33,.5),('stempel',9.12,.7),('stift',t['strich']+.02,.6),('stift',t['strich']+.42,.6),('wusch',t['strich']+1.1,.35),('papier',t['falten']+.25,.7),('papier',t['falten']+.58,.7),('wusch',t['falten']+.95,.35),('hinstellen',E['falten']-.03,.4)],GES,a[2])
    else: print(GES,T)
