# The bare ground of a city and how many floors its houses have, from the Copernicus surface model (GLO-30, free to use: © DLR/Airbus, provided under COPERNICUS by the EU and ESA).
# That model has seen the roofs: a dense quarter lies on it like a hill of fifteen metres. The outlines of the houses are known, so what they add can be taken off again.
#   usage: pip install numpy scipy rasterio, then python tools/planet/heights.py data/raw/thessaloniki LAT LON X0 Z0 NI NJ   (the numbers are those of src/cities/<id>/city.js)
# Writes ground.bin into that folder, metres on the grid of the map (tools/build-map.mjs takes it instead of dem/), and prints the letters for `FLOORS` in tools/cities/<id>.mjs.
# One number more, for Athens: how much an older survey by radar counts (EU-DEM, in the tiles of tools/fetch-dem.mjs, in the folder dem/), which hardly sees roofs but blurs the land. Both together come nearest to
# the slopes that cars with a barometer have driven (tools/ground.mjs says how near): python tools/planet/heights.py data/raw,data/raw/south 37.9755 23.7348 -11500 -6750 67 84 0.4 writes land.bin and nothing else
import json, os, sys, urllib.request
import numpy as np, rasterio
from rasterio import features
from rasterio.transform import Affine
from scipy import ndimage as nd
from scipy.spatial import cKDTree

folder, *more = sys.argv[1].split(',') # where the files go, and other folders with houses in them
LAT, LON, X0, Z0, NI, NJ = map(float, sys.argv[2:8])
phi = np.radians(LAT)
KZ, KX = 111132.92 - 559.82 * np.cos(2 * phi) + 1.175 * np.cos(4 * phi), 111412.84 * np.cos(phi) - 93.5 * np.cos(3 * phi) # as in tools/geo.mjs
if os.environ.get('LEFT'): KX = -KX # a city where they drive on the left lies as in a mirror: x to the west
CELL, CHUNK, AROUND = 25, 250, 1500
lon, lat = lambda x: x / KX + LON, lambda z: LAT - z / KZ

# ---------------------------------------------------------------- the surface
west, east, north, south = lon(X0 - AROUND), lon(X0 + NI * CHUNK + AROUND), lat(Z0 - AROUND), lat(Z0 + NJ * CHUNK + AROUND)
west, east = min(west, east), max(west, east)
rows = []
for n in range(int(np.floor(north)), int(np.floor(south)) - 1, -1):
    row = []
    for e in range(int(np.floor(west)), int(np.floor(east)) + 1):
        name = f'Copernicus_DSM_COG_10_N{n:02}_00_{'W' if e < 0 else 'E'}{abs(e):03}_00_DEM'
        file = os.path.join(folder, name + '.tif')
        if not os.path.exists(file): urllib.request.urlretrieve(f'https://copernicus-dem-30m.s3.amazonaws.com/{name}/{name}.tif', file)
        with rasterio.open(file) as f:
            if not row and not rows: T = f.transform
            row.append(f.read(1))
    rows.append(np.hstack(row))
D = np.vstack(rows)
c0, c1, r0, r1 = int((west - T.c) / T.a), int((east - T.c) / T.a), int((north - T.f) / T.e), int((south - T.f) / T.e)
D, T = D[r0:r1, c0:c1].astype(float), T * Affine.translation(c0, r0)
pixel = lambda x, z: [(lat(z) - T.f) / T.e - 0.5, (lon(x) - T.c) / T.a - 0.5]
at = lambda A, x, z: nd.map_coordinates(A, pixel(np.asarray(x, float), np.asarray(z, float)), order=1, mode='nearest')

# ---------------------------------------------------------------- the houses
LOW = {'industrial', 'warehouse', 'garage', 'garages', 'shed', 'hangar', 'retail', 'supermarket', 'church', 'chapel', 'school', 'kindergarten', 'service', 'kiosk'}
houses = [] # ring in degrees, x, z, area, floors that the map gives, height that it gives, is it a low kind
number = lambda t, k: float(t[k]) if t.get(k, '').replace('.', '', 1).isdigit() else np.nan
for where, name in ((d, f) for d in (folder, *more) for f in sorted(os.listdir(d))):
    if not (name.startswith('tile_') and name.endswith('.json')): continue
    for e in json.load(open(os.path.join(where, name)))['elements']:
        t = e.get('tags') or {}
        if e['type'] == 'node' or t.get('building', 'no') in ('no', 'roof', 'ruins', 'construction', 'greenhouse'): continue
        for g in [e['geometry']] if e['type'] == 'way' else [m['geometry'] for m in e.get('members', []) if m.get('role') != 'inner' and m.get('geometry')]:
            ring = np.array([(p['lon'], p['lat']) for p in g if p])
            if len(ring) < 4 or (ring[0] != ring[-1]).any(): continue
            x, z = (ring[:-1, 0].mean() - LON) * KX, (LAT - ring[:-1, 1].mean()) * KZ
            area = abs(np.sum(ring[:-1, 0] * ring[1:, 1] - ring[1:, 0] * ring[:-1, 1])) / 2 * abs(KX) * KZ
            floors = number(t, 'building:levels')
            houses.append((ring, x, z, area, floors if 1 <= floors <= 16 else np.nan, number(t, 'height'), t['building'] in LOW))
for d in more: # what tools/fetch-houses.py found where that map has none
    for _, flat in json.load(open(f))['houses'] if os.path.exists(f := os.path.join(d, 'houses.json')) else []:
        ring = np.array([*flat, *flat[:2]]).reshape(-1, 2)
        area = abs(np.sum(ring[:-1, 0] * ring[1:, 1] - ring[1:, 0] * ring[:-1, 1])) / 2 * abs(KX) * KZ
        houses.append((ring, (ring[:-1, 0].mean() - LON) * KX, (LAT - ring[:-1, 1].mean()) * KZ, area, np.nan, np.nan, False))
X, Z, A, F, H = (np.array([h[k] for h in houses], float) for k in (1, 2, 3, 4, 5))
kind = np.array([h[6] for h in houses])

# Floors: what the map says of some houses goes for those round them, together with how far the surface sticks out there, how dense it is and how large the houses are
flat = ~kind & (A > 60)
place = np.c_[X, Z][flat]
tree = cKDTree(place)
base = nd.gaussian_filter(D, 6)
above = nd.gaussian_filter(D - base - nd.gaussian_filter(nd.percentile_filter(D - base, 10, size=5), 1), 1.6)
near = tree.query_ball_point(place, 120)
area, floors = A[flat], F[flat]
shape = np.c_[np.ones(len(place)), at(above, *place.T), [area[i].sum() for i in near], [np.log(np.median(area[i])) for i in near], [np.log(len(i)) for i in near], np.log(area)]
shape[:, 2] /= np.pi * 120 ** 2
known = ~np.isnan(floors)
weights = np.linalg.lstsq(shape[known], floors[known], rcond=None)[0]
guess = shape @ weights
said, rest = cKDTree(place[known]), (floors - guess)[known]
def beside(points, skip=0):
    far, who = said.query(points, k=30 + skip)
    w = np.exp(-(far[:, skip:] / 130) ** 2 / 2)
    return (rest[who[:, skip:]] * w).sum(1) / (w.sum(1) + 0.7)
test = guess[known] + beside(place[known], 1)
print(f'{len(houses)} houses, {known.sum()} with their floors in the map. Guessed from the others: {np.corrcoef(test, floors[known])[0, 1]:.2f} alike, {np.sqrt(np.mean((test - floors[known]) ** 2)):.1f} floors off', file=sys.stderr)
guess += beside(place)

# ---------------------------------------------------------------- the ground
height = np.where(H > 2, H, F * 3.1 + 1)
missing = np.isnan(height)
far, who = tree.query(np.c_[X, Z], k=1)
height[missing] = (np.clip(np.where(kind, 2, np.where(A < 40, 1, np.where(far < 60, guess[who], 2))), 1, 9) * 3.1 + 1)[missing]
FINE = 6
drawn = features.rasterize([({'type': 'Polygon', 'coordinates': [h[0].tolist()]}, min(v, 45)) for h, v in zip(houses, height)], out_shape=[n * FINE for n in D.shape], transform=T * Affine.scale(1 / FINE), dtype='float32')
built = nd.gaussian_filter(drawn.reshape(D.shape[0], FINE, D.shape[1], FINE).mean((1, 3)), 0.9) # metres that houses add, on average over a pixel
sea = D <= 0.01
rough = lambda q: q - nd.gaussian_filter(q, 7)
dense = (nd.gaussian_filter(built, 7) > 5) & ~sea
share = (rough(built)[dense] * rough(D)[dense]).sum() / (rough(built)[dense] ** 2).sum()
bare = D - share * built
trust = np.where(sea, 0, 1 / (1 + (0.45 * built) ** 2)) # a square or a wide street is worth more than a block of flats
rr, cc = np.mgrid[:D.shape[0], :D.shape[1]].astype(float)
nx, nz = int(NI * CHUNK / CELL) + 1, int(NJ * CHUNK / CELL) + 1
gx, gz = np.meshgrid(X0 + np.arange(nx) * CELL, Z0 + np.arange(nz) * CELL)
if len(sys.argv) > 8: # with the older survey
    from PIL import Image
    n = 256 * 2 ** 13
    px, py = (T.c + (cc + 0.5) * T.a + 180) / 360 * n - 0.5, np.radians(T.f + (rr + 0.5) * T.e)
    py = (1 - np.log(np.tan(py) + 1 / np.cos(py)) / np.pi) / 2 * n - 0.5
    i0, j0, i1, j1 = int(px.min()) >> 8, int(py.min()) >> 8, (int(px.max()) + 1) >> 8, (int(py.max()) + 1) >> 8
    tiles = np.full(((j1 - j0 + 1) * 256, (i1 - i0 + 1) * 256), np.nan)
    for i in range(i0, i1 + 1):
        for j in range(j0, j1 + 1):
            file = os.path.join(folder, 'dem', f'13_{i}_{j}.png')
            if os.path.exists(file): tiles[(j - j0) * 256:(j - j0 + 1) * 256, (i - i0) * 256:(i - i0 + 1) * 256] = np.asarray(Image.open(file).convert('RGB')).astype(float) @ [256, 1, 1 / 256] - 32768
    old = nd.shift(nd.map_coordinates(tiles, [py - j0 * 256, px - i0 * 256], order=1, mode='nearest'), (-0.5, -0.5), order=1, mode='nearest') # it lies half a pixel off
    share, much = np.where(np.isnan(old), 0, float(sys.argv[8])), 0.75 # so much of the height of the houses goes off again
    both = share * np.nan_to_num(old) + (1 - share) * (D - much * built)
    # only the land counts, or a quay would hang down into the sea. Finer than 1.6 pixels there is more noise than ground in either of them
    land = nd.gaussian_filter((~sea).astype(float), 1.6)
    ground = np.where(land > 1e-3, nd.gaussian_filter(np.where(sea, 0, both), 1.6) / np.maximum(land, 1e-3), 0)
    at(ground, gx, gz).astype('<f4').tofile(os.path.join(folder, 'land.bin'))
    sys.exit()
def plane(z, s):
    """The slanting plane through what is around each pixel."""
    g = lambda q: nd.gaussian_filter(q * trust, s)
    w, x, y = g(np.ones_like(z)) + 1e-9, g(cc), g(rr)
    xx, yy, xy, m, xm, ym = g(cc * cc), g(rr * rr), g(cc * rr), g(z), g(cc * z), g(rr * z)
    mx, my, mm = x / w, y / w, m / w
    sxx, syy, sxy, sxz, syz = xx / w - mx * mx + 0.05, yy / w - my * my + 0.05, xy / w - mx * my, xm / w - mx * mm, ym / w - my * mm
    det = sxx * syy - sxy * sxy
    a, b = (sxz * syy - syz * sxy) / det, (syz * sxx - sxz * sxy) / det
    return mm + a * (cc - mx) + b * (rr - my), w
wide, _ = plane(bare, 4)
bare = np.where(built > 0.8, np.minimum(bare, wide + 4), bare) # a tower or a crane
broad, _ = plane(bare, 3)
close, w = plane(bare, 0.9)
sure = np.clip((w - 0.12) / 0.3, 0, 1)
ground = broad * (1 - sure) + close * sure
print(f'houses count {share:.2f} times', file=sys.stderr)
at(ground, gx, gz).astype('<f4').tofile(os.path.join(folder, 'ground.bin'))

# A letter for each square of 250 m: quarters of a floor, for a house of 200 square metres. Such a guess is too even, so it is spread again
typical = guess - weights[-1] * (np.log(area) - np.log(200))
for j in range(int(NJ)):
    far, who = tree.query(np.c_[X0 + (np.arange(int(NI)) + 0.5) * CHUNK, np.full(int(NI), Z0 + (j + 0.5) * CHUNK)], k=80)
    w = np.exp(-(far / 130) ** 2 / 2) + 1e-9
    n = (typical[who] * w).sum(1) / w.sum(1)
    n = np.clip(np.where(n < 2.5, 0.9 * n + 1.45, 1.2 * n + 0.7), 1, 8.75)
    print(''.join('0123456789abcdefghijklmnopqrstuvwxyz'[round(v * 4)] for v in n))
if os.environ.get('SPOTS'): # name,x,z;...: to see whether it is right
    for s in os.environ['SPOTS'].split(';'):
        name, x, z = s.split(',')
        print(name, 'surface %.1f houses %.1f ground %.1f' % tuple(at(q, [float(x)], [float(z)])[0] for q in (D, built, ground)), file=sys.stderr)
