"""Malen: python mal.py emb.pt auftrag.json  (Liste aus {name, prompt, breite, hoehe, saat, vorlagen[]})"""
import sys,json,time,torch,os
from PIL import Image
from diffusers import Flux2KleinPipeline,Flux2Transformer2DModel,AutoencoderKLFlux2,FlowMatchEulerDiscreteScheduler
torch.set_num_threads(4);t0=time.time()
E=torch.load(sys.argv[1]);J=json.load(open(sys.argv[2]))
tr=Flux2Transformer2DModel.from_pretrained('klein/transformer',torch_dtype=torch.bfloat16)
vae=AutoencoderKLFlux2.from_pretrained('klein/vae',torch_dtype=torch.float32)
_d=vae._decode;vae._decode=lambda z,*a,**k:_d(z.float(),*a,**k)
sch=FlowMatchEulerDiscreteScheduler.from_pretrained('klein/scheduler')
p=Flux2KleinPipeline(scheduler=sch,vae=vae,text_encoder=None,tokenizer=None,transformer=tr,is_distilled=True)
print('geladen',round(time.time()-t0),flush=True);os.makedirs('bilder',exist_ok=True)
def hol(v):
    # 'bild.png@x,y,b,h,breite' schneidet aus und verkleinert
    f,_,c=v.partition('@');im=Image.open(f).convert('RGB')
    if c:
        x,y,b,h,z=map(int,c.split(','));im=im.crop((x,y,x+b,y+h)).resize((z,round(z*h/b/16)*16),Image.LANCZOS)
    return im
for j in J:
    if os.path.exists(f"bilder/{j['name']}.png"): continue
    t=time.time();im=[hol(v) for v in j.get('vorlagen',[])] or None
    out=p(image=im,prompt_embeds=E[j['prompt']],height=j['hoehe'],width=j['breite'],num_inference_steps=j.get('schritte',4),guidance_scale=1.0,generator=torch.Generator().manual_seed(j.get('saat',1)),callback_on_step_end=lambda p_,i,ts,k:(print('  Schritt',i,round(time.time()-t),flush=True),k)[1])
    out.images[0].save(f"bilder/{j['name']}.png");print(j['name'],round(time.time()-t),flush=True)
