import numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.asarray(Image.open('mat/P0x.png').convert('RGB')).astype(np.float32)/255;L=a.mean(2)
lab,n=nd.label(L>.72);s=lab==lab[900,540];s=nd.binary_fill_holes(s);s=nd.binary_dilation(s,iterations=3)
ys,xs=np.where(s);print('Display',xs.min(),xs.max(),ys.min(),ys.max(),s.mean())
# Papier am Bildrand wird Nacht, der Rand dunkelt ab
yy,xx=np.mgrid[0:1920,0:1080];g=np.random.default_rng(3);r=nd.zoom(g.random((21,13)),(1920/21,1080/13),order=3);r=.10+.05*r
lab,n=nd.label(nd.binary_closing((L>.40)&(np.ptp(a,2)<.12)&~s));rand=set(np.unique(np.concatenate([lab[:,:20].ravel(),lab[:,-20:].ravel(),lab[:20].ravel(),lab[-20:].ravel()])))-{0}
m=nd.gaussian_filter(nd.binary_dilation(np.isin(lab,list(rand)),iterations=6).astype(np.float32),5)[...,None];a=a*(1-m)+r[...,None]*np.array([1.05,1,.93])*m
al=1-nd.gaussian_filter(s.astype(np.float32),.8);o=np.dstack([np.clip(a,0,1),al]);Image.fromarray((o*255).astype('uint8')).save('/home/user/Claude/video/public/ep-familie/handy.png')
b=o[...,:3]*al[...,None]+np.array([.8,.3,.3])*(1-al[...,None]);Image.fromarray((b*255).astype('uint8')).resize((540,960)).save('../malen/z.png')
