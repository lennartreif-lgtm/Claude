"""Grundlage des Baukastens: Farben, Schrift, Kurven, Ebenen, Film schreiben. 1080 x 1920, 60 Bilder/s, CI Papier, Tusche, Grau, Rot."""
import sys,math,random,functools,subprocess
from pathlib import Path
HIER=Path(__file__).resolve().parent; sys.path.insert(0,str(HIER/'fremd/cinetic'))
import numpy as np, skia as sk, cv2
import lettering as lt
W,H,FPS=1080,1920,60
P,K,R,G,SAND,HELL,RT=0xFFF3EEE4,0xFF1B1916,0xFFC8372D,0xFF8E877C,0xFFDDD5C6,0xFFFFFDF7,0xFFA92C24
IT,PF=str(HIER/'schrift/InterTight-var.ttf'),str(HIER/'schrift/PlayfairDisplay-italic-700.ttf')
cl=lambda x:max(0.,min(1.,x)); seg=lambda t,a,b:cl((t-a)/(b-a)); mix=lambda a,b,u:a+(b-a)*u
aus=lambda u:1-(1-cl(u))**3; ein=lambda u:cl(u)**3
def weich(u): u=cl(u); return u*u*u*(u*(6*u-15)+10)
def sanft(u): u=cl(u); return u*u*(3-2*u)
def feder(d,f=30,ab=9): return math.exp(-ab*d)*math.sin(f*d) if d>0 else 0.
def pt(c,s=0,**k):
    if s: k.update(Style=sk.Paint.kStroke_Style,StrokeWidth=s,StrokeJoin=sk.Paint.kRound_Join,StrokeCap=sk.Paint.kRound_Cap)
    return sk.Paint(AntiAlias=True,Color=c,**k)
def misch(a,b,u): return 0xFF000000|sum(round(mix((a>>s)&255,(b>>s)&255,cl(u)))<<s for s in(0,8,16))
def wort(txt,size,x,y,al=.5,f=IT): return lt.shape(f,txt,tracking=-.02 if f==IT else -.01,axes={'wght':850} if f==IT else None).place(size,x,y,align=al,center_ink=True)
def passt(txt,breite,x,y,al=.5,f=IT,mx=999):
    """Wort auf eine Breite setzen, höchstens mx groß"""
    l,_,r,_=wort(txt,100,x,y,al,f).ink; return wort(txt,min(mx,100*breite/(r-l)),x,y,al,f)
@functools.lru_cache(60)
def png(f):
    a=cv2.imread(str(HIER/'ebenen'/f),-1)
    if a is None: raise FileNotFoundError(f'{f} fehlt, zuerst: bash baukasten/ebenen.sh')
    a=cv2.cvtColor(a,cv2.COLOR_BGRA2RGBA if a.shape[2]==4 else cv2.COLOR_BGR2RGBA); return sk.Image.fromarray(a.copy(),colorType=sk.kRGBA_8888_ColorType)
LIN=sk.SamplingOptions(sk.FilterMode.kLinear,sk.MipmapMode.kLinear)
def person(c,name,t):
    n=len(list((HIER/'ebenen'/name).glob('*.png'))) if name not in _N else _N[name]; _N[name]=n; w=len(str(n-1))
    c.drawImage(png(f'{name}/element-{max(0,min(n-1,int((t-_TEIL[0])*FPS+.5))):0{w}d}.png'),0,0,LIN)
_N={}; _TEIL=[0.]  # Versatz des Teilbilds: eine Person zeigt im ganzen Filmbild dieselbe Zeichnung, sonst bekommen Hände mehrere Umrisse
def ding(c,name,x,y,s=1.,dreh=0.,al=1.,sx=1.):
    """Gegenstand mit Mitte in x, y. s 1 entspricht etwa 450 Punkten Höhe"""
    c.save(); c.translate(x,y); c.rotate(dreh); c.scale(s*sx,s); c.translate(-300,-300); c.drawImage(png(f'dinge/{name}.png'),0,0,LIN,sk.Paint(Alphaf=al)); c.restore()
def stern(x,y,r,n,inn,rot=0):
    p=sk.Path(); rg=random.Random(n)
    for i in range(2*n):
        a=rot+math.pi*i/n; q=r*(rg.uniform(.85,1.15) if i%2==0 else inn); (p.lineTo if i else p.moveTo)(x+q*math.cos(a),y+q*math.sin(a))
    p.close(); return p
class um:
    """with um(c,x,y,s,dreh): um einen Punkt vergrößern und drehen"""
    def __init__(s,c,x,y,z=1.,dreh=0.,sx=None): s.a=(c,x,y,z,dreh,sx)
    def __enter__(s): c,x,y,z,d,sx=s.a; c.save(); c.translate(x,y); c.rotate(d); c.scale(z if sx is None else sx,z); c.translate(-x,-y)
    def __exit__(s,*a): s.a[0].restore()
_E={}; _NR=[0]
def ebene(f,name):
    """Szene einmal je Filmbild malen und als Bild wiederverwenden, macht Bewegungsunschärfe schnell. Nicht für starke Vergrößerung"""
    def m(c):
        if _E.get(name,(None,))[0]!=_NR[0]: o=sk.Surface(W,H); f(o.getCanvas()); _E[name]=(_NR[0],o.makeImageSnapshot())
        c.drawImage(_E[name][1],0,0,LIN)
    return m
def film(szene,ziel,von,bis,proben=lambda t:8,verschluss=.42):
    """szene(c,t) malt auf die Leinwand. von, bis in Bildern. proben(t): Teilbilder für Bewegungsunschärfe"""
    f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','medium','-crf','15','-threads','1','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',str(ziel)],stdin=subprocess.PIPE)
    for i in range(von,bis): f.stdin.write(bild(szene,i/FPS,proben,verschluss).tobytes())
    f.stdin.close(); return f.wait()
def bild(szene,t,proben=lambda t:8,verschluss=.42):
    _NR[0]+=1; n=proben(t); a=np.zeros((H,W,3),np.float32); o=sk.Surface(W,H)
    for k in range(n):
        c=o.getCanvas(); c.resetMatrix(); c.save(); _TEIL[0]=max(-t,((k+.5)/n-.5)*verschluss/FPS); szene(c,t+_TEIL[0]); c.restore(); a+=o.toarray(colorType=sk.kRGBA_8888_ColorType)[...,:3]
    return np.rint(a/n).astype(np.uint8)
def bogen(szene,zeiten,ziel,spalten=8,b=216):
    """Bilderbogen zum Prüfen"""
    r=[cv2.resize(bild(szene,z,lambda t:4),(b,b*16//9),interpolation=cv2.INTER_AREA) for z in zeiten]
    while len(r)%spalten: r.append(np.full_like(r[0],255))
    cv2.imwrite(str(ziel),np.vstack([np.hstack(r[i:i+spalten]) for i in range(0,len(r),spalten)])[...,::-1])
