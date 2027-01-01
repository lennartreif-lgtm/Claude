"""Feinschliff: hebt den Kern eines Sinnschritts an und dehnt ihn leicht, senkt vorlaute Füllwörter. Höchstens 2,5 Halbtöne und 12 % Dauer, damit es echt bleibt"""
import numpy as np,parselmouth as pm
from parselmouth.praat import call
def form(y,sr,ziele):
    """ziele: [(von,bis,halbtöne,dehnung,db)]"""
    s=pm.Sound(y.astype(float),sr); m=call(s,'To Manipulation',.005,60,340); pt=call(m,'Extract pitch tier'); n=call(pt,'Get number of points'); P=[(call(pt,'Get time from index',i),call(pt,'Get value at index',i)) for i in range(1,n+1)]; neu=call('Create PitchTier','p',0,s.duration)
    def sch(t):
        x=0
        for a,b,h,*_ in ziele:
            r=.07; x+=h*np.clip(min((t-a+r)/r,(b+r-t)/r),0,1)*1.
        return x
    for t,f in P: call(neu,'Add point',t,f*2**(sch(t)/12))
    call([m,neu],'Replace pitch tier'); d=call('Create DurationTier','d',0,s.duration); call(d,'Add point',0,1)
    for a,b,h,k,g in sorted(ziele):
        if k!=1:
            call(d,'Add point',max(.001,a-.03),1); call(d,'Add point',a+.02,k); call(d,'Add point',b-.02,k); call(d,'Add point',min(s.duration-.001,b+.03),1)
    call([m,d],'Replace duration tier'); z=call(m,'Get resynthesis (overlap-add)').values[0]; return z.astype(np.float32)
