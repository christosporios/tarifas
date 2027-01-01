# What the satellite sees on the ground of the south, in data/raw/south/satellite.png: tools/infill.mjs puts no house where something grows.
# With `west` the same picture goes into data/raw/west/ (tools/west.mjs), with `dytika` one that begins at x = -12000 into data/raw/dytika/ (tools/dytika.mjs), with `attica` one from x = -16500, z = -19500 into data/raw/attica/.
#   pip install numpy pillow rasterio && python tools/fetch-ground.py [west|dytika|attica]       half a minute, and it needs no key
# ESA WorldCover 2021 (CC BY 4.0, https://esa-worldcover.org), as in fetch-hills.py. The page names it under the map.
# A grey picture, 10 m to a pixel, the first one at x = -9500, z = -7000: 10 trees, 20 scrub, 30 grass, 40 fields, 50 built or paved, 60 bare, 80 water, 90 wet ground.
import math, sys
from pathlib import Path
import numpy as np
import rasterio
from PIL import Image

PART = next((p for p in ('west', 'dytika', 'attica') if p in sys.argv), 'south')
X0, Z0, W, H, STEP = (-16500, -19500, 3700, 3900, 10) if PART == 'attica' else (-12000 if PART == 'dytika' else -9500, -7000, 1500, 2450, 10)
LAT0, LON0 = 37.9755, 23.7348  # the same place and scale as in geo.mjs
phi = math.radians(LAT0)
M_LAT = 111132.92 - 559.82 * math.cos(2 * phi) + 1.175 * math.cos(4 * phi)
M_LON = 111412.84 * math.cos(phi) - 93.5 * math.cos(3 * phi)
lon, lat = (X0 + (np.arange(W) + .5) * STEP) / M_LON + LON0, -(Z0 + (np.arange(H) + .5) * STEP) / M_LAT + LAT0

with rasterio.open('/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N36E021_Map.tif') as f:
    t = f.transform
    i, j = ((lon - t.c) / t.a).astype(int), ((lat - t.f) / t.e).astype(int)
    a = f.read(1, window=((j.min(), j.max() + 1), (i.min(), i.max() + 1)))
Image.fromarray(a[np.ix_(j - j.min(), i - i.min())]).save(Path(__file__).parent.parent / f'data/raw/{PART}/satellite.png')
