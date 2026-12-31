"""Schriftbewegungen und Figuren-Schnitte. d ist die Zeit seit dem Einsatz des Wortes in Sekunden, run ein gesetztes Wort aus ci.wort oder ci.passt."""
from ci import *
import kinetic as kt
def _q(col,a=1.): q=pt(col); q.setAlphaf(cl(a)); return q
def einschlag(c,run,col,d,vor=.18):
    """Wort kracht von oben ins Bild und staucht kurz. Aufprall bei d 0"""
    if d<-vor: return
    u=ein(seg(d,-vor,0)); s=mix(2.5,1,u); k=.10*math.exp(-d*14)*math.cos(d*46) if d>0 else 0; x,y=run.anchor(); c.save(); c.translate(x,y-420*(1-u)); c.rotate(-7*(1-u)); c.scale(s*(1+k),s*(1-k)); c.translate(-x,-y); c.drawPath(run.path,_q(col,u*5)); c.restore()
def pop(c,run,col,d,dauer=.24,lift=50):
    """Wort steigt ruhig auf seinen Platz, der Standard für Nebenwörter"""
    p=aus(d/dauer)
    if d<=0: return
    q=_q(col,p*2.2); s=9*(1-p)
    if s>.2: q.setMaskFilter(sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle,s))
    c.save(); c.translate(0,lift*(1-p)); c.drawPath(run.path,q); c.restore()
def tippen(c,run,col,d,takt=.05,strich=R):
    """Buchstabe für Buchstabe wie am Handy, mit Schreibstrich"""
    if d<0: return
    g=run.clusters; n=min(len(g),int(d/takt)+1)
    for k in g[:n]: c.drawPath(k.path,pt(col))
    l,t,r,b=g[n-1].ink
    if d<len(g)*takt+.1 or int(d*3)%2==0: c.drawRoundRect(sk.Rect.MakeXYWH(r+14,run.ink[1]-8,10,run.ink[3]-run.ink[1]+16),5,5,pt(strich))
def stempel(c,run,col,d,dreh=-7,rand=44):
    """Stempel knallt drauf, Rahmen und Wort in einer Farbe"""
    if d<-.12: return
    u=ein(seg(d,-.12,0)); s=mix(1.9,1,u)*(1+.05*feder(d,40,14)); x,y=run.anchor(); l,t,r,b=run.ink
    with um(c,x,y,s,dreh): c.drawRoundRect(sk.Rect.MakeLTRB(l-rand,t-rand*.8,r+rand,b+rand*.8),22,22,(lambda q:(q.setAlphaf(cl(u*3)),q)[1])(pt(col,14))); c.drawPath(run.path,_q(col,u*3))
def faelltum(c,run,col,d,seite=1):
    """Wort kippt um seine Ecke, rutscht ab und fällt aus dem Bild"""
    l,t,r,b=run.ink; e=max(0,d); w=min(96,520*e*e*1.1); f=max(0,e-.34); c.save(); c.translate(0,2600*f*f); c.rotate(seite*w,r if seite>0 else l,b); c.drawPath(run.path,pt(col)); c.restore()
def schnipsen(c,run,col,d,seite=1):
    """Wort wird weggeschnipst und trudelt aus dem Bild"""
    e=max(0,d); x,y=run.anchor(); c.save(); c.translate(seite*(2600*e*e+900*e),-700*e+1500*e*e); c.rotate(seite*340*e,x,y); c.drawPath(run.path,pt(col)); c.restore()
def zerschnitten(c,run,col,d):
    """Wort wird quer durchgeschnitten, die Hälften rutschen auseinander"""
    kt.divide(c,run,pt(col),0 if d<=0 else 46*aus(d/.4),origin=run.anchor(),normal=(.24,.97),slide=0 if d<=0 else 40*aus(d/.4))
def durchstreichen(c,run,col,d,farbe=R):
    """Roter Strich fährt durchs Wort, das Wort wird grau"""
    u=weich(d/.3); l,t,r,b=run.ink; c.drawPath(run.path,pt(misch(col,G,u*.8)))
    if d>0: c.drawLine(l-30,(t+b)/2+14,mix(l-30,r+30,u),(t+b)/2+14-28*u,pt(farbe,24))
def zaehler(c,ziel,size,x,y,col,d,dauer=.7,nach='',al=.5):
    """Zahl läuft hoch und staucht beim Ankommen"""
    d=math.floor(d*30+.5)/30; u=aus(d/dauer); s=1+.09*feder(d-dauer*.9,34,10); run=wort(f'{round(ziel*u):,}'.replace(',','.')+nach,size,x,y,al)
    if d<0: return
    with um(c,*run.anchor(),s): c.drawPath(run.path,pt(col))
class tinte_fliesst:
    """Die Tinte des alten Worts läuft ins neue Wort. Einmal bauen, dann at(c,d)"""
    def __init__(s,alt,neu,col,dauer=.42):
        a,b=alt.ink,neu.ink; m=60; x0,y0=int(min(a[0],b[0])-m),int(min(a[1],b[1])-m); s.r=(x0,y0,int(max(a[2],b[2])+m)-x0,int(max(a[3],b[3])+m)-y0); s.f=kt.InkFlow(kt.ink_mask(alt,s.r),kt.ink_mask(neu,s.r)); s.alt,s.neu,s.col,s.dauer=alt,neu,col,dauer
    def __call__(s,c,d):
        if d<=0 or d>=s.dauer: return c.drawPath((s.alt if d<=0 else s.neu).path,pt(s.col))
        m=np.clip(s.f.at(weich(d/s.dauer),stagger=.45),0,1); a=np.zeros((*m.shape,4),np.uint8)
        for k,v in enumerate((16,8,0)): a[...,k]=((s.col>>v)&255)*m
        a[...,3]=m*255; c.drawImage(sk.Image.fromarray(a,colorType=sk.kRGBA_8888_ColorType,alphaType=sk.kPremul_AlphaType),s.r[0],s.r[1])
def rein(d,von=1,weg=900,dauer=.5):
    """Versatz für Figur oder Gegenstand, der von der Seite kommt und weich steht"""
    return von*weg*(1-aus(d/dauer))
def stossen(d,x,y,z=.16,dauer=.5): 
    """Kamera drückt langsam auf einen Punkt zu: mit um(c,x,y,stossen(...))"""
    return 1+z*weich(d/dauer)
def beben(d,a=18): return a*feder(d,75,13)
