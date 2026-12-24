import os,re,torch,glob
os.environ['HF_HUB_DISABLE_XET']='1'
from huggingface_hub import hf_hub_download
from safetensors.torch import load,save_file
for n in (1,2):
    p=hf_hub_download('black-forest-labs/FLUX.2-klein-4B',f'text_encoder/model-0000{n}-of-00002.safetensors',local_dir='klein')
    sd=load(open(p,'rb').read());os.remove(p);out={}
    for k in list(sd):
        t=sd.pop(k);m=re.search(r'layers\.(\d+)\.',k)
        if (m and int(m[1])>=28) or k.startswith('lm_head'): continue
        if t.ndim==2 and t.numel()>1e6:
            t=t.float();s=t.abs().amax(1,keepdim=True).clamp_min(1e-8)/127
            out[k]=(t/s).round().to(torch.int8);out[k+'.skala']=s
        else: out[k]=t.clone()
    save_file(out,f'enc8_{n}.safetensors');print(n,os.path.getsize(f'enc8_{n}.safetensors')/1e9,flush=True)
