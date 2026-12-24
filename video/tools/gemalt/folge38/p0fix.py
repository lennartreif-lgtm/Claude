import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
im=Image.open('bilder/P0.png').convert('RGB')
m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon([(530,463),(560,462),(585,468),(598,490),(596,520),(575,546),(545,562),(530,566)],255)
q=im.crop((590,350,660,455)).resize((90,125)); lage=im.copy(); lage.paste(q,(520,452))
im=Image.composite(lage,im,m.filter(ImageFilter.GaussianBlur(1.5)))
im.crop((77,140,653,1164)).resize((720,1280),Image.LANCZOS).save('bilder/P0x.png')
