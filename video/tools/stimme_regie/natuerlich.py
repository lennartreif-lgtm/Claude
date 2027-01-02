# Natürlichkeit je Aufnahme: Tonsprünge, Ausreißer, Pausen, Mitschrift
import parselmouth,sys,glob,numpy as np,os,soundfile as sf
from math import gcd
from scipy.signal import resample_poly
def lade(f):
    a,r=sf.read(f,dtype='float32'); a=a.mean(1) if a.ndim>1 else a; g=gcd(r,16000); return resample_poly(a,16000//g,r//g).astype('float32')
from faster_whisper import WhisperModel
W=WhisperModel(glob.glob('/root/.cache/huggingface/hub/models--mobiuslabsgmbh--faster-whisper-large-v3-turbo/snapshots/*')[0],device='cpu',compute_type='int8',cpu_threads=3)
for f in sys.argv[1:]:
    s=parselmouth.Sound(f); p=s.to_pitch_ac(time_step=.01,pitch_floor=65,pitch_ceiling=350).selected_array['frequency']; v=p[p>0]; med=np.median(v); st=12*np.log2(v/med)
    seg,_=W.transcribe(lade(f),language='de',word_timestamps=True,beam_size=3); w=[x for g in seg for x in g.words]
    def ton(x):
        q=p[int(x.start*100):int(x.end*100)]; q=q[q>0]; return 12*np.log2(np.median(q)/med) if len(q)>4 else None
    t=[(x.word.strip(),ton(x)) for x in w]; aus=[(a,round(b)) for a,b in t if b is not None and b>6]
    pa=[(a.word.strip(),b.word.strip(),round(b.start-a.end,2)) for a,b in zip(w,w[1:]) if b.start-a.end>.3 and a.word.strip()[-1] not in '.?!:']
    print(f"{os.path.basename(f)} | {s.duration:.1f}s med {med:.0f}Hz Streuung {st.std():.1f}ST p95 {np.percentile(st,95):.1f} | hoch {aus} | Pause {pa}\n   {''.join(x.word for x in w)}",flush=True)
