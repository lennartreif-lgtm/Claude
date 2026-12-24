"""Zeichenhand aus dem gemalten Bild freistellen, Ärmel verlängern, in Strich umwandeln. python hand.py stift.png hand.npz"""
import sys
from strich import *
from PIL import ImageDraw
im = Image.open(sys.argv[1]).convert('RGB'); a = np.asarray(im).astype(float); g = tuple(int(v) for v in np.median(a[740:766, 640:740].reshape(-1, 3), 0)); c = Image.new('RGB', (1500, 1900), (255, 255, 255)); c.paste(im); d = ImageDraw.Draw(c)
z = np.asarray(im.convert('L')); un = np.where(z[764] < 200)[0]; re = np.where(z[:, 764] < 200)[0]; l, o = (int(un[0]), 764), (764, int(re[0])); f = lambda p, k: (p[0] + .53 * k, p[1] + .85 * k)
d.polygon([l, f(l, 1100), f(o, 1300), o, (760, 760)], fill=g); d.line([l, f(l, 1100)], fill=(10, 10, 10), width=6); d.line([o, f(o, 1300)], fill=(10, 10, 10), width=6)
s = 1.5; q = c.resize((2250, 2850), Image.LANCZOS); q.save('/tmp/_h.png'); n = np.asarray(q.convert('L')); lab, k = nd.label(n > 235); aussen = np.isin(lab, np.unique(np.r_[lab[0], lab[:, 0], lab[:, -1], lab[-1]][np.r_[lab[0], lab[:, 0], lab[:, -1], lab[-1]] > 0])); m = nd.gaussian_filter(nd.binary_erosion(~aussen, iterations=1).astype(np.float32), .8)
m2, k = nd.label(m > .5); gr = nd.sum(np.ones_like(m), m2, range(k + 1)); m = m * (m2 == 1 + np.argmax(gr[1:]))
b = farbe(blatt('/tmp/_h.png', (2250, 2850)), f3(250, 246, 238)); ys, xs = np.where(m > .5); i = np.argmin(xs); print('Spitze', xs[i], ys[i])
np.savez_compressed(sys.argv[2], b=(torch.cat((b * torch.from_numpy(m)[None], torch.from_numpy(m)[None])).clamp(0, 1) * 255).round().byte().numpy(), spitze=(xs[i], ys[i]))
# rote Fassung für Remotion
q = (torch.cat((b, torch.from_numpy(m)[None])) .clamp(0, 1)); X, Y = np.meshgrid(np.arange(2250), np.arange(2850)); sx, sy, ex, ey = xs[i], ys[i], 1022, 459; n_ = math.hypot(ex - sx, ey - sy)
d = ((X - sx) * (ey - sy) - (Y - sy) * (ex - sx)) / n_; l = ((X - sx) * (ex - sx) + (Y - sy) * (ey - sy)) / n_; w = torch.from_numpy((np.abs(d) < 21) & ((l < 128) | (l > 262))) & (q[:3].mean(0) < .55)
q[:3] = torch.where(w[None], R.expand(3, 2850, 2250), q[:3]); Image.fromarray((q.permute(1, 2, 0) * 255).round().byte().numpy(), 'RGBA').save(sys.argv[2].replace('.npz', '_rot.png'))
