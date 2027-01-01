"""Messwerte je Wort: Tonhöhe über dem Umfeld (Halbtöne), Dehnung, Lautheit -> Gewicht. Kern eines Sinnschritts muss das größte Gewicht haben"""
import sys,json,re,numpy as np,parselmouth as pm
VOK=r'[aeiouyäöü]+'; silben=lambda w:max(1,len(re.findall(VOK,w.lower().replace('ie','i').replace('ei','a').replace('eu','o').replace('au','a').replace('äu','o'))))
def plan(pfad):
    P=[]
    for l in open(pfad):
        l=l.strip()
        if not l or l[0]=='#': continue
        z=[]
        for n,sch in enumerate(l.split('|')):
            for w in sch.split():
                art='k' if '*' in w else 'n' if '_' in w else 'x' if '~' in w else '-'; z.append((re.sub(r'[*_~]','',w),n,art))
        P.append(z)
    return P
def merkmale(y,sr,W):
    s=pm.Sound(y.astype(float),sr); f=s.to_pitch_ac(time_step=.005,pitch_floor=60,pitch_ceiling=340,voicing_threshold=.35,octave_jump_cost=.6); ft=f.xs(); fv=f.selected_array['frequency']; gut=fv>0; med=np.median(fv[gut]); st=np.where(gut,12*np.log2(np.maximum(fv,1)/med),np.nan)
    i=s.to_intensity(minimum_pitch=75,time_step=.005); it=i.xs(); iv=i.values[0]; A=[]
    for w,a,b in W:
        k=(ft>=a-.03)&(ft<=b+.03); p=st[k]; p=p[~np.isnan(p)]; q=iv[(it>=a)&(it<=b)]
        A.append(dict(w=w,a=a,b=b,hoch=float(np.percentile(p,82)) if len(p)>4 else np.nan,tief=float(np.percentile(p,10)) if len(p)>4 else np.nan,db=float(np.percentile(q,85)) if len(q) else np.nan,d=(b-a)/(silben(w)*.15+.06)))
    return A,med,st[gut]
def gewicht(A,sch):
    """Stimme sinkt im Satz von selbst um etwa 4 Halbtöne, das wird ausgeglichen. A: Merkmale einer Zeile, sch: Nummer des Sinnschritts je Wort. Tonhöhe ohne natürlichen Abfall im Schritt"""
    G=[]; H=np.array([q['hoch'] for q in A]); L=np.array([q['db'] for q in A]); ho=np.nanmedian(H); lo=np.nanmedian(L)
    a0,a1=A[0]['a'],A[-1]['b']
    for n,q in enumerate(A):
        h=0 if np.isnan(q['hoch']) else q['hoch']-ho+4*((q['a']-a0)/max(.3,a1-a0)-.5); b=0 if np.isnan(q['tief']) else min(8,q['hoch']-q['tief']); end=n+1==len(A) or sch[n+1]!=sch[n]
        d=q['d']/(1.3 if end else 1.); l=0 if np.isnan(q['db']) else q['db']-lo; G.append(.55*np.clip(h,-6,9)+.22*b+3.2*np.log2(np.clip(d,.5,2.5))+.28*np.clip(l,-8,8))
    return G
def note(A,z):
    """(Treffer, Kerne, grobe Fehler, Liste)"""
    sch=[q[1] for q in z]; G=gewicht(A,sch); tr=0; K=0; f=0; pk=0; li=[]
    for n in sorted(set(sch)):
        I=[i for i in range(len(z)) if sch[i]==n]; k=[i for i in I if z[i][2]=='k'][0]; rest=[G[i] for i in I if z[i][2] in '-x']; m=max(rest) if rest else G[k]-3; K+=1; ab=G[k]-m; pk+=np.clip(ab,-4,4)
        if ab>0: tr+=1
        else: li.append(f"{z[k][0]} {ab:+.1f} hinter {z[[i for i in I if z[i][2] in '-x' and G[i]==m][0]][0]}")
        f+=sum(1 for i in I if z[i][2]=='x' and G[i]>G[k]+.5)
    return tr,K,f,pk,li,G
if __name__=='__main__':
    import soundfile as sf
    y,sr=sf.read(sys.argv[1]); y=y.mean(1) if y.ndim>1 else y; q=json.load(open(sys.argv[2])); P=plan(sys.argv[3]); W=[(w['text'],w['start'],w['end']) for w in q['words']]; A,med,st=merkmale(y,sr,W); L=[w['line'] for w in q['words']]; su=[0,0,0]
    print('Median',round(med),'Hz, Spannweite',round(np.percentile(st,95)-np.percentile(st,5),1),'Halbtöne')
    for l,z in enumerate(P):
        B=[a for a,x in zip(A,L) if x==l]; assert len(B)==len(z),(l,len(B),len(z)); t,k,f,pk,li,G=note(B,z); su=[su[0]+t,su[1]+k,su[2]+f]; print(l,f'{t}/{k}',' '.join(f"{b['w']}{g:+.0f}" for b,g in zip(B,G)),' FEHLT:' if li else '',li or '')
    print('Kerne getroffen',su[0],'von',su[1],', verbotene Betonungen',su[2])
