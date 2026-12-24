import numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.asarray(Image.open('bilder/Z1.png').convert('RGB')).astype(np.float32)
m=np.zeros(a.shape[:2],np.float32);m[466:498,336:362]=1;m[562:582,258:278]=1;m=nd.gaussian_filter(m,1.5)[...,None]
b=nd.median_filter(a,(31,31,1));b=b+(np.random.default_rng(1).random(a.shape[:2])[...,None]-.5)*10
a=np.clip(a*(1-m)+b*m,0,255)
a[:,:58]=a[:,58:116][:,::-1]; q=a[1130:1205,58:500][::-1]; a[1205:1280,58:500]=q
Image.fromarray(a.astype('uint8')).save('bilder/Z1x.png')
