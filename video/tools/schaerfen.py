"""Vergrößert gemalte Bilder mit scharfem Tuschestrich (Real-ESRGAN x4plus anime 6B, BSD-3-Lizenz, nur Gewichte geladen).
python schaerfen.py gewichte.safetensors ein.png aus.png faktor"""
import sys, os, time
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image
from safetensors.torch import load_file
c3 = lambda a, b: nn.Conv2d(a, b, 3, 1, 1); L = lambda x: F.leaky_relu(x, 0.2)

class RDB(nn.Module):
    def __init__(s):
        super().__init__()
        for i in range(5): setattr(s, f'conv{i+1}', c3(64 + 32 * i, 32 if i < 4 else 64))
    def forward(s, x):
        h = [x]
        for i in range(4): h.append(L(getattr(s, f'conv{i+1}')(torch.cat(h, 1))))
        return s.conv5(torch.cat(h, 1)) * 0.2 + x
class RRDB(nn.Module):
    def __init__(s): super().__init__(); s.rdb1, s.rdb2, s.rdb3 = RDB(), RDB(), RDB()
    def forward(s, x): return s.rdb3(s.rdb2(s.rdb1(x))) * 0.2 + x
class Netz(nn.Module):
    def __init__(s):
        super().__init__()
        s.conv_first = c3(3, 64); s.body = nn.Sequential(*[RRDB() for _ in range(6)])
        s.conv_body = c3(64, 64); s.conv_up1, s.conv_up2, s.conv_hr, s.conv_last = c3(64, 64), c3(64, 64), c3(64, 64), c3(64, 3)
    def forward(s, x):
        x = s.conv_first(x); x = x + s.conv_body(s.body(x))
        for u in (s.conv_up1, s.conv_up2): x = L(u(F.interpolate(x, scale_factor=2, mode='nearest')))
        return s.conv_last(L(s.conv_hr(x)))
def lade(p):
    n = Netz(); n.load_state_dict({k: (v.permute(0, 3, 1, 2) if v.ndim == 4 else v).float().contiguous() for k, v in load_file(p).items()}); return n.eval()
def gross(n, im, faktor, kachel=240, rand=16):
    a = torch.from_numpy(np.asarray(im.convert('RGB')).copy()).float().permute(2, 0, 1)[None] / 255
    h, w = a.shape[2:]; p = F.pad(a, (rand,) * 4, mode='reflect'); out = torch.zeros(1, 3, h * 4, w * 4)
    with torch.inference_mode(), torch.autocast('cpu', torch.bfloat16):
        for y in range(0, h, kachel):
            for x in range(0, w, kachel):
                hh, ww = min(kachel, h - y), min(kachel, w - x)
                r = n(p[:, :, y:y + hh + 2 * rand, x:x + ww + 2 * rand]).float()
                out[:, :, y * 4:(y + hh) * 4, x * 4:(x + ww) * 4] = r[:, :, rand * 4:(rand + hh) * 4, rand * 4:(rand + ww) * 4]
    b = Image.fromarray((out[0].clamp(0, 1).permute(1, 2, 0).numpy() * 255).round().astype('uint8'))
    return b.resize((round(w * faktor), round(h * faktor)), Image.LANCZOS)
if __name__ == '__main__':
    torch.set_num_threads(int(os.environ.get('KERNE', 4))); t = time.time(); n = lade(sys.argv[1])
    gross(n, Image.open(sys.argv[2]), float(sys.argv[4])).save(sys.argv[3]); print(sys.argv[3], round(time.time() - t), 's')
