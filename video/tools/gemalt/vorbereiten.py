"""Macht aus rohen Malbildern Filmmaterial: CI-Farben, volle Größe, Tiefenkarte, Zustände als weiche Bildreihen.
python vorbereiten.py plan.json   plan = {roh, ziel, netze:{schaerfe, zwischen, tiefe}, bilder:{name:{datei, rot, ohne, zustaende:{z:[datei, [x,y,b,h], stufen, von]}}}}"""
import sys, os, json, time
import numpy as np, torch
from PIL import Image, ImageFilter
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.dirname(os.path.abspath(__file__)))]
from farbe import farbe
import schaerfen, zwischenbilder
torch.set_num_threads(int(os.environ.get('KERNE', 4)))
J = json.load(open(sys.argv[1])); R, Z, N = J['roh'], J['ziel'], J['netze']; os.makedirs(Z, exist_ok=True)
nur = set(sys.argv[2:]); FAK = 1.5
netz, zw = schaerfen.lade(N['schaerfe']), zwischenbilder.lade(N['zwischen'])

def hoch(im):  # halb scharfer Strich, halb Papierstruktur
    a = np.asarray(schaerfen.gross(netz, im, FAK)).astype(np.float32); b = np.asarray(im.resize((round(im.width * FAK), round(im.height * FAK)), Image.LANCZOS)).astype(np.float32)
    return np.clip(a * .55 + b * .45, 0, 255).round().astype(np.uint8)
def weichrand(w, h):
    k = max(10, min(w, h) * .07); q = lambda n: np.clip((np.minimum(np.arange(n), np.arange(n)[::-1]) - 2) / k, 0, 1)
    s = lambda v: v * v * (3 - 2 * v)
    return (s(q(h))[:, None] * s(q(w))[None])[..., None].astype(np.float32)
def nachtrand(im, opt=True):  # gerissener weißer Papierrand wird dunkle Lavur
    from scipy import ndimage as nd
    a = np.asarray(im).astype(np.float32) / 255; L = a.mean(2); hell = nd.binary_closing(L > (opt.get('schwelle', .42) if isinstance(opt, dict) else .42), iterations=1)
    if isinstance(opt, dict):  # nur ein Streifen am Rand darf gefüllt werden: links/rechts, oben, unten in Punkten
        sx, so, su = opt['streifen']; z = np.ones_like(hell); z[so:L.shape[0] - su, sx:L.shape[1] - sx] = False; hell &= z
    lab, n = nd.label(hell); rand = set(np.unique(np.concatenate([q.ravel() for q in (lab[:, :26], lab[:, -26:], lab[:26], lab[-34:])]))) - {0}
    m = nd.gaussian_filter(nd.binary_dilation(np.isin(lab, list(rand)), iterations=5).astype(np.float32), 3)[..., None]; g = np.random.default_rng(3)
    r = nd.zoom(g.random((21, 13)), (L.shape[0] / 21, L.shape[1] / 13), order=3); r = .07 + .07 * r + .02 * g.random(L.shape)
    return Image.fromarray((np.clip(a * (1 - m) + r[..., None] * m, 0, 1) * 255).astype(np.uint8))
def ten(a): return torch.from_numpy(a.copy()).float().permute(2, 0, 1)[None] / 255
for name, b in J['bilder'].items():
    if nur and name not in nur: continue
    t = time.time(); roh = Image.open(f"{R}/{b['datei']}.png").convert('RGB')
    if b.get('spiegeln'): roh = roh.transpose(Image.FLIP_LEFT_RIGHT)
    if b.get('nachtrand'): roh = nachtrand(roh, b['nachtrand'])
    f, par = farbe(roh, b.get('rot', True), [tuple(o) for o in b.get('ohne', [])]); ziel = f'{Z}/{name}.png'
    if not os.path.exists(ziel): Image.fromarray(hoch(f)).save(ziel)
    G = np.asarray(Image.open(ziel).convert('RGB'))
    for zn, (datei, (x, y, w, h), stufen, von) in b.get('zustaende', {}).items():
        aus = f'{Z}/{name}_{zn}.npz'
        if os.path.exists(aus): continue
        v = Image.open(f'{R}/{datei}.png').convert('RGB')
        v = v.resize((w, h), Image.LANCZOS) if v.width == v.height else v.crop((x, y, x + w, y + h))
        voll = roh.copy(); m = weichrand(w, h); alt = np.asarray(roh.crop((x, y, x + w, y + h))).astype(np.float32); neu = np.asarray(v).astype(np.float32)
        rand = (m[..., 0] < .5) & (np.abs(neu - alt).mean(2) < 40); neu += (alt[rand] - neu[rand]).mean(0) if rand.sum() > 50 else 0  # Tonwert am Rand angleichen
        voll.paste(Image.fromarray(np.clip(alt * (1 - m) + neu * m, 0, 255).astype(np.uint8)), (x, y))
        ff, _ = farbe(voll, b.get('rot', True), [tuple(o) for o in b.get('ohne', [])], par); q = hoch(ff.crop((x, y, x + w, y + h)))
        X, Y, W, H = [round(k * FAK) for k in (x, y, w, h)]; q = q[:H, :W]; m2 = weichrand(W, H); g = G[Y:Y + H, X:X + W]
        ende = (g * (1 - m2) + q * m2).round().astype(np.uint8); start = np.load(f'{Z}/{name}_{von}.npz')['r'][-1] if von else g
        A, B = ten(start), ten(ende); P = lambda k: torch.nn.functional.pad(k, (0, -W % 64, 0, -H % 64), mode='replicate')
        r = [k[0, :, :H, :W].permute(1, 2, 0).numpy() for k in zwischenbilder.reihe(zw, P(A), P(B), stufen)]
        np.savez(aus, r=(np.stack(r) * 255).round().astype(np.uint8), o=np.array([X, Y]))
    print(name, round(time.time() - t), 's', flush=True)
