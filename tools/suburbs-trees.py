# The trees of Κηφισιά, Εκάλη and Πέραμα, for tools/suburbs.mjs: tools/suburbs-trees.bin.gz, three Int16 to a tree: x and z in half metres, height in half metres.
#   python3 tools/suburbs-trees.py roads.json        (rasterio, scipy; roads.json: [[[x, z], ...], ...], the streets in metres of the map)
# From the canopy height map of Meta and the World Resources Institute, one value to each metre (satellite pictures of 2018 to 2020, CC BY 4.0). A crown there is wider than the trees of the game are,
# so crowns are not counted: trees are set as close as it takes to cover what is covered there, and further apart where nobody in a car sees between them: a wood looks like one from the hill above it, too.
import gzip, json, math, sys
import numpy as np, rasterio
from rasterio.warp import transform_bounds
from rasterio.windows import from_bounds
from scipy import ndimage

URL = '/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/122100203.tif'
BOX = [(23.785, 38.055, 23.875, 38.13), (23.535, 37.952, 23.60, 37.985)]
R, LON0, LAT0, SIGHT = 6378137.0, 23.7348, 37.9755, 260
phi = math.radians(LAT0)
M_LAT = 111132.92 - 559.82 * math.cos(2 * phi) + 1.175 * math.cos(4 * phi)
M_LON = 111412.84 * math.cos(phi) - 93.5 * math.cos(3 * phi)

def trees(a, t, roads):
    g = ndimage.gaussian_filter(a.astype('f4'), 0.8)
    near = np.ones(a.shape, bool)
    for way in roads:
        for (x0, z0), (x1, z1) in zip(way, way[1:]):
            n = max(1, int(math.hypot(x1 - x0, z1 - z0)))
            for k in range(n + 1):
                x, z = x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n
                X = math.radians(x / M_LON + LON0) * R
                Y = math.log(math.tan(math.pi / 4 + math.radians(-z / M_LAT + LAT0) / 2)) * R
                c, r = int((X - t[2]) / t[0]), int((Y - t[5]) / t[4])
                if 0 <= r < a.shape[0] and 0 <= c < a.shape[1]: near[r, c] = False
    far = ndimage.distance_transform_edt(near) * 0.94
    high = ndimage.maximum_filter(a, 5)
    ys, xs = np.nonzero((g >= 2) & (a >= 2) & (far < SIGHT))
    order = np.lexsort((xs, ys, -np.round(g[ys, xs])))
    free, out = np.ones(a.shape, bool), []
    for k in order:
        y, x = ys[k], xs[k]
        if not free[y, x]: continue
        h = float(high[y, x])
        d = 3.6 if h < 5 else 4.6 if h < 9 else 6
        if far[y, x] > 32: d *= 1.35 if far[y, x] < 90 else 1.75
        d /= 0.94
        n = int(d)
        y0, x0 = max(0, y - n), max(0, x - n)
        Y, X = np.ogrid[y0:y + n + 1, x0:x + n + 1]
        part = free[y0:y + n + 1, x0:x + n + 1]
        part &= ((Y[:part.shape[0]] - y) ** 2 + (X[:, :part.shape[1]] - x) ** 2) > d * d
        out.append((x, y, h))
    p = np.array(out)
    lon = np.degrees((t[2] + (p[:, 0] + 0.5) * t[0]) / R)
    lat = np.degrees(2 * np.arctan(np.exp((t[5] + (p[:, 1] + 0.5) * t[4]) / R)) - math.pi / 2)
    return np.c_[(lon - LON0) * M_LON * 2, -(lat - LAT0) * M_LAT * 2, p[:, 2] * 2]

roads, all = json.load(open(sys.argv[1])), []
with rasterio.open(URL) as d:
    for b in BOX:
        w = from_bounds(*transform_bounds('EPSG:4326', d.crs, *b), d.transform).round_offsets().round_lengths()
        all.append(trees(d.read(1, window=w), d.window_transform(w), roads))
        print(len(all[-1]))
p = np.round(np.concatenate(all)).astype('<i2')
p = p[np.lexsort((p[:, 0], p[:, 1]))]
open(__file__.replace('.py', '.bin.gz'), 'wb').write(gzip.compress(p.tobytes(), 9, mtime=0))
