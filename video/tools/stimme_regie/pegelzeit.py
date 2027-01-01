"""pegelzeit.py STIMME.npy TIMELINE.json [schreiben]: Die Mitschrift setzt Wörter nach einer Pause oft zu früh an, dann kommt Schrift vor dem Ton. Liegt in einem Wort eine Stille, beginnt es erst danach (oder es endet davor). Zeigt alle Korrekturen"""
import sys,json,numpy as np
y=np.load(sys.argv[1]); T=json.load(open(sys.argv[2])); sr=48000; h=int(.01*sr); e=10*np.log10(np.array([(y[i:i+h*2]**2).mean() for i in range(0,len(y)-2*h,h)])+1e-10); laut=e>np.percentile(e,95)-32
for w in T['words']:
    a,b=int(w['start']*100),min(len(laut),int(w['end']*100)+1); z=laut[a:b]; S=[]; i=0
    while i<len(z):
        if not z[i]:
            j=i
            while j<len(z) and not z[j]: j+=1
            if j-i>=7: S.append((i,j))
            i=j
        else: i+=1
    if not S: continue
    i,j=max(S,key=lambda q:q[1]-q[0]); alt=(w['start'],w['end'])
    if j<len(z) and z[j:].sum()>=max(8,z[:i].sum()*.8): w['start']=round((a+j)/100,3)
    elif i>8: w['end']=round((a+i)/100,3)
    print(f"{w['text']:16s} {alt[0]:.2f}-{alt[1]:.2f} -> {w['start']:.2f}-{w['end']:.2f}  Stille {(a+i)/100:.2f}-{(a+j)/100:.2f}")
if len(sys.argv)>3:
    for i,g in enumerate(T['segs']): q=[w for w in T['words'] if w['line']==i]; g['start'],g['end']=q[0]['start'],q[-1]['end']
    json.dump(T,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
