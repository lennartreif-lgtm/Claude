import numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.asarray(Image.open('bilder/L1.png').convert('RGB')).astype(np.float32)/255
h=np.asarray(Image.open('bilder/H1.png').convert('L')).astype(np.float32)/255
# Mutter aus dem Türbild: Schuhe bei y ca. 1168
o,u,l,r=285,1185,232,536
mu=h[o:u,l:r]; print('rand',mu[:,0].min(),mu[:,-1].min(),mu[0].min(),mu[-1].min())
H=222;W=round((r-l)*H/(u-o));m=np.asarray(Image.fromarray((mu*255).astype('uint8')).resize((W,H),Image.LANCZOS)).astype(np.float32)/255;m=np.clip(m/.93,0,1);qy,qx=np.mgrid[0:H,0:W];fe=np.clip((69.5-qx)/1.5,0,1)*np.clip((H-qy)/9,0,1)*np.clip(qx/2,0,1);fe=np.where((qy>H-14)&(np.abs(qx-37)<19),np.clip((H-qy)/4,0,1),fe);m=1-(1-m)*fe
yy,xx=np.mgrid[0:1280,0:720]
alt=(xx>334)&(xx<419)&(yy>470)&(yy<694)            # alte Figur
weiss=np.median(a[480:560,322:334].reshape(-1,3),0);print(weiss);f=a.copy()
tuer=alt&(yy<652);f[tuer]=weiss
unten=alt&(yy>=652);dunkel=nd.binary_dilation(unten&(a.mean(2)<.75),iterations=2)&unten
idx=nd.distance_transform_edt(dunkel,return_distances=False,return_indices=True);f=np.where(dunkel[...,None],f[idx[0],idx[1]],f)
g=np.stack([nd.gaussian_filter(f[...,i],1.5) for i in range(3)],-1);f=np.where((dunkel|(alt&(yy>646)&(yy<658)))[...,None],g,f)
x,y=374-W//2,690-H;f[y:y+H,x:x+W]*=m[...,None]
print(x,y,W);Image.fromarray((np.clip(f,0,1)*255).astype('uint8')).save('bilder/L1x.png')
Image.fromarray((np.clip(f,0,1)*255).astype('uint8')).crop((230,380,530,720)).resize((900,1020),Image.LANCZOS).save('z.png')
Image.open('bilder/H1.png').resize((360,640)).save('z3.png')
