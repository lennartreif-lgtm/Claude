"""Übergänge. Jeder wächst aus einem Gegenstand. Aufruf: NAME(c, u, alt, neu, ...), u läuft gleichmäßig von 0 bis 1, alt(c) und neu(c) malen die Szenen.
Die Kurven sitzen in den Übergängen. Bei u 0 steht genau alt, bei u 1 genau neu. Empfohlene Dauer steht in DAUER."""
from ci import *
DAUER=dict(zuendschnur=1.5,handy=.65,wischkarte=.7,muenze=.85,schwapp=.9,rauch=.8,riss=.7,schere=1.,blatt=.8,buchstabe=.7,tinte=.8,bleibt=.6,kulisse=1.05,zeiger=1.1,verwandlung=.95,blase=.65,strich=1.35,falten=1.25,hinein=.9,kreise=.75,ausschlag=.7,pullover=.8,balken=.95,tueren=.8,lichtkegel=1.05)
def _in(c,p,f):
    c.save(); c.clipPath(p,doAntiAlias=True); f(c); c.restore()
def _schatten(c,p,x=0,y=10,s=18,a=.35): c.save(); c.translate(x,y); c.drawPath(p,sk.Paint(AntiAlias=True,Color4f=sk.Color4f(.1,.09,.08,a),MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle,s))); c.restore()
def _rand(c,p,b=12): c.drawPath(p,pt(K,b))
def _deckt(cx,cy,rx,ry):
    """Vergrößerung, bei der eine um cx, cy gesetzte Szene die Öffnung ganz füllt"""
    return max(2*max(cx-max(0,cx-rx),min(W,cx+rx)-cx)/W,2*max(cy-max(0,cy-ry),min(H,cy+ry)-cy)/H)
def loch(run,i):
    """Innenform eines Buchstabens (O, D, R), i ist die Stelle im Wort"""
    m=sk.PathMeasure(run.clusters[i].path,True); k=[]
    while True:
        p=sk.Path(); m.getSegment(0,m.getLength(),p,True); p.close(); k.append(p)
        if not m.nextContour(): break
    return min(k,key=lambda p:p.getBounds().width()*p.getBounds().height())
def funke(c,x,y,t,s=1.):
    c.drawPath(stern(x,y,46*s*(1+.16*math.sin(t*61)),9,.38,t*9),pt(R)); c.drawPath(stern(x,y,27*s,7,.42,-t*13),pt(HELL))
def zuendschnur(c,u,alt,neu,schnur,t=0.,farbe=K):
    """Funke läuft die Schnur entlang, am Ende knallt es, der Stern öffnet die neue Szene. schnur: sk.Path, Ende = Gegenstand"""
    m=sk.PathMeasure(schnur,False); l=m.getLength(); g=weich(seg(u,0,.2)); f=seg(u,.2,.76)**1.25; k=seg(u,.76,1); e,_=m.getPosTan(l-.01)
    if k<=0:
        with um(c,e.x(),e.y(),1+.06*ein(seg(u,.5,.76))): 
            alt(c)
            if u>0:
                s=sk.Path(); m.getSegment(max(1-g,f)*l,l,s,True); c.drawPath(s,pt(farbe,10))
                if u>.2:
                    p,_=m.getPosTan(f*l)
                    for i in range(26):
                        rg=random.Random(i); a=(u*9+rg.random())%1; c.drawCircle(p.x()+rg.uniform(-90,90)*a,p.y()-60*a*rg.random()+150*a*a,7*(1-a),pt(R if i%3 else farbe))
                    funke(c,p.x(),p.y(),t,1+.6*seg(u,.6,.76))
        return
    if k>=1: return neu(c)
    z=mix(330,2600,sanft(seg(k,.22,1))**1.6)*(.7+.3*aus(k/.12)); st=stern(e.x(),e.y(),z,15,.68,.1+.25*k); alt(c); _schatten(c,st); c.drawPath(st,pt(HELL,64)); _in(c,st,neu); _rand(c,st,14)
def _geraet(x,y,h):
    s=h/H; r=sk.RRect.MakeRectXY(sk.Rect.MakeXYWH(x-W*s/2,y-h/2,W*s,h),86*s,86*s); p=sk.Path(); p.addRRect(r); return p,s
def handy(c,u,alt,neu,x=690,y=1010,h=760,dreh=6):
    """Rückzoom: Die ganze alte Szene war nur ein Bild auf dem Handy. Rückwärts (u von 1 nach 0) fährt man hinein"""
    if u<=0: return alt(c)
    q=weich(u); neu(c); cx,cy,hh,d=mix(W/2,x,q),mix(H/2,y,q),H*(h/H)**q,dreh*q; p,s=_geraet(cx,cy,hh); b=62*s*min(1,q*6)
    c.save(); c.rotate(d,cx,cy); _schatten(c,p,0,24,40,.4*q); c.drawPath(p,pt(K,2*b+2)); c.drawPath(p,pt(K)); c.save(); c.clipPath(p,doAntiAlias=True); c.translate(cx,cy); c.scale(s,s); c.translate(-W/2,-H/2); alt(c); c.restore()
    c.drawRoundRect(sk.Rect.MakeXYWH(cx-120*s,cy-hh/2+34*s,240*s,50*s),25*s,25*s,pt(K,Alphaf=min(1,q*3))); c.restore()
def wischkarte(c,u,alt,neu,richtung=1):
    """Die Szene wird zur Karte und fliegt zur Seite weg, die nächste liegt schon darunter"""
    a=weich(seg(u,0,.34)); f=ein(seg(u,.3,.86)); n=weich(seg(u,.4,1)); c.clear(SAND)
    def karte(z,g,x=0.,d=0.):
        p=sk.Path(); p.addRRect(sk.RRect.MakeRectXY(sk.Rect.MakeWH(W,H),90*(1-z)*5,90*(1-z)*5)); c.save(); c.translate(W/2+x,H/2+abs(x)*.1); c.rotate(d); c.scale(z,z); c.translate(-W/2,-H/2)
        if z<.999: _schatten(c,p,0,20,36,.35)
        _in(c,p,g); 
        if z<.999: _rand(c,p,16*min(1,(1-z)*9))
        c.restore()
    karte(mix(mix(.72,.76,a),1,n),neu)
    if f<1: karte(mix(1,.8,a),alt,richtung*(1500*f-60*math.sin(math.pi*seg(u,.1,.42))),richtung*(20*f-4*math.sin(math.pi*seg(u,.1,.42))))
def muenze(c,u,alt,neu,x=540,y=1000,name='muenze'):
    """Münze wird hochgeschnippt, dreht sich, auf ihrer Rückseite liegt die neue Szene"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    alt(c); f=seg(u,0,.62); g=ein(seg(u,.5,1)); w=math.pi*3*weich(f)*1.0; sx=math.cos(w); yy=y-420*math.sin(math.pi*f)*(1-g); r=mix(190,1250,g); cx,cy=mix(x,W/2,g),mix(yy,H/2,g)
    p=sk.Path(); p.addOval(sk.Rect.MakeLTRB(cx-r*max(.03,abs(sx)),cy-r,cx+r*max(.03,abs(sx)),cy+r)); _schatten(c,p,0,18,24,.35)
    if sx>0: ding(c,name,cx,cy,r/192,0,1,max(.03,sx)) 
    else: c.save(); c.clipPath(p,doAntiAlias=True); c.translate(cx,cy); z=_deckt(cx,cy,r,r); c.scale(z*mix(max(.03,-sx),1,g),z); c.translate(-W/2,-H/2); neu(c); c.restore(); _rand(c,p,mix(26,14,g))
def schwapp(c,u,alt,neu,farbe=R,t=0.,schaum=True,hoch=False):
    """Flüssigkeit steigt durchs Bild, darunter kommt die neue Szene hoch"""
    q=sanft(u); oben=mix(H+170,-1500,q) if hoch else mix(H+120,-760,q); unten=oben+(mix(300,1300,math.sin(math.pi*q)) if hoch else mix(260,620,math.sin(math.pi*q))); alt(c)
    def welle(y,a,ph):
        p=sk.Path(); p.moveTo(-20,H+900); p.lineTo(-20,y)
        for x in range(-20,W+41,20): p.lineTo(x,y+a*math.sin(x/170+ph)+a*.45*math.sin(x/71-ph*1.7))
        p.lineTo(W+20,H+900); p.close(); return p
    o=welle(oben,34,u*8+t*3); 
    if schaum: s=welle(oben-(120 if hoch else 46),30,u*8+t*3+.5); c.drawPath(s,pt(HELL)); _rand(c,s,10)
    c.drawPath(o,pt(farbe)); _rand(c,o,10); rg=random.Random(4)
    for i in range(16): c.drawCircle(rg.uniform(40,1040),oben+90+((i*97)%440)*(unten-oben-120)/440-60*math.sin(u*5+i),rg.uniform(7,20),pt(misch(farbe,HELL,.45),6))
    if unten<H+100: n=welle(unten,30,-u*7); _in(c,n,neu); _rand(c,n,10)
def rauch(c,u,alt,neu,x=640,y=1180):
    """Aus einem Punkt quellen Wolken, in den Wolken liegt die neue Szene"""
    if u>=1: return neu(c)
    alt(c); rg=random.Random(11); ps=[]
    for i in range(30):
        a=i*2.4; w=math.sqrt(i/30)*1.12; d=sanft(seg(u,.36*w,.36*w+.6)); r=rg.uniform(300,390)*d
        if r>2: ps.append((mix(x,W/2+math.cos(a)*w*700,d),mix(y,H/2+math.sin(a)*w*1180,d)-40*u,r))
    def alle(plus):
        p=sk.Path()
        for X,Y,q in ps:
            if q+plus>1: p.addCircle(X,Y,q+plus)
        return p
    if not ps: return
    v=min(1,u*5); c.drawPath(alle(78*v),pt(K)); c.drawPath(alle(68*v),pt(HELL)); c.drawPath(alle(0),pt(K)); _in(c,alle(-9),neu)
def _zacken(y,seed=3,a=36,n=26):
    rg=random.Random(seed); return [(W*i/n,y+rg.uniform(-a,a)+(i/n-.5)*-150) for i in range(n+1)]
def riss(c,u,alt,neu,y=930):
    """Das ganze Bild reißt wie Papier von links nach rechts, die Hälften fliegen auseinander"""
    if u<=0: return alt(c)
    neu(c); r=weich(seg(u,0,.42)); f=ein(seg(u,.26,1)); z=_zacken(y); X=mix(-40,W+40,r)
    for sd in (-1,1):
        off=lambda x: sd*26*cl((X-x)/260); q=[(x,yy+off(x)) for x,yy in z]; p=sk.Path(); p.moveTo(-60,-200 if sd<0 else H+200); [p.lineTo(*v) for v in [(-60,q[0][1])]+q+[(W+60,q[-1][1])]]; p.lineTo(W+60,-200 if sd<0 else H+200); p.close()
        c.save(); c.translate(-40*f*sd,sd*1500*f); c.rotate(sd*9*f,0,y); c.save(); c.translate(0,-sd*16); c.scale(1,1); w=sk.Path(p); c.restore()
        if f>0: _schatten(c,p,0,14*sd,26,.4)
        _in(c,p,lambda k:(k.translate(0,0),alt(k))); k=sk.Path(); v=[a for a in q if a[0]<=X+40] or q[:1]; k.moveTo(*v[0]); [k.lineTo(*a) for a in v[1:]]; c.save(); c.clipPath(p,doAntiAlias=True); c.drawPath(k,pt(HELL,44)); c.restore(); c.drawPath(k,pt(K,5)); c.restore()
def schere(c,u,alt,neu,x=540):
    """Schere fährt von unten hoch und schneidet das Bild auf, die Hälften klappen weg"""
    if u<=0: return alt(c)
    neu(c); s=weich(seg(u,0,.58)); Y=mix(H+260,-420,s); f=ein(seg(u,.44,1))
    for sd in (-1,1):
        p=sk.Path(); off=lambda y: sd*30*cl((y-Y-60)/420); rx=x+sd*1400; p.moveTo(rx,-120); 
        for y in range(-120,H+161,40): p.lineTo(x+off(y),y)
        p.lineTo(rx,H+160); p.close(); c.save(); c.translate(sd*900*f,120*f); c.rotate(sd*16*f,x+sd*540,H); f>0 and _schatten(c,p,sd*10,0,24,.35*min(1,f*8)); _in(c,p,alt); c.save(); c.clipPath(p,doAntiAlias=True); k=sk.Path(); k.moveTo(x+off(H+160),H+160); [k.lineTo(x+off(y),y) for y in range(H+160,int(max(-120,Y+60)),-40)]; c.drawPath(k,pt(HELL,20)); c.drawPath(k,pt(K,8)); c.restore(); c.restore()
    if s<1:
        a=9+9*math.sin(s*42)
        ding(c,'schere',x,Y+90,1.05,0,1,1+.018*a)
def blatt(c,u,alt,neu,rueck=HELL):
    """Das Bild wird wie ein Kalenderblatt von rechts unten umgeklappt"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    q=mix(sanft(u),u,.35); n=np.array([math.cos(.62),math.sin(.62)]); e=np.array([W,H],float)@n; d=mix(e,-40,q); 
    def halb(vz):
        ps=[]; ec=[(0,0),(W,0),(W,H),(0,H)]
        for i in range(4):
            a,b=np.array(ec[i],float),np.array(ec[(i+1)%4],float); da,db=vz*(a@n-d),vz*(b@n-d)
            if da<=0: ps.append(a)
            if da*db<0: ps.append(a+(b-a)*da/(da-db))
        p=sk.Path(); [ (p.lineTo if i else p.moveTo)(float(v[0]),float(v[1])) for i,v in enumerate(ps)]; p.close(); return p
    neu(c); liegt=halb(1)
    if not liegt.isEmpty(): _in(c,liegt,alt)
    weg=halb(-1); m=sk.Matrix(); nx,ny=n; m.setAll(1-2*nx*nx,-2*nx*ny,2*d*nx,-2*nx*ny,1-2*ny*ny,2*d*ny,0,0,1); f=sk.Path(); weg.transform(m,f); _schatten(c,f,16,20,40,.45); c.drawPath(f,pt(rueck))
    a,b=n*d,n*(d-330); c.drawPath(f,sk.Paint(AntiAlias=True,Shader=sk.GradientShader.MakeLinear([sk.Point(*map(float,a)),sk.Point(*map(float,b))],[0x55000000,0x00000000]))); _rand(c,f,8)
def buchstabe(c,u,alt,neu,run,i):
    """Fahrt durch das Loch eines Buchstabens. run: gesetztes Wort in alt, i: Stelle des Buchstabens"""
    if u>=1: return neu(c)
    if u<=0: return alt(c)
    p=i if isinstance(i,sk.Path) else loch(run,i); b=p.getBounds(); x,y,rx,ry=b.centerX(),b.centerY(),b.width()/2,b.height()/2; q=mix(sanft(u),ein(u),.45); z=(1750/ry)**q; cx,cy=mix(x,W/2,q),mix(y,H/2,q)
    c.save(); c.translate(cx,cy); c.scale(z,z); c.translate(-x,-y); alt(c); c.scale(1,1); c.restore()
    m=sk.Matrix(); m.setTranslate(-x,-y); m.postScale(z*1.015,z*1.015); m.postTranslate(cx,cy); o=sk.Path(); p.transform(m,o); k=_deckt(cx,cy,rx*z*1.02,ry*z*1.02); c.save(); c.clipPath(o,doAntiAlias=True); c.translate(cx,cy); c.scale(k,k); c.translate(-W/2,-H/2); neu(c); c.restore()
def tinte(c,u,alt,neu,x=540,y=960):
    """Tropfen fällt, der Fleck breitet sich aus und wird zur neuen Szene"""
    alt(c); f=seg(u,0,.28)
    if 0<u<=.28: yy=mix(-120,y,ein(f)**.7); p=sk.Path(); p.moveTo(x,yy-120); p.cubicTo(x+16,yy-60,x+52,yy-34,x+52,yy+10); p.cubicTo(x+52,yy+70,x-52,yy+70,x-52,yy+10); p.cubicTo(x-52,yy-34,x-16,yy-60,x,yy-120); c.drawPath(p,pt(K)); return
    if u<=0: return
    if u>=1: return neu(c)
    q=seg(u,.28,1); rg=random.Random(5); R0=1650*(.10*aus(q*6)+.9*sanft(q)**1.4); ph=[rg.uniform(0,6.28) for _ in range(5)]
    def fleck(r,z):
        p=sk.Path(); n=150
        for i in range(n):
            a=2*math.pi*i/n; k=1+z*(.09*math.sin(3*a+ph[0])+.08*math.sin(5*a+ph[1])+.05*math.sin(8*a+ph[2])); (p.lineTo if i else p.moveTo)(x+r*k*math.cos(a),y+r*k*math.sin(a))
        p.close(); return p
    rr=R0+70*aus(q*5)
    for i in range(14): a=rg.uniform(0,6.28); d=rr*1.12+rg.uniform(20,200)*aus(q*4); c.drawCircle(x+d*math.cos(a),y+d*math.sin(a),rg.uniform(8,30)*(1-.4*q),pt(K))
    c.drawPath(fleck(rr,1),pt(K)); i=max(0,R0-90); 
    if i>0: _in(c,fleck(i,1),neu)
def bleibt(c,u,alt,neu,gegenstand,x=540,y=1100,richtung=-1):
    """Der Gegenstand bleibt stehen, die Welt dahinter schiebt sich weiter. gegenstand(c,u) malt ihn"""
    q=weich(u); b=W+60
    for f,o in ((alt,0),(neu,-richtung*b)):
        X=o+richtung*b*q
        if abs(X)<W: c.save(); c.translate(X,0); c.clipRect(sk.Rect.MakeWH(W,H),doAntiAlias=True); f(c); c.restore()
    X=(richtung*b*q)+(W if richtung<0 else -60); c.drawRect(sk.Rect.MakeXYWH(X,0,60,H),pt(K))
    gegenstand(c,u)
# ---------- Zweite Reihe (31.12.2026): Verwandlungen statt Wischer ----------
def kulisse(c,u,alt,neu,vorn=None,auge=1250,f=1700,staub=True):
    """Die Welt war nur eine Pappwand: Sie kippt nach hinten um und liegt am Boden. vorn(c) (die Person) bleibt einfach stehen"""
    if u<=0: alt(c); return vorn and vorn(c)
    a=seg(u,0,.56); th=math.pi/2*(a**2.6); h=u-.56
    if h>0: th-=.085*abs(math.sin(h*21))*math.exp(-h*13)
    py=H+900*ein(seg(u,.7,1)); neu(c); q=[]
    for x,y in ((0,0),(W,0),(W,H),(0,H)):
        z=(H-y)*math.sin(th); k=f/(f+z); q.append(sk.Point(W/2+(x-W/2)*k,auge+(py-(H-y)*math.cos(th)-auge)*k))
    if u<1:
        m=sk.Matrix(); m.setPolyToPoly([sk.Point(0,0),sk.Point(W,0),sk.Point(W,H),sk.Point(0,H)],q); c.save(); c.concat(m); r=sk.Path(); r.addRect(sk.Rect.MakeWH(W,H))
        if a>.02: _schatten(c,r,0,0,30,.5*min(1,a*4))
        alt(c); c.drawRect(sk.Rect.MakeWH(W,H),pt(K,Alphaf=.0)); g=pt(K); g.setAlphaf(.30*math.sin(th)); c.drawRect(sk.Rect.MakeWH(W,H),g); a>.02 and c.drawPath(r,pt(K,16)); c.restore()
        if h>0 and staub:
            rg=random.Random(2); d=h/.44
            for i in range(14):
                sd=1 if i%2 else -1; x=W/2+sd*(300+rg.uniform(0,170)+260*aus(d)); y=q[0].y()+rg.uniform(-10,60)-90*aus(d)*rg.random(); rr=rg.uniform(14,40)*math.sin(math.pi*cl(d))
                if rr>1: c.drawCircle(x,y,rr,pt(HELL)); c.drawCircle(x,y,rr,pt(K,6))
    if vorn:
        s=1-.035*feder(h,34,11) if h>0 else 1; c.save(); c.translate(W/2,H); c.scale(2-s,s); c.translate(-W/2,-H); vorn(c); c.restore()
def uhr(c,x,y,r,std=0.,mi=0.,al=1.,lang=0.):
    """Wanduhr. std und mi in Grad"""
    if al<=.01: return
    c.save(); c.translate(x,y); c.scale(al,al); c.drawCircle(0,0,r,pt(HELL)); c.drawCircle(0,0,r,pt(K,12))
    for k in range(12): c.save(); c.rotate(k*30); c.drawLine(0,-r*.84,0,-r*(.72 if k%3 else .64),pt(K,7)); c.restore()
    c.save(); c.rotate(std); c.drawLine(0,12,0,-r*.42,pt(K,15)); c.restore(); c.save(); c.rotate(mi); c.drawLine(0,20,0,-r*.68,pt(K,11)); c.restore(); c.drawCircle(0,0,15,pt(R)); c.drawCircle(0,0,15,pt(K,6)); c.restore()
def zeiger(c,u,alt,neu,x,y,r):
    """Der Zeiger der Uhr wird so lang wie das Bild und fegt einmal herum, hinter ihm ist es später"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    g=weich(seg(u,0,.2)); w=360*sanft(seg(u,.13,.86)); e=weich(seg(u,.82,1)); l=mix(r*.68,2300,g)*(1-e); alt(c)
    if w>0:
        p=sk.Path()
        if w<359.9: p.moveTo(x,y); p.arcTo(sk.Rect.MakeLTRB(x-2500,y-2500,x+2500,y+2500),-90,w,False); p.close()
        else: p.addRect(sk.Rect.MakeWH(W,H))
        _in(c,p,neu)
    for a in ((0,w) if w>1 else (0,)):
        c.save(); c.translate(x,y); c.rotate(a); c.drawLine(0,0,0,-l,pt(K,mix(11,16,g))); c.restore()
    uhr(c,x,y,r,30*w/360-60,w,1-e)
def maske(malen):
    """Deckung einer Ebene als Feld in halber Größe"""
    o=sk.Surface(W//2,H//2); k=o.getCanvas(); k.scale(.5,.5); malen(k); return o.toarray(colorType=sk.kRGBA_8888_ColorType)[...,3]
def feld(m):
    """Abstand zur Kante, innen negativ, in Bildpunkten"""
    b=(m>127).astype(np.uint8); return (cv2.distanceTransform(1-b,cv2.DIST_L2,5)-cv2.distanceTransform(b,cv2.DIST_L2,5)).astype(np.float32)*2
def _alpha(d,kante=2.4):
    a=np.clip(.5-d/kante,0,1)*255; z=np.zeros((*a.shape,4),np.uint8); z[...,3]=a; return z
def _tinte(c,d,col):
    z=_alpha(d); al=z[...,3].astype(np.uint16)
    for k,v in enumerate((16,8,0)): z[...,k]=((col>>v)&255)*al//255
    c.drawImageRect(sk.Image.fromarray(z,colorType=sk.kRGBA_8888_ColorType,alphaType=sk.kPremul_AlphaType),sk.Rect.MakeWH(W,H),sk.SamplingOptions(sk.CubicResampler.Mitchell()))
def durch(c,d,malen):
    """malen nur dort zeigen, wo das Abstandsfeld negativ ist"""
    c.saveLayer(None,None); malen(c); q=sk.Paint(BlendMode=sk.BlendMode.kDstIn); i=sk.Image.fromarray(_alpha(d),colorType=sk.kRGBA_8888_ColorType,alphaType=sk.kPremul_AlphaType); c.drawImageRect(i,sk.Rect.MakeWH(W,H),sk.SamplingOptions(sk.CubicResampler.Mitchell()),q); c.restore()
class verwandlung:
    """Ein Gegenstand wird zu Tusche, fließt in eine neue Form und ist dann ein anderer Gegenstand. a(c), b(c) malen die Gegenstände"""
    def __init__(s,a,b,von=K,nach=K,ring=False): s.von,s.nach,s.ring=von,nach,ring; s.a,s.b=a,b; s.fa,s.fb=feld(maske(a)),feld(maske(b)); y,x=np.nonzero(s.fb<0); s.m=(float(x.mean()*2),float(y.mean()*2)); s.r=float(np.hypot(x*2-s.m[0],y*2-s.m[1]).max())+20
    def __call__(s,c,u,alt,neu):
        """alt, neu: die Szenen ohne die beiden Gegenstände"""
        alt(c); g=sanft(seg(u,.15,.75))
        if s.ring:  # die neue Szene geht als harter Kreis hinter dem Gegenstand auf, nichts wird grau
            f=weich(seg(u,.18,.68)); p=sk.Path(); p.addCircle(mix(s.m[0],W/2,f),mix(s.m[1],H/2,f),1180*f)
            if f>=1: neu(c)
            elif f>0: _schatten(c,p,0,0,26,.4); _in(c,p,neu); _rand(c,p,24)
        elif g>0: c.saveLayerAlpha(None,round(255*g)); neu(c); c.restore()
        k=sanft(seg(u,0,.2)); w=weich(seg(u,.16,.74)); o=weich(seg(u,.5,.9) if s.ring else seg(u,.66,1))
        if u<.2: s.a(c)
        if u>=1: return s.b(c)
        d=(s.fa*(1-w)+s.fb*w).astype(np.float32); q=math.sin(math.pi*w)
        if q>.02: d=cv2.GaussianBlur(d,(0,0),.5+44*q**.7,borderType=cv2.BORDER_REPLICATE)-34*q  # Tusche fließt rund, ohne Ecken
        col=misch(s.von,s.nach,sanft(seg(w,.5,.97)))
        if k<1: c.saveLayerAlpha(None,round(255*k)); _tinte(c,d,col); c.restore()
        else: _tinte(c,d,col)
        if o>0: p=sk.Path(); p.addCircle(*s.m,s.r*o); _in(c,p,s.b)
def blase(c,u,alt,neu,rect,rad=60,inhalt=None,farbe=R):
    """Die Sprechblase wächst, bis sie selbst die neue Szene ist. rect: sk.Rect der Blase in alt, neu hat dieselbe Grundfarbe"""
    if u>=1: return neu(c)
    q=weich(u); x,y=rect.centerX(),rect.centerY(); v=.035*math.sin(math.pi*seg(u,0,.3)); z=1+.5*q
    c.save(); c.translate(x,y); c.scale(z,z); c.translate(-x,-y); alt(c); c.restore()
    r=sk.Rect.MakeLTRB(mix(rect.left(),-30,q)+v*rect.width(),mix(rect.top(),-30,q)+v*rect.width(),mix(rect.right(),W+30,q)-v*rect.width(),mix(rect.bottom(),H+30,q)-v*rect.width()); p=sk.Path(); p.addRoundRect(r,mix(rad,40,q),mix(rad,40,q)); _schatten(c,p,0,16,30,.3*min(1,u*6)); c.drawPath(p,pt(farbe))
    if q>.0: c.save(); c.clipPath(p,doAntiAlias=True); c.saveLayerAlpha(None,round(255*seg(q,.06,.2))); neu(c); c.restore(); c.restore()
    if inhalt and u<.3:
        c.save(); c.translate(r.centerX(),r.centerY()); k=1+.9*q; c.scale(k,k); c.translate(-x,-y); c.saveLayerAlpha(None,round(255*(1-sanft(seg(u,.02,.26))))); inhalt(c); c.restore(); c.restore()
class strich:
    """Die Bodenlinie löst sich, zeichnet mit einem Strich die Umrisse der nächsten Szene, dann wächst die Farbe aus der Zeichnung heraus"""
    def __init__(s,ding,boden=1500):
        m=maske(ding); s.f=feld(m); s.g=cv2.GaussianBlur(s.f,(0,0),26); s.y=np.repeat((np.arange(H//2,dtype=np.float32)*2)[:,None],W//2,1); s.o=float(s.y[s.f<0].min()); k=max(cv2.findContours((m>127).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0,:].astype(np.float32)*2
        k=k[k[:,1]<H-6]; n=len(k); j=int(np.argmax(np.hypot(*(np.roll(k,1,0)-k).T))); k=np.roll(k,-j,0); w=np.ones(15)/15; e=np.pad(k,((7,7),(0,0)),'edge'); k=np.stack([np.convolve(e[:,i],w,'valid') for i in (0,1)],1)[::5]
        if k[0][0]<k[-1][0]: k=k[::-1]
        p=sk.Path(); p.moveTo(-40,boden); p.lineTo(W-160,boden); p.cubicTo(W+130,boden,W+120,H-30,*map(float,k[0])); [p.lineTo(float(a),float(b)) for a,b in k[1:]]; s.p=p; s.m=sk.PathMeasure(p,False); s.l=s.m.getLength()
    def __call__(s,c,u,alt,neu,farbe=P):
        if u<=0: return alt(c)
        if u>=1: return neu(c)
        alt(c); z=mix(0,s.l,sanft(seg(u,0,.6))); a=mix(0,s.l,sanft(seg(u,.12,.60))*.42); a=min(a,s.l*.42); q=sk.Path(); s.m.getSegment(min(a,z),z,q,True)
        i=sanft(seg(u,.42,.69)); o=ein(seg(u,.69,1)); f=np.maximum(s.f,mix(H+20,s.o-20,i)-s.y)
        if o>0: f=np.minimum(f,(s.f*(1-min(1,o*9))+s.g*min(1,o*9))-2300*o)
        if i>0: durch(c,f,neu)
        if u<.8: g=pt(farbe if o<=0 else K,mix(6,11,min(1,u*8))); g.setAlphaf(1-seg(u,.7,.8)); c.drawPath(q,g)
def falten(c,u,alt,neu,ziel,karte,rueck=HELL,druck=lambda c:None):
    """Die ganze Szene wird zweimal gefaltet und ist am Ende das Handy (oder der Brief) in der nächsten. ziel=(x,y,hoehe,drehung), karte(c) malt es in 1080 x 1920. druck(c): Aufdruck auf der Rückseite, 540 x 960"""
    if u<=0: return alt(c)
    neu(c); a,b,e=weich(seg(u,0,.36)),weich(seg(u,.28,.62)),weich(seg(u,.52,1)); X,Y,hh,dr=ziel
    # Karte: 540 x 960, zuerst links oben in der gefalteten Szene, dann im Ziel
    s=mix(mix(1,.84,sanft(seg(u,0,.3))),hh/960,e); cx=mix(mix(W/2,W/4,b),W/4,e); cy=mix(mix(H/2,H/4,a),H/4,e); px,py=mix(W/2,X,e),mix(H/2,Y,e)-430*math.sin(math.pi*seg(u,.06,.84))**.7; fl=math.cos(math.pi*e)
    c.save(); c.translate(px,py); c.rotate(dr*e+6*math.sin(math.pi*seg(u,.1,.6))); c.scale(s*(1 if e<=0 else max(.02,abs(fl))),s); c.translate(-cx,-cy)
    def tafel(l,t,r,bb,sx,sy,ax,ay,f,schatt):
        c.save(); c.translate(ax,ay); m=sk.Matrix(); c.scale(sx,sy); c.translate(-ax,-ay); p=sk.Path(); p.addRect(sk.Rect.MakeLTRB(l,t,r,bb)); f(p)
        if schatt>0: g=pt(K); g.setAlphaf(schatt); c.drawPath(p,g)
        c.drawPath(p,pt(K,9)); c.restore()
    szene=lambda p:_in(c,p,alt); papier=lambda p:c.drawPath(p,pt(rueck))
    def bedruckt(sx=1,sy=1):
        def f(p): papier(p); c.save(); c.translate(W*(sx<0),H*(sy<0)); c.scale(sx,sy); druck(c); c.restore()
        return f
    if b<1 and e<.5:
        voll=sk.Path(); voll.addRect(sk.Rect.MakeLTRB(0,0,W*(1-min(.5,b)),H/2 if a>.5 else mix(H,H/2,a*2))); _schatten(c,voll,0,24,40,.45*min(1,u*8))
    if a<1:
        tafel(0,0,W,H/2,1,1,0,0,szene,0); k=math.cos(math.pi*a)
        tafel(0,H/2,W,H,1,k if abs(k)>.004 else .004,0,H/2,szene if k>0 else bedruckt(1,-1),.28*math.sin(math.pi*a))
    elif b<1:
        tafel(0,0,W/2,H/2,1,1,0,0,bedruckt(),0); k=math.cos(math.pi*b); tafel(W/2,0,W,H/2,k if abs(k)>.004 else .004,1,W/2,0,papier if k>0 else bedruckt(-1,1),.28*math.sin(math.pi*b))
    elif fl>0:
        p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(0,0,W/2,H/2),43*e*2,43*e*2); _schatten(c,p,0,20,34,.4); c.drawPath(p,pt(rueck)); druck(c); c.drawPath(p,pt(K,9))
    if fl<=0: c.scale(.5,.5); karte(c)
    c.restore()
def telefon(c,x,y,h,dreh,inhalt):
    """Handy mit Inhalt, inhalt(c) malt in 1080 x 1920"""
    c.save(); c.translate(x,y); c.rotate(dreh); s=h/H; c.scale(s,s); c.translate(-W/2,-H/2); telefon_flach(c,inhalt); c.restore()
def telefon_flach(c,inhalt):
    p=sk.Path(); p.addRoundRect(sk.Rect.MakeWH(W,H),150,150); c.drawPath(p,pt(K)); q=sk.Path(); q.addRoundRect(sk.Rect.MakeLTRB(44,44,W-44,H-44),112,112); _in(c,q,inhalt); c.drawRoundRect(sk.Rect.MakeXYWH(W/2-130,84,260,56),28,28,pt(K))
def _loglin(a,b,u): return a*(b/a)**u
def hinein(c,u,alt,neu,ziel,inhalt):
    """Kamera fährt ins Handy, sein Bildschirm wird die nächste Szene. alt malt die Szene ohne Handy, ziel=(x,y,hoehe,drehung), inhalt(c) ist der alte Bildschirm, er wird nach oben weggewischt"""
    q=weich(u); x,y,h,dr=ziel; z=_loglin(h/H,1,q); cx,cy=mix(x,W/2,q),mix(y,H/2,q); g=z*H/h
    if q<.98: c.save(); c.translate(cx,cy); c.rotate(-dr*q); c.scale(g,g); c.translate(-x,-y); alt(c); c.restore()
    c.save(); c.translate(cx,cy); c.rotate(dr*(1-q)); c.scale(z,z); c.translate(-W/2,-H/2); r=mix(0,70,q); p=sk.Path(); p.addRoundRect(sk.Rect.MakeLTRB(-r,-r,W+r,H+r),150,150); q0=sk.Path(); b=mix(44,-62,q); e=mix(112,60,q); q0.addRoundRect(sk.Rect.MakeLTRB(b,b,W-b,H-b),e,e)
    c.drawPath(p,pt(K)); w=weich(seg(u,.12,.8))
    def beide(k): k.save(); k.translate(0,-H*w); k.clipRect(sk.Rect.MakeWH(W,H)); inhalt(k); k.restore(); k.save(); k.translate(0,H*(1-w)); k.clipRect(sk.Rect.MakeWH(W,H)); neu(k); k.restore()
    _in(c,q0,beide); i=1-seg(u,.5,.75)
    if i>0: g=pt(K); g.setAlphaf(i); c.drawRoundRect(sk.Rect.MakeXYWH(W/2-130,84,260,56),28,28,g)
    c.restore()
def kreise(c,u,alt,neu,stellen,r):
    """Leere Kreise wachsen zusammen, in ihnen steht die neue Szene. stellen: [(x,y), ...]"""
    if u>=1: return neu(c)
    alt(c)
    if u<=0: return
    q=ein(seg(u,.12,1))**.8; a=.10*math.sin(math.pi*seg(u,0,.2)); R_=r*(1-a)+1750*q; p=sk.Path()
    for i,(x,y) in enumerate(stellen): k=sk.Path(); k.addCircle(x,y,R_); p=sk.Op(p,k,sk.kUnion_PathOp) if i else k
    _in(c,p,neu); g=pt(K,12); g.setAlphaf(1-seg(u,.75,1)); c.drawPath(p,g)
def ausschlag(c,u,alt,neu,balken,farbe=R):
    """Die Ausschläge einer Sprachnachricht wachsen aus der Blase, bis sie das ganze Bild füllen. balken: [(x,y,halbe Höhe,breite), ...]"""
    if u>=1: return neu(c)
    alt(c); n=len(balken)
    if u<=0: return
    for i,(x,y,h,b) in enumerate(balken):
        v=abs(i/(n-1)-.5)*2*.22; q=weich(seg(u,v,v+.62)); d=weich(seg(u,.42,.95)); X=mix(x,W*(i+.5)/n,q); B=mix(b,W/n+12,d); hh=h*(1+.25*math.sin(math.pi*seg(u,0,.2)))+(H*1.1)*q**1.6; c.drawRoundRect(sk.Rect.MakeLTRB(X-B/2,y-hh,X+B/2,y+hh),B/2*(1-d),B/2*(1-d),pt(farbe))
    if u>.9: c.saveLayerAlpha(None,round(255*seg(u,.9,1))); neu(c); c.restore()
def pullover(c,u,alt,neu,x,y,z=8.5,farbe=R,decke=True):
    """Das Rot des ganzen Bildes war nur der Pullover: Die Kamera fährt zurück, bis die Person dasteht. x, y: Stelle auf dem Stoff. decke=False mit z ab 30: ganz ohne Blende, der Stoff selbst füllt das Bild"""
    if u<=0: return alt(c)
    q=aus(seg(u,.04,1))*.35+weich(seg(u,.04,1))*.65; s=_loglin(z,1,q); cx,cy=mix(W/2,x,q),mix(H/2,y,q)
    c.save(); c.translate(cx,cy); c.scale(s,s); c.translate(-x,-y); neu(c); c.restore()
    if decke and u<.34: g=pt(farbe); g.setAlphaf(1-seg(u,.2,.34)); c.drawRect(sk.Rect.MakeWH(W,H),g)
def balken(c,u,alt,neu,kordeln,ziele,farbe=R):
    """Zwei Kordeln am Pullover werden die zwei Balken eines Pausezeichens. kordeln, ziele: je zwei sk.Rect"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    q=weich(u); m=((kordeln[0].centerX()+kordeln[1].centerX())/2,(kordeln[0].centerY()+kordeln[1].centerY())/2); t=((ziele[0].centerX()+ziele[1].centerX())/2,(ziele[0].centerY()+ziele[1].centerY())/2); g=_loglin(1,ziele[0].height()/kordeln[0].height(),q); v=q*min(1,.62+.76*q); cx,cy=mix(m[0],t[0],v),mix(m[1],t[1],v)
    c.save(); c.translate(cx,cy); c.scale(g,g); c.translate(-m[0],-m[1]); alt(c); [c.drawRoundRect(sk.Rect.MakeLTRB(k.left()-13,k.top()-10,k.right()+13,k.bottom()+20),20,20,pt(farbe)) for k in kordeln]; c.restore()  # die Kordeln selbst werden zu Balken
    f=ein(seg(u,.28,.8))
    if f>0: c.drawCircle(cx,cy,1650*f,pt(farbe))  # der Stoff wächst, bis er das Bild füllt
    if u>.72: c.saveLayerAlpha(None,round(255*sanft(seg(u,.72,1)))); neu(c); c.restore()
    for k,z in zip(kordeln,ziele):
        x,y=cx+(k.centerX()-m[0])*g,cy; b=mix(k.width()*g,z.width(),aus(q)); h=k.height()*g; x=mix(x,z.centerX(),q); r=sk.Rect.MakeLTRB(x-b/2,y-h/2,x+b/2,y+h/2); e=mix(b/2,44,q); a=1; l=pt(misch(HELL,P,seg(u,.7,1))); l.setAlphaf(a); c.drawRoundRect(r,e,e,l); l=pt(K,mix(5,14,q)); l.setAlphaf(a); c.drawRoundRect(r,e,e,l)
def tueren(c,u,alt,innen,rects):
    """Zwei Fenster gehen auf wie Schiebetüren und werden zusammen das ganze Bild. innen(c,i) malt, was in Fenster i steht"""
    alt(c); q=weich(u); z=(sk.Rect.MakeLTRB(-20,-20,W/2,H+20),sk.Rect.MakeLTRB(W/2,-20,W+20,H+20))
    for i,(r,e) in enumerate(zip(rects,z)):
        n=sk.Rect.MakeLTRB(*(mix(a,b,q) for a,b in zip((r.left(),r.top(),r.right(),r.bottom()),(e.left(),e.top(),e.right(),e.bottom())))); p=sk.Path(); p.addRoundRect(n,44*(1-q),44*(1-q)); _in(c,p,lambda k:innen(k,i,q)); g=pt(K,14); g.setAlphaf(1-seg(u,.7,1)); c.drawPath(p,g)
def lampe(c,x,y,an=1.):
    c.drawLine(x,-1000,x,y,pt(K,7)); p=sk.Path(); p.moveTo(x-34,y); p.lineTo(x+34,y); p.lineTo(x+92,y+92); p.lineTo(x-92,y+92); p.close(); c.drawCircle(x,y+98,26,pt(HELL)); c.drawCircle(x,y+98,26,pt(K,7)); c.drawPath(p,pt(K))
def lichtkegel(c,u,alt,neu,x,y,lx=0):
    """Eine Lampe kommt herunter, geht an, und ihr Licht öffnet sich über das ganze Bild. x, y: Lampe, die auch in neu genau dort hängt"""
    if u>=1: return neu(c)
    alt(c); q=aus(seg(u,0,.38)); Y=y-900*(1-q)-10*feder(seg(u,.3,1)*.8,22,7); w=.30*aus(seg(u,.36,.46))+(math.pi-.30)*ein(seg(u,.5,1))**.75
    if w>0:
        p=sk.Path(); L=2600; o=y+92; p.moveTo(x-84,o); n=40
        for i in range(n+1): a=math.pi/2+w-2*w*i/n; p.lineTo(x+(84 if i>n/2 else -84)*(1-seg(u,.8,1))+L*math.cos(a),o+L*math.sin(a))
        p.lineTo(x+84,o); p.close(); _in(c,p,neu)
    lampe(c,x,Y)
# ---------- Dritte Reihe (01.01.2027, für #22) ----------
import zeug as zg
def krallen(c,u,alt,neu,farbe=R,w=13.):
    """Fünf lange Nägel kratzen von oben nach unten durchs Bild, die Streifen dazwischen rutschen abwechselnd nach oben und unten weg"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    neu(c); X=[W/2+(i-2)*240+(-14,10,-4,16,-8)[i] for i in range(5)]; F=[mix((-330,-420,-455,-430,-340)[i],H+760,weich(seg(u,.02+.022*i,.46+.022*i))) for i in range(5)]; ys=list(range(-460,H+461,46)); rg=[random.Random(i) for i in range(5)]; J=[[r.uniform(-9,9) for _ in ys] for r in rg]; g=ein(seg(u,.42,1))
    def kante(i,s): return [(X[i]+J[i][k]+s*mix(0,17,cl((F[i]-60-y)/520)),y) for k,y in enumerate(ys)]
    c.save(); c.translate(W/2,H/2); c.rotate(w); c.translate(-W/2,-H/2)
    for j in range(6):
        l=kante(j-1,1) if j else [(-900,y) for y in ys]; r=kante(j,-1) if j<5 else [(W+900,y) for y in ys]; v=2700*g*(1 if j%2 else -1); p=sk.Path(); p.moveTo(*l[0]); [p.lineTo(*q) for q in l[1:]+r[::-1]]; p.close(); c.save(); c.translate(0,v); c.save(); c.clipPath(p,doAntiAlias=True); c.translate(W/2,H/2); c.rotate(-w); c.translate(-W/2,-H/2); alt(c); g>0 and c.drawRect(sk.Rect.MakeWH(W,H),pt(K,22)); c.restore()
        for q,n in ((l,j-1),(r,j)):
            if not 0<=n<5: continue
            z=[a for a in q if -150<a[1]<min(F[n]-40,H+150)]
            if len(z)>1: k=sk.Path(); k.moveTo(*z[0]); [k.lineTo(*a) for a in z[1:]]; c.save(); c.clipPath(p,doAntiAlias=True); c.drawPath(k,pt(HELL,34)); c.restore(); c.drawPath(k,pt(K,6))
        c.restore()
    for i,x in enumerate(X):
        if F[i]<H+700: nagel=zg.nagel; nagel(c,x,F[i]-70,180+(-5,-2,0,2,5)[i],58,230,farbe)
    c.restore()
def unternull(c,u,alt,neu,vorn,marken=()):
    """Der Boden bricht weg: Die Welt rast nach oben, die Person fällt mit der Kamera unter die Nulllinie. vorn(c): Person, marken: [(Tiefe in Punkten ab Nulllinie, Text)]"""
    q=weich(u); o=H*q
    for f,y in ((alt,-o),(neu,H-o)):
        if -H<y<H: c.save(); c.translate(0,y); c.clipRect(sk.Rect.MakeWH(W,H)); f(c); c.restore()
    if 0<u<1: c.drawRect(sk.Rect.MakeXYWH(0,H-o-22,W,22),pt(R)); c.drawLine(0,H-o,W,H-o,pt(K,9)); c.drawLine(0,H-o-22,W,H-o-22,pt(K,9))
    z=math.sin(math.pi*seg(u,.05,.75))*.11; l=feder(max(0,u-.8)*1.1,34,10)*.045; s=1+z-l; c.save(); c.translate(W/2,H); c.scale(2-s,s); c.translate(-W/2,-H); vorn(c); c.restore()
def kreisfahrt(c,u,alt,neu,von,nach,f0=HELL,f1=K):
    """Ein Kreis in der alten Szene wächst übers Bild und schrumpft als anderer Kreis in der neuen. von, nach: (x,y,r). Nahtlos, weil beide Kreise gefüllt sind"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    h=.46; g=1180; a=weich(seg(u,0,h+.04)) if u<h else 1; b=weich(seg(u,h-.04,1)); 
    if u<h: r=_loglin(von[2],g,ein(seg(u,0,h))*.55+a*.45); x,y=mix(von[0],W/2,a),mix(von[1],H/2,a); z=r/von[2]; c.save(); c.translate(x,y); c.scale(min(z,9),min(z,9)); c.translate(-von[0],-von[1]); alt(c); c.restore(); q=pt(misch(f0,f1,seg(u,.12,h*.85))); c.drawCircle(x,y,r,q); r<1500 and c.drawCircle(x,y,r,pt(K,11*z**.5))
    else: r=_loglin(g,nach[2],aus(seg(u,h,1))*.4+weich(seg(u,h,1))*.6); v=weich(seg(u,h,1)); x,y=mix(W/2,nach[0],v),mix(H/2,nach[1],v); z=r/nach[2]; c.save(); c.translate(x,y); c.scale(min(z,6),min(z,6)); c.translate(-nach[0],-nach[1]); neu(c); c.restore(); q=pt(f1); q.setAlphaf(1-sanft(seg(u,.47,.66))); c.drawCircle(x,y,r,q)
def strichcode(c,u,alt,neu):
    """Das Bild zieht sich zu einem Strichcode zusammen, der rote Scanner fährt darüber und dahinter liegt die neue Szene"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    a=weich(seg(u,0,.42)); y=mix(-60,H+80,sanft(seg(u,.40,.98))); rg=random.Random(8); w=[rg.choice((22,30,44,62)) for _ in range(40)]; x=0; st=[]
    for b in w:
        if x>=W: break
        st.append((x,min(b+22,W-x+1),b)); x+=b+22
    if y<H:
        c.clear(HELL)
        for i,(x,g,b) in enumerate(st):
            k=weich(seg(a,.25*abs(x-W/2)/W,.25*abs(x-W/2)/W+.8)); m=x+g/2; bb=mix(g+1,b*.78,k); r=sk.Rect.MakeLTRB(m-bb/2,-5,m+bb/2,H+5); c.save(); c.clipRect(r); k<1 and alt(c); q=pt(K); q.setAlphaf(sanft(seg(k,.3,.95))); c.drawRect(r,q); c.restore()
    if y>0: c.save(); c.clipRect(sk.Rect.MakeWH(W,y)); neu(c); c.restore()
    if u>.38: [c.drawRect(sk.Rect.MakeLTRB(-5,y-h,W+5,y+h),(lambda q:(q.setAlphaf(z),q)[1])(pt(R))) for h,z in ((70,.14),(34,.25),(11,1.))]
def blende(c,u,alt,neu,x=540,y=1100):
    """Die Blende einer Kamera schließt sich, es blitzt, sie geht über der neuen Szene auf"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    zu=u<.46; q=weich(seg(u,0,.44)) if zu else 1-weich(seg(u,.50,1)); r=1500*(1-q)**1.15; n=8; d=70*q*(1 if zu else -1); cx,cy=mix(W/2,x,.5),mix(H/2,y,.5); (alt if zu else neu)(c); v=[(cx+r*math.cos(math.radians(d+k*360/n)),cy+r*math.sin(math.radians(d+k*360/n))) for k in range(n)]; o=sk.Path(); o.addRect(sk.Rect.MakeLTRB(-40,-40,W+40,H+40)); i=sk.Path()
    [(i.lineTo if k else i.moveTo)(*p) for k,p in enumerate(v)]; i.close(); b=sk.Op(o,i,sk.kDifference_PathOp) if r>2 else o; c.drawPath(b,pt(0xFF2C2824)); c.save(); c.clipPath(b,doAntiAlias=True)
    for k in range(n): (ax,ay),(bx,by)=v[k-1],v[k]; l=math.hypot(bx-ax,by-ay) or 1; e=math.radians(d+k*360/n-360/n/2+90) ; c.drawLine(ax,ay,ax+2600*math.cos(e),ay+2600*math.sin(e),pt(0xFF8E877C,10))
    c.restore(); r>2 and c.drawPath(i,pt(K,14)); f=seg(u,.43,.47)*(1-sanft(seg(u,.50,.80)))
    if f>0: g=pt(HELL); g.setAlphaf(f); c.drawRect(sk.Rect.MakeWH(W,H),g)
def flut(c,u,alt,neu,zeile,n=9,farbe=R):
    """Meldungen schießen von beiden Seiten ins Bild, bis es voll ist, dann werden sie zu einer Fläche. zeile(c,i,b,h) malt Meldung i um den Ursprung"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    alt(c); h=H/n; g=weich(seg(u,.58,.86)); f=sanft(seg(u,.60,.84)); folge=[4,2,6,0,8,3,5,1,7][:n]
    for j,i in enumerate(folge):
        v=.046*j; q=aus(seg(u,v,v+.22)); 
        if q<=0: continue
        x=W/2+(1-q)*(1250 if i%2 else -1250); y=h*(i+.5); b=mix(1000,W+60,g); hh=mix(h-22,h+6,g); r=sk.Rect.MakeLTRB(x-b/2,y-hh/2,x+b/2,y+hh/2); e=54*(1-g); p=sk.Path(); p.addRoundRect(r,e,e); f<.9 and _schatten(c,p,0,10,16,.3*(1-f)); c.drawPath(p,pt(misch(HELL,farbe,f)))
        if f<1: c.save(); c.translate(x,y); k=pt(K,12); k.setAlphaf(1-f); c.saveLayerAlpha(None,round(255*(1-f))); zeile(c,i,1000,h-22); c.restore(); c.restore(); g>0 and c.drawPath(p,(lambda z:(z.setAlphaf(1-f),z)[1])(pt(K,12)))
    if u>.86: c.saveLayerAlpha(None,round(255*seg(u,.86,1))); neu(c); c.restore()
def kippt(c,u,alt,neu,x=540,y=1100,seite=1):
    """Das Bild hat Übergewicht: Es kippt wie ein Waagebalken um seinen Drehpunkt und rutscht weg"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    neu(c); q=seg(u,0,1); a=seite*(34*q**2.2+2.2*math.sin(math.pi*seg(u,0,.22))*-1); f=ein(seg(u,.30,1)); s=mix(1,.9,weich(seg(u,0,.35))); p=sk.Path(); p.addRoundRect(sk.Rect.MakeWH(W,H),60*seg(u,0,.2),60*seg(u,0,.2)); c.save(); c.translate(x+seite*260*f,y+2750*f); c.rotate(a); c.scale(s,s); c.translate(-x,-y); _schatten(c,p,0,24,40,.45*min(1,u*8)); _in(c,p,alt); _rand(c,p,16*min(1,u*8)); c.restore()
def waagbalken(c,u,alt,neu,x,y,w0,l0):
    """Die Waage kippt ganz um: ihr Balken wird bildbreit, dreht weiter und wischt die alte Szene auf beiden Seiten weg. x, y, w0, l0: Drehpunkt, Winkel und halbe Länge des Balkens in alt"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    q=ein(seg(u,.06,.9))*.3+weich(seg(u,.06,.9))*.7; w=w0+181*q; l=mix(l0,2300,ein(seg(u,0,.34)))*(1-weich(seg(u,.82,1)))+1; alt(c); p=sk.Path()
    if w>w0:
        for k in (0,180):
            p.moveTo(x,y); n=max(2,int((w-w0)/6)+1)
            for i in range(n+1): a=math.radians(w0+k+(w-w0)*i/n); p.lineTo(x+2600*math.cos(a),y+2600*math.sin(a))
            p.close()
        _in(c,p,neu)
    b=mix(12,26,seg(u,0,.3)); c.save(); c.translate(x,y); c.rotate(w); r=sk.Rect.MakeLTRB(-l,-b,l,b); c.drawRoundRect(r,b,b,pt(HELL)); c.drawRoundRect(r,b,b,pt(K,14)); c.restore()
    if u<.9: c.drawCircle(x,y,44*(1-ein(seg(u,.6,.9))),pt(K))
def pupille(c,u,alt,neu,x,y,rx,ry,farbe=K):
    """Kamera fährt in ein Auge, im Schwarz der Pupille geht die nächste Szene auf. x, y, rx, ry: Auge in alt"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    q=ein(seg(u,0,.66))*.5+weich(seg(u,0,.66))*.5; z=_loglin(1,1500/rx,q); cx,cy=mix(x,W/2,weich(seg(u,0,.5))),mix(y,H/2,weich(seg(u,0,.5)))
    if u<.66: c.save(); c.translate(cx,cy); c.scale(z,z); c.translate(-x,-y); alt(c); c.restore()
    else: c.clear(farbe)
    c.drawOval(sk.Rect.MakeLTRB(cx-rx*z*1.03,cy-ry*z*1.03,cx+rx*z*1.03,cy+ry*z*1.03),pt(farbe)); v=weich(seg(u,.40,1))
    if v>0: p=sk.Path(); a=1500*v; p.addOval(sk.Rect.MakeLTRB(W/2-a*.8,H/2-a,W/2+a*.8,H/2+a)); k=mix(.55,1,aus(seg(u,.40,1))); _in(c,p,lambda g:(g.translate(W/2,H/2),g.scale(k,k),g.translate(-W/2,-H/2),neu(g)))
def handzug(c,u,alt,neu,hand):
    """Eine Hand greift von rechts ins Bild und zieht die ganze Szene wie ein Blatt weg. hand(c): Hand um den Ursprung, Finger nach oben"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    g=aus(seg(u,0,.30)); z=ein(seg(u,.34,1)); d=-26*math.sin(math.pi*seg(u,.28,.46)); X=1500*z+d; neu(c); p=sk.Path(); p.addRect(sk.Rect.MakeLTRB(-4,-60,W+4,H+60)); c.save(); c.translate(X,-90*z); c.rotate(7*z,W,H/2); z>0 and _schatten(c,p,-14,0,34,.5*min(1,z*12)); _in(c,p,alt); z>0 and _rand(c,p,16)
    c.save(); c.translate(mix(W+720,W-150,g)+14*math.sin(math.pi*seg(u,.28,.44)),1010); c.rotate(-84); hand(c); c.restore(); c.restore()
def tritt(c,u,alt,neu,farbe=R):
    """Ein Turnschuh tritt von oben aufs Bild, sein Abdruck geht auf und zeigt die neue Szene"""
    if u<=0: return alt(c)
    if u>=1: return neu(c)
    a=ein(seg(u,0,.32)); b=feder(max(0,u-.32)*.9,60,12); g=ein(seg(u,.46,1)); s=mix(mix(1.9,1.22,a),5.2,g); y=mix(-1500,960,a); o=zg._svg(SOHLE); c.save(); c.translate(0,26*b); k=1+.05*weich(seg(u,.08,.32))-.02*b; c.translate(W/2,H/2); c.scale(k,k); c.translate(-W/2,-H/2); alt(c); c.restore()
    m=sk.Matrix(); m.setTranslate(540,y); m.preRotate(mix(-16,-7,a)); m.preScale(s,s); p=sk.Path(); o.transform(m,p); u<.46 and _schatten(c,p,mix(90,8,a),mix(160,14,a),mix(60,18,a),.45); f=weich(seg(u,.42,.74))
    if f<1: c.save(); c.concat(m); zg.sohle(c,farbe); c.restore(); _rand(c,p,24)
    if f>0: n=sk.Matrix(); n.setTranslate(540,y); n.preRotate(mix(-16,-7,a)); n.preScale(s*f,s*f); q=sk.Path(); o.transform(n,q); _in(c,q,neu); _rand(c,q,24)  # der Abdruck geht als hartes Fenster auf, nichts scheint durch
SOHLE='M -40 -740 C 190 -760 300 -560 290 -330 C 282 -150 200 -60 206 90 C 212 240 250 330 240 500 C 228 690 120 750 0 748 C -130 746 -226 680 -232 500 C -238 330 -180 240 -196 90 C -214 -70 -310 -160 -306 -360 C -302 -580 -200 -730 -40 -740 Z'
DAUER.update(krallen=.75,unternull=.7,kreisfahrt=.85,strichcode=.8,blende=.6,flut=.8,kippt=.7,pupille=.8,handzug=.75,tritt=.75)
ALLE={f.__name__:f for f in (zuendschnur,handy,wischkarte,muenze,schwapp,rauch,riss,schere,blatt,buchstabe,tinte,bleibt,kulisse,zeiger,verwandlung,blase,strich,falten,hinein,kreise,ausschlag,pullover,balken,tueren,lichtkegel,krallen,unternull,kreisfahrt,strichcode,blende,flut,kippt,waagbalken,pupille,handzug,tritt)}
PLUS=(955,1061)  # Plus unter dem Profilbild in der TikTok-App, am Bildschirmfoto vom 01.01.2027 ausgemessen. Profilbild links ab x 900, Herz ab y 1180
def folgpfeil(c,t,an,weg,start=(742,1570),farbe=R,br=24):
    """Pfeil mit Tuschekontur auf das echte Plus in der App. an: ab dann zeichnet er sich (0,45 s), danach stupst er zum Plus. weg: ab dann zieht er sich in die Spitze zurück. Der Platz links vom Plus (x 700 bis 895, y 1060 bis 1580) muss frei sein"""
    d=t-an; r=ein((t-weg)/.16)
    if d<=0 or r>=1: return
    px,py=PLUS[0]-68,PLUS[1]+34; qx,qy=px-105,py+125; w=math.atan2(py-qy,px-qx); st=max(0,math.sin((d-.55)*11))*16*(d>.55); z=weich(seg(d,0,.45)); h=aus(seg(d,.34,.54))*(1-r)
    k=sk.Path(); k.moveTo(*start); k.cubicTo(start[0]+4,start[1]-190,qx,qy,px,py); m=sk.PathMeasure(k,False); l=m.getLength(); q=sk.Path(); m.getSegment(l*r,l*z,q,True)
    if h>.02: x=[(px+98*h*math.cos(w+v),py+98*h*math.sin(w+v)) for v in (2.5,-2.5)]; q.moveTo(*x[0]); q.lineTo(px,py); q.lineTo(*x[1])
    c.save(); c.translate(st*math.cos(w),st*math.sin(w))
    for f,b in ((K,br+18),(farbe,br)): g=pt(f,b); g.setStrokeCap(sk.Paint.kRound_Cap); g.setStrokeJoin(sk.Paint.kRound_Join); c.drawPath(q,g)
    c.restore()
