"""Große Gegenstände und Kulissen als reine Linien, gezeichnet für #23 (Malle): Person von hinten, Strahl, Pfütze, Haustür, Ballermann mit Megapark und Bierkönig, Stempel, Paketaufkleber, Buch, Maßkrug, Eimer, Klo, Wischmopp."""
from ci import *
from zeug import form,_svg,platz
GOLD,GOLD2,HOLZ,DUNKEL,NACHT=0xFFE0B24A,0xFFB98A2C,0xFF6B6156,0xFF4A443B,0xFF2A2621
STROH,HAUTS=0xFFD9C08A,0xFFDCD3C2
GR_=dict(farbe=0xFFB9AF9E,bund=0xFF8E877C,haar=0xFF2B2620,hose=0xFF4A443B,schuh=0xFF2B2620)
ROT_=dict(farbe=R,bund=RT,haar=0xFF8E877C,hose=0xFFDDD5C6,schuh=0xFF6B6156)
def rueck(c,art,hut=0.,kopf=0.,mit=True):
    """Person von hinten, steht breitbeinig. Ursprung am Boden zwischen den Füßen, 1060 hoch. hut 0 bis 1: Strohhut fällt auf den Kopf, kopf: Drehung"""
    a=art; kurz=a is ROT_
    for s in (-1,1):
        x=s*74
        if kurz: form(c,f'M {x-34} -250 L {x-27} -40 L {x+27} -40 L {x+34} -250 Z',P,12); form(c,f'M {x-31} -112 L {x-29} -38 L {x+29} -38 L {x+31} -112 Z',HELL,10); c.drawLine(x-30,-92,x+30,-92,pt(R,8))
        form(c,f'M {x-42} -4 C {x-46} -58 {x+46} -58 {x+42} -4 Z',a['schuh'],12); c.drawLine(x-38,-16,x+38,-16,pt(K,6))
    u=-214 if kurz else -40; w=58 if kurz else 46
    form(c,f'M -112 -430 L -{74+w} {u} L -{74-w+8} {u} L 0 -330 L {74-w+8} {u} L {74+w} {u} L 112 -430 Z',a['hose'],12); c.drawPath(_svg(f'M 0 -415 L 0 -332 M -84 -392 L -40 -392 L -42 -352 L -62 -340 L -82 -352 Z M 84 -392 L 40 -392 L 42 -352 L 62 -340 L 82 -352 Z'),pt(K,6))
    for s in (-1,1):  # Arme: Ellbogen außen, die Hände sind vorn verdeckt
        k=_svg(f'M {s*116} -716 C {s*188} -660 {s*196} -560 {s*172} -520 C {s*150} -480 {s*110} -450 {s*60} -440'); c.drawPath(k,pt(K,92)); c.drawPath(k,pt(a['farbe'],68))
    form(c,'M -56 -792 C -110 -788 -150 -770 -152 -716 C -150 -600 -122 -500 -120 -410 L 120 -410 C 122 -500 150 -600 152 -716 C 150 -770 110 -788 56 -792 Z',a['farbe'],12)
    form(c,'M -122 -438 L 122 -438 L 120 -404 L -120 -404 Z',a['bund'],10); c.drawPath(_svg('M -96 -700 C -84 -640 -80 -600 -84 -560 M 96 -700 C 84 -640 80 -600 84 -560 M -20 -470 C -8 -480 8 -480 20 -470'),pt(K,6))
    c.save(); c.translate(0,-800); c.rotate(kopf); c.translate(0,800); form(c,'M -32 -850 L -36 -786 L 36 -786 L 32 -850 Z',P,11)
    for s in (-1,1): form(c,f'M {s*74} -934 C {s*104} -950 {s*108} -890 {s*72} -894 Z',P,11)
    form(c,'M -78 -930 C -80 -1040 80 -1040 78 -930 C 80 -870 60 -830 0 -828 C -60 -830 -80 -870 -78 -930 Z',P,12)
    form(c,'M -84 -905 C -104 -1010 -64 -1062 6 -1060 C 76 -1060 104 -1000 84 -905 C 74 -866 56 -868 40 -850 C 20 -862 -20 -862 -40 -850 C -56 -868 -74 -866 -84 -905 Z',a['haar'],12); c.drawPath(_svg('M 4 -1030 C -6 -1000 -40 -980 -56 -950 M 10 -1030 C 24 -1000 50 -990 60 -950'),pt(0xFF6B6156 if not kurz else K,5))
    if hut>0:
        c.save(); c.translate(0,-330*(1-hut)); form(c,'M -66 -994 C -72 -1096 72 -1096 66 -994 Z',STROH,11); form(c,'M -68 -1016 C -30 -1004 30 -1004 68 -1016 L 68 -986 H -68 Z'.replace('H -68','L -68 -986'),RT,8); form(c,'M -136 -978 C -90 -1010 90 -1010 136 -978 C 146 -964 120 -954 96 -960 C 40 -972 -40 -972 -96 -960 C -120 -954 -146 -964 -136 -978 Z',STROH,11); c.restore()
    c.restore()
def strahl(c,t,x0,y0,x1,y1,h=150,b=17,an=1.,ab=0.,farbe=GOLD):
    """Bogen mit laufenden Glanzstrichen. an: wie weit er schon reicht, ab: wie weit er schon versiegt ist"""
    if an<=ab: return
    k=sk.Path(); k.moveTo(x0,y0); k.cubicTo(mix(x0,x1,.35),y0-h,mix(x0,x1,.85),mix(y0,y1,.1)-h*.5,x1,y1); m=sk.PathMeasure(k,False); l=m.getLength(); q=sk.Path(); m.getSegment(l*ab,l*an,q,True); c.drawPath(q,pt(K,b+15)); c.drawPath(q,pt(farbe,b))
    g=pt(HELL,5); g.setPathEffect(sk.DashPathEffect.Make([26,44],-t*900)); c.drawPath(q,g)
    if an>.97:
        for i in range(7):
            u=(t*3.1+i*.37)%1; w=(-1)**i*(20+i*9); c.drawCircle(x1+w*u*1.9,y1-90*u*(1-u)*(1.4+.2*i),8*(1-u)+2,pt(K)); c.drawCircle(x1+w*u*1.9,y1-90*u*(1-u)*(1.4+.2*i),max(.1,8*(1-u)-2),pt(farbe))
def pfuetze(c,x,y,b,farbe=GOLD,stk=0.,sd=3):
    """Pfütze, b halbe Breite. stk 0 bis 1: Stückchen darin"""
    if b<4: return
    rg=random.Random(sd); n=11; Q=[]
    for i in range(n): w=2*math.pi*i/n; r=rg.uniform(.86,1.13); Q.append((x+b*r*math.cos(w),y+b*.24*r*math.sin(w)))
    p=sk.Path(); p.moveTo((Q[0][0]+Q[-1][0])/2,(Q[0][1]+Q[-1][1])/2)
    for i in range(n): q,z=Q[i],Q[(i+1)%n]; p.quadTo(*q,(q[0]+z[0])/2,(q[1]+z[1])/2)
    p.close(); c.drawPath(p,pt(farbe)); c.drawPath(p,pt(K,11)); c.save(); c.clipPath(p,doAntiAlias=True); c.drawPath(_svg(f'M {x-b*.62} {y-b*.05} Q {x-b*.3} {y-b*.15} {x+b*.1} {y-b*.13}'),pt(HELL,9))
    if stk>0:
        for i in range(12): X,Y,z=x+b*rg.uniform(-.75,.75),y+b*.24*rg.uniform(-.5,.75),b*rg.uniform(.035,.065)*stk; c.drawCircle(X,Y,z,pt((0xFFB98A2C,RT,HELL,0xFF7F8A57)[i%4])); c.drawCircle(X,Y,z,pt(K,5))
    c.restore()
# ---------- Haustür in Deutschland ----------
def haus(c,zu=1.,drin=lambda c:None,fenster=None,boden=1500):
    """Hauswand mit Tür (Öffnung x 110 bis 450). zu: Türblatt dreht sich von 0 offen bis 1 zu. drin: wer in der Tür steht. fenster: wer aus dem Türfenster schaut"""
    c.drawRect(sk.Rect.MakeLTRB(-3000,-3000,4000,boden),pt(P)); c.drawRect(sk.Rect.MakeLTRB(-3000,boden,4000,5000),pt(0xFFE6DECF))
    q=pt(0xFFD2C8B6,5)
    for i,(x,y,b) in enumerate(((560,470,2),(900,560,3),(-120,420,2),(760,1180,2),(960,1290,3),(30,560,2),(540,1380,2),(980,800,2),(-160,1000,2))):
        for k in range(b): c.drawRoundRect(sk.Rect.MakeXYWH(x+k*74+(i%2)*20,y,66,28),5,5,q); k<b-1 and c.drawRoundRect(sk.Rect.MakeXYWH(x+k*74+38+(i%2)*20,y+36,66,28),5,5,q)
    c.drawLine(-3000,boden,4000,boden,pt(K,8)); form(c,'M 40 1500 L 64 1462 L 496 1462 L 520 1500 Z',SAND,10)
    form(c,'M 78 1462 L 78 604 L 482 604 L 482 1462 Z',HELL,12); o=sk.Path(); o.addRect(sk.Rect.MakeLTRB(110,638,450,1462)); c.drawPath(o,pt(0xFF3A352F)); c.save(); c.clipRect(sk.Rect.MakeLTRB(110,-900,450,1462)); drin(c); c.restore(); c.drawPath(o,pt(K,10))
    form(c,'M 40 560 L 60 520 L 500 520 L 520 560 L 520 606 L 40 606 Z',0xFF6B6156,12)
    if zu>.01:
        c.save(); c.translate(110,0); c.scale(zu,1); c.translate(-110,0); b=sk.Rect.MakeLTRB(110,638,450,1462); c.drawRect(b,pt(0xFF8E877C)); g=sk.Path(); g.addRoundRect(sk.Rect.MakeLTRB(160,690,400,980),16,16); c.drawPath(g,pt(0xFF3A352F))
        if fenster: c.save(); c.clipPath(g,doAntiAlias=True); fenster(c); c.restore()
        c.drawPath(g,pt(K,11)); c.drawRoundRect(sk.Rect.MakeLTRB(160,1030,400,1400),12,12,pt(K,7)); c.drawRect(b,pt(K,11)); form(c,'M 402 1090 L 434 1090 L 434 1108 L 402 1108 Z',GOLD2,7); c.restore()
    r=sk.Rect.MakeLTRB(842,800,926,884); c.drawRoundRect(r,10,10,pt(HELL)); c.drawRoundRect(r,10,10,pt(K,8)); c.drawPath(wort('12',50,884,842).path,pt(K))
def matte(c,x=280,y=1534,b=210):
    form(c,f'M {x-b} {y+34} L {x-b+34} {y-28} L {x+b-34} {y-28} L {x+b} {y+34} Z',0xFF6B6156,11); c.drawPath(passt('WILLKOMMEN',b*1.45,x,y+4).path,pt(HELL))
# ---------- Mallorca ----------
def palme(c,x,y,h,w=0.,f=0xFF5D6B4A):
    with platz(c,x,y,h/600):
        k=_svg('M -16 0 C -8 -200 -30 -380 6 -560 L 34 -556 C 6 -380 26 -200 24 0 Z'); form(c,k,0xFF8E7A58,13)
        for i in range(8): c.drawLine(-14+i*.6,-60-i*62,20-i*.5,-70-i*62,pt(K,7))
        c.save(); c.translate(20,-556); c.rotate(w)
        for d in (-172,-142,-108,-70,-36,-6,22,160): c.save(); c.rotate(d); form(c,'M 0 0 C 80 -66 190 -56 268 34 C 210 10 170 12 150 34 C 130 8 90 12 76 30 C 54 10 24 12 0 0 Z',f,12); c.restore()
        c.restore()
def birnen(c,x0,y0,x1,y1,n,t,an=1.):
    for i in range(n):
        u=i/(n-1); q=.55+.45*((int(t*7)+i)%2); c.drawCircle(mix(x0,x1,u),mix(y0,y1,u),11,pt(misch(0xFF6B5A30,0xFFFFE39A,q*an))); c.drawCircle(mix(x0,x1,u),mix(y0,y1,u),11,pt(K,5))
def leucht(c,x,y,b,h,txt,bg,fg,t,an=1.,dreh=0.,f=IT):
    """Leuchtschild mit laufenden Birnen"""
    c.save(); c.translate(x,y); c.rotate(dreh); r=sk.Rect.MakeLTRB(-b/2,-h/2,b/2,h/2)
    if an>.05: g=sk.Paint(AntiAlias=True,Color=0xFFFFD98A,Alphaf=.38*an,MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle,38)); c.drawRoundRect(r.makeOutset(20,20),44,44,g)
    c.drawRoundRect(r,26,26,pt(bg)); c.drawRoundRect(r,26,26,pt(K,12)); n=max(4,int(b/46)); birnen(c,-b/2+26,-h/2+24,b/2-26,-h/2+24,n,t,an); birnen(c,-b/2+26,h/2-24,b/2-26,h/2-24,n,t+.14,an); c.drawPath(passt(txt,b-64,0,2,f=f,mx=h*.72).path,pt(fg)); c.restore()
def krug(c,voll=1.,schaum=1.,f=GOLD):
    """Maßkrug, Mitte im Ursprung, etwa 400 hoch"""
    h=_svg('M 110 -96 C 196 -110 210 -60 206 0 C 204 70 176 96 110 92'); c.drawPath(h,pt(K,52)); c.drawPath(h,pt(HELL,28)); k=_svg('M -124 -160 L 124 -160 L 116 170 C 114 190 100 196 84 196 L -84 196 C -100 196 -114 190 -116 170 Z'); c.drawPath(k,pt(HELL)); c.save(); c.clipPath(k,doAntiAlias=True); y=mix(196,-140,voll); c.drawRect(sk.Rect.MakeLTRB(-140,y,140,220),pt(f))
    for x in (-70,0,70): c.drawRoundRect(sk.Rect.MakeXYWH(x-22,-96,44,250),22,22,pt(GOLD2 if f==GOLD else K,7))
    c.restore(); c.drawPath(k,pt(K,13)); schaum>0 and form(c,'M -142 -128 C -176 -172 -140 -214 -96 -204 C -84 -250 -24 -256 0 -222 C 30 -258 92 -244 100 -204 C 148 -210 172 -164 140 -128 C 120 -104 92 -112 80 -126 C 66 -92 26 -92 12 -122 C -6 -96 -44 -94 -58 -124 C -78 -104 -118 -104 -142 -128 Z',HELL,13)
# ---------- Ballermann nach Fotos (Mallorca Magazin, 02.01.2027): Megapark als Sandsteinburg mit weißen Maßwerk-Zelten, Bierkönig als Fachwerkhaus mit Königsschild ----------
def spitz(x,y,b,h,k=.62):
    """Spitzbogen: unten links x, y, Breite b, Höhe h, k: Anteil des Bogens"""
    a=y-h*(1-k); return f'M {x} {y} L {x} {a} Q {x+b*.06} {y-h*.82} {x+b/2} {y-h} Q {x+b*.94} {y-h*.82} {x+b} {a} L {x+b} {y} Z'
def bogenschrift(c,txt,gr,x,y,r,farbe,rand=None,b=0,f=IT,eng=1.):
    """Schrift auf einem Kreisbogen, Mitte oben bei x, y"""
    q=wort(txt,gr,0,0,f=f)
    for k in q.clusters:
        o=k.path.getBounds(); m=o.centerX()
        if o.width()<1: continue
        c.save(); c.translate(x,y+r); c.rotate(math.degrees(m*eng/r)); c.translate(-m,-r); rand is not None and c.drawPath(k.path,pt(rand,b)); c.drawPath(k.path,pt(farbe)); c.restore()
def masswerk(c,x,y,b,h,loch):
    """Weißes Zeltdach mit Ranken im Spitzbogen, wie vor dem Megapark"""
    A=spitz(x,y,b,h,.96); form(c,A,HELL,11); c.save(); c.translate(x+b/2,y-12); c.scale(.84,.82); c.translate(-x-b/2,-y); p=_svg(A); c.drawPath(p,pt(loch)); c.clipPath(p,doAntiAlias=True); m,q=x+b/2,pt(HELL,b*.05); q.setStrokeCap(sk.Paint.kRound_Cap); u=lambda d:_svg(d)
    X=lambda v:m+v*b; Y=lambda v:y-v*h
    c.drawLine(m,y,m,Y(.52),q)
    for s in (-1,1):
        for d in (f'M {X(0)} {Y(.02)} C {X(s*.06)} {Y(.30)} {X(s*.20)} {Y(.34)} {X(s*.25)} {Y(.56)}',f'M {X(0)} {Y(0)} C {X(s*.12)} {Y(.20)} {X(s*.34)} {Y(.14)} {X(s*.42)} {Y(.30)}',f'M {X(s*.10)} {Y(.26)} C {X(s*.02)} {Y(.44)} {X(s*.02)} {Y(.60)} {X(s*.13)} {Y(.74)}',f'M {X(s*.24)} {Y(.17)} C {X(s*.20)} {Y(.34)} {X(s*.32)} {Y(.40)} {X(s*.37)} {Y(.34)}',f'M {X(s*.19)} {Y(.42)} C {X(s*.09)} {Y(.50)} {X(s*.10)} {Y(.62)} {X(s*.19)} {Y(.62)}'): c.drawPath(u(d),q)
        c.drawPath(u(f'M {X(0)} {Y(.52)} C {X(s*.12)} {Y(.60)} {X(s*.10)} {Y(.78)} {X(0)} {Y(.70)}'),q); c.drawPath(u(f'M {X(s*.14)} {Y(.03)} C {X(s*.20)} {Y(.12)} {X(s*.30)} {Y(.10)} {X(s*.34)} {Y(.02)}'),q)
    c.drawLine(m,Y(.72),m,Y(1),q); c.restore(); form(c,f'M {x-4} {y} L {x+b+4} {y} L {x+b+4} {y+20} L {x-4} {y+20} Z',HELL,8)
MR=(206,778)  # Mitte des Schriftzugs MEGA
def megapark(c,N,n,an,boden=1500):
    """Sandsteinburg: gebrochene Oberkante, blaue Spitzbogenfenster, MEGA in Blöcken und Park in roter Leuchtschrift"""
    S1,S2,S3=N(0xFF8A6A42,0xFFE3C08C),N(0xFF74542F,0xFFCF9C62),N(0xFF9C7D54,0xFFEED6AE); wand=_svg(f'M -420 {boden} L -420 700 L -330 690 L -250 664 L -130 668 L -84 636 L 20 642 L 66 612 L 176 618 L 240 596 L 330 604 L 352 572 L 398 580 L 398 {boden} Z'); c.drawPath(wand,pt(S1)); c.save(); c.clipPath(wand,doAntiAlias=True); rg=random.Random(11); y=560; q=pt(N(0xFF4E381F,0xFFA97B48),4)
    while y<boden:
        h=rg.choice((34,42,50)); x=-430-rg.uniform(0,60)
        while x<400: b=rg.uniform(58,124); r=sk.Rect.MakeXYWH(x,y,b,h); z=rg.random(); z<.52 and c.drawRect(r,pt(S2 if z<.27 else S3)); c.drawRect(r,q); x+=b
        y+=h
    c.drawRect(sk.Rect.MakeLTRB(352,500,400,boden),pt(K,Alphaf=.16)); c.restore(); c.drawPath(wand,pt(K,12))
    glas=N(0xFF6FC4D6,0xFF5E93A3)
    for x in (-190,-74,42,158,274):
        form(c,spitz(x-13,1075,98,206,.5),N(0xFFB99A6C,0xFFF3E2C2),9); form(c,spitz(x,1068,72,182,.5),glas,8); c.save(); c.clipPath(_svg(spitz(x,1068,72,182,.5)),doAntiAlias=True); q=pt(N(0xFF2F5F6C,0xFF3C6370),4)
        for i in range(-6,10): c.drawLine(x+i*18,860,x+i*18+110,1080,q); c.drawLine(x+i*18,1080,x+i*18+110,860,q)
        c.restore()
    for x,b in ((-206,196),(-4,196),(198,196)):
        for s in (x+2,x+b-18): c.drawRect(sk.Rect.MakeXYWH(s,1330,16,boden-1330),pt(HELL)); c.drawRect(sk.Rect.MakeXYWH(s,1330,16,boden-1330),pt(K,7))
        r=sk.Rect.MakeLTRB(x+18,1344,x+b-18,boden); c.drawRect(r,pt(N(0xFF2B2117,0xFFB9AF9E) if (int(x/10)+an)%2 or n<.3 else 0xFFE8A94C)); c.drawRect(r,pt(K,7)); masswerk(c,x,1330,b,222,N(0xFF3A2A4A,0xFF6B6156) if (int(x/10)+an)%2 else N(0xFF7C3A6A,0xFF6B6156))
    X,Y=MR; r=passt('MEGA',336,X,Y,mx=150); 
    if n>.3: g=sk.Paint(AntiAlias=True,Color=0xFFBFE3FF,Alphaf=.55,MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle,26)); c.drawPath(r.path,g)
    c.save(); c.translate(7,9); c.drawPath(r.path,pt(K,22)); c.restore(); c.drawPath(r.path,pt(0xFF2F4E78,26)); c.drawPath(r.path,pt(HELL)); p=passt('Park',190,X+78,Y+82,f=PF,mx=110); c.save(); c.translate(0,0)
    if n>.3: g=sk.Paint(AntiAlias=True,Color=0xFFFF5A4A,Alphaf=.6,MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle,20)); c.drawPath(p.path,g)
    c.drawPath(p.path,pt(K,20)); c.drawPath(p.path,pt(N(0xFFFF5A48,R))); c.restore()
BK=(852,826)  # Mitte des Königsschilds
def koenigsschild(c,n=1.):
    """Gebogenes Schild: roter Bogen mit Namen, darunter der König mit Krone, Bart und Krug, unten grünes Band. 440 x 360, eigene Zeichnung"""
    ROT,GR=0xFFB8322A,0xFF3F7A4A; A=_svg('M -222 -6 C -214 -150 -110 -204 0 -204 C 110 -204 214 -150 222 -6 C 196 10 188 60 150 104 L -150 104 C -188 60 -196 10 -222 -6 Z')
    if n>.3: c.drawPath(A,sk.Paint(AntiAlias=True,Color=0xFFFFD98A,Alphaf=.5,MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle,40)))
    c.drawPath(A,pt(K,24)); c.drawPath(A,pt(ROT)); c.drawPath(A,pt(HELL,7)); I=_svg('M -142 20 C -134 -74 -62 -112 0 -112 C 62 -112 134 -74 142 20 L 142 104 L -142 104 Z'); c.drawPath(I,pt(0xFFF1E2BC)); c.save(); c.clipPath(I,doAntiAlias=True)
    form(c,'M -150 140 C -142 46 -70 26 0 26 C 70 26 142 46 150 140 Z',ROT,8); form(c,'M -58 30 C -84 54 -92 86 -84 130 L 84 130 C 92 86 84 54 58 30 Z',HELL,7); [c.drawOval(sk.Rect.MakeXYWH(x,y,7,12),pt(K)) for x,y in ((-66,64),(-60,92),(56,60),(64,90))]
    form(c,'M -44 -34 C -46 -60 46 -60 44 -34 L 42 14 L -42 14 Z',0xFFF0C9A4,7); form(c,'M -50 -12 C -58 54 -30 82 0 86 C 30 82 58 54 50 -12 C 34 8 20 -2 0 2 C -20 -2 -34 8 -50 -12 Z',0xFFE0913C,7); c.drawPath(_svg('M -20 14 Q 0 28 20 14'),pt(K,6)); [c.drawCircle(x,-20,5,pt(K)) for x in (-17,17)]; form(c,'M -11 -12 C -14 4 14 4 11 -12 Z',0xFFE59A7C,5); c.restore(); c.drawPath(I,pt(K,8))
    form(c,'M -50 -48 L -62 -104 L -28 -78 L 0 -116 L 28 -78 L 62 -104 L 50 -48 Z',0xFFF0C350,8); [c.drawCircle(x,y,7,pt(R)) for x,y in ((-26,-62),(0,-64),(26,-62))]
    with platz(c,98,34,.30,8): krug(c)
    bogenschrift(c,'BIERKÖNIG',66,0,-148,262,HELL,K,13,eng=1.04)
    form(c,'M -214 86 C -120 126 120 126 214 86 L 186 124 L 214 158 C 120 196 -120 196 -214 158 L -186 124 Z',GR,9); bogenschrift(c,'Schinkenstraße',50,0,138,-900,HELL,f=PF)
def bierkoenig(c,N,n,an,boden=1500):
    """Fachwerkhaus mit flachem Giebel, Balkon, gelber Markise und rotem Ziegelkiosk"""
    W_,B=N(0xFFC9BC9F,0xFFFAF4E4),N(0xFF2A211A,0xFF4A3A2C); x0,x1=612,1500; G_=f'M {x0} {boden} L {x0} 760 L 846 596 L 1230 596 L {x1} 760 L {x1} {boden} Z'; form(c,G_,W_,12); c.save(); c.clipPath(_svg(G_),doAntiAlias=True); q=pt(B,17)
    for x in range(x0+18,x1,86): c.drawLine(x,560,x,1130,q)
    for y in (700,842,984,1120): c.drawLine(x0,y,x1,y,q)
    for i,x in enumerate(range(x0+18,x1,86)):
        for j,y in enumerate((700,842)): a=(x+6,x+80) if (i+j)%2 else (x+80,x+6); c.drawLine(a[0],y,a[1],y+142,q)
    for x in (648,992,1164): r=sk.Rect.MakeXYWH(x,1000,92,112); c.drawRect(r,pt(N(0xFFFFD98A,0xFF8E877C))); c.drawRect(r,pt(K,9)); c.drawLine(x+46,1000,x+46,1112,pt(K,7))
    c.restore(); k=_svg(f'M {x0-40} 790 L 838 574 L 1238 574 L {x1+40} 790'); c.drawPath(k,pt(K,40)); c.drawPath(k,pt(N(0xFF5A4636,0xFF7A6250),20))
    # Balkon mit Stäben
    c.drawRect(sk.Rect.MakeLTRB(x0-16,1118,x1,1146),pt(B)); c.drawRect(sk.Rect.MakeLTRB(x0-16,1118,x1,1146),pt(K,8)); c.drawLine(x0-12,1040,x1,1040,pt(K,17)); [c.drawLine(x,1040,x,1120,pt(K,7)) for x in range(x0-8,x1,24)]
    # Markise
    form(c,f'M {x0-6} 1146 L {x1} 1146 L {x1} 1230 L {x0-44} 1230 Z',N(0xFFC79A4C,0xFFF0D9A4),11); m=sk.Path(); m.moveTo(x0-44,1230); x=x0-44
    while x<x1: m.quadTo(x+22,1268,x+44,1230); x+=44
    m.close(); c.drawPath(m,pt(N(0xFFB38338,0xFFE2C383))); c.drawPath(m,pt(K,8)); [c.drawLine(x,1150,x-30,1230,pt(N(0xFF9A7230,0xFFD0AE6C),6)) for x in range(x0+60,x1,74)]
    d=sk.Rect.MakeLTRB(x0,1262,x1,boden); c.drawRect(sk.Rect.MakeLTRB(x0,1256,x1,1268),pt(K)); c.drawRect(d,pt(N(0xFFE8A94C if an else 0xFFD89A40,0xFF8E877C))); c.save(); c.clipRect(d); c.drawRect(sk.Rect.MakeLTRB(x0,1262,x1,1290),pt(K,Alphaf=.35)); rg=random.Random(6)
    for i in range(16):  # Gäste im Gegenlicht
        if n>.3: x=x0+40+i*54; h=rg.uniform(0,22)+(7 if (i+an)%2 else 0); c.drawCircle(x,1352-h,23,pt(0xFF3A2C1E)); c.drawRoundRect(sk.Rect.MakeXYWH(x-34,1376-h,68,190),28,28,pt(0xFF3A2C1E)); i%3==0 and (c.drawLine(x+26,1400-h,x+40,1326-h,pt(0xFF3A2C1E,15)),c.drawRect(sk.Rect.MakeXYWH(x+27,1296-h,26,34),pt(GOLD)))
    c.restore(); [(c.drawRect(sk.Rect.MakeXYWH(x,1262,18,boden-1262),pt(B)),c.drawRect(sk.Rect.MakeXYWH(x,1262,18,boden-1262),pt(K,7))) for x in (x0-4,1096)]
    # Tresen aus roten Ziegeln
    z=sk.Rect.MakeLTRB(x0-8,1410,x1,boden); c.drawRect(z,pt(N(0xFF8E2C25,0xFFC0483C))); c.save(); c.clipRect(z); q=pt(N(0xFF5E1B16,0xFFE9B7AC),4)
    for j in range(4): c.drawLine(x0-8,1410+j*24,x1,1410+j*24,q); [c.drawLine(x+(j%2)*26,1410+j*24,x+(j%2)*26,1434+j*24,q) for x in range(x0-34,x1,52)]
    c.restore(); c.drawRect(z,pt(K,10)); form(c,f'M {x0-22} 1396 L {x1} 1396 L {x1} 1418 L {x0-22} 1418 Z',B,8)
    with platz(c,*BK,.98): koenigsschild(c,n)
@functools.lru_cache(6)
def _strasse(tag,an,boden):
    o=sk.Surface(3400,3000); c=o.getCanvas(); c.scale(2,2); c.translate(300,-220); n=0. if tag else 1.; N=lambda a,b: b if tag else a; palme(c,496,1300,660,0,N(0xFF3E4C34,0xFF7E8F66)); palme(c,-70,1400,830,0,N(0xFF3E4C34,0xFF7E8F66))
    form(c,f'M 380 {boden} L 380 906 L 640 906 L 640 {boden} Z',N(0xFF8A8071,HELL),12); form(c,'M 352 912 L 506 820 L 660 912 Z',N(0xFF8C4A3C,0xFFD9A48F),12); r=sk.Rect.MakeXYWH(428,944,70,96); c.drawRect(r,pt(N(0xFFFFE2A0,0xFF8E877C))); c.drawRect(r,pt(K,9)); c.drawLine(463,944,463,1040,pt(K,6)); form(c,f'M 410 {boden} L 410 1190 C 410 1106 526 1106 526 1190 L 526 {boden} Z',N(0xFF5B7A80,0xFF8FA8AA),12); c.drawLine(468,1128,468,boden,pt(K,7)); c.drawCircle(482,1318,8,pt(K)); form(c,f'M 396 {boden+4} L 406 {boden-22} L 536 {boden-22} L 548 {boden+4} Z',SAND,8)
    megapark(c,N,n,an,boden); bierkoenig(c,N,n,an,boden); return o.makeImageSnapshot()
def ballermann(c,t,nacht=1.,boden=1500):
    """Links Megapark, rechts Bierkönig, dazwischen ein Wohnhaus mit Haustür. nacht 1: Lichter an, nacht 0: Morgen danach"""
    tag=nacht<.5; c.drawRect(sk.Rect.MakeLTRB(-3000,-3000,4000,5000),pt(P if tag else NACHT))
    if tag: c.drawCircle(520,520,104,pt(0xFFEBD9A8)); c.drawCircle(520,520,104,pt(K,10))
    else:
        rg=random.Random(8)
        for i in range(40): c.drawCircle(rg.uniform(-60,1140),rg.uniform(-60,560),rg.uniform(2.5,5.5),pt(0xFFE9DFC8,Alphaf=.55+.4*math.sin(t*3+i)))
    c.drawRect(sk.Rect.MakeLTRB(-3000,boden,4000,5000),pt(0xFFE6DECF if tag else 0xFF4A4338)); c.drawImageRect(_strasse(tag,0 if tag else int(t*2.1)%2,boden),sk.Rect.MakeXYWH(-300,220,1700,1500),sk.SamplingOptions(sk.FilterMode.kLinear,sk.MipmapMode.kLinear)); c.drawLine(-3000,boden,4000,boden,pt(K,9))
    if not tag: q=pt(0xFFFFCF73); q.setAlphaf(.13); [c.drawOval(sk.Rect.MakeXYWH(x-210,boden+22,420,64),q) for x in (150,900)]
# ---------- Stempel ----------
def abdruck(c,txt,b,farbe=R,bild=None):
    """Stempelabdruck um den Ursprung mit leichten Fehlstellen"""
    r=passt(txt,b-110,0,0); h=(r.ink[3]-r.ink[1])+96; q=sk.Rect.MakeLTRB(-b/2,-h/2,b/2,h/2); c.drawRoundRect(q,30,30,pt(HELL)); c.drawRoundRect(q,30,30,pt(farbe,20)); c.drawRoundRect(q.makeInset(24,24),14,14,pt(farbe,6)); c.drawPath(r.path,pt(farbe)); rg=random.Random(len(txt))
    for i in range(26): c.drawCircle(rg.uniform(-b/2,b/2),rg.uniform(-h/2,h/2),rg.uniform(2,5.5),pt(HELL))
    return h
def stempel(c):
    """Holzstempel, Unterkante Mitte im Ursprung, 700 hoch"""
    form(c,'M -60 -250 C -70 -360 -96 -420 -92 -500 C -88 -600 88 -600 92 -500 C 96 -420 70 -360 60 -250 Z',0xFF8C5A44,14); c.drawPath(_svg('M -56 -520 C -50 -556 -20 -566 4 -566'),pt(0xFFC99A82,13)); form(c,'M -250 -250 L 250 -250 C 290 -250 300 -220 300 -190 L 320 -60 L -320 -60 L -300 -190 C -300 -220 -290 -250 -250 -250 Z',0xFF6E4636,14); form(c,'M -336 -62 L 336 -62 L 336 0 L -336 0 Z',R,13)
def aufkleber(c,t=9.,rund=True):
    """Paketaufkleber 620 x 380 um den Ursprung: Export, beschädigt. Links der runde Absender, der später das Profilbild wird"""
    r=sk.Rect.MakeLTRB(-310,-190,310,190); c.drawRoundRect(r,26,26,pt(HELL)); c.drawRoundRect(r,26,26,pt(K,12)); c.drawLine(-310,60,310,60,pt(K,8)); c.drawPath(passt('EXPORT',330,110,-112).path,pt(K)); c.drawPath(passt('aus Deutschland',330,110,-18,f=PF).path,pt(0xFF6B6156)); rg=random.Random(5); x=-280
    while x<-40: b=rg.choice((5,8,13)); c.drawRect(sk.Rect.MakeXYWH(x,86,b,78),pt(K)); x+=b+rg.choice((6,9,13))
    b=passt('BESCHÄDIGT',300,126,125); c.drawRoundRect(sk.Rect.MakeLTRB(-32,80,288,170),12,12,pt(R)); c.drawPath(b.path,pt(HELL))
# ---------- Wörterbuch ----------
BB,BH=400,560
def deckel(c,titel,unter,farbe,links=False):
    """Buchdeckel BB x BH, Rücken bei x 0, geht nach rechts (links: nach links)"""
    s=-1 if links else 1; r=sk.Rect.MakeLTRB(min(0,s*BB),-BH/2,max(0,s*BB),BH/2); p=sk.Path(); p.addRoundRect(r,24,24); c.drawPath(p,pt(farbe)); c.drawRect(sk.Rect.MakeLTRB(min(0,s*44),-BH/2+6,max(0,s*44),BH/2-6),pt(misch(farbe,K,.28))); c.drawPath(p,pt(K,13)); m=s*(BB/2+20)
    if not titel.strip(): return
    c.drawPath(passt(titel,BB-110,m,-70,mx=120).path,pt(HELL)); c.drawPath(passt(unter,BB-170,m,50,f=PF,mx=90).path,pt(HELL)); c.drawRoundRect(sk.Rect.MakeLTRB(m-130,110,m+130,118),4,4,pt(HELL)); c.drawRoundRect(sk.Rect.MakeLTRB(m-90,140,m+90,148),4,4,pt(HELL))
def seite(c,links,malen):
    s=-1 if links else 1; r=sk.Rect.MakeLTRB(min(0,s*(BB-14)),-BH/2+14,max(0,s*(BB-14)),BH/2-14); c.drawRect(r,pt(HELL)); malen(c); c.drawRect(r,pt(K,9)); g=pt(K); g.setAlphaf(.10); c.drawRect(sk.Rect.MakeLTRB(min(0,s*40),-BH/2+14,max(0,s*40),BH/2-14),g)
# ---------- Eimer, Klo ----------
def eimer(c,f=0xFF8E877C,w=0xFFCFC6B5):
    """Putzeimer, Boden Mitte im Ursprung, 250 hoch, Öffnung bei y -232, halbe Breite 130"""
    c.drawPath(_svg('M -128 -232 C -120 -400 120 -400 128 -232'),pt(K,20)); c.drawPath(_svg('M -128 -232 C -120 -400 120 -400 128 -232'),pt(HELL,7)); form(c,'M -130 -232 L -100 0 C -60 16 60 16 100 0 L 130 -232 Z',f,13); c.drawPath(_svg('M -122 -170 C -60 -150 60 -150 122 -170'),pt(K,7)); o=sk.Rect.MakeLTRB(-130,-264,130,-200); c.drawOval(o,pt(w)); c.drawOval(o,pt(K,12)); c.drawPath(_svg('M -70 -232 Q -40 -242 -10 -232 M 20 -222 Q 46 -230 74 -222'),pt(HELL,7))
def klo(c,t,wasser=0xFFCFD8D6,ziel=0.):
    """Klo von oben aus der Sicht dessen, der davorsteht. Mitte der Schüssel im Ursprung, Schüssel 620 x 720. ziel: Ringe bei einem Treffer"""
    form(c,'M -330 -760 L 330 -760 C 352 -760 360 -744 360 -724 L 344 -452 L -344 -452 L -360 -724 C -360 -744 -352 -760 -330 -760 Z',HELL,14); c.drawOval(sk.Rect.MakeLTRB(-62,-668,62,-572),pt(SAND)); c.drawOval(sk.Rect.MakeLTRB(-62,-668,62,-572),pt(K,10)); c.drawLine(0,-666,0,-574,pt(K,7))
    form(c,'M -230 -470 L 230 -470 L 250 -380 L -250 -380 Z',SAND,12); a=sk.Rect.MakeLTRB(-340,-420,340,400); c.drawOval(a,pt(HELL)); c.drawOval(a,pt(K,15)); b=sk.Rect.MakeLTRB(-240,-318,240,292); c.drawOval(b,pt(SAND)); c.drawOval(b,pt(K,12)); q=sk.Path(); q.addOval(b); c.save(); c.clipPath(q,doAntiAlias=True); w=sk.Rect.MakeLTRB(-190,-170,190,240); c.drawOval(w,pt(wasser)); c.drawOval(w,pt(K,9)); c.drawPath(_svg('M -130 -30 Q -90 -90 -30 -104'),pt(HELL,12))
    for k in range(3):
        u=ziel*1.5-k*.28
        if 0<u<1: g=pt(HELL,11*(1-u)+2); c.drawOval(sk.Rect.MakeLTRB(-170*u,40-110*u,170*u,40+110*u),g)
    c.restore(); c.drawPath(_svg('M -296 -60 C -300 -220 -210 -350 -90 -380'),pt(SAND,16))
def mopp(c):
    """Wischmopp wie in Utensilien.tsx, Fransen bei y 590 bis 736, Stiel bis y -250"""
    c.drawLine(0,-1400,0,560,pt(K,28)); c.drawLine(0,-1400,0,556,pt(0xFFCFC6B5,12)); form(c,'M -34 540 L 34 540 L 44 592 L -44 592 Z',HOLZ,8); form(c,'M -44 588 C -110 604 -150 660 -168 716 C -150 734 -128 728 -112 716 C -100 738 -72 738 -58 720 C -44 742 -14 742 0 722 C 14 742 44 742 58 720 C 72 738 100 738 112 716 C 128 728 150 734 168 716 C 150 660 110 604 44 588 Z',HELL,8); c.drawPath(_svg('M -60 606 C -92 640 -106 676 -112 712 M -20 600 C -40 640 -54 680 -58 716 M 6 600 C 2 650 0 690 0 718 M 28 600 C 44 640 54 680 58 716 M 62 606 C 92 640 106 676 112 712'),pt(K,5))
if __name__=='__main__':
    def probe(c,t):
        n=int(t)
        if n==0: haus(c,1); matte(c); pfuetze(c,300,1590,150); strahl(c,t,560,1180,330,1560); c.save(); c.translate(660,1600); c.scale(.9,.9); rueck(c,GR_); c.restore()
        if n==1: ballermann(c,t); pfuetze(c,470,1560,100); strahl(c,t,540,1310,470,1550,110,13); c.save(); c.translate(610,1640); c.scale(.7,.7); rueck(c,ROT_,1); c.restore()
        if n==2: ballermann(c,t,0)
        if n==3: c.clear(P); c.translate(490,800); stempel(c); c.translate(0,160); abdruck(c,'ABSCHIEBEN',800); c.translate(0,420); aufkleber(c)
        if n==4: c.clear(P); c.save(); c.translate(90,500); deckel(c,'DEUTSCH','Stufe A1',0xFF6B6156); c.restore(); c.save(); c.translate(1000,500); deckel(c,'SPANISCH','fließend',R,True); c.restore(); c.save(); c.translate(300,1150); krug(c); c.translate(400,200); eimer(c); c.restore(); c.save(); c.translate(540,1150); c.scale(.8,.8); mopp(c); c.restore()
        if n==5: c.clear(P); c.translate(490,1180); klo(c,t,ziel=.5)
    bogen(probe,[.3,1.3,2.3,3.3,4.3,5.3],sys.argv[1],3,360)
