"""Weeds for the foot of the kerbs, into the sheet that tools/photo-decals.py makes: grit and leaves along the kerb (cells 6 and 7 of the last row) move up into three quarters of their height, and the weeds stand below them,
2.6 metres of them from left to right, which go on where they began. Run it once on a new sheet: python3 tools/photo-weeds.py public/photo/decals.avif preview.jpg   (needs Pillow 11.3 or later)"""
import math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SHEET, PREVIEW = sys.argv[1:3]
R = random.Random(7); Z = 6; W, H = 512 * Z, 58 * Z # drawn six times as large
S = Image.open(SHEET).convert('RGBA'); x0, y0 = 6 * 256, 7 * 256
grit = S.crop((x0, y0, x0 + 512, y0 + 256))
if np.asarray(grit)[205:].any(2).mean() and np.asarray(grit)[193:197, :, 3].max() == 0: sys.exit('the weeds are there already')
L = Image.new('RGBA', (W * 2, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
GREEN, DRY = [(50, 84, 24), (64, 102, 32), (40, 70, 22), (76, 106, 38), (56, 92, 36)], [(168, 148, 92), (142, 122, 76), (186, 166, 112)]
def shade(c, k): return tuple(int(v * k) for v in c) + (255,)
def blade(x, h, lean, w, col):
    """A leaf of grass, bent over by its own weight."""
    a, b = [], []
    for k in range(9):
        t = k / 8; y = H - h * (t - .18 * abs(lean) * t * t); X = x + lean * h * t * t * .8; q = w * (1 - t) ** .7 / 2 + .6
        a.append((X - q, y)); b.append((X + q, y))
    for k in range(8): d.polygon([a[k], a[k + 1], b[k + 1], b[k]], fill=shade(col, .55 + .5 * k / 8))
def leaf(x, y, r, t, col):
    c, s = math.cos(t), math.sin(t); P = [(x + c * r * (u + 1) - s * r * v, y + s * r * (u + 1) + c * r * v) for u, v in ((-1, 0), (-.4, -.42), (.35, -.46), (1, 0), (.35, .46), (-.4, .42))]
    d.polygon(P, fill=shade(col, R.uniform(.7, 1.1))); d.line((x, y, x + c * r * 1.8, y + s * r * 1.8), fill=shade(col, .62), width=2)
def tuft(x, big):
    dry = R.random() < .1; pal = DRY if dry else GREEN
    if R.random() < .62:
        for k in range(int(26 * big) + 8): blade(x + R.gauss(0, 40 * big), H * R.uniform(.25, .95) * min(1, .35 + .65 * big), R.uniform(-1, 1) * .8, R.uniform(5, 10), R.choice(pal if R.random() < .94 else DRY))
    else: # broad leaves, low and close together, as mallow or sorrel has them
        for k in range(int(46 * big) + 12):
            a = R.uniform(0, 6.28); u = R.gauss(0, 46 * big); y = H - R.uniform(.02, .62) * H * min(1, .4 + .6 * big) * math.exp(-(u / (90 * big)) ** 2); leaf(x + u, y, R.uniform(9, 19), R.uniform(-3.0, -.1), R.choice(GREEN))
    if big > .7 and R.random() < .4:
        for k in range(3): # stalks gone to seed
            X, h, l = x + R.gauss(0, 20), H * R.uniform(.75, .97), R.uniform(-.25, .25); d.line((X, H, X + l * h, H - h), fill=shade(R.choice(DRY), .9), width=4)
            for j in range(7): q = 1 - j * .035; d.ellipse((X + l * h * q - 5, H - h * q - 7, X + l * h * q + 5, H - h * q + 7), fill=shade(R.choice(DRY), R.uniform(.8, 1.1)))
for k in range(620): # short grass, close together, with a gap or two: from afar single tufts are lost against the stone
    x, h, lean, w, col = R.uniform(0, W), H * R.uniform(.2, .62), R.uniform(-.8, .8), R.uniform(9, 15), R.choice(GREEN)
    if .5 + .5 * math.sin(x / W * 2 * math.pi * 2 + 1.1) * math.cos(x / W * 2 * math.pi * 3) > .3:
        for o in (0, W): blade(x + o, h, lean, w, col)
for k in range(34):
    x, big = R.uniform(0, W), R.choice((.3, .35, .45, .6, .8, 1.))
    s = R.getstate()
    for o in (0, W): R.setstate(s); tuft(x + o, big)
a = np.asarray(L).astype(np.float32); one = a[:, W // 2:W + W // 2] # the middle holds what hangs over either end
one = np.roll(one, W // 2, 1); a, al = one[..., :3], one[..., 3:] / 255
def small(v): return np.asarray([v[:, :, c].reshape(H // Z, Z, W // Z, Z).mean((1, 3)) for c in range(v.shape[2])]).transpose(1, 2, 0)
A = small(al); C = small(a * al) / np.maximum(A, 1e-3)
for r in (1, 2, 4, 8): # the colour runs on under the edges
    w = np.asarray(Image.fromarray((np.minimum(A, 1)[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)[..., None] / 255
    f = np.stack([np.asarray(Image.fromarray((C[..., c] * np.minimum(A, 1)[..., 0]).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) for c in range(3)], -1) / np.maximum(w, .02)
    e = (A[..., 0] < .02) & (w[..., 0] > .03); C[e] = f[e]; A = np.where(e[..., None], .021, A)
A[A < .03] = 0
weeds = Image.fromarray(np.dstack([C, np.minimum(1, A * 1.7) * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
S.paste(Image.new('RGBA', (512, 256), (0, 0, 0, 0)), (x0, y0)); S.paste(grit.resize((512, 188), Image.LANCZOS), (x0, y0)); S.paste(weeds, (x0, y0 + 256 - weeds.height))
S.save(SHEET, quality=66, subsampling='4:4:4', speed=4)
bg = Image.new('RGBA', (512, 256), (120, 116, 108, 255)); bg.alpha_composite(S.crop((x0, y0, x0 + 512, y0 + 256))); bg.convert('RGB').resize((1536, 768), Image.LANCZOS).save(PREVIEW, quality=90)
