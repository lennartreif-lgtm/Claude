"""Übergänge. Jeder wächst aus einem Gegenstand. Aufruf: NAME(c, u, alt, neu, ...), u läuft gleichmäßig von 0 bis 1, alt(c) und neu(c) malen die Szenen.
Die Kurven sitzen in den Übergängen. Bei u 0 steht genau alt, bei u 1 genau neu. Empfohlene Dauer steht in DAUER."""
from ci import *
DAUER=dict(zuendschnur=1.5,handy=.65,wischkarte=.7,muenze=.85,schwapp=.9,rauch=.8,riss=.7,schere=1.,blatt=.8,buchstabe=.7,tinte=.8,bleibt=.6)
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
def schwapp(c,u,alt,neu,farbe=R,t=0.,schaum=True):
    """Flüssigkeit steigt durchs Bild, darunter kommt die neue Szene hoch"""
    q=sanft(u); oben=mix(H+120,-760,q); unten=oben+mix(260,620,math.sin(math.pi*q)); alt(c)
    def welle(y,a,ph):
        p=sk.Path(); p.moveTo(-20,H+900); p.lineTo(-20,y)
        for x in range(-20,W+41,20): p.lineTo(x,y+a*math.sin(x/170+ph)+a*.45*math.sin(x/71-ph*1.7))
        p.lineTo(W+20,H+900); p.close(); return p
    o=welle(oben,34,u*8+t*3); 
    if schaum: s=welle(oben-46,30,u*8+t*3+.5); c.drawPath(s,pt(HELL)); _rand(c,s,10)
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
    p=loch(run,i); b=p.getBounds(); x,y,rx,ry=b.centerX(),b.centerY(),b.width()/2,b.height()/2; q=mix(sanft(u),ein(u),.45); z=(1750/ry)**q; cx,cy=mix(x,W/2,q),mix(y,H/2,q)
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
ALLE={f.__name__:f for f in (zuendschnur,handy,wischkarte,muenze,schwapp,rauch,riss,schere,blatt,buchstabe,tinte,bleibt)}
