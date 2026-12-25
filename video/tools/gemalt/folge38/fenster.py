"""Küchenfenster: der Fleck in der linken Scheibe sah aus wie eine Gestalt. Aufruf im Filmordner."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.asarray(Image.open('mat/De.png').convert('RGB')).astype(np.float32)/255;m=np.zeros(a.shape[:2],np.float32);m[0:772,0:214]=1
L=nd.gaussian_filter(a.mean(2),2);m*=(L<.5);m=nd.gaussian_filter(nd.binary_erosion(m,iterations=2,border_value=1).astype(np.float32),3)[...,None]
g=np.random.default_rng(5);w=nd.zoom(g.random((14,8)),(1920/14,1080/8),order=3);t=(.115+.035*w+.012*(g.random(w.shape)-.5))[...,None]*np.array([1.06,1.,.92])
Image.fromarray((np.clip(a*(1-m)+t*m,0,1)*255).astype('uint8')).save('mat/De.png')
