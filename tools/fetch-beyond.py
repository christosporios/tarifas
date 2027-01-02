# Downloads the outlines of the houses round the map, up to 1.1 km beyond its edge, into data/raw/beyond.json for tools/beyond.mjs, and in Athens of those just inside the edge of the centre into
# data/raw/rim.json for tools/rim.mjs: the map was made without them. What is of another city than Athens lies in data/raw/<city>/. From Overture Maps (ODbL, like OpenStreetMap; some of them Microsoft found).
#   pip install pyarrow && [CITY_ID=thessaloniki] python tools/fetch-beyond.py        a minute
import json, math, os, struct
from pathlib import Path
from overture import rows

CITY = os.environ.get('CITY_ID') or 'athens'
# the same place and scale as in geo.mjs, and the sheets of the map: west, north, east, south in metres
LAT0, LON0, SHEETS = dict(
    athens=(37.9755, 23.7348, ((-4500, -6750, 5250, 3250), (-11500, 750, 5250, 14250))),
    thessaloniki=(40.6325, 22.9407, ((-5250, -6750, 8500, 13750),)),
    patra=(38.24625, 21.73508, ((-3250, -10250, 6250, 5000),)),
    larissa=(39.6385, 22.4165, ((-4000, -4500, 3500, 5000),)),
    volos=(39.3606, 22.9494, ((-4000, -5000, 6500, 5250),)),
)[CITY]
CORNER = dict(athens=(-5750, -1750, -4500, 750)).get(CITY) # what was added to the centre later (tools/west.mjs): it came with its houses
FIRST = (-1, -2, -2, -3, -3, -4, -4, -5, -5, -5) # but not all of it is drawn: ROWS in tools/west.mjs
WEST = dict(athens=(-10500, -6750, -4500, 750)).get(CITY) # and the western suburbs (tools/dytika.mjs), of which not all is drawn either: what has no piece
PARTS = [(i * 250 - 4500, j * 250 - 6750, (i + n) * 250 - 4500, (j + m) * 250 - 6750) for i, j, n, m in dict(athens=((-8, -49, 35, 49), (27, -49, 45, 49), (39, 0, 44, 30), (59, 30, 39, 32), (24, 84, 30, 18), (-45, 28, 17, 8))).get(CITY, ())] # and what lies round all that, as `attica` in its city.js
ROUND = {int(j): {i for k in range(0, len(r), 3) for i in range(r[k], r[k + 1] + 1)} for j, r in json.loads((Path(__file__).parent / 'attica.json').read_text()).items()} if PARTS else {} # the pieces there, by row
PIECES = Path(__file__).parent.parent / 'public'
def bare(x, z): return bool(WEST) and WEST[0] <= x < WEST[2] and WEST[1] <= z < WEST[3] and not any((PIECES / of / 'c' / f'{int((x + 4500) // 250)}_{int((z + 6750) // 250)}.bin').exists() for of in ('map', 'dytika'))
def apart(x, z): return any(w <= x < e and n <= z < s for w, n, e, s in PARTS) and int((x + 4500) // 250) not in ROUND.get(int((z + 6750) // 250), ())
def blank(x, z): return bare(x, z) or apart(x, z) or bool(CORNER) and CORNER[0] <= x < CORNER[2] and CORNER[1] <= z < CORNER[3] and (x + 4500) // 250 < FIRST[int((z - CORNER[1]) // 250)]
phi = math.radians(LAT0)
M_LAT = 111132.92 - 559.82 * math.cos(2 * phi) + 1.175 * math.cos(4 * phi)
M_LON = 111412.84 * math.cos(phi) - 93.5 * math.cos(3 * phi)
RING = 1100
RIM = 260 # how far inside the centre's western, northern and eastern edges some are missing
OUT = Path(__file__).parent.parent / 'data/raw' / ('' if CITY == 'athens' else CITY)

def outlines(wkb):
    """The outer ring of each polygon in it, in metres: x and z in turn."""
    at, order, out = 0, '<', []
    def number(form): nonlocal at; v = struct.unpack_from(order + form, wkb, at); at += struct.calcsize(form); return v
    def shape():
        nonlocal at, order
        order = '<' if wkb[at] else '>'; at += 1
        kind = number('I')[0]
        if kind == 6:
            for _ in range(number('I')[0]): shape()
        elif kind == 3:
            for ring in range(number('I')[0]):
                p = number(f'{2 * number("I")[0]}d')
                if not ring: out.append([round(v, 1) for x, y in zip(p[:-2:2], p[1:-2:2]) for v in ((x - LON0) * M_LON, (LAT0 - y) * M_LAT)])
    shape()
    return out

def middle(ring): return sum(ring[::2]) / len(ring[::2]), sum(ring[1::2]) / len(ring[1::2])
def beyond(ring):
    """Outside the map, but not far."""
    x, z = middle(ring)
    return blank(x, z) or 0 < min(math.hypot(max(w - x, 0, x - e), max(n - z, 0, z - s)) for w, n, e, s in (*SHEETS, *([CORNER] if CORNER else []), *([WEST] if WEST else []), *PARTS)) < RING
def inside(ring):
    """In the centre, at its edge."""
    (x, z), (w, n, e, s) = middle(ring), SHEETS[0]
    west = 1e9 if (CORNER and CORNER[1] <= z <= CORNER[3]) or (WEST and WEST[1] <= z <= WEST[3]) else x - w # there it goes on
    return min(x - w, e - x, z - n) >= 0 and z <= s and min(west, e - x, z - n) < RIM

(cw, cn, ce, cs), (sw, sn, se, ss) = SHEETS[0], SHEETS[-1]
if len(SHEETS) > 1: strips = [(cw - RING, cn - RING, ce + RING, cn), (min(cw, CORNER[0]) - RING, cn, cw, sn), (WEST[0] - RING, WEST[1] - RING, cw, WEST[3]), (sw - RING, sn - RING, cw, sn), (ce, cn, ce + RING, ss + RING), (sw - RING, sn, sw, ss + RING), (sw, ss, se, ss + RING)]
else: strips = [(cw - RING, cn - RING, ce + RING, cn), (cw - RING, cn, cw, cs + RING), (ce, cn, ce + RING, cs + RING), (cw, cs, ce, cs + RING)]
def gather(strips, wanted, name):
    found = {}
    for w, n, e, s in strips:
        for r in rows('buildings', 'building', (LON0 + w / M_LON, LAT0 - s / M_LAT, LON0 + e / M_LON, LAT0 - n / M_LAT), ['id', 'geometry', 'height', 'num_floors']):
            for k, ring in enumerate(outlines(r['geometry'])):
                if wanted(ring): found[f'{r["id"]}/{k}'] = [r['height'] or 0, r['num_floors'] or 0, ring]
        print(len(found), 'houses', flush=True)
    (OUT / name).write_text(json.dumps([found[k] for k in sorted(found)], separators=(',', ':')))
OUT.mkdir(parents=True, exist_ok=True)
if CITY == 'athens': gather([(cw, cn, ce, cn + RIM), (cw, cn, cw + RIM, cs), (ce - RIM, cn, ce, cs)], inside, 'rim.json')
if PARTS: # all round, in strips of five kilometres
    w, n, e, s = min(p[0] for p in PARTS) - RING, min(p[1] for p in PARTS) - RING, max(p[2] for p in PARTS) + RING, max(p[3] for p in PARTS) + RING
    strips = [(w, z, e, min(s, z + 5000)) for z in range(n, s, 5000)]
gather(strips, beyond, 'beyond.json')
