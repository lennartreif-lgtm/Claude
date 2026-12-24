"""Rechnet Zwischenbilder zwischen zwei gemalten Zuständen (RIFE HDv3, MIT-Lizenz, nur Gewichte geladen).
python zwischenbilder.py gewichte.safetensors a.png b.png zielordner stufen   (stufen 3 = 7 Zwischenbilder)"""
import sys, os, time
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image
from safetensors.torch import load_file

def conv(a, b, s=1): return nn.Sequential(nn.Conv2d(a, b, 3, s, 1), nn.PReLU(b))
def auf(c, z): return nn.Sequential(nn.ConvTranspose2d(c, c // 2, 4, 2, 1), nn.PReLU(c // 2), nn.ConvTranspose2d(c // 2, z, 4, 2, 1))
def gr(x, f): return F.interpolate(x, scale_factor=f, mode='bilinear', align_corners=False) if f != 1 else x

class Block(nn.Module):
    def __init__(s, e, c=90):
        super().__init__()
        s.conv0 = nn.Sequential(conv(e, c // 2, 2), conv(c // 2, c, 2))
        for i in range(4): setattr(s, f'convblock{i}', nn.Sequential(conv(c, c), conv(c, c)))
        s.conv1, s.conv2 = auf(c, 4), auf(c, 1)
    def forward(s, x, fl, k):
        f = s.conv0(torch.cat((gr(x, 1 / k), gr(fl, 1 / k) / k), 1))
        for i in range(4): f = getattr(s, f'convblock{i}')(f) + f
        return gr(s.conv1(f), k) * k, gr(s.conv2(f), k)

def warp(b, fl):
    h, w = b.shape[2:]
    y, x = torch.meshgrid(torch.linspace(-1, 1, h), torch.linspace(-1, 1, w), indexing='ij')
    g = torch.stack((x + fl[0, 0] * 2 / (w - 1), y + fl[0, 1] * 2 / (h - 1)), -1)[None]
    return F.grid_sample(b, g, mode='bicubic', padding_mode='border', align_corners=True)

class Netz(nn.Module):
    def __init__(s):
        super().__init__(); s.block0, s.block1, s.block2 = Block(11), Block(11), Block(11)
    def forward(s, a, b, stufen=(8, 4, 2)):
        fl, m, wa, wb = a.new_zeros(1, 4, *a.shape[2:]), a.new_zeros(1, 1, *a.shape[2:]), a, b
        t = lambda f: torch.cat((f[:, 2:4], f[:, :2]), 1)
        for blk, k in zip((s.block0, s.block1, s.block2), stufen):
            f0, m0 = blk(torch.cat((wa, wb, m), 1), fl, k)
            f1, m1 = blk(torch.cat((wb, wa, -m), 1), t(fl), k)
            fl, m = fl + (f0 + t(f1)) / 2, m + (m0 - m1) / 2
            wa, wb = warp(a, fl[:, :2]), warp(b, fl[:, 2:4])
        m = torch.sigmoid(m)
        return (wa * m + wb * (1 - m)).clamp(0, 1)

def lade(gew):
    n = Netz(); sd = {k: v.float() for k, v in load_file(gew).items() if not k.startswith('block_tea')}
    n.load_state_dict(sd); return n.eval()

def reihe(n, a, b, stufen):
    """Liste a … b mit 2**stufen + 1 Bildern"""
    if not stufen: return [a, b]
    with torch.inference_mode(): m = n(a, b)
    return reihe(n, a, m, stufen - 1)[:-1] + reihe(n, m, b, stufen - 1)

def lies(p):
    x = torch.from_numpy(np.asarray(Image.open(p).convert('RGB')).copy()).float().permute(2, 0, 1)[None] / 255
    h, w = x.shape[2:]; return F.pad(x, (0, -w % 64, 0, -h % 64), mode='replicate'), (h, w)

if __name__ == '__main__':
    torch.set_num_threads(int(os.environ.get('KERNE', 4)))
    n = lade(sys.argv[1]); (a, (h, w)), (b, _) = lies(sys.argv[2]), lies(sys.argv[3]); os.makedirs(sys.argv[4], exist_ok=True); t = time.time()
    for i, x in enumerate(reihe(n, a, b, int(sys.argv[5]))):
        Image.fromarray((x[0, :, :h, :w].permute(1, 2, 0).numpy() * 255).round().astype('uint8')).save(f'{sys.argv[4]}/{i:03d}.png')
    print(i + 1, 'Bilder', round(time.time() - t), 's')
