# Downloads the turns that are forbidden in Athens and the southern suburbs (no left turn, no U-turn, only straight on) into data/raw/bans.json, for tools/bans.mjs. Of another city into data/raw/<city>/.
# They are those of OpenStreetMap (ODbL), as Overture Maps hands them on.
#   pip install pyarrow shapely && [CITY_ID=thessaloniki] python tools/fetch-bans.py        half a minute
import json, os
from pathlib import Path
import shapely.wkb
from overture import rows

CITY = os.environ.get('CITY_ID') or 'athens'
AREA = dict(athens=(23.605, 37.835, 23.80, 38.04), thessaloniki=(22.875, 40.505, 23.045, 40.697), patra=(21.695, 38.198, 21.810, 38.342), larissa=(22.3685, 39.5925, 22.4585, 39.6801), katerini=(22.4706, 40.2285, 22.6117, 40.3028))[CITY] # all of its map
OUT = Path(__file__).parent.parent / 'data/raw' / ('' if CITY == 'athens' else CITY) / 'bans.json'
NEAR = 0.00012 # degrees, a dozen metres: how far from the junction we look which way a street runs

roads = {r['id']: r for r in rows('transportation', 'segment', AREA, ['id', 'geometry', 'subtype', 'connectors', 'prohibited_transitions']) if r['subtype'] == 'road'}
line = lambda r: shapely.wkb.loads(r['geometry'])
at = lambda r, connector: next((c['at'] for c in r['connectors'] if c['connector_id'] == connector), None)
place = lambda l, d: [round(v, 7) for v in l.interpolate(min(max(d, 0), l.length)).coords[0]]

out = []
for r in roads.values():
    for ban in r['prohibited_transitions'] or []:
        when, steps = ban['when'] or {}, ban['sequence']
        if any(when.get(k) for k in ('during', 'using', 'recognized', 'mode', 'vehicle')): continue # only at some hours, or only for some
        last = roads.get(steps[-1]['segment_id'])
        spots = [at(r, steps[0]['connector_id']), last and at(last, steps[-1]['connector_id'])]
        if None in spots: continue
        a, b = line(r), line(last)
        come, go = (1 if h == 'forward' else -1 for h in (when['heading'], ban['final_heading']))
        # where one comes from, every junction on the way, and where one would go
        way = [place(a, spots[0] * a.length - come * NEAR), place(a, spots[0] * a.length)]
        for s in steps[1:]:
            q = roads.get(s['segment_id'])
            if q and at(q, s['connector_id']) is not None: way.append(place(line(q), at(q, s['connector_id']) * line(q).length))
        if len(way) != len(steps) + 1: continue
        out.append([*way, place(b, spots[1] * b.length + go * NEAR)])
out.sort()
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(out, separators=(',', ':')))
print(len(out), 'in', OUT)
