"""CI-Farben: alles auf Papier bis Tusche, nur der Pullover bleibt rot. python farbe.py ein.png aus.png"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
P=np.array([243,238,228.])/255;K=np.array([27,25,22.])/255;R=np.array([200,55,45.])/255
def farbe(im,rot=True,ohne=(),par=None):
    """par: (lo, hi, ref) vom Grundbild übernehmen, damit Zustände denselben Ton haben. Gibt (Bild, par) zurück."""
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255
    mx,mn=a.max(2),a.min(2);s=(mx-mn)/(mx+1e-5);r,g,b=a[...,0],a[...,1],a[...,2]
    L=(.3*r+.59*g+.11*b);lo,hi=par[:2] if par else (np.percentile(L,.3),np.percentile(L,97));l=np.clip((L-lo)/(hi-lo),0,1)
    grau=K+(P-K)*l[...,None]
    # Haut behält einen Hauch Wärme
    if rot: grau=grau*(1-.16*np.clip(s*1.6,0,1)[...,None])+a*(.16*np.clip(s*1.6,0,1)[...,None])
    if not rot: return Image.fromarray((np.clip(grau,0,1)*255).astype(np.uint8)),(lo,hi,.3)
    rt0=(r-np.maximum(g,b))/(r+1e-5);rt0=nd.gaussian_filter(rt0,1.2)
    kern=(rt0>.17)&(np.abs(g-b)/(r+1e-5)<.2)&(r>.12)
    for x,y,bb,hh in ohne: kern[y:y+hh,x:x+bb]=False
    kern=nd.binary_opening(kern,iterations=2)
    lab,n=nd.label(nd.binary_closing(kern,iterations=5))
    gr=nd.sum(kern,lab,range(1,n+1)) if n else [];reg=np.isin(lab,[i+1 for i,x in enumerate(gr) if x>.0012*L.size])
    reg=nd.binary_dilation(reg,iterations=4)
    for x,y,bb,hh in ohne: reg[y:y+hh,x:x+bb]=False
    w=np.clip((rt0-.1)/.1,0,1)*reg;w=nd.gaussian_filter(w.astype(np.float32),.7)[...,None]
    ref=par[2] if par else (float(np.percentile(L[reg],55)) if reg.any() else .3)
    Lr=np.clip(L/ref,0,2.2)[...,None]
    rt=np.where(Lr<1,K*.6+(R-K*.6)*Lr,R+(P-R)*(Lr-1)*.35)
    return Image.fromarray((np.clip(grau*(1-w)+rt*w,0,1)*255).astype(np.uint8)),(lo,hi,ref)
if __name__=='__main__': farbe(Image.open(sys.argv[1]),ohne=[tuple(map(int,k.split(','))) for k in sys.argv[3:]])[0].save(sys.argv[2])
