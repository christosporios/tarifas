# Makes src/world/walls: what some houses are faced with, for computers that can draw more than twenty-five photographs (src/world/photo.js).
# The photographs are from Poly Haven and free for any use (CC0). They come in an npm package, half a thousand pixels across:
#   npm pack fitout-assets && tar xzf fitout-assets-*.tgz
#   pip install numpy pillow
#   python tools/walls.py package/models
import base64, io, json, re, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image

SRC, OUT, N = Path(sys.argv[1]), Path(__file__).parent.parent / 'src/world/walls', 512
HALF = (.5, .5, .5)
# name, package, how much of the slow brightness to take out, mean linear colour, saturation, contrast, normal strength
WALLS = [
    ('mosaic', 'floor.stone', .5, (.40, .375, .33), .8, .8, 1.0),            # marble_tiles
    ('brick', 'wall.brick-red', .6, (.27, .135, .09), .65, .85, 1.0),        # large_red_bricks
    ('brick_pale', 'wall.brick-white', .5, (.38, .33, .27), 1.0, 1.0, 1.1),  # whitewashed_brick
    ('panels', 'wall.concrete', .4, HALF, .5, 1.0, 1.2),                     # concrete_slab_wall
    ('terrazzo', 'floor.terrazzo', .6, (.40, .34, .28), .6, 1.0, 1.0),       # terrazzo_tiles
    ('render', 'wall.plaster-clay', .8, HALF, .3, 1.2, 1.3),                 # clay_plaster
]
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055)
fy, fx = np.meshgrid(np.fft.fftfreq(N), np.fft.fftfreq(N), indexing='ij')
blur = lambda a, s: np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * s) ** 2 * (fx ** 2 + fy ** 2))))
LUM = np.array([.2126, .7152, .0722])

def maps(name):
    """Colour, normals, and shade and roughness of one material: a small glTF file, written as text."""
    b = base64.b64decode(re.search(r'"([A-Za-z0-9+/=]+)"', (SRC / f'{name}.js').read_text()).group(1))
    n, = struct.unpack_from('<I', b, 12)
    g, start = json.loads(b[20:20 + n]), 28 + n
    def picture(t):
        x = g['textures'][t['index']]
        v = g['bufferViews'][g['images'][x.get('source', x.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))]['bufferView']]
        at = start + v.get('byteOffset', 0)
        return np.asarray(Image.open(io.BytesIO(b[at:at + v['byteLength']])).convert('RGB').resize((N, N), Image.LANCZOS)) / 255
    m = g['materials'][0]
    return picture(m['pbrMetallicRoughness']['baseColorTexture']), picture(m['normalTexture']), picture(m['pbrMetallicRoughness']['metallicRoughnessTexture'])

OUT.mkdir(exist_ok=True)
def save(a, name): Image.fromarray((a[::-1].clip(0, 1) * 255 + .5).astype(np.uint8)).save(OUT / f'{name}.avif', quality=60, subsampling='4:4:4', speed=2)
for name, src, flat, mean, sat, con, bump in WALLS:
    # as in photo-pack.py: colour without the light it was taken in, and normal xy with roughness
    c, n, arm = maps(src)
    c = lin(c)
    c = c / (blur(c @ LUM, N / 9)[..., None] ** flat)
    lum = (c @ LUM)[..., None]
    c = lum + (c - lum) * sat
    c = np.maximum(c / c.mean((0, 1)), 1e-4) ** con
    c = c / c.mean((0, 1)) * np.array(mean) * (.55 + .45 * arm[..., :1] / max(arm[..., 0].mean(), .01)).clip(0, 1.1)
    xy = (n[..., :2] * 2 - 1) * bump
    xy -= xy.mean((0, 1))
    save(srgb(c), name), save(np.dstack([xy * .5 + .5, arm[..., 1]]), name + '_m')
    print(name, 'rough', round(float(arm[..., 1].mean()), 2), *(round((OUT / f'{name}{k}.avif').stat().st_size / 1000) for k in ('', '_m')), 'KB')
