"""Kleine Retuschen am fertigen Material (Aufruf im Filmordner, mehrfach ausführbar): Farbreste im roten Pullover, Löffelstiel unter dem Teller, Eiskristalle im Spiegelbild, leere Kelle."""
import os,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
lies=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255
def schreib(a,f): Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(f)
def vieleck(p,wh=(1080,1920),weit=0):
    m=Image.new('L',wh,0);ImageDraw.Draw(m).polygon(p,255);m=np.asarray(m)>0;return nd.binary_dilation(m,iterations=weit) if weit else m
def fuellen(a,m,korn=.008,runden=600):
    ys,xs=np.where(m);y0,y1,x0,x1=max(ys.min()-30,0),ys.max()+31,max(xs.min()-30,0),xs.max()+31;c=a[y0:y1,x0:x1].copy();q=m[y0:y1,x0:x1]
    i=nd.distance_transform_edt(q,return_distances=False,return_indices=True);c=c[i[0],i[1]]
    fest=c.copy()
    for _ in range(runden): c=np.where(q[...,None],nd.gaussian_filter(c,(2,2,0)),fest)
    c+=q[...,None]*(np.random.default_rng(2).normal(size=q.shape)[...,None]*korn);w=nd.gaussian_filter(q.astype(np.float32),1)[...,None];w=np.where(q[...,None],1,w)
    a=a.copy();a[y0:y1,x0:x1]=a[y0:y1,x0:x1]*(1-w)+c*w;return a
def pullover(a):
    rot=(a[...,0]-a[...,1])>.14;L=a.mean(2);anteil=nd.gaussian_filter((rot|(L<.2)).astype(np.float32),7)
    kalt=(np.maximum(a[...,1],a[...,2])-a[...,0])>.012;keim=kalt&(anteil>.62)&(L>.17)&nd.binary_dilation(rot,iterations=4)
    m=nd.binary_dilation(keim,iterations=3)&~rot&(L>.13)&(anteil>.55)
    if not m.any(): return a,0
    i=nd.distance_transform_edt(~(rot&~nd.binary_dilation(m,iterations=2)),return_distances=False,return_indices=True);q=a[i[0],i[1]];w=nd.gaussian_filter(m.astype(np.float32),1)[...,None];return a*(1-w)+q*w,int(m.sum())
if __name__=='__main__':
    for n in ('A0','B0','C0x','C1','E0','F0','F0j','G0','G1','I0','J1x','J1y','Z1x','L1'):
        a,k=pullover(lies(f'mat/{n}.png'));print(n,k,end=' ');schreib(a,f'mat/{n}.png')
    a=lies('mat/A0.png');m=vieleck([(561,1548),(538,1566),(497,1592),(479,1608),(479,1621),(495,1628),(513,1622),(514,1610),(548,1573),(574,1546)],weit=6);yy,xx=np.mgrid[0:1920,0:1080];m&=yy>1556-(xx-541)*.327;schreib(fuellen(a,m),'mat/A0.png')
    a=lies('mat/K2.png')
    for x,y,b,h in ((48,1198,106,120),(928,1546,70,72)): m=np.zeros(a.shape[:2],bool);m[y:y+h,x:x+b]=True;a=fuellen(a,m,.006)
    schreib(a,'mat/K2.png')
    # Kelle leeren: Innenseite als dunkle Metallfläche, Umriss bleibt
    a=lies('mat/G1.png');s=lambda p:[(x*1.5,y*1.5) for x,y in p]
    innen=vieleck(s([(326,751),(327,737),(331,725),(337,715),(348,703),(361,694),(372,691),(386,690),(407,690),(422,692),(431,695),(437,703),(440,715),(440,732),(437,748),(431,765),(422,778),(410,788),(397,794),(380,796),(362,795),(351,790),(341,783),(332,773),(328,763)]))
    u=(xx/1.5-326)/114;v=(yy/1.5-690)/106;t=.30+.30*u+.16*v;t=np.where((u-.5)**2/.2+(v-.5)**2/.22<1,t-.05,t);t+=.10*np.exp(-((u-.80)**2/.006+(v-.42)**2/.05));t+=.02*nd.gaussian_filter(np.random.default_rng(4).normal(size=t.shape),6)*6
    rand=np.exp(-nd.distance_transform_edt(innen)/9);t=t-.10*rand
    w=nd.gaussian_filter(innen.astype(np.float32),1.2)[...,None];q=np.array([27,25,22.])/255+(np.array([243,238,228.])-np.array([27,25,22.]))/255*np.clip(t,0,1)[...,None]
    schreib(a*(1-w)+q*w,'mat/G1l.png')
