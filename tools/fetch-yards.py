# Downloads the fences, walls and hedges of the centre, its schoolyards and its groves into data/raw/yards.json (of another city than Athens: data/raw/<city>/), for tools/yards.mjs.
# They are those of OpenStreetMap (ODbL), as Overture Maps hands them on.
#   pip install pyarrow shapely && [CITY_ID=thessaloniki] python tools/fetch-yards.py        ten seconds
import json, os, re
from pathlib import Path
import shapely.wkb
from overture import rows

CITY = os.environ.get('CITY_ID') or 'athens'
AREA = dict(athens=(23.683, 37.945, 23.796, 38.037), thessaloniki=(22.878, 40.508, 23.042, 40.694), patra=(21.697, 38.200, 21.808, 38.340), larissa=(22.3685, 39.5925, 22.4585, 39.6801), katerini=(22.4706, 40.2285, 22.6117, 40.3028))[CITY] # all of public/map
OUT = Path(__file__).parent.parent / 'data/raw' / ('' if CITY == 'athens' else CITY) / 'yards.json'
COLUMNS = ['id', 'geometry', 'subtype', 'class', 'names', 'source_tags']

def lines(g):
    """Every line in it, and the outer ring of every area."""
    if g.geom_type == 'LineString': return [[[round(v, 7) for v in p[:2]] for p in g.coords]]
    if g.geom_type == 'Polygon': return lines(g.exterior)
    if g.geom_type == 'LinearRing': return [[[round(v, 7) for v in p[:2]] for p in g.coords]]
    return [l for h in getattr(g, 'geoms', []) for l in lines(h)]

out = {'barriers': [], 'gates': [], 'schools': [], 'groves': []}
for r in rows('base', 'infrastructure', AREA, COLUMNS):
    if r['subtype'] != 'barrier': continue
    g, tags = shapely.wkb.loads(r['geometry']), dict(r['source_tags'] or [])
    if r['class'] in ('gate', 'lift_gate', 'swing_gate'): out['gates'].append([round(v, 7) for v in g.centroid.coords[0]])
    elif r['class'] in ('wall', 'fence', 'hedge', 'retaining_wall'):
        for l in lines(g): out['barriers'].append({'id': r['id'], 'kind': r['class'], 'type': tags.get('fence_type'), 'height': tags.get('height'), 'line': l})
for r in rows('base', 'land_use', AREA, COLUMNS):
    g, tags, name = shapely.wkb.loads(r['geometry']), dict(r['source_tags'] or []), (r['names'] or {}).get('primary') or ''
    if r['class'] in ('school', 'kindergarten'):
        for l in lines(g): out['schools'].append({'id': r['id'], 'small': r['class'] == 'kindergarten', 'name': name, 'line': l})
    elif r['class'] == 'park' and (re.search('[ΆΑ]λσος|Λόφος|[Ππ]ευκών', name) or tags.get('leaf_type') == 'needleleaved'):
        for l in lines(g): out['groves'].append({'id': r['id'], 'name': name, 'fence': tags.get('barrier'), 'line': l})
for k in ('barriers', 'schools', 'groves'): out[k].sort(key=lambda v: (v['id'], v['line']))
out['gates'].sort()
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print({k: len(v) for k, v in out.items()}, 'in', OUT)
