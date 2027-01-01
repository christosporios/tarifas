# Downloads the houses that Microsoft found on aerial pictures into data/raw/south/houses.json, for tools/unmapped.mjs: in parts of the suburbs OpenStreetMap has streets but hardly any houses.
# They come from Overture Maps (ODbL, like OpenStreetMap), which leaves out those that OpenStreetMap has as well. It reads only the few parts of the worldwide files that are about here.
# With `west` the same round the Kifisos north of there, into data/raw/west/ (tools/west.mjs), with `dytika` in the western suburbs, into data/raw/dytika/ (tools/dytika.mjs), with `attica` all round those, into data/raw/attica/ (tools/attica.mjs), with `larissa` or `volos` all of that city.
#   pip install pyarrow && python tools/fetch-houses.py [west|dytika|attica|larissa|volos]        half a minute
import http.client, io, json, re, struct, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import pyarrow.parquet as pq

RELEASE = '2026-12-16.0' # Overture keeps the last few: https://docs.overturemaps.org/release/
PART = next((p for p in ('west', 'dytika', 'attica', 'larissa', 'volos') if p in sys.argv), 'south')
WEST, SOUTH, EAST, NORTH = dict(south=(23.56, 37.84, 23.78, 37.98), west=(23.66, 37.96, 23.70, 37.997), dytika=(23.60, 37.96, 23.70, 38.041), attica=(23.54, 37.79, 23.985, 38.155), larissa=(22.3685, 39.5925, 22.4585, 39.6801), volos=(22.9025, 39.3125, 23.0255, 39.4065))[PART] # all of public/south, of tools/west.mjs, of public/dytika, of public/larissa, or of public/volos
HOST, FOLDER = 'https://overturemaps-us-west-2.s3.amazonaws.com/', f'release/{RELEASE}/theme=buildings/type=building/'
OUT = Path(__file__).parent.parent / f'data/raw/{PART}/houses.json'

def get(url, headers={}):
    for again in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=60).read()
        except (OSError, http.client.HTTPException) as e: error = e; time.sleep(1 + again) # a line that breaks off half way is no OSError
    raise error

class Remote(io.RawIOBase):
    """A file on the server, of which only what is asked for is loaded, a megabyte at least."""
    def __init__(self, key, size): self.key, self.size, self.at, self.kept = key, size, 0, []
    def readable(self): return True
    def seekable(self): return True
    def tell(self): return self.at
    def seek(self, to, whence=0): self.at = to + (0, self.at, self.size)[whence]; return self.at
    def read(self, n=-1):
        if n < 0: n = self.size - self.at
        have = next((k for k in self.kept if k[0] <= self.at and self.at + n <= k[0] + len(k[1])), None)
        if not have:
            index = max(0, self.size - (3 << 20)) # what is where stands at the end
            a, b = (index, self.size) if self.at > index else (self.at, min(self.size, self.at + max(n, 1 << 20)))
            have = a, get(HOST + self.key, {'Range': f'bytes={a}-{b - 1}'})
            self.kept = [*self.kept[-3:], have]
        self.at += n
        return have[1][self.at - n - have[0] : self.at - have[0]]

def files():
    after = ''
    while after is not None:
        page = get(f'{HOST}?list-type=2&prefix={urllib.parse.quote(FOLDER)}' + (f'&continuation-token={urllib.parse.quote(after, safe="")}' if after else '')).decode()
        yield from ((key, int(size)) for key, size in re.findall(r'<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>', page))
        after = (re.findall(r'<NextContinuationToken>([^<]+)', page) or [None])[0]

def here(file):
    """The parts of a file with houses in our area."""
    about = pq.ParquetFile(Remote(*file)).metadata
    names = [about.row_group(0).column(i).path_in_schema for i in range(about.num_columns)]
    for g in range(about.num_row_groups):
        x0, x1, y0, y1 = (about.row_group(g).column(names.index(f'bbox.{k}')).statistics for k in ('xmin', 'xmax', 'ymin', 'ymax'))
        if x0.min <= EAST and x1.max >= WEST and y0.min <= NORTH and y1.max >= SOUTH: yield file, g

def outlines(wkb):
    """The outer ring of each polygon in it, [lon, lat, …]."""
    def number(form): nonlocal at; v = struct.unpack_from(order + form, wkb, at); at += struct.calcsize(form); return v
    at, out = 0, []
    def shape():
        nonlocal at, order
        order = '<' if wkb[at] else '>'; at += 1
        kind = number('I')[0]
        if kind == 6:
            for _ in range(number('I')[0]): shape()
        elif kind == 3:
            for ring in range(number('I')[0]):
                p = number(f'{2 * number("I")[0]}d')
                if not ring: out.append([round(v, 7) for v in p[:-2]])
    order = '<'
    shape()
    return out

def houses(part):
    file, g = part
    for r in pq.ParquetFile(Remote(*file)).read_row_group(g, columns=['id', 'bbox', 'geometry', 'sources']).to_pylist():
        b = r['bbox']
        if b['xmin'] > EAST or b['xmax'] < WEST or b['ymin'] > NORTH or b['ymax'] < SOUTH or not r['sources'][0]['dataset'].startswith('Microsoft'): continue
        for n, ring in enumerate(outlines(r['geometry'])): yield [f'{r["id"]}/{n}', ring]

with ThreadPoolExecutor(24) as many:
    parts = [p for some in many.map(lambda f: list(here(f)), files()) for p in some]
    found = sorted(h for some in many.map(lambda p: list(houses(p)), parts) for h in some)
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({'release': RELEASE, 'houses': found}, separators=(',', ':')))
print(len(found), 'houses in', OUT)
