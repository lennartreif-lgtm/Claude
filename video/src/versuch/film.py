import sys,math,random,functools
C='/tmp/claude-0/s/723438032025/scratchpad/'
sys.path.insert(0,C+'fremd2/pruef/skills/cinetic-studio/scripts')
import numpy as np, skia as sk, cv2
import lettering as lt, kinetic as kt, fx, stage as st
import hg
W,H,FPS=1080,1920,60; ENDE=6.62; N=round(ENDE*FPS)
RB=0xFFFF5642
P,K,R,RH,G,SAND=0xFFF3EEE4,0xFF1B1916,0xFFC8372D,0xFFE4574C,0xFF8E877C,0xFFDDD5C6
IT,PF=C+'cinf/InterTight-var.ttf',C+'cinf/PlayfairDisplay-italic-700.ttf'
cl=lambda x:max(0.,min(1.,x)); seg=lambda t,a,b:cl((t-a)/(b-a)); mix=lambda a,b,u:a+(b-a)*u
aus=lambda u:1-(1-cl(u))**3; ein=lambda u:cl(u)**3; 
def weich(u): u=cl(u); return u*u*u*(u*(6*u-15)+10)
def L(txt,size,x,y,al=.5,f=IT): return lt.shape(f,txt,tracking=-.02 if f==IT else -.01,axes={'wght':850} if f==IT else None).place(size,x,y,align=al,center_ink=True)
def FIT(txt,b,x,y,al=.5,f=IT,mx=999):
    p=L(txt,100,x,y,al,f); l,_,r,_=p.ink; return L(txt,min(mx,100*b/(r-l)),x,y,al,f)
pt=lambda c,**k: sk.Paint(AntiAlias=True,Color=c,**k)
@functools.lru_cache(4)
def png(f): 
    a=cv2.imread(S0+f,-1); a=cv2.cvtColor(a,cv2.COLOR_BGRA2RGBA if a.shape[2]==4 else cv2.COLOR_BGR2RGBA); return sk.Image.fromarray(a.copy(),colorType=sk.kRGBA_8888_ColorType)
S0=C+'cin/'; GR=[png('Gr/element-0.png'),png('Gr/element-1.png')]; STR=png('Str/element-0.png')
LIN=sk.SamplingOptions(sk.FilterMode.kLinear,sk.MipmapMode.kLinear)
def bild(c,i,al=1): c.drawImage(i,0,0,LIN,sk.Paint(Alphaf=al))
# ---- Satz
HALT=FIT('HALT DEINE',700,490,300); FRE=FIT('FRESSE',790,490,480)
MIT_=L('MIT „ICH',100,490,236); BOE=FIT('böller',640,490,410,f=PF); DOCH=L('DOCH',100,490,592)
NUR=FIT('NUR EINMAL',780,100,712,0); sz=100*780/(L('NUR EINMAL',100,0,0).ink[2]-L('NUR EINMAL',100,0,0).ink[0])
IM=L('IM JAHR',sz,100,866,0)
UND=L('UND WENN DEINE',96,490,232); FRD=FIT('Freundin',760,490,430,f=PF)
WAR=L('WAR DOCH',92,100,592,0); FREM=FIT('fremdgeht,',780,490,470,f=PF)
HEU=L('HEULST DU',134,490,330); RUM=FIT('rum.',560,490,560,f=PF)
WO=L('WO WARST DU?',66,880,392,1)
ph={n:kt.Phrase(r) for n,r in dict(NUR=NUR,IM=IM,UND=UND,HEU=HEU).items()}
# Tinte FRESSE wird zu böller
CR=(40,300,960,330); FLOW=kt.InkFlow(kt.ink_mask(FRE,CR),kt.ink_mask(BOE,CR))
RC=(150,400,700,420); RMASK=kt.ink_mask(RUM,RC)
def maske(c,m,x,y,col):
    a=np.zeros((*m.shape,4),np.uint8); al=np.clip(m,0,1); 
    for k,s in enumerate((16,8,0)): a[...,k]=((col>>s)&255)*al
    a[...,3]=al*255
    c.drawImage(sk.Image.fromarray(a,colorType=sk.kRGBA_8888_ColorType,alphaType=sk.kPremul_AlphaType),x,y)
# ---- Lunte
BASE=(634,1074)
LU=sk.Path(); LU.moveTo(104,792); LU.lineTo(790,792); LU.cubicTo(905,792,915,905,830,960); LU.cubicTo(760,1003,640,968,*BASE)
LM=sk.PathMeasure(LU,False); LL=LM.getLength()
FT=[(1.70,0),(1.876,.13),(2.176,.55),(2.396,.72),(2.655,1.)]
def funke(t): return float(np.interp(t,[a for a,_ in FT],[b for _,b in FT]))
def pos(u): p,_=LM.getPosTan(min(LL-.01,u*LL)); return p.x(),p.y()
BUMM=2.667; CX,CY=640,1170
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); ORD=np.hypot(xx-CX,yy-CY); ang=np.arctan2(yy-CY,xx-CX); ORD*=1+.10*np.sin(ang*9+.7)+.05*np.sin(ang*17); ORD/=ORD.max()
HT=fx.Halftone(ORD,cell=34,spread=.30); SCH=np.zeros((H,W),np.float32)
for r in (NUR,IM): SCH=np.maximum(SCH,kt.ink_mask(r,(0,0,W,H)))
SCH=np.clip(cv2.GaussianBlur(cv2.dilate(SCH,np.ones((13,13))),(0,0),4),0,1)
def stern(x,y,r,n,inn,rot=0):
    p=sk.Path(); rg=random.Random(n)
    for i in range(2*n):
        a=rot+math.pi*i/n; q=r*(rg.uniform(.85,1.15) if i%2==0 else inn); (p.lineTo if i else p.moveTo)(x+q*math.cos(a),y+q*math.sin(a))
    p.close(); return p
def fallwort(c,run,col,t,t0,seed,cx=CX,cy=CY,v=2300):
    d=t-t0
    for j,g in enumerate(run.clusters):
        rg=random.Random(seed*50+j); x,y=g.anchor(); a=math.atan2(y-cy,x-cx)+rg.uniform(-.25,.25); q=v*rg.uniform(.8,1.2)*(1-math.exp(-d*3.2))/3.2*1.6
        c.save(); c.translate(q*math.cos(a),q*math.sin(a)+900*d*d); c.rotate(rg.uniform(-500,500)*d,x,y); c.scale(1+d*1.2,1+d*1.2) if 0 else None; c.drawPath(g.path,pt(col)); c.restore()
def wort(c,w,col,lift=46,blur=9,acc=None): w.draw(c,col,lift=lift,blur=blur,accent=acc)
def pop(c,run,col,t,t0,d=.22,lift=50,blur=10):
    p=aus(seg(t,t0,t0+d)); 
    if p<=0: return
    q=pt(col); q.setAlphaf(min(1,p*2.2)); s=blur*(1-p)
    if s>.2: q.setMaskFilter(sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle,s))
    c.save(); c.translate(0,lift*(1-p)); c.drawPath(run.path,q); c.restore()
# ---- Welt A: Straße
def weltA(c,t,i):
    d=t-.42; sh=16*math.exp(-d*13)*math.sin(d*75) if d>0 else 0
    z=1+.035*seg(t,.9,BUMM)+.012*math.exp(-abs(d)*9)*(d>0)+.10*ein(seg(t,2.46,BUMM))
    hg.nacht(c,t,z,CX,CY,.42,BUMM); c.save(); c.translate(0,sh); c.translate(CX,CY); c.scale(z,z); c.translate(-CX,-CY)
    bild(c,png('A/element-%03d.png'%min(165,max(0,i))))
    hg.licht(c,166,1360,330,0xFFFFB066,.30+.05*math.sin(t*31)+.03*math.sin(t*47))
    c.restore(); hg.flocken(c,t); c.save(); c.translate(0,sh); ex=t-BUMM
    # HALT DEINE
    if t<1.0:
        for j,g in enumerate(HALT.clusters):
            a=d-.012*j; hop=-34*math.sin(math.pi*cl(a/.2)) if a>0 else 0; o=ein(seg(t,.80+.01*j,.93+.01*j)); q=pt(P); q.setAlphaf(1-o)
            c.save(); c.translate(0,hop-130*o); c.drawPath(g.path,q); c.restore()
    # FRESSE schlägt ein, Tinte läuft zu böller
    if .24<=t<.86:
        u=ein(seg(t,.24,.42)); s=mix(2.6,1,u); k=.10*math.exp(-d*14)*math.cos(d*46) if d>0 else 0; x,y=FRE.anchor(); q=pt(RB); q.setAlphaf(cl(u*5))
        c.save(); c.translate(x,y-420*(1-u)); c.rotate(-7*(1-u)); c.scale(s*(1+k),s*(1-k)); c.translate(-x,-y); c.drawPath(FRE.path,q); c.restore()
    elif t>=.86 and ex<0:
        maske(c,FLOW.at(weich(seg(t,.86,1.27)),stagger=.45),CR[0],CR[1],RB) if t<1.27 else c.drawPath(BOE.path,pt(RB))
    if ex<0: pop(c,MIT_,P,t,.90); pop(c,DOCH,P,t,1.56)
    # Lunte
    if 1.22<t<BUMM:
        c.save(); c.translate(CX,CY); c.scale(z,z); c.translate(-CX,-CY)
        g=weich(seg(t,1.22,1.66)); f=funke(t) if t>1.70 else 0; a=max(1-g,f); s=sk.Path(); LM.getSegment(a*LL,LL,s,True)
        c.drawPath(s,pt(0xFFE9DFCB,Style=sk.Paint.kStroke_Style,StrokeWidth=9,StrokeCap=sk.Paint.kRound_Cap)); 
        if t>1.68:
            for k in range(46):
                rg=random.Random(k); b=1.70+k*.021; e=t-b
                if 0<e<.42: x,y=pos(funke(b)); x+=rg.uniform(-190,190)*e; y+=-120*rg.random()*e+900*e*e; c.drawCircle(x,y,7*(1-e/.42),pt(0xFFF4C877 if k%3 else RB))
            x,y=pos(f); hg.licht(c,x,y,300+260*seg(t,2.3,BUMM),0xFFFFB066,.55+.1*math.sin(t*53)); fl=1+.18*math.sin(t*61); gr=1+.7*seg(t,2.4,BUMM); c.drawPath(stern(x,y,46*fl*gr,9,.38,t*9),pt(R)); c.drawPath(stern(x,y,27*fl*gr,7,.42,-t*13),pt(0xFFFBF9F4))
        c.restore()
    if ex>=0:
        fallwort(c,MIT_,P,t,BUMM,1); fallwort(c,BOE,RB,t,BUMM,2); fallwort(c,DOCH,P,t,BUMM,3)
    if 0<=ex<.10:
        r=560*(.55+ex*8); c.drawPath(stern(CX,CY,r,13,.6,.1),pt(0xFFFBF9F4)); c.drawPath(stern(CX,CY,r,13,.6,.1),pt(K,Style=sk.Paint.kStroke_Style,StrokeWidth=14,StrokeJoin=sk.Paint.kRound_Join))
    if 0<=ex<.10: hg.licht(c,CX,CY,1500,0xFFFFD9A0,.7*(1-ex*6))
    if t<BUMM+.4:
        for w in ph['NUR'].at(t,[1.70,1.86],duration=.24): wort(c,w,P if t<BUMM+.02 or 1 else K,acc=RB)
        for w in ph['IM'].at(t,[2.16,2.37],duration=.24): wort(c,w,P if t<BUMM+.02 or 1 else K,acc=RB)
    if 0<=ex<.10:
        c.save(); c.clipPath(stern(CX,CY,560*(.55+ex*8),13,.6,.1),doAntiAlias=True); c.drawPath(NUR.path,pt(K)); c.drawPath(IM.path,pt(K)); c.restore()
    c.restore()
# ---- Welt B: Rot mit stehenden Wörtern, dann Chat
AV=(150,196); IRIS=(3.80,4.22)
SCHN=[(random.Random(i).uniform(0,6.283),random.Random(i+99).uniform(300,1500),random.Random(i+7).uniform(-300,300),i) for i in range(34)]
def held(c,col,t,spr=True):
    for run,ws in ((NUR,(('NUR',3.882),('EINMAL',4.042))),(IM,(('IM',4.422),('JAHR',4.562)))):
        for w,a in ws:
            g=run.select(w); d=t-a; x,y=g.anchor(0.5,1); s=1+(.05*math.sin(math.pi*cl(d/.2)) if d>0 else 0); q=col
            if col==K and 0<=d: m=1-weich(seg(t,a+.3,a+.55)) if w!='JAHR' else 1; m=m*cl(d/.05); q=0xFF000000|sum(round(mix((K>>b)&255,(R>>b)&255,m))<<b for b in(0,8,16))
            c.save(); c.translate(x,y); c.scale(s,s); c.translate(-x,-y); c.drawPath(g.path,pt(q)); c.restore()
def frdPfad(t):
    u=weich(seg(t,IRIS[0]-.02,IRIS[1]-.04)); l,tt,r,b=FRD.ink; h=mix(1,.40,u); m=sk.Matrix(); m.setScale(h,h); m.postTranslate(mix(l,236,u)-l*h,mix((tt+b)/2,AV[1]+4,u)-(tt+b)/2*h); p=sk.Path(); FRD.path.transform(m,p); return p
def rot(c,t):
    d=t-BUMM; hg.rotwelt(c,t,d,CX,CY)
    for a,v,r,i in SCHN:
        e=aus(d/.75); x=CX+math.cos(a)*v*e*.62; y=CY-120+math.sin(a)*v*e*.8+110*d*d+60*d; c.save(); c.translate(x+14*math.sin(t*2+i),y); c.rotate(i*40+r*(e+.25*d)); w=26+i%4*9
        c.drawRoundRect(sk.Rect.MakeXYWH(-w/2,-13,w,26),4,4,pt((P if y>1010 else 0xFF7E1D16,K,0xFF7E1D16)[i%3])); c.restore()
def chat(c,t):
    hg.chatgrund(c,t)
    c.drawRect(sk.Rect.MakeXYWH(0,0,W,290),pt(0xFFFBF9F4)); c.drawRect(sk.Rect.MakeXYWH(0,286,W,5),pt(0xFFD3C9B7))
    c.drawRoundRect(sk.Rect.MakeLTRB(330,328,930,456),44,44,pt(0xFFFFE9DC)); c.drawPath(WO.path,pt(K))
    u=1+.05*math.exp(-max(0,t-3.95)*10)*math.sin(max(0,t-3.95)*30); c.save(); c.translate(60,990); c.scale(u,u); c.translate(-60,-990)
    b=sk.Path(); b.addRoundRect(sk.Rect.MakeLTRB(52,508,928,980),52,52); zf=sk.Path(); zf.moveTo(56,890); zf.quadTo(50,985,14,1012); zf.quadTo(100,1015,150,972); zf.close(); b=sk.Op(b,zf,sk.kUnion_PathOp)
    c.save(); c.translate(0,9); c.drawPath(b,pt(0x22000000)); c.restore(); c.drawPath(b,pt(0xFFFBF9F4)); c.restore()
    pop(c,WAR,K,t,3.90,.2,30,6)
    q=aus(seg(t,4.16,4.38))
    if q>0:
        c.save(); c.translate(930,1160); c.scale(q,q); c.translate(-930,-1160); c.drawRoundRect(sk.Rect.MakeLTRB(690,1050,930,1160),52,52,pt(0xFFFFE9DC))
        for k in range(3): c.drawCircle(752+k*58,1105-13*max(0,math.sin(t*9-k*.9)),15,pt(G))
        c.restore()
    c.drawRect(sk.Rect.MakeXYWH(0,1940,W,260),pt(0xFFFBF9F4)); c.drawRoundRect(sk.Rect.MakeLTRB(60,1968,880,2062),47,47,pt(0xFFE9E1D3)); c.drawCircle(965,2015,50,pt(R))
def weltB(c,t):
    r0=mix(2300,64,weich(seg(t,*IRIS))**.62); u=weich(seg(t,*IRIS)); cx,cy=mix(490,AV[0],u),mix(900,AV[1],u); z=1+.03*seg(t,BUMM,IRIS[0])*(1-u)
    F=frdPfad(t); an=t>=3.40
    c.save(); c.translate(490,790); c.scale(z,z); c.translate(-490,-790)
    if u>0: chat(c,t); held(c,K,t); c.drawPath(F,pt(K))
    kr=sk.Path(); kr.addCircle(cx,cy,r0); c.save()
    if u>0: c.clipPath(kr,doAntiAlias=True)
    if u<1: rot(c,t); held(c,P,t)
    else: c.clear(R)
    if u<1:
        for w in ph['UND'].at(t,[2.90,3.0,3.14],duration=.2):
            o=ein(seg(t,3.76,3.88)); c.save(); c.translate(0,-420*o); w.draw(c,P,lift=46,blur=9); c.restore()
        if t<3.72: pop(c,FRD,P,t,3.40,.24,60,14)
        else: c.drawPath(F,pt(P))
    if u>.6:
        q=(u-.6)/.4; h=sk.Path(); h.moveTo(0,26); h.cubicTo(-52,-10,-26,-44,0,-18); h.cubicTo(26,-44,52,-10,0,26); h.close(); c.save(); c.translate(*AV); c.scale(q*.95,q*.95); c.drawPath(h,pt(P)); c.restore()
    c.restore(); c.restore()
# ---- Welt C: Handy in der Hand
RAUS=(4.63,5.03); HM=(728,1056); HS=.31; SH=2110
def weltC(c,t,i):
    v=weich(seg(t,*RAUS)); s=math.exp(mix(0,math.log(HS),v)); x,y=mix(540,HM[0],v),mix(960,HM[1],v); z=min(2.4,s/HS); zz=1+.03*seg(t,RAUS[1]-.1,ENDE); d=t-5.6
    hg.zimmer(c,t,5.6,x,y,z); c.save(); c.translate(490,1100); c.scale(zz,zz); c.translate(-490,-1100)
    c.save(); c.translate(x,y); c.scale(z,z); c.translate(-HM[0],-HM[1]); c.translate(0,0); bild(c,png('B/element-%03d.png'%max(0,min(125,i-276)))); c.restore()
    zi=5*math.sin(t*38)*seg(t,5.6,5.75) if t>5.6 else 0
    c.save(); c.translate(x,y); c.rotate(3*v+zi*.16); c.scale(s,s); c.translate(-540,-960)
    c.drawRoundRect(sk.Rect.MakeLTRB(-46,-46,W+46,SH+46),170*v,170*v,pt(0xFF11131C)); c.drawRoundRect(sk.Rect.MakeLTRB(-46,-46,W+46,SH+46),170*v,170*v,pt(0xFF8390B0,Style=sk.Paint.kStroke_Style,StrokeWidth=9)); q=sk.Path(); q.addRoundRect(sk.Rect.MakeWH(W,SH),126*v,122*v); c.clipPath(q,doAntiAlias=True); weltB(c,t); c.restore()
    # fremdgeht zerbricht
    if t<5.28: pop(c,FREM,RB,t,4.80,.24,60,14)
    elif t<5.66:
        e=t-5.28; g=aus(e/.10)*46; f=max(0,e-.10)
        for sg in (-1,1):
            c.save(); l,tt,r,b=FREM.ink; mx=GR_X; cp=sk.Path(); pts=[(mx+20*(1 if k%2 else -1)+(k-3)*-15,tt-60+k*(b-tt+120)/6) for k in range(7)]
            cp.addPoly([sk.Point(*a) for a in pts]+[sk.Point(mx+sg*900,b+60),sk.Point(mx+sg*900,tt-60)],True)
            c.translate(sg*(g/2+120*f),2600*f*f); c.rotate(sg*46*f,mx+sg*200,(tt+b)/2); c.clipPath(cp,doAntiAlias=True); qn=pt(RB); qn.setAlphaf(1-seg(t,5.50,5.62)); c.drawPath(FREM.path,qn); c.restore()
    for w in ph['HEU'].at(t,[5.59,6.0],duration=.2): w.draw(c,P,lift=46,blur=9)
    if t>=6.12:
        if t<6.34: pop(c,RUM,RB,t,6.12,.2,50,12)
        else: c.drawPath(RUM.path,pt(RB))
        # Tinte läuft wie Tränen
        for k,(fx_,l_,a) in list(enumerate(((.14,150,6.22),(.33,95,6.32),(.47,190,6.25),(.68,120,6.30),(.80,85,6.26))))[:len(TR)]:
            e=t-a
            if e<=0: continue
            xx_,y0,hw=TR[k]; le=l_*aus(e/.75); w=hw; v=5.5+k%3; p=sk.Path(); p.moveTo(xx_-w,y0-14); p.lineTo(xx_-w,y0-2); p.cubicTo(xx_-w*.7,y0+8,xx_-v,y0+min(26,le*.4),xx_-v,y0+le); p.lineTo(xx_+v,y0+le); p.cubicTo(xx_+v,y0+min(26,le*.4),xx_+w*.7,y0+8,xx_+w,y0-2); p.lineTo(xx_+w,y0-14); p.close(); c.drawPath(p,pt(RB)); q=v+4.5*seg(le,0,60)
            tp=sk.Path(); tp.moveTo(xx_,y0+le-q*2.4); tp.cubicTo(xx_+q*.5,y0+le-q,xx_+q,y0+le-q*.6,xx_+q,y0+le); tp.arcTo(sk.Rect.MakeLTRB(xx_-q,y0+le-q,xx_+q,y0+le+q),0,180,False); tp.cubicTo(xx_-q,y0+le-q*.6,xx_-q*.5,y0+le-q,xx_,y0+le-q*2.4); tp.close(); c.drawPath(tp,pt(RB))
    c.restore()
GR_X=FREM.select('geht,').ink[0]+14
TR=[]
_z=np.nonzero((RMASK[:,:int(.86*RC[2])]>.5).any(1))[0].max()-9; _q=np.r_[0,(RMASK[_z]>.5).astype(int),0]; _d=np.diff(_q)
for x0,x1 in zip(np.nonzero(_d==1)[0],np.nonzero(_d==-1)[0]):
    if x1-x0>=12: TR.append((RC[0]+(x0+x1)/2,RC[1]+_z+8,min(17,(x1-x0)/2-1)))
print('Tropfen',TR,file=sys.stderr)
SU=[sk.Surface(W,H) for _ in range(2)]
def arr(s): return s.makeImageSnapshot().toarray(colorType=sk.kRGBA_8888_ColorType)[...,:3].copy()
def szene(t,i):
    a,b=SU; ca,cb=a.getCanvas(),b.getCanvas()
    if t<BUMM: weltA(ca,t,i); return arr(a)
    if t<BUMM+.36:
        weltA(ca,t,i); weltB(cb,t); m=HT.at(aus(seg(t,BUMM+.03,BUMM+.36))*.999+.0005,protect=SCH); o=fx.matte(arr(a),arr(b),m)
        d=t-BUMM; w=22*math.exp(-d*9); return cv2.warpAffine(o,np.float32([[1,0,w*math.sin(d*70)],[0,1,w*math.cos(d*58)]]),(W,H),borderMode=cv2.BORDER_REPLICATE) if w>.5 else o
    if t<RAUS[0]: weltB(ca,t); return arr(a)
    weltC(ca,t,i); return arr(a)
SCHNELL=[(.22,.60),(.78,1.30),(1.55,2.66),(2.667,3.08),(3.38,3.6),(3.74,4.28),(4.62,5.06),(5.26,5.85),(6.0,6.62)]
def frame(i):
    t=i/FPS; n=12 if any(a<=t<b for a,b in SCHNELL) else 2
    if BUMM<=t<BUMM+.36: n=8
    f=st.expose(szene,i,FPS,n,shutter=.5,cut=(i==round(BUMM*FPS)))
    return np.clip(f.astype('i2')+np.roll(NOI,(i*37)%1900,0),0,255).astype('u1')
NOI=np.random.default_rng(1).integers(-2,3,(H,W,1)).astype('i2')
if __name__=='__main__':
    if sys.argv[1]=='bogen':
        ts=[float(x) for x in sys.argv[3:]]; Z=[cv2.resize(frame(round(x*FPS)),(270,480),interpolation=cv2.INTER_AREA) for x in ts]; k=7
        while len(Z)%k: Z.append(np.zeros_like(Z[0]))
        cv2.imwrite(sys.argv[2],cv2.cvtColor(np.vstack([np.hstack(Z[j:j+k]) for j in range(0,len(Z),k)]),cv2.COLOR_RGB2BGR))
    else:
        import subprocess
        a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv','-c:v','libx264','-crf','14','-preset','fast',o],stdin=subprocess.PIPE)
        for i in range(a,b): p.stdin.write(frame(i).tobytes())
        p.stdin.close(); assert p.wait()==0
