"""wahl.py [MUSTER]: neue Aufnahmen mitschreiben, Wörter zuordnen, nach Betonungsplan benoten"""
import sys,glob,json,os,re,difflib,numpy as np,soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import mess
from plan import S,PL,TEILE,NAME
ZL={'50':'fünfzig','7':'sieben','10':'zehn','8':'acht','5':'fünf','3':'drei','2':'zwei','würde':'würd','habe':'hab','serwesa':'cerveza','servesa':'cerveza','cervesa':'cerveza','serveza':'cerveza','wars':'wars'}; nm=lambda w:(lambda x:ZL.get(x,x))(re.sub(r'[^\wäöüß]','',w.lower()))
def fest(W):
    """Whisper trennt PayPal | -Anfrage: wieder ein Wort, sonst fehlt das Ende in den Zeiten"""
    o=[]
    for w,a,b in W:
        if w[:1]=='-' and o: o[-1]=(o[-1][0]+w,o[-1][1],b)
        elif nm(w)=='könig' and o and nm(o[-1][0])[:3]=='kla': o[-1]=('Klarna-König.',o[-1][1],b)  # „Klaner König“, sonst wird der König abgeschnitten
        else: o.append((w,a,b))
    return o
def schrieb(d,W={}):
    j=d[:-4]+'.json'
    if os.path.exists(j): return fest(json.load(open(j)))
    if 'm' not in W:
        from faster_whisper import WhisperModel
        W['m']=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('FAEDEN','2')))
    a,sr=sf.read(d,dtype='float32'); b=resample_poly(a,16000,sr).astype(np.float32); w=[(x.word.strip(),round(float(x.start),3),round(float(x.end),3)) for s in W['m'].transcribe(b,language='de',word_timestamps=True,condition_on_previous_text=False)[0] for x in s.words]; json.dump(w,open(j,'w'),ensure_ascii=False); return w
def alle(muster):
    """Mitschrift in Paketen bis 28 s, je Paket ein Durchlauf"""
    from faster_whisper import WhisperModel
    m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('FAEDEN','4'))); D=[d for d in sorted(glob.glob(S+muster+'.wav')) if not os.path.exists(d[:-4]+'.json')]; P=[]
    for d in D:
        a,sr=sf.read(d,dtype='float32'); b=resample_poly(a,16000,sr).astype(np.float32)
        if not P or sum(len(x) for _,x in P[-1])+len(b)+16000*(len(P[-1])+1)>28*16000: P.append([])
        P[-1].append((d,b))
    for p in P:
        y=[];o=[];n=0
        for d,b in p: o.append(n/16000); y+=[b,np.zeros(16000,np.float32)]; n+=len(b)+16000
        w=[(x.word.strip(),float(x.start),float(x.end)) for s in m.transcribe(np.concatenate(y),language='de',word_timestamps=True,condition_on_previous_text=False)[0] for x in s.words]
        for (d,b),t in zip(p,o): json.dump([(a,round(max(0,s-t),3),round(e-t,3)) for a,s,e in w if t-.3<=(s+e)/2<t+len(b)/16000+.5],open(d[:-4]+'.json','w'),ensure_ascii=False)
def pruef(d):
    k=int(re.search(r'-(\d+)\.wav',d)[1]); z=[PL[i] for i in TEILE[k]]; soll=[(w,l) for l,q in enumerate(z) for w in q]; W=schrieb(d); A=[nm(x[0]) for x in W]; B=[nm(x[0][0]) for x in soll]; paar={}; fehl=0
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
        if op!='equal' and j2>j1: fehl+=j2-j1
        if op in('insert','delete') and i2>i1 and i1>3: fehl+=i2-i1
        for q in range(j2-j1): u=min(len(W)-1,i1+(min(i2-i1-1,q) if i2>i1 else 0)); paar[j1+q]=W[u]
    y,sr=sf.read(d); wb=[(soll[j][0][0],paar[j][1],max(paar[j][2],paar[j][1]+.05)) for j in range(len(soll))]; M,med,st=mess.merkmale(y,sr,wb); r=dict(d=os.path.basename(d),k=k,wf=fehl,med=med,sp=float(np.percentile(st,95)-np.percentile(st,5)),tr=0,kn=0,f=0,pk=0.,li=[],dauer=wb[-1][2]-wb[0][1],W=wb,Z=[])
    for l,q in enumerate(z):
        t,K,f,pk,li,G=mess.note([m for m,x in zip(M,soll) if x[1]==l],q); r['tr']+=t; r['kn']+=K; r['f']+=f; r['pk']+=float(pk); r['li']+=li; r['Z'].append((t,K,f,round(float(pk),1),li))
    r['note']=r['tr']/r['kn']*10+r['pk']/r['kn']*.8-.5*r['f']-2*fehl; return r
if __name__=='__main__':
    R=[]
    for d in sorted(glob.glob(S+(sys.argv[1] if len(sys.argv)>1 else '*-*-*')+'.wav')): R.append(pruef(d))
    json.dump(R,open(S+'noten.json','w'),ensure_ascii=False)
    for k in range(len(TEILE)):
        print('## Abschnitt',k)
        for r in sorted([r for r in R if r['k']==k],key=lambda r:-r['note'])[:int(os.environ.get('N','3'))]: print(f"{r['d']:24s} Note {r['note']:5.1f} Kerne {r['tr']}/{r['kn']} falsch {r['f']} Wortfehler {r['wf']} {r['med']:.0f} Hz ±{r['sp']:.0f} {r['dauer']:.1f}s",r['li'])
    for p in sorted({r['d'].rsplit('-',2)[0] for r in R}): q=[r for r in R if r['d'].startswith(p)]; print('SCHNITT',p,f"{sum(r['tr'] for r in q)/sum(r['kn'] for r in q):.0%} Kerne, falsch je Satz {sum(r['f'] for r in q)/len(q):.1f}, Note {np.mean([r['note'] for r in q]):.1f}")
