# What the mountains round a city look like, for Athens from Parnitha to Aegina, for Thessaloniki from Kerkini to Olympus, for Larissa from Olympus to Pelion, for Katerini from the Pierian mountains to Olympus: their heights in data/raw/hills.f32 for tools/hills.mjs, what grows in the city
# in data/raw/cover.png for tools/greens.mjs, and the two pictures that src/world/hills.js lays over them. What is of another city than Athens lies in data/raw/<city>/.
#   pip install numpy scipy pillow rasterio && [CITY_ID=thessaloniki] python tools/fetch-hills.py       a minute, and it needs no key
# Heights: Terrarium tiles (Mapzen, AWS Open Data), as in fetch-dem.mjs. What grows or stands there: ESA WorldCover 2021, made from the pictures of Sentinel-1 and Sentinel-2
# (CC BY 4.0, https://esa-worldcover.org). The page names it under the map.
import io, math, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import rasterio
from PIL import Image
from rasterio.windows import from_bounds
from scipy.ndimage import gaussian_filter, map_coordinates

ROOT, CITY = Path(__file__).parent.parent, os.environ.get('CITY_ID') or 'athens'
# half: metres from the middle of the city to each side. net: as `land` in its city.js. The middle and the scale are those of geo.mjs. highest: whatever is higher is a hole in the data.
# cover: WorldCover comes in squares of three degrees, which of them, and how much of a picture to take. ground: corner and size of cover.png in squares of ten metres.
# near, far: from the first on, the land is drawn nearer to the city than it is, so that what is `far` away stands at `half`: a page sees no further than 40 km, and Olympus is at 78.
# It gets smaller with it, so that from the city it looks as large as it is, and loses what lies behind the curve of the earth. snow: from which height on it lies in winter.
# river: metres above the sea of the water in the middle of the city, and how much higher it is a kilometre to the east and to the south, as tools/build-map.mjs prints it: a city on a river
# is measured from that. Its plain lies higher than that everywhere, or the page would take it for the sea (`settle` in src/world/hills-shape.js); the real sea is behind the mountains.
P = dict(
    athens=dict(half=30000, net=512, lat=37.9755, lon=23.7348, highest=1500, cover=[('N36E021', 21), ('N36E024', 24)], ground=(-11500, -6750, 1675, 2100)),
    thessaloniki=dict(half=38000, net=1024, lat=40.6325, lon=22.9407, highest=3000, cover=[('N39E021', 21), ('N39E024', 24)], ground=(-5250, -6750, 1375, 2050), near=18000, far=95000, snow=1750),
    patra=dict(half=30000, net=512, lat=38.24625, lon=21.73508, highest=2500, cover=[('N36E021', 21)], ground=(-3250, -10500, 950, 1550), snow=1300),
    larissa=dict(half=38000, net=1024, lat=39.6385, lon=22.4165, highest=3000, cover=[('N39E021', 21)], ground=(-4000, -4500, 750, 950), near=18000, far=68000, snow=1600, river=(68.2, 1.1, 2.2)),
    katerini=dict(half=38000, net=1024, lat=40.2713, lon=22.5088, highest=3000, cover=[('N39E021', 21)], ground=(-3250, -3500, 1200, 825), near=18000, far=68000, snow=1600),
)[CITY]
RAW, OUT = ROOT / 'data/raw' / ('' if CITY == 'athens' else CITY), ROOT / f'src/cities/{CITY}/hills'
HALF, LAT0, LON0, NEAR = P['half'], P['lat'], P['lon'], P.get('near')
phi = math.radians(LAT0)
M_LAT = 111132.92 - 559.82 * math.cos(2 * phi) + 1.175 * math.cos(4 * phi)
M_LON = 111412.84 * math.cos(phi) - 93.5 * math.cos(3 * phi)

def really(x, z):
    """Where what stands at x and z in the game is in the world, and how much larger it is there."""
    r = np.hypot(x, z)
    if not NEAR: return x, z, np.ones_like(r)
    k = np.where(r > NEAR, (NEAR + (r - NEAR) * (P['far'] - NEAR) / (HALF - NEAR)) / np.maximum(r, 1), 1)
    return x * k, z * k, k

def measured(x, z, zoom=11):
    """Metres above the sea."""
    k = 256 * 2 ** zoom
    lon, lat = x / M_LON + LON0, np.radians(-z / M_LAT + LAT0)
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
    sheet[sheet > P['highest']] = 0
    return map_coordinates(np.maximum(sheet, -5), (py - y0 * 256 - .5, px - x0 * 256 - .5), order=1, mode='nearest')

def heights(at):
    """The same on a square net of points of the game, and as high as it looks from the city; and how high it really is."""
    x, z, k = really(*np.meshgrid(at, at))
    h = measured(x, z, 10 if NEAR else 11)
    if 'river' in P: h = np.maximum(h - P['river'][0] - (P['river'][1] * np.clip(x, -5000, 5000) + P['river'][2] * np.clip(z, -5000, 5000)) / 1000, 2)
    return ((h - np.where(h > 0, np.maximum(x * x + z * z - NEAR ** 2, 0) / 14.8e6, 0)) / k if NEAR else h), h

def kinds(x, z, coarse=1):
    """What the satellite saw at every x and z, by the numbers of WorldCover: 10 trees, 20 scrub, 30 grass, 40 fields, 50 built or paved, 60 bare, 80 water, 90 wet. coarse: every so many of its pixels will do."""
    lon, lat = x / M_LON + LON0, -z / M_LAT + LAT0
    kind = np.zeros(lon.shape, np.uint8)
    for name, east in P['cover']:
        there = (lon >= east) & (lon < east + 3)
        if not there.any(): continue
        with rasterio.open(f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{name}_Map.tif') as f:
            w = from_bounds(lon[there].min(), lat.min(), lon[there].max() + 1e-4, lat.max() + 1e-4, f.transform).round_offsets().round_lengths()
            a, t = f.read(1, window=w, out_shape=(int(w.height) // coarse, int(w.width) // coarse)), f.window_transform(w)
        i = np.clip(((lon[there] - t.c) / t.a / coarse).astype(int), 0, a.shape[1] - 1)
        j = np.clip(((lat[there] - t.f) / t.e / coarse).astype(int), 0, a.shape[0] - 1)
        kind[there] = a[j, i]
    return kind

def cover(n, each=4 if NEAR else 8):
    """How much of every square is trees, scrub and so on: each * each looks at the satellite's map in it."""
    at = -HALF + (np.arange(n * each) + .5) * (2 * HALF / (n * each))
    x, z, _ = really(*np.meshgrid(at, at))
    kind = kinds(x, z, 4 if NEAR else 1)
    share = lambda *of: np.isin(kind, of).reshape(n, each, n, each).mean((1, 3))
    return dict(tree=share(10), scrub=share(20), grass=share(30, 90, 100), field=share(40), built=share(50), bare=share(60, 70), water=share(0, 80))

# as a camera sees them from the city, in the light of noon and without the air in between
COLOURS = dict(tree=(62, 78, 46), scrub=(104, 108, 74), grass=(148, 138, 102), field=(138, 132, 88), built=(176, 166, 150), bare=(168, 158, 142), water=(45, 90, 118))
ROCK, DARK, HOUSES = (150, 143, 130), .28, .72  # and how much of that light comes back from slopes, and from roofs and walls
lin = lambda c: (np.array(c) / 255) ** 2.2
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))

def pictures(n=1024):
    """Colour; and where slopes face, x and z, with how much of the ground is built on; and the colour in winter, where there is snow."""
    at = -HALF + (np.arange(n) + .5) * (2 * HALF / n)
    (h, high), w = heights(at), cover(n)
    a = sum(w[k][..., None] * lin(COLOURS[k]) for k in w)
    gx, gz = np.gradient(h, 2 * HALF / n, axis=1), np.gradient(h, 2 * HALF / n, axis=0)
    rock = np.clip((np.hypot(gx, gz) - .38) / .3, 0, 1) * np.clip((high - 250) / 300, 0, 1) * (1 - .6 * w['tree']) * .7
    a = a * (1 - rock[..., None]) + rock[..., None] * lin(ROCK)
    a *= np.clip(1 + (h - gaussian_filter(h, 6)) / 55, .55, 1.35)[..., None]  # ravines are darker and greener than ridges
    a *= DARK + (HOUSES - DARK) * smooth(.12, .6, w['built'])[..., None]
    steep = 3.2  # from far away one sees the folds of a mountain and not its slope: a little more of them than there is
    up = np.sqrt((steep * gx) ** 2 + 1 + (steep * gz) ** 2)
    byte = lambda v: np.clip(v, 0, 255).round().astype(np.uint8)
    paint = lambda a: byte(np.clip(a, 0, 1) ** (1 / 2.2) * 255)
    white = []
    if 'snow' in P:  # it stays longer in the folds, on what looks north, and under trees one does not see it
        lies = smooth(P['snow'] - 250, P['snow'] + 450, high - (h - gaussian_filter(h, 4)) * 9 - 260 * gz) * (1 - .55 * w['tree'])
        white = [paint(a * (1 - lies[..., None]) + lies[..., None] * lin((214, 224, 236)))]
    return paint(a), byte(np.dstack([(-steep * gx / up * .5 + .5) * 255, (-steep * gz / up * .5 + .5) * 255, w['built'] * 255])), *white

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    heights(np.linspace(-HALF, HALF, P['net'] + 1))[0].astype('<f4').tofile(RAW / 'hills.f32')
    # and square by square of ten metres on the map itself, from its north-western corner, for tools/greens.mjs
    X, Z, nx, nz = P['ground']
    Image.fromarray(kinds(*np.meshgrid(X + 10 * np.arange(nx) + 5, Z + 10 * np.arange(nz) + 5))).save(RAW / 'cover.png')
    for name, picture in zip(('colour', 'relief', 'winter'), pictures()):
        for size in 1024, 512:  # the small ones are for phones
            f = OUT / f'{name}{"" if size == 1024 else "-512"}.avif'
            Image.fromarray(picture).resize((size, size), Image.LANCZOS).save(f, quality=70 if name == 'relief' else 62, speed=2)
            print(f.name, f.stat().st_size // 1024, 'KB')
