"""EP=… ARBEIT=… python auf.py SEED…: nimmt jeden Abschnitt je Seed einmal auf, immer drei gleichzeitig. Mit bfloat16 etwa 2 s Rechenzeit je Sekunde Ton, max_new_tokens verhindert Endlosläufe (sonst Speicher voll)"""
import os,torch,soundfile as sf,glob,time,sys
from qwen_tts import Qwen3TTSModel
from plan import S,TEXT
R='/home/user/Claude/tools/stimmen/qwen_e'; torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained(glob.glob('/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa'); p=m.create_voice_clone_prompt(ref_audio=R+'.wav',ref_text=open(R+'.txt').read().strip(),x_vector_only_mode=False)
for s in map(int,sys.argv[1:]):
    for a in range(int(os.environ.get('AB','0')),len(TEXT),3): # AB=9 nimmt nur Texte ab Nummer 9 auf
        T=TEXT[a:a+3]; torch.manual_seed(s*100+a); t=time.time(); w,r=m.generate_voice_clone(text=T,language=['German']*len(T),voice_clone_prompt=p*len(T),temperature=.95,subtalker_temperature=.95,max_new_tokens=190)
        for k,x in enumerate(w): sf.write(S+f'regie-e-{s}-{a+k}.wav',x,r)
        print(s,a,[round(len(x)/r,1) for x in w],round(time.time()-t),flush=True)
