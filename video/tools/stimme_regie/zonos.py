"""TEXT=datei.txt ARBEIT=ordner RATE=19 N=3 python zonos.py VORLAGE.wav …: spricht den ganzen Text am Stück mit ZONOS3-Mini (Apache 2.0), etwa 2 s Rechenzeit je Sekunde Ton, nur ein Prozess gleichzeitig (Speicher)"""
import os,sys,time,torch,glob,soundfile as sf,os
T=open(os.environ['TEXT']).read().strip()
from transformers import AutoProcessor, Zonos3MiniForConditionalGeneration as M
M_='Zyphra/ZONOS3-Mini'; S=os.environ['ARBEIT']+'/'; torch.set_num_threads(4)
p=AutoProcessor.from_pretrained(M_); m=M.from_pretrained(M_,dtype=torch.float32); print('geladen',flush=True)
from safetensors.torch import load_file
for name in sys.argv[1:]:
    wav=name.endswith('.wav'); u={'type':'audio','url':name} if wav else {'type':'audio'}; n=os.path.basename(name)[:-4] if wav else name
    kw={'language':'de','text_normalization':False,'condition_values':{'speaking_rate':float(os.environ.get('RATE','19'))}}
    if not wav: kw['speaker_audio_codes']=[load_file(glob.glob(f'/root/.cache/huggingface/hub/models--Zyphra--ZONOS3-Mini/snapshots/*/voices/{name}.safetensors')[0])['codes']]
    for v in range(1,1+int(os.environ.get('N','3'))):
        torch.manual_seed(v*7); t=time.time()
        i=p.apply_chat_template([{'role':'user','content':[u,{'type':'text','text':T}]}],tokenize=True,return_dict=True,processor_kwargs=kw)
        o=m.generate(**i,return_dict_in_generate=True); a=p.decode(o.audio_sequences,o.sequences); f=S+f'z_{n}_{v}.wav'; p.save_audio(a,f); x,r=sf.read(f); print(n,v,round(len(x)/r,1),round(time.time()-t),flush=True)
print('FERTIG')
