"""Titelbild-Grund: Rückspiegel mit der Tür. Aufruf im Filmordner: python cover.py"""
import sys;sys.argv=['x','mat','karten','x'];p='/home/user/Claude/video/tools/gemalt/';sys.path.insert(0,p)
__file__=p+'familie38.py';src=open(p+'familie38.py').read();exec(src[:src.index("if __name__")])
b=B('K2');T=spiegel(27.2,0.,6.);X=kamera(T,b.d,z=.94,c=(566,850),ziel=(540,1300))
d=((yy-930)/60).clamp(0,1);d=d*((1840-yy)/260).clamp(0,1);X=X*d+K*(1-d)
Image.fromarray((X.permute(1,2,0).clamp(0,1).numpy()*255).astype('uint8')).save('/home/user/Claude/video/public/ep-familie/cover_grund.png')
