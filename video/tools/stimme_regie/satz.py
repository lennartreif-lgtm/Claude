"""satz.py ZIEL.wav [NR]: wählt je Satz die Aufnahme, die den Plan am besten trifft (Viterbi: gleiche Aufnahme und gleiche Tonlage bevorzugt) und fügt sie zusammen"""
import sys,glob,os,json,re,numpy as np,soundfile as sf
import wahl,mess
S=wahl.S; PL=wahl.PL; SP=json.load(open(S+'sperre.json')) if os.path.exists(S+'sperre.json') else {}
def grenze(y,sr,a,b):
    a=max(0,a); b=max(b,a+.04); n=int(.02*sr); i0,i1=int(a*sr),int(b*sr); i1=min(i1,len(y)-n-1); E=[float((y[i:i+n]**2).mean()) for i in range(i0,max(i0+1,i1),n//4)]; E=np.array(E); m=E.min(); k=np.where(E<=max(m*2.5,1e-7))[0]; d=np.split(k,np.where(np.diff(k)>1)[0]+1); g=max(d,key=len); return (i0+(g[0]+g[-1])/2*(n//4)+n/2)/sr,(g[-1]-g[0])*(n//4)/sr,10*np.log10(m+1e-10)
K=[[] for _ in PL]
for d in sorted(glob.glob(S+'*-*-*.wav')):
    if not os.path.exists(d[:-4]+'.json'): continue
    r=wahl.pruef(d); k=r['k']; y,sr=sf.read(d); z=wahl.TEILE[k]; j=0; W=r['W']; M,med,st=mess.merkmale(y,sr,W); wj=wahl.fest(json.load(open(d[:-4]+'.json'))); alle=[wahl.nm(x[0]) for x in wj]
    for n,l in enumerate(z):
        q=PL[l]; ws=W[j:j+len(q)]; me=M[j:j+len(q)]; vor=W[j-1] if j else next((( '',0,x[2]) for x in reversed(wj) if x[2]<=ws[0][1]+.06),('',0,max(0,ws[0][1]-.3))); nach=W[j+len(q)] if j+len(q)<len(W) else None
        a,pa,ea=grenze(y,sr,max(vor[2]-.12,vor[1]+.05),ws[0][1]+.12); b,pb,eb=grenze(y,sr,ws[-1][2]-.1,(nach[1]+.12) if nach else min(len(y)/sr-.03,ws[-1][2]+.4))
        fe=sum(1 for (w,*_),x in zip(q,ws) if not any(wahl.nm(w)==wahl.nm(c[0]) and abs(c[1]-x[1])<.02 for c in wj)); t,Kn,f,pk,li,G=mess.note(me,q); reg=float(np.nanmedian([m['hoch'] for m in me])); hz=med*2**(float(np.nanmean([(m['hoch']+m['tief'])/2 for m in me]))/12); tempo=sum(mess.silben(w) for w,*_ in q)/(ws[-1][2]-ws[0][1])
        no=10*t/Kn+.8*pk/Kn-.8*f/Kn-4*fe-(2 if pa<.04 or pb<.04 else 0)-max(0,abs(12*np.log2(hz/112))-2)*.8-(1.5 if tempo>float(os.environ.get('TEMPO','4.5'))+3 else 0)-max(0,float(os.environ.get('TEMPO','4.5'))-tempo)*2.2
        if os.path.basename(d) not in SP.get(str(l),[]): K[l].append(dict(d=d,l=l,a=a,b=b,no=float(no),t=t,K=Kn,f=f,fe=fe,hz=float(hz),li=li,ws=ws,tempo=tempo,pa=pa))
        j+=len(q)
for x in os.environ.get('WAEHLE','').split():  # WAEHLE='1:regie-e-3-9' legt die Aufnahme für Satz 1 fest, zum Beispiel nach druck.py
    l,n=x.split(':'); K[int(l)]=[q for q in K[int(l)] if os.path.basename(q['d'])==n+'.wav']; assert K[int(l)],x
V=[[q['no'] for q in K[0]]]; Z=[]
for l in range(1,len(K)):
    v=[];z=[]
    for q in K[l]:
        u=[V[-1][i]+(1.2 if p['d']==q['d'] else 0)-.5*abs(12*np.log2(p['hz']/q['hz'])) for i,p in enumerate(K[l-1])]; i=int(np.argmax(u)); v.append(u[i]+q['no']); z.append(i)
    V.append(v); Z.append(z)
i=int(np.argmax(V[-1])); weg=[i]
for z in reversed(Z): i=z[i]; weg.append(i)
W=[K[l][i] for l,i in enumerate(reversed(weg))]; tr=sum(q['t'] for q in W); print('Kerne',tr,'von',sum(q['K'] for q in W),'falsch',sum(q['f'] for q in W),'Wortfehler',sum(q['fe'] for q in W))
aus=[]; karte=[]; pos=0
for l,q in enumerate(W):
    y,sr=sf.read(q['d']); a,b=int(q['a']*sr),int(q['b']*sr); x=y[a:b].copy(); pegel=np.sqrt(np.mean(x[abs(x)>.02]**2)) if (abs(x)>.02).any() else .1; x*=.11/pegel; n=int(.006*sr); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); g=np.zeros(int(.06*sr)); aus+=[x,g]; karte+=[(w,l,s-q['a']+pos,e-q['a']+pos) for w,s,e in q['ws']]; pos+=(len(x)+len(g))/sr
    print(l,'.'.join(map(str,wahl.NAME[l])),os.path.basename(q['d'])[:-4],f"{q['t']}/{q['K']} f{q['f']} w{q['fe']} {q['hz']:.0f} Hz {q['tempo']:.1f} Silben/s {q['no']:.1f}",q['li'],'| Auswahl',sum(1 for c in K[l] if c['t']==c['K'] and not c['fe']))
if len(sys.argv)>1: o=np.concatenate(aus); sf.write(sys.argv[1],o,sr); json.dump([[w,round(s,3),round(e,3)] for w,l,s,e in karte],open(sys.argv[1][:-4]+'.json','w'),ensure_ascii=False); print('Länge',round(len(o)/sr,1))
for l in map(int,os.environ.get('ZEIGE','').split()):
    print('== Satz',l,' '.join(x[0] for x in PL[l]))
    for q in sorted(K[l],key=lambda q:-q['no'])[:7]: print('  ',os.path.basename(q['d'])[:-4],f"{q['t']}/{q['K']} f{q['f']} w{q['fe']} {q['hz']:.0f} Hz {q['tempo']:.1f} {q['no']:.1f}",q['li'])
