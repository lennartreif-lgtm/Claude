"""tempo.py NEU.wav ZIEL.wav SPRECHTEXT FAKTOR…: zieht jede Zeile für sich an (ein Faktor je Zeile, 1.15 = 15 % schneller, Tonhöhe bleibt). Bis 1.2 klingt es natürlich. Schreibt auch ZIEL.json"""
import sys,json,subprocess,numpy as np,soundfile as sf
y,sr=sf.read(sys.argv[1]); W=json.load(open(sys.argv[1][:-4]+'.json')); n=[len(l.split(']',1)[1].split()) for l in open(sys.argv[3]).read().strip().split('\n')]; F=list(map(float,sys.argv[4:])); assert len(F)==len(n) and sum(n)==len(W),(len(F),len(n),sum(n),len(W))
g=[0]; i=0
for k in n[:-1]:  # Grenze: leiseste Stelle zwischen zwei Zeilen
    i+=k; a,b=int((W[i-1][2]-.03)*sr),int((W[i][1]+.05)*sr); h=int(.02*sr); g.append(min(range(a,max(a+1,b-h),h//4),key=lambda q:float((y[q:q+h]**2).mean()))+h//2)
g.append(len(y)); aus=[]; J=[]; pos=0; i=0
for k,f,a,b in zip(n,F,g,g[1:]):
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',f'atempo={f}','-f','f32le','-'],input=y[a:b].astype(np.float32).tobytes(),capture_output=True,check=True); z=np.frombuffer(r.stdout,np.float32).copy(); q=(b-a)/max(1,len(z)); m=int(.004*sr); z[:m]*=np.linspace(0,1,m); z[-m:]*=np.linspace(1,0,m)
    J+=[[w,round(pos+(s*sr-a)/q/sr,3),round(pos+(e*sr-a)/q/sr,3)] for w,s,e in W[i:i+k]]; i+=k; aus.append(z); pos+=len(z)/sr
o=np.concatenate(aus); sf.write(sys.argv[2],o,sr); json.dump(J,open(sys.argv[2][:-4]+'.json','w'),ensure_ascii=False); print('Länge',round(len(y)/sr,2),'->',round(len(o)/sr,2))
