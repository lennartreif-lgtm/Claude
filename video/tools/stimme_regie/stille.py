"""stille.py STIMME.npy TIMELINE.json: listet jede hörbare Stille ab 0,12 s. Mitten im Satz sind höchstens 0,20 s erlaubt, zwischen Sätzen 0,55 s. Was darüber liegt, wird mit <<< markiert und mit pausen.py gekürzt"""
import sys,json,numpy as np
y=np.load(sys.argv[1]); W=json.load(open(sys.argv[2]))['words']; h=480; e=10*np.log10(np.array([(y[i:i+2*h]**2).mean() for i in range(0,len(y)-2*h,h)])+1e-10); l=e>np.percentile(e,95)-32; i=0; n=0
while i<len(l):
    if l[i]: i+=1; continue
    j=i
    while j<len(l) and not l[j]: j+=1
    k=next((k for k,w in enumerate(W) if w['end']>j/100+.02),len(W)); d=(j-i)/100
    if d>=.12 and 0<k<len(W):
        satz=W[k-1]['text'].rstrip('“')[-1:] in '.?!:,' or W[k]['line']!=W[k-1]['line'] or W[k]['text'][0]=='„'; zu=d>(.55 if satz else .21); n+=zu
        print(f"{i/100:6.2f}  {d:.2f} s  {W[k-1]['text']} | {W[k]['text']} (Wort {k}){'  <<<' if zu else ''}")
    i=j
print('zu lang:',n)
