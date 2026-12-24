import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
HAND=[(6.5,59),(9,56.5),(13,56),(18,58),(23,64),(28,73),(32,66),(34,59),(34,48),(33,38),(32.6,28),(34,22.5),(38,20.5),(41,21),(43,26),(43,36),(44.5,46),(47,51),(49.5,47),(52.5,33),(56,19),(59,13),(62.5,11.8),(66,14),(67,20),(65.5,32),(63.5,42),(63,52),(65.5,51),(71,37),(75.5,25),(78,18),(81,17),(84.5,21),(84.5,25),(81.5,37),(79,45),(80,45.5),(85,35),(87.5,30),(90,28.5),(93.5,31),(93,36),(90.5,46),(85,59),(82.5,68),(81,80),(79,90),(75.5,98.5),(70,107),(62,106),(33,104),(33,100.5),(27,97.5),(19.5,90),(15.5,79),(11,66)]
o=(508,410);H=[(x+o[0],y+o[1]) for x,y in HAND]
if __name__=='__main__':
    a=np.asarray(Image.open('bilder/J1x.png').convert('RGB')).astype(np.float32)/255
    q=np.asarray(Image.open('bilder/J1_ohne.png').convert('RGB').resize((256,256),Image.LANCZOS)).astype(np.float32)/255
    v=a.copy();v[290:546,432:688]=q
    m=Image.new('L',(720,1280),0);ImageDraw.Draw(m).polygon(H,255);m=nd.binary_dilation(np.asarray(m)>0,iterations=4)
    yy,xx=np.mgrid[0:1280,0:720];cuff=((xx-508)>=25)&((xx-508)<=77)&(yy-410>97+.0065*((xx-508)-49)**2*(1+.9*((xx-508)>49)))
    m&=~cuff;tuer=(xx>517)&(xx<602)&(yy>328)&(yy<488);w=nd.gaussian_filter((m|tuer).astype(np.float32),.9);w=np.where(cuff,0,w)[...,None]
    f=a*(1-w)+v*w
    h=np.asarray(Image.open('bilder/H1.png').convert('L')).astype(np.float32)/255;mu=h[285:1185,232:536];HH=126;W=round(304*HH/900)
    mu=np.asarray(Image.fromarray((mu*255).astype('uint8')).resize((W,HH),Image.LANCZOS)).astype(np.float32)/255;mu=np.clip(mu/.93,0,1)
    qy,qx=np.mgrid[0:HH,0:W];mu=1-(1-mu)*np.clip((W*.925-qx)/1.5,0,1)*np.clip((HH-1-qy)/3,0,1)
    x,y=549-W//2,487-HH;sch=cuff[y:y+HH,x:x+W];f[y:y+HH,x:x+W]*=np.where(sch,1,mu)[...,None]
    Image.fromarray((np.clip(f,0,1)*255).astype('uint8')).save('bilder/J1y.png');Image.open('bilder/J1y.png').crop((432,290,688,560)).resize((1024,1080),Image.LANCZOS).save('z.png')
