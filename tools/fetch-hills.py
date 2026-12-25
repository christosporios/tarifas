# What the mountains round Athens look like, from Parnitha to Aegina: their heights in data/raw/hills.f32 for tools/hills.mjs, what grows in the city in data/raw/cover.png for tools/greens.mjs, and the two pictures that src/world/hills.js lays over them.
#   pip install numpy scipy pillow rasterio && python tools/fetch-hills.py       a minute, and it needs no key
# Heights: Terrarium tiles (Mapzen, AWS Open Data), as in fetch-dem.mjs. What grows or stands there: ESA WorldCover 2021, made from the pictures of Sentinel-1 and Sentinel-2
# (CC BY 4.0, https://esa-worldcover.org). The page names it under the map.
import io, math, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import rasterio
from PIL import Image
from rasterio.windows import from_bounds
from scipy.ndimage import gaussian_filter, map_coordinates

ROOT = Path(__file__).parent.parent
RAW, OUT = ROOT / 'data/raw', ROOT / 'src/cities/athens/hills'
HALF = 30000  # metres from Syntagma to each side
LAT0, LON0 = 37.9755, 23.7348  # the same place and scale as in geo.mjs
phi = math.radians(LAT0)
M_LAT = 111132.92 - 559.82 * math.cos(2 * phi) + 1.175 * math.cos(4 * phi)
M_LON = 111412.84 * math.cos(phi) - 93.5 * math.cos(3 * phi)
HIGHEST = 1500  # Parnitha has 1413 m: whatever is higher is a hole in the data

def heights(at, zoom=11):
    """Metres above the sea on a square net of points."""
    k = 256 * 2 ** zoom
    lon, lat = at / M_LON + LON0, np.radians(-at / M_LAT + LAT0)
    px, py = (lon + 180) / 360 * k, (1 - np.log(np.tan(lat) + 1 / np.cos(lat)) / np.pi) / 2 * k
    x0, x1, y0, y1 = (int(v) >> 8 for v in (px.min() - 1, px.max() + 1, py.min() - 1, py.max() + 1))
    sheet = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    def tile(t):
        x, y = t
        ask = urllib.request.Request(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{x}/{y}.png', headers={'User-Agent': 'map-fetch/1.0'})
        a = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(ask, timeout=30).read())).convert('RGB')).astype(np.float32)
        sheet[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    with ThreadPoolExecutor(12) as pool:
        list(pool.map(tile, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]))
    sheet[sheet > HIGHEST] = 0
    return map_coordinates(np.maximum(sheet, -5), np.meshgrid(py - y0 * 256 - .5, px - x0 * 256 - .5, indexing='ij'), order=1, mode='nearest')

def kinds(x, z):
    """What the satellite saw at every x and z, by the numbers of WorldCover: 10 trees, 20 scrub, 30 grass, 40 fields, 50 built or paved, 60 bare, 80 water, 90 wet."""
    lon, lat = x / M_LON + LON0, -z / M_LAT + LAT0
    kind = np.zeros((len(z), len(x)), np.uint8)
    for east in 21, 24:
        there = (lon >= east) & (lon < east + 3)
        if not there.any(): continue
        with rasterio.open(f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N36E0{east}_Map.tif') as f:
            w = from_bounds(lon[there].min(), lat.min(), lon[there].max() + 1e-4, lat.max() + 1e-4, f.transform).round_offsets().round_lengths()
            a, t = f.read(1, window=w), f.window_transform(w)
        i = np.clip(((lon[there] - t.c) / t.a).astype(int), 0, a.shape[1] - 1)
        j = np.clip(((lat - t.f) / t.e).astype(int), 0, a.shape[0] - 1)
        kind[:, there] = a[np.ix_(j, i)]
    return kind

def cover(n, each=8):
    """How much of every square is trees, scrub and so on: each * each looks at the satellite's map in it."""
    at = -HALF + (np.arange(n * each) + .5) * (2 * HALF / (n * each))
    kind = kinds(at, at)
    share = lambda *of: np.isin(kind, of).reshape(n, each, n, each).mean((1, 3))
    return dict(tree=share(10), scrub=share(20), grass=share(30, 90, 100), field=share(40), built=share(50), bare=share(60, 70), water=share(0, 80))

# as a camera sees them from the city, in the light of noon and without the air in between
COLOURS = dict(tree=(62, 78, 46), scrub=(104, 108, 74), grass=(148, 138, 102), field=(138, 132, 88), built=(176, 166, 150), bare=(168, 158, 142), water=(45, 90, 118))
ROCK, DARK, HOUSES = (150, 143, 130), .28, .72  # and how much of that light comes back from slopes, and from roofs and walls
lin = lambda c: (np.array(c) / 255) ** 2.2
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))

def pictures(n=1024):
    """Colour; and where slopes face, x and z, with how much of the ground is built on."""
    at = -HALF + (np.arange(n) + .5) * (2 * HALF / n)
    h, w = heights(at), cover(n)
    a = sum(w[k][..., None] * lin(COLOURS[k]) for k in w)
    gx, gz = np.gradient(h, 2 * HALF / n, axis=1), np.gradient(h, 2 * HALF / n, axis=0)
    rock = np.clip((np.hypot(gx, gz) - .38) / .3, 0, 1) * np.clip((h - 250) / 300, 0, 1) * (1 - .6 * w['tree']) * .7
    a = a * (1 - rock[..., None]) + rock[..., None] * lin(ROCK)
    a *= np.clip(1 + (h - gaussian_filter(h, 6)) / 55, .55, 1.35)[..., None]  # ravines are darker and greener than ridges
    a *= DARK + (HOUSES - DARK) * smooth(.12, .6, w['built'])[..., None]
    steep = 3.2  # from far away one sees the folds of a mountain and not its slope: a little more of them than there is
    up = np.sqrt((steep * gx) ** 2 + 1 + (steep * gz) ** 2)
    byte = lambda v: np.clip(v, 0, 255).round().astype(np.uint8)
    return byte(np.clip(a, 0, 1) ** (1 / 2.2) * 255), byte(np.dstack([(-steep * gx / up * .5 + .5) * 255, (-steep * gz / up * .5 + .5) * 255, w['built'] * 255]))

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    heights(np.linspace(-HALF, HALF, 513)).astype('<f4').tofile(RAW / 'hills.f32')
    # and square by square of ten metres on the map itself, from its north-western corner, for tools/greens.mjs
    Image.fromarray(kinds(-10750 + 10 * np.arange(1600) + 5, -6750 + 10 * np.arange(2100) + 5)).save(RAW / 'cover.png')
    for name, picture in zip(('colour', 'relief'), pictures()):
        for size in 1024, 512:  # the small ones are for phones
            f = OUT / f'{name}{"" if size == 1024 else "-512"}.avif'
            Image.fromarray(picture).resize((size, size), Image.LANCZOS).save(f, quality=62 if name == 'colour' else 70, speed=2)
            print(f.name, f.stat().st_size // 1024, 'KB')
