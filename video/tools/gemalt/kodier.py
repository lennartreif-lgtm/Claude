"""Texte in Vektoren wandeln: python kodier.py prompts.json emb.pt"""
import sys,json,torch,time
from safetensors.torch import load_file
from transformers import AutoConfig,AutoTokenizer,Qwen3ForCausalLM
from accelerate import init_empty_weights
from diffusers import Flux2KleinPipeline
torch.set_num_threads(4);t0=time.time()
cfg=AutoConfig.from_pretrained('klein/text_encoder');cfg.num_hidden_layers=28
if getattr(cfg,'layer_types',None): cfg.layer_types=cfg.layer_types[:28]
sd={}
for n in (1,2):
    d=load_file(f'enc8_{n}.safetensors')
    for k,t in d.items():
        if k.endswith('.skala'): continue
        sd[k]=(t.float()*d[k+'.skala']).bfloat16() if t.dtype==torch.int8 else t.bfloat16()
    del d
with init_empty_weights(): m=Qwen3ForCausalLM(cfg)
sd['lm_head.weight']=sd['model.embed_tokens.weight']
print(m.load_state_dict(sd,strict=False,assign=True));del sd
rot=type(m.model.rotary_emb)(cfg);m.model.rotary_emb=rot;m.eval()
tok=AutoTokenizer.from_pretrained('klein/tokenizer')
from diffusers import FlowMatchEulerDiscreteScheduler
p=Flux2KleinPipeline(scheduler=None,vae=None,text_encoder=m,tokenizer=tok,transformer=None) if False else None
P=json.load(open(sys.argv[1]));out={}
with torch.inference_mode():
    for k,v in P.items():
        out[k]=Flux2KleinPipeline._get_qwen3_prompt_embeds(text_encoder=m,tokenizer=tok,prompt=[v],device='cpu',max_sequence_length=512,hidden_states_layers=(9,18,27)).clone()
        print(k,tuple(out[k].shape),round(time.time()-t0),flush=True)
torch.save(out,sys.argv[2])
