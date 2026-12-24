import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
a=Image.open('bilder/De.png').convert('RGB');k=Image.open('bilder/De2_kragen.png').convert('RGB')
q=np.asarray(k).astype(np.float32);g=nd.gaussian_filter(q,(4,4,0));yy,xx=np.mgrid[0:512,0:512];w=np.exp(-(((xx-246)/38)**4+((yy-432)/30)**4))[...,None]*.7;q=q*(1-w)+(g*.75+np.median(q[395:400,215:275].reshape(-1,3),0)*.25)*w
k=Image.fromarray(np.clip(q,0,255).astype('uint8')).resize((384,384),Image.LANCZOS);m=Image.new('L',(384,384),0);m.paste(255,(6,6,378,376));a.paste(k,(180,110),m.filter(ImageFilter.GaussianBlur(3)));a.save('bilder/De3.png')
a.crop((140,80,600,700)).resize((920,1240)).save('z.png')
q=np.asarray(a).astype(np.float32)/255;rot=(q[...,0]-q[...,1])>.09;yy,xx=np.mgrid[0:1280,0:720];rot&=(yy>478)&(yy<562)&(xx>280)&(xx<450)
rot=nd.binary_dilation(rot,iterations=1);L=q.mean(2);neu=.955-.9*np.clip(.42-L,0,.12)-.05*np.clip((xx-400)/50,0,1);w=nd.gaussian_filter(rot.astype(np.float32),.7)*np.clip((L-.10)/.12,0,1)
q=q*(1-w[...,None])+neu[...,None]*w[...,None]
from PIL import ImageDraw
k=Image.fromarray((np.clip(q,0,1)*255).astype('uint8')).resize((2160,3840),Image.LANCZOS);d=ImageDraw.Draw(k)
d.line([(365*3,484*3),(365.6*3,515*3),(365*3,551*3)],fill=(120,118,114),width=4)
for y in (512,540): d.ellipse([372*3-9,y*3-9,372*3+9,y*3+9],outline=(110,108,104),width=3)
a=k.resize((720,1280),Image.LANCZOS);a.save('bilder/De3.png')
v=a.copy();v.paste(Image.open('bilder/De2_lid.png').convert('RGB').resize((280,280),Image.LANCZOS),(225,120));v.save('bilder/De3_lidv.png')
a.crop((180,110,560,620)).resize((760,1020)).save('z.png');v.crop((180,110,560,620)).resize((760,1020)).save('z3.png')
