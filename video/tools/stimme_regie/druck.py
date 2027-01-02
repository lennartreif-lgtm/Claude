"""EP=… ARBEIT=… python druck.py SATZ…: sortiert Aufnahmen nach Druck statt nach Plan. Für geschmetterte Zeilen: Stimme höher, heller (Anteil 1,2 bis 5 kHz), wenig Luft. Zeigt das Gewicht jedes Wortes"""
import sys,glob,os,numpy as np,soundfile as sf
import wahl,mess
for l in map(int,sys.argv[1:]):
    q=wahl.PL[l]; R=[]
    for d in sorted(glob.glob(wahl.S+'regie-*.wav')):
        if not os.path.exists(d[:-4]+'.json'): continue
        k=int(d[:-4].rsplit('-',1)[1]); z=wahl.TEILE[k]
        if l not in z: continue
        r=wahl.pruef(d); j=sum(len(wahl.PL[x]) for x in z[:z.index(l)]); ws=r['W'][j:j+len(q)]; y,sr=sf.read(d); M,med,_=mess.merkmale(y,sr,r['W']); M=M[j:j+len(q)]; t,K,f,pk,li,G=mess.note(M,q)
        x=y[int(ws[0][1]*sr):int((ws[-1][2]+.05)*sr)]; F=np.abs(np.fft.rfft(x))**2; fr=np.fft.rfftfreq(len(x),1/sr); hell=10*np.log10(F[(fr>1200)&(fr<5000)].sum()/F[(fr>80)&(fr<1200)].sum())
        h=int(.01*sr); e=10*np.log10(np.array([(x[i:i+2*h]**2).mean() for i in range(0,len(x)-2*h,h)])+1e-10); still=(e<np.percentile(e,95)-32).sum()/100; S_=sum(mess.silben(w) for w,*_ in q); hz=med*2**(np.nanmedian([(m['hoch']+m['tief'])/2 for m in M])/12)
        R.append((hz/10+hell*.8+2*t/K-4*(r['wf']>0),f"{os.path.basename(d)[:-4]:16s} {hz:4.0f} Hz hell {hell:5.1f} dB, {S_/(len(x)/sr-still):.1f} Silben/s ohne Luft {still:.2f} s, Kerne {t}/{K} f{f} w{r['wf']} "+' '.join(f"{m['w'][:9]}{g:+.0f}" for m,g in zip(M,G))))
    print('== Satz',l); [print(f'{n:5.1f}',s) for n,s in sorted(R,reverse=True)[:9]]
