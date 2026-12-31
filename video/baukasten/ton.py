"""Legt Geräusche genau auf Zeitpunkte. ton.legen([(name, zeit, pegel)], dauer, ziel). Der lauteste Moment des Geräuschs liegt auf zeit."""
import subprocess,wave
from pathlib import Path
import numpy as np
Q=Path(__file__).resolve().parent.parent/'public/geraeusche'; SR=48000
# name: (Nummer in public/geraeusche/quellen.md, Start, Länge, Teil vor dem Höhepunkt in Sekunden)
KLANG=dict(schnur=('45650',0,1.3,None),knall=('415333',0,1.2,.02),wusch=('402238',0,.7,.16),wusch2=('389458',0,.8,.22),muenze=('404477',0,.9,.02),fluessig=('405756',0,.9,None),atem=('208824',0,.9,None),papier=('344644',0,.6,.12),stift=('46629',0,.45,None),radieren=('271470',0,.5,None),tippen=('428634',0,.75,None),stempel=('422649',0,.5,.02),hinstellen=('272022',0,.5,.02),klick=('249931',0,.3,.02),kamera=('398412',0,.4,.03),korken=('434143',0,.4,.02),besteck=('406428',0,.5,.03))
def laden(name):
    nr,_,l,vor=KLANG[name]; a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(Q/f'{nr}.opus'),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    f=SR//100; e=np.sqrt(np.convolve(a*a,np.ones(f)/f,'same')); n=int(l*SR)
    if vor is None: k=int(np.argmax(e>e.max()*.25)); s,h=k,0
    else: h0=int(np.argmax(e)); s=max(0,h0-int(vor*SR)); h=h0-s
    b=a[s:s+n].copy(); b/=max(1e-6,np.abs(b).max()); r=min(len(b),int(.12*SR)); b[-r:]*=np.linspace(1,0,r); v=min(240,len(b)); b[:v]*=np.linspace(0,1,v); return b,h
def legen(liste,dauer,ziel):
    m=np.zeros(int(dauer*SR)+1,np.float32); bank={}
    for name,t,g in liste:
        b,h=bank.setdefault(name,laden(name)); s=int(t*SR)-h; a=max(0,-s); s=max(0,s); n=min(len(b)-a,len(m)-s)
        if n>0: m[s:s+n]+=b[a:a+n]*g
    m=np.tanh(m*.9)*.8
    with wave.open(str(ziel),'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype('<i2').tobytes())
