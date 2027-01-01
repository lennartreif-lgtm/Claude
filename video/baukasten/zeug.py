"""Große Gegenstände als reine Linien, in jeder Größe scharf (gezeichnet für #22): Hand mit Nägeln, Sneaker, Sohle, Krone, Bon, Schein, Münze, Meldung, Waage, Regal, Maßwand, Schild.
Alle Funktionen malen um den Ursprung oder in angegebene Maße, Farben aus ci."""
from ci import *
HAUT=0xFFF3EEE4; SCH=0xFFDDD0BB; GOLD=0xFFD9B45B
def _pf(d): return sk.ParsePath.FromSVGString(d) if hasattr(sk,'ParsePath') else None
def form(c,d,f=None,b=12,rand=K):
    """Umriss aus SVG-Pfad oder fertigem Pfad füllen und mit Tusche umranden"""
    p=sk.Path(d) if isinstance(d,sk.Path) else _svg(d)
    if f is not None: c.drawPath(p,pt(f))
    if b: c.drawPath(p,pt(rand,b))
    return p
@functools.lru_cache(200)
def _svg(d):
    import re; p=sk.Path(); z=re.findall(r'[MLCQZ]|-?\d+\.?\d*',d); i=0
    while i<len(z):
        k=z[i]; i+=1; n={'M':2,'L':2,'C':6,'Q':4,'Z':0}[k]
        while True:
            v=[float(x) for x in z[i:i+n]]; i+=n; {'M':p.moveTo,'L':p.lineTo,'C':p.cubicTo,'Q':p.quadTo,'Z':p.close}[k](*v)
            if n==0 or i>=len(z) or z[i].isalpha(): break
    return p
class platz:
    """with platz(c,x,y,s,dreh,sx): Ursprung verschieben, vergrößern, drehen"""
    def __init__(s,c,x,y,z=1.,dreh=0.,sx=1.): s.a=(c,x,y,z,dreh,sx)
    def __enter__(s): c,x,y,z,d,sx=s.a; c.save(); c.translate(x,y); c.rotate(d); c.scale(z*sx,z)
    def __exit__(s,*a): s.a[0].restore()
FING=((-148,-130,-205,-420,39),(-52,-160,-70,-520,42),(46,-160,66,-505,42),(138,-120,196,-385,37)); DAUM=(150,120,292,-60,44)
def _kaps(x0,y0,x1,y1,r):
    p=sk.Path(); p.moveTo(x0,y0); p.lineTo(x1,y1); o=sk.Path(); q=pt(K,2*r); q.getFillPath(p,o); return o
@functools.lru_cache(8)
def _hand(spreiz):
    o=_svg('M -178 -150 C -200 -20 -190 120 -140 210 L -120 620 L 110 620 L 120 220 C 180 120 190 -20 172 -140 C 100 -200 -100 -200 -178 -150 Z')
    for x0,y0,x1,y1,r in FING+(DAUM,): o=sk.Op(o,_kaps(x0,y0+40,mix(x0,x1,spreiz),y1,r),sk.kUnion_PathOp)
    return o
def nagel(c,x,y,w,r,l,f,z=1.,glanz=0.):
    """Langer Nagel, Spitze zeigt in Richtung w (Grad, 0 = oben)"""
    with platz(c,x,y,z,w):
        p=sk.Path(); p.moveTo(-r*.78,30); p.cubicTo(-r*.95,-40,-r*.66,-l*.75,0,-l); p.cubicTo(r*.66,-l*.75,r*.95,-40,r*.78,30); p.cubicTo(r*.5,62,-r*.5,62,-r*.78,30); p.close(); c.drawPath(p,pt(f)); c.drawPath(p,pt(K,10)); g=sk.Path(); g.moveTo(-r*.34,10); g.cubicTo(-r*.42,-30,-r*.3,-l*.5,-r*.12,-l*.66); c.drawPath(g,pt(HELL,8))
        if glanz>0: c.drawPath(_funkel(r*.1,-l*.55,58*glanz),pt(HELL)); c.drawPath(_funkel(r*.1,-l*.55,58*glanz),pt(K,6))
def _funkel(x,y,r):
    p=sk.Path(); p.moveTo(x,y-r); [p.quadTo(x,y,x+a*r,y+b*r) for a,b in ((1,0),(0,1),(-1,0),(0,-1))]; p.close(); return p
def hand(c,farbe=R,rein=(1,1,1,1,1),glanz=(0,0,0,0,0),spreiz=1.,aermel=R):
    """Handrücken, Finger nach oben, etwa 560 breit und 1200 hoch. rein: wie weit jeder Nagel da ist (0 bis 1)"""
    o=_hand(round(spreiz,2)); c.drawPath(o,pt(HELL)); s=sk.Path(); s.addRect(sk.Rect.MakeXYWH(60,-700,400,1400)); c.save(); c.clipPath(o,doAntiAlias=True); c.drawPath(_svg('M 120 620 L 130 200 C 190 90 190 -20 150 -140 L 260 -140 L 330 620 Z'),pt(0xFFE6DECF)); c.restore(); c.drawPath(o,pt(K,14))
    for x in (-98,0,94): c.drawLine(x,-118,x+2,-62,pt(K,10))
    for i,(x0,y0,x1,y1,r) in enumerate(FING+(DAUM,)):
        x1=mix(x0,x1,spreiz); w=math.degrees(math.atan2(x1-x0,y0-y1)); 
        if i<4: m=((x0+x1)/2,(y0+y1)/2+10); [c.drawLine(m[0]-16,m[1]+k,m[0]+16,m[1]+k-4,pt(K,7)) for k in (-7,9)]
        if rein[i]>0: nagel(c,x1,y1+4,w,r,150 if i<4 else 130,farbe,rein[i],glanz[i])
    if aermel: form(c,'M -150 470 L 142 470 C 176 470 178 560 150 566 L 190 760 L -196 760 L -158 566 C -188 556 -184 470 -150 470 Z',aermel,14); c.drawLine(-140,566,138,566,pt(K,10))
def sneaker(c,farbe=R,glanz=0.):
    """Hoher Turnschuh von der Seite, etwa 760 breit und 480 hoch, Spitze rechts"""
    form(c,'M -330 150 C -352 40 -340 -120 -318 -232 C -312 -258 -290 -262 -268 -252 C -210 -226 -130 -226 -72 -250 C -50 -258 -34 -250 -24 -230 C 20 -130 100 -70 210 -40 C 310 -14 372 40 374 150 Z',farbe,14)
    form(c,'M 196 150 C 196 60 226 -6 262 -24 C 334 2 372 54 374 150 Z',HELL,12)
    form(c,'M -330 150 C -350 60 -344 -40 -330 -130 C -262 -116 -236 -60 -232 20 C -230 80 -236 120 -244 150 Z',0xFFA92C24,12)
    form(c,'M -24 -230 C 20 -130 100 -70 196 -44 C 196 -20 176 10 150 12 C 40 -14 -66 -90 -112 -200 C -100 -230 -60 -252 -24 -230 Z',HELL,12)
    for i in range(4):
        u=i/3; x,y=mix(-74,120,u**.9),mix(-176,-38,u**.72); c.drawLine(x-32,y+26,x+40,y-16,pt(K,26)); c.drawLine(x-32,y+26,x+40,y-16,pt(HELL,13))
    c.drawPath(_svg('M -40 -262 C -110 -330 -150 -250 -66 -236 C -20 -330 60 -320 -30 -236 M -60 -236 L -96 -160 M -44 -232 L -10 -168'),pt(K,24)); c.drawPath(_svg('M -40 -262 C -110 -330 -150 -250 -66 -236 C -20 -330 60 -320 -30 -236 M -60 -236 L -96 -160 M -44 -232 L -10 -168'),pt(HELL,11))
    form(c,'M -350 130 C -366 130 -374 150 -372 180 C -370 214 -350 224 -320 224 L 350 224 C 392 224 404 190 398 150 C 396 134 388 128 374 130 L 196 150 Q 0 158 -350 130 Z',HELL,14); c.drawPath(_svg('M -362 186 L 394 186'),pt(R,9)); [c.drawLine(x,206,x,222,pt(K,8)) for x in range(-300,360,44)]
    c.drawPath(_svg('M -180 90 C -80 110 60 90 168 40'),pt(0xFFA92C24,16))
    if glanz>0: [(c.drawPath(_funkel(x,y,r*glanz),pt(HELL)),c.drawPath(_funkel(x,y,r*glanz),pt(K,8))) for x,y,r in ((330,-60,74),(-300,-300,58),(410,60,40))]
def sohle(c,farbe=R):
    """Turnschuh von unten, 620 breit, 1500 hoch, Spitze oben"""
    d='M -40 -740 C 190 -760 300 -560 290 -330 C 282 -150 200 -60 206 90 C 212 240 250 330 240 500 C 228 690 120 750 0 748 C -130 746 -226 680 -232 500 C -238 330 -180 240 -196 90 C -214 -70 -310 -160 -306 -360 C -302 -580 -200 -730 -40 -740 Z'
    p=form(c,d,HELL,22); c.save(); c.clipPath(p,doAntiAlias=True); q=pt(farbe)
    for i in range(-9,10):
        y=i*92; z=sk.Path(); z.moveTo(-340,y); [z.lineTo(-340+k*68,y+(34 if k%2 else -6)) for k in range(1,11)]; [z.lineTo(-340+k*68,y+(34 if k%2 else -6)+46) for k in range(10,-1,-1)]; z.close(); c.drawPath(z,q)
    c.restore(); c.drawPath(p,pt(K,22)); c.drawCircle(0,-330,118,pt(HELL)); c.drawCircle(0,-330,118,pt(K,14)); c.drawCircle(0,-330,62,pt(farbe)); c.drawCircle(0,-330,62,pt(K,12))
def krone(c,hoch=1.):
    """Goldkrone, 420 breit, 300 hoch, Ursprung unten in der Mitte. hoch: Zacken wachsen"""
    h=hoch; p=sk.Path(); p.moveTo(-190,0); pts=((-226,-210),(-112,-96),(0,-262),(112,-96),(226,-210)); [p.lineTo(x,y*h) for x,y in pts]; p.lineTo(190,0); p.cubicTo(90,26,-90,26,-190,0); p.close(); c.drawPath(p,pt(GOLD)); s=sk.Path(); s.addRect(sk.Rect.MakeXYWH(70,-320,200,400)); c.save(); c.clipPath(p,doAntiAlias=True); c.drawPath(s,pt(0xFFC29A3F)); c.restore(); c.drawPath(p,pt(K,13))
    b=_svg('M -196 -58 C -90 -34 90 -34 196 -58 L 190 0 C 90 26 -90 26 -190 0 Z'); c.drawPath(b,pt(0xFFE9CB7C)); c.drawPath(b,pt(K,11))
    for x,y in ((-226,-210),(0,-262),(226,-210)): c.drawCircle(x,y*h,21,pt(R)); c.drawCircle(x,y*h,21,pt(K,10))
    for x,y in ((-112,-22),(0,-13),(112,-22)): c.drawRoundRect(sk.Rect.MakeXYWH(x-17,y-15,34,30),8,8,pt(R)); c.drawRoundRect(sk.Rect.MakeXYWH(x-17,y-15,34,30),8,8,pt(K,7))
def zettel(c,b,zeilen,l=None,zack=True):
    """Kassenbon von oben, Breite b, Ursprung Mitte oben. zeilen: [(Text, Größe, Farbe, y, Ausrichtung -1 0 1)]. l: sichtbare Länge"""
    L=l; p=sk.Path(); p.moveTo(-b/2,0); p.lineTo(b/2,0); p.lineTo(b/2,L); n=9
    for i in range(1,2*n+1): p.lineTo(b/2-b*i/(2*n),L-(24 if i%2 else 0))
    p.close(); c.drawPath(p,pt(HELL)); c.save(); c.clipPath(p,doAntiAlias=True)
    for s,g,f,y,al in zeilen: c.drawPath(wort(s,g,al*(b/2-34),y,(al+1)/2).path,pt(f)) if s!='-' else c.drawLine(-b/2+30,y,b/2-30,y,pt(G,6,PathEffect=sk.DashPathEffect.Make([18,14],0)))
    c.restore(); c.drawPath(p,pt(K,12))
def schein(c,b=.0):
    """Fünfziger, 640 x 320. b: Durchbiegung in Punkten"""
    def k(x0,y0,x1,y1,r=0):
        p=sk.Path(); n=12; f=lambda x:b*(1-(x/320)**2)
        for i in range(n+1): x=mix(x0,x1,i/n); (p.lineTo if i else p.moveTo)(x,y0+f(x))
        for i in range(n,-1,-1): x=mix(x0,x1,i/n); p.lineTo(x,y1+f(x))
        p.close(); return p
    p=k(-320,-160,320,160); c.drawPath(p,pt(0xFFC9CDB8)); c.drawPath(k(-282,-122,282,122),pt(0xFF8A9075,7)); c.drawPath(p,pt(K,13))
    c.save(); c.translate(0,b); c.drawCircle(0,0,96,pt(HELL)); c.drawCircle(0,0,96,pt(K,11)); c.drawPath(_w50.path,pt(K)); c.restore(); [(c.save(),c.translate(x,y+b*(1-(x/320)**2)),c.drawPath(_k50.path,pt(K)),c.restore()) for x,y in ((-216,-62),(216,62))]
_w50=wort('50',118,0,0); _k50=wort('50',62,0,0)
_eu=wort('1',230,-26,0); _eu2=wort('€',112,66,8)
def euro(c,r=200):
    """Ein-Euro-Stück"""
    c.save(); c.scale(r/200,r/200); c.drawCircle(0,0,200,pt(GOLD)); c.drawCircle(0,0,200,pt(K,15)); c.drawCircle(0,0,150,pt(SAND)); c.drawCircle(0,0,150,pt(K,10)); c.drawPath(_eu.path,pt(K)); c.drawPath(_eu2.path,pt(K)); g=sk.Path(); g.addArc(sk.Rect.MakeLTRB(-176,-176,176,176),190,60); c.drawPath(g,pt(HELL,12)); c.restore()
_M={}
def meldung(c,b,kopf,text,farbe=HELL,rot=R,h=210):
    """Handymeldung, Ursprung Mitte. Kein Logo, kein Firmenname: nur ein Geldzeichen im Kreis"""
    r=sk.Rect.MakeLTRB(-b/2,-h/2,b/2,h/2); c.drawRoundRect(r,54,54,pt(farbe)); c.drawRoundRect(r,54,54,pt(K,12)); x=-b/2+112; c.drawCircle(x,0,66,pt(rot)); c.drawCircle(x,0,66,pt(K,9)); k=(b,kopf,text)
    if k not in _M: _M[k]=(wort('€',86,x,0),wort(kopf,48,x+96,-38,0),passt(text,b-270,x+96,34,0,mx=66))
    m=_M[k]; c.drawPath(m[0].path,pt(HELL)); c.drawPath(m[1].path,pt(0xFF6B6156)); c.drawPath(m[2].path,pt(K))
def waage(c,w,b=330,f=HELL,links=lambda c:None,rechts=lambda c:None):
    """Balkenwaage, w: Neigung in Grad (plus = rechts schwer). Ursprung am Drehpunkt. links und rechts malen auf die Schalen, Ursprung Schalenmitte"""
    for g,z in ((K,34),(f,14)): c.drawLine(0,0,0,560,pt(g,z))
    form(c,'M -150 590 C -140 548 -60 540 0 540 C 60 540 140 548 150 590 Z',f,12); a=math.radians(w); x,y=b*math.cos(a),b*math.sin(a)
    for s,mal in ((-1,links),(1,rechts)):
        X,Y=s*x,s*y; [c.drawLine(X,Y,X+k*118,Y+230,pt(K,9)) for k in (-1,1)]; c.save(); c.translate(X,Y+230); mal(c); form(c,'M -142 0 L 142 0 C 130 84 70 104 0 104 C -70 104 -130 84 -142 0 Z',f,12); c.restore()
    for g,z in ((K,38),(f,16)): c.drawLine(-x,-y,x,y,pt(g,z))
    c.drawCircle(0,0,34,pt(R)); c.drawCircle(0,0,34,pt(K,11))
def boerse(c):
    """Leerer Geldbeutel, offen nach oben, etwa 300 breit. Umdrehen zeigt: nichts drin"""
    form(c,'M -128 -78 L -112 -112 L 112 -112 L 128 -78 Z',0xFF8E877C,9); c.drawPath(_svg('M -100 -92 L 100 -92'),pt(0xFF3A352F,16)); r=sk.Rect.MakeLTRB(-142,-80,142,118); c.drawRoundRect(r,26,26,pt(0xFF3A362F)); c.drawRoundRect(r,26,26,pt(K,9)); c.drawLine(-138,-42,138,-42,pt(0xFF5A5348,6)); form(c,'M 62 -6 L 142 -6 L 142 56 L 62 56 C 46 56 38 44 38 25 C 38 6 46 -6 62 -6 Z',0xFF8E877C,9); c.drawCircle(76,25,11,pt(HELL)); c.drawCircle(76,25,11,pt(K,6)); [c.drawLine(x,98,x+14,98,pt(0xFF5A5348,5)) for x in range(-118,112,28)]
