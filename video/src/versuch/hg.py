"""Hintergründe Fassung 2: Nacht mit warmen Fenstern, Rot mit Strahlen, warmer Chat, Zimmer mit Fenster."""
import math,random,functools,skia as sk,numpy as np
W,H=1080,1920
cl=lambda x:max(0.,min(1.,x)); seg=lambda t,a,b:cl((t-a)/(b-a)); mix=lambda a,b,u:a+(b-a)*u
weich=lambda u:(lambda v:v*v*(3-2*v))(cl(u)); aus=lambda u:1-(1-cl(u))**3
pt=lambda c,**k: sk.Paint(AntiAlias=True,Color=c,**k)
def farb(a,b,u): return 0xFF000000|sum(round(mix((a>>s)&255,(b>>s)&255,u))<<s for s in(0,8,16))
def verlauf(c,cols,pos,h=H): c.drawRect(sk.Rect.MakeWH(W,h),sk.Paint(Shader=sk.GradientShader.MakeLinear([(0,0),(0,h)],cols,pos)))
def licht(c,x,y,r,col,a,plus=True):
    if a<=.003 or r<=0: return
    k=col&0xFFFFFF; p=sk.Paint(AntiAlias=True,Shader=sk.GradientShader.MakeRadial((x,y),r,[k|int(255*cl(a))<<24,k|int(255*cl(a)*.38)<<24,k],[0,.4,1])); 
    if plus: p.setBlendMode(sk.BlendMode.kScreen)
    c.drawCircle(x,y,r,p)
FERN=[(-60,190,330),(120,150,420),(260,210,300),(460,160,390),(610,220,280),(820,150,440),(960,200,340)]
NAH=[(-90,300,560),(205,250,430),(700,260,470),(955,300,620)]
def haus(c,x,b,h,y,col,r):
    p=sk.Path(); p.moveTo(x,y); p.lineTo(x,y-h); p.lineTo(x+b/2,y-h-r); p.lineTo(x+b,y-h); p.lineTo(x+b,y); p.close(); c.drawPath(p,pt(col))
def rakete(c,x,y,t,t0,r,col,a,n=16,dauer=1.7):
    u=(t-t0)/dauer
    if u<=0 or u>=1: return
    e=aus(u*1.5); al=a*(1-u)**1.3; licht(c,x,y,r*2.1,col,al*.45)
    for i in range(n):
        w=6.283*i/n+x; q=r*e*(1 if i%2 else .72); q0=max(0,q-r*.42*(1-u)); p=pt((col&0xFFFFFF)|int(255*cl(al))<<24,Style=sk.Paint.kStroke_Style,StrokeWidth=5,StrokeCap=sk.Paint.kRound_Cap); g=70*u*u
        c.drawLine(x+q0*math.cos(w),y+q0*math.sin(w)+g,x+q*math.cos(w),y+q*math.sin(w)+g,p)
FL=[(random.Random(i).uniform(0,W),random.Random(i+50).uniform(0,H),random.Random(i+80).choice((3,4,6.5))) for i in range(34)]
def flocken(c,t,a=.55):
    for i,(x,y,r) in enumerate(FL): c.drawCircle((x+18*math.sin(t*1.1+i))%W,(y+t*(34+r*13))%H,r,pt(0xF3EEE4|int(255*a*(.5+r/13))<<24))
GELB=0xFFF4C877
def nacht(c,t,z,cx,cy,treffer,bumm):
    """Straße. Beim Einschlag von FRESSE gehen die Fenster an."""
    verlauf(c,[0xFF131B31,0xFF24315A,0xFF5A4A72,0xFFC77A5E],[0,.42,.66,.80]); licht(c,540,1510,900,0xFFE9905F,.34)
    for i in range(26): x,y=(i*397)%1080,(i*173)%1000; c.drawCircle(x,y,1.6+i%3*.8,pt(0xF3EEE4|int(150+80*math.sin(t*2+i))<<24))
    for x,y,t0,r,col in((130,1010,.35,120,0xFFF4C877),(930,985,1.25,135,0xFFE88A7A),(560,1040,2.0,95,0xFFF3EEE4)): rakete(c,x,y,t,t0,r,col,.75)
    for k,(L,y,col,r) in enumerate(((FERN,1530,0xFF3A426B,60),(NAH,1560,0xFF1F2947,90))):
        c.save(); zz=1+(z-1)*(.45+.4*k); c.translate(cx,cy); c.scale(zz,zz); c.translate(-cx-(10+16*k)*t,-cy)
        for i,(x,b,h) in enumerate(L):
            haus(c,x,b,h,y,col,r)
            if k==0: 
                for q in range(3):
                    if (i*5+q*3)%4==0: c.drawRect(sk.Rect.MakeXYWH(x+b*(.25+.3*(q%2)),y-h+40+q*66,20,28),pt(0x99F4C877))
                continue
            for q in range(4):
                for s in range(2):
                    if y-h+56+q*118>y-70: continue
                    j=i*8+q*2+s; an=(j*7)%10; a0=treffer+.02+.035*((j*5)%9); u=1 if an==0 else (seg(t,a0,a0+.07) if an<7 else 0); R=sk.Rect.MakeXYWH(x+b*(.2+.38*s),y-h+56+q*118,b*.21,72)
                    if u>0: licht(c,R.centerX(),R.centerY(),92,GELB,.30*u)
                    c.drawRoundRect(R,5,5,pt(farb(0xFF2C375B,GELB,u))); c.drawRect(sk.Rect.MakeXYWH(R.centerX()-2,R.top(),4,R.height()),pt(col))
        c.restore()
    c.drawRect(sk.Rect.MakeLTRB(0,1522,W,H),pt(0xFF19213A)); licht(c,380,1640,720,0xFFE9905F,.16)
RAY=sk.Path()
for i in range(14):
    a=6.2832*i/14; RAY.moveTo(0,0); RAY.lineTo(2600*math.cos(a),2600*math.sin(a)); RAY.lineTo(2600*math.cos(a+.224),2600*math.sin(a+.224)); RAY.close()
def rotwelt(c,t,d,cx,cy):
    c.drawRect(sk.Rect.MakeWH(W,H),sk.Paint(Shader=sk.GradientShader.MakeRadial((cx,cy),1500,[0xFFE0503F,0xFFC8372D,0xFF8E1F1B],[0,.45,1])))
    c.save(); c.translate(cx,cy); c.rotate(7*d+26*aus(d/1.1)); c.drawPath(RAY,pt(0x2A5E0F10)); c.restore()
    for q,b in ((620,0),(980,.12)):
        u=cl((d-b)/.8)
        if 0<u<1: c.drawCircle(cx,cy,q*1.9*aus(u),pt(0xF3EEE4|int(110*(1-u))<<24,Style=sk.Paint.kStroke_Style,StrokeWidth=26*(1-u)+2))
HERZ=sk.Path(); HERZ.moveTo(0,26); HERZ.cubicTo(-52,-10,-26,-44,0,-18); HERZ.cubicTo(26,-44,52,-10,0,26); HERZ.close()
def chatgrund(c,t):
    verlauf(c,[0xFFF6D9C6,0xFFEFBFA9,0xFFD98F80],[0,.5,1],2110)
    for i in range(30):
        g=random.Random(i*7+3); x=90+(i%5)*225+g.uniform(-70,70); y=380+(i//5)*300+(i%2)*130+g.uniform(-50,50)+10*math.sin(t*1.3+i); c.save(); c.translate(x,y); c.rotate(-18+(i*37)%36); s=.42+.16*(i%3); c.scale(s,s); c.drawPath(HERZ,pt(0x38FFFFFF if i%2 else 0x26A8453C)); c.restore()
def zimmer(c,t,heul,hx,hy,p):
    """Sein Zimmer: draußen Feuerwerk, ab „heulst“ Regen und kälteres Licht. Das Handy leuchtet."""
    u=weich(seg(t,heul-.05,heul+.5)); verlauf(c,[farb(0xFF3B3157,0xFF1B2742,u),farb(0xFF5B4163,0xFF2A3C5E,u),farb(0xFF7C5164,0xFF33496B,u)],[0,.5,1])
    F=sk.Rect.MakeLTRB(60,770,470,1230); c.save(); c.translate(-40*(p-1),0)
    q=sk.Path(); q.moveTo(F.left()-10,F.bottom()); q.lineTo(F.right()+10,F.bottom()); q.lineTo(F.right()+330,H); q.lineTo(F.left()+90,H); q.close(); c.drawPath(q,pt(0x18F3EEE4))
    c.drawRoundRect(F.makeOutset(20,20),12,12,pt(farb(0xFFF0D8C4,0xFF9FB0CC,u))); c.save(); c.clipRect(F)
    c.drawRect(F,sk.Paint(Shader=sk.GradientShader.MakeLinear([(0,770),(0,1230)],[0xFF141C33,farb(0xFF4A3F6B,0xFF2E3F63,u)])))
    for x,y,t0,r,col in((180,900,4.55,105,0xFFF4C877),(350,960,4.95,90,0xFFE88A7A)): rakete(c,x,y,t,t0,r,col,1-u,14,1.3)
    for i,(x,b,h) in enumerate(((40,120,150),(150,100,210),(250,130,130),(370,120,190))): haus(c,x,b,h,1240,0xFF1F2947,30); c.drawRect(sk.Rect.MakeXYWH(x+34,1240-h+30,20,28),pt(GELB if i%2 else 0xFF2C375B))
    if u>0:
        for i in range(46): x=(i*83)%460+50; y=750+((i*137+t*(1250+i%5*160))%520); c.drawLine(x,y,x-9,y+46,pt(0xC9D8F0|int(150*u)<<24,Style=sk.Paint.kStroke_Style,StrokeWidth=3))
    c.restore(); c.drawRect(sk.Rect.MakeXYWH(F.centerX()-7,F.top(),14,F.height()),pt(farb(0xFFF0D8C4,0xFF9FB0CC,u))); c.drawRect(sk.Rect.MakeXYWH(F.left()-34,F.bottom()+14,F.width()+68,24),pt(farb(0xFFE0C2AE,0xFF8799B8,u))); c.restore()
    licht(c,hx,hy,640,farb(0xFFFFD9BE,0xFFBFD4F5,u),.50)
