"""Tiefenkarte je gemaltem Bild (Depth Anything V2 Small, Apache-2.0). python tiefe.py modellordner zielordner bild.png …   weiß = nah"""
import sys, os, time
import numpy as np, torch
from PIL import Image, ImageFilter
from transformers import AutoImageProcessor, AutoModelForDepthEstimation
torch.set_num_threads(int(os.environ.get('KERNE', 4)))
p = AutoImageProcessor.from_pretrained(sys.argv[1]); m = AutoModelForDepthEstimation.from_pretrained(sys.argv[1]).eval(); os.makedirs(sys.argv[2], exist_ok=True)
for f in sys.argv[3:]:
    t = time.time(); im = Image.open(f).convert('RGB')
    with torch.inference_mode(): d = m(**p(images=im, return_tensors='pt')).predicted_depth
    d = torch.nn.functional.interpolate(d[None], size=im.size[::-1], mode='bicubic')[0, 0].numpy()
    lo, hi = np.percentile(d, 1), np.percentile(d, 99); d = Image.fromarray((np.clip((d - lo) / (hi - lo), 0, 1) * 255).astype('uint8'))
    # nahe Kanten etwas weiten, damit Konturen mit der Figur wandern
    d.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(4)).save(f'{sys.argv[2]}/{os.path.basename(f)}'); print(os.path.basename(f), round(time.time() - t, 1), 's')
