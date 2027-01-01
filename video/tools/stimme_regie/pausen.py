"""pausen.py NEU.wav ZIEL.npy 'n:s n:s …': verlängert die Pause vor Wort n um s Sekunden, negatives s kürzt sie (leisester Punkt der Lücke, Raumton statt Stille), schreibt ZIEL.npy in 48 kHz und ZIEL.json mit den neuen Wortzeiten"""
import sys,json,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from math import gcd
def lauf(wav,ziel,z):
    y,sr=sf.read(wav); W=json.load(open(wav[:-4]+'.json')); n=int(.02*sr); teile=[]; alt=0; ver=np.zeros(len(W))
    for i,s in sorted(z.items()):
        a,b=int((W[i-1][2]-.06)*sr),int((W[i][1]+.04)*sr); E=[(float((y[k:k+n]**2).mean()),k) for k in range(a,max(a+1,b-n),n//4)]; e,k=min(E); k+=n//2
        if s<0:
            h=int(.01*sr); L=10*np.log10(np.array([(y[q:q+2*h]**2).mean() for q in range(0,len(y)-2*h,h)])+1e-10) if 'L' not in dir() else L; still=L<np.percentile(L,95)-32; u,o=int(W[i-1][1]*100),int(W[i][2]*100); best=(0,0); q=u
            while q<o:  # die hörbare Stille suchen, die Mitschrift setzt Wörter nach einer Pause zu früh an
                if still[q]:
                    v=q
                    while v<o and still[v]: v+=1
                    if v-q>best[1]-best[0]: best=(q,v)
                    q=v
                else: q+=1
            sa,sb=best[0]/100,best[1]/100+.01; m=int(-s*sr); k=int((sa+sb)/2*sr)-m//2; f=n//4; assert k/sr>sa and (k+m)/sr<sb,f'Lücke vor {W[i][0]} zu klein: {sb-sa:.2f} s'; W[i-1][2]=min(W[i-1][2],sa+.03); W[i][1]=max(W[i][1],sb-.02)
            x=y[alt:k].copy(); x[-f:]*=np.linspace(1,0,f); y=y.copy(); y[k+m:k+m+f]*=np.linspace(0,1,f); teile.append(x); alt=k+m; ver[i:]+=s; print(f"{W[i-1][0]} | {W[i][0]}  {s} s, es bleiben {sb-sa+s:.2f} s"); continue
        r=y[max(0,k-n//2):k+n//2]; m=int(s*sr); q=np.resize(np.concatenate([r,r[::-1]]),m) if e<2e-5 else np.zeros(m); f=n//4; teile+=[y[alt:k],q]; alt=k; ver[i:]+=s; print(f"{W[i-1][0]} | {W[i][0]}  +{s} s, Pegel {10*np.log10(e+1e-12):.0f} dB")
        if e>=2e-5: teile[-2]=teile[-2].copy(); teile[-2][-f:]*=np.linspace(1,0,f); y=y.copy(); y[k:k+f]*=np.linspace(0,1,f)
    o=np.concatenate(teile+[y[alt:]]); g=gcd(48000,sr); o=resample_poly(o,48000//g,sr//g).astype(np.float32); np.save(ziel,o); json.dump([[w,round(a+v,3),round(b+v,3)] for (w,a,b),v in zip(W,ver)],open(ziel[:-4]+'.json','w'),ensure_ascii=False); sf.write(ziel[:-4]+'.wav',o,48000); print('Länge',round(len(o)/48000,2))
if __name__=='__main__': lauf(sys.argv[1],sys.argv[2],{int(a):float(b) for a,b in (x.split(':') for x in ' '.join(sys.argv[3:]).split())})
