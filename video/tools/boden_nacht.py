"""Boden der Nachtbilder abdunkeln, damit helle Untertitel darauf lesbar sind. Nach FLACH-Lauf von familie_malen.py einmal ausführen."""
from PIL import Image
import numpy as np
p = 'public/ep-familie/flach/boden.webp'; a = np.array(Image.open(p).convert('RGBA')).astype(float)
if a[..., :3][a[..., 3] > 200].mean() > 100:
    a[..., :3] *= .58; Image.fromarray(a.astype('uint8')).save(p, quality=92)
# Haus: Schnee am Boden in der Farbe des Nachtbodens, unten geschlossen. Haustür: ausgefranste Wandränder glatt abschneiden
BODEN = (78, 74, 68)
p = 'public/ep-familie/flach/haus.webp'; a = np.array(Image.open(p).convert('RGBA')); h, w = a.shape[:2]
for x in range(w):
    s = a[int(h * .93):, x]; hell = np.where((s[:, 3] > 120) & (s[:, :3].astype(int).sum(1) > 220))[0]
    if len(hell): y = int(h * .93) + hell[0]; a[y:, x, :3] = BODEN; a[y:, x, 3] = 255
Image.fromarray(a).save(p, quality=92)
p = 'public/ep-familie/flach/haustuer.webp'; a = np.array(Image.open(p).convert('RGBA')); h, w = a.shape[:2]
X, Y = np.meshgrid(np.arange(w) / w, np.arange(h) / h)
wand = (X < .32) | (X > .68)
a[(Y > .893) | (Y < .14) | (X < .13) | (X > .87)] = 0
rahmen = (~wand) & (Y > .8) & (a[..., 3] > 30); a[rahmen, 3] = 255
fr = wand & (a[..., 3] < 250) & (Y > .14) & (Y < .893) & (X > .13) & (X < .87) & (a[..., :3].astype(int).sum(2) < 200); a[fr] = (38, 35, 32, 255)
Image.fromarray(a).save(p, quality=92)
