# The open data about London that the map does not have, cut down to what tools/build-map.mjs reads from data/raw/london. All of it may be used in a game if its source is named (src/cities/london/credits.js).
#   trees.json    every public tree with its kind and height. Greater London Authority, Public Realm Trees, November 2025 (Open Government Licence v3): https://data.london.gov.uk/dataset/london-public-realm-trees-2r45m
#   ages.json     when houses were built. Colouring London, extract of January 2026 (ODbL): https://cl-production.uksouth.cloudapp.azure.com/data-extracts.html
#   listed.json   listed buildings and their grade. Historic England, by planning.data.gov.uk (Open Government Licence v3)
#   food.json     what kind of place serves or sells food there. Food Standards Agency, food hygiene ratings (Open Government Licence v3). No names: the game makes up its own
# usage: python3 -I tools/london-data.py FOLDER_WITH_DOWNLOADS data/raw/london     (the folder: Borough_tree_list_2025Nov.csv as trees.csv, box.csv, listed-building.csv as listed.csv, FHRS<borough>en-GB.xml as fhrs<borough>.xml)
import csv, glob, json, re, sys
import xml.etree.ElementTree as ET
src, out = sys.argv[1:3]
inside = lambda la, lo: 51.4570 < la < 51.5675 and -.2430 < lo < .0045
save = lambda name, rows: (json.dump(rows, open(f'{out}/{name}.json', 'w'), separators=(',', ':')), print(name, len(rows)))

# kinds: tools/streets.mjs, as src/cities/london has them: 0 broad (lime, maple, ash, oak), 1 small and in flower in spring, 2 pine, 3 narrow evergreen, 4 birch, 5 plane, 7 a dense evergreen from the ground up
KINDS = [(5, r'plane|platanus'), (4, r'birch|betula|alder|alnus|poplar|populus|willow|salix|ginkgo'), (2, r'\bpine|pinus|cedar|cedrus|larch|spruce|picea|\bfir\b|redwood|sequoia'), (3, r'cypress|cupress|juniper|thuja'), (7, r'holly|\bilex|\byew|taxus|laurel|holm oak|evergreen|magnolia|bay\b|laurus|lusitanica|privet|ligustrum|photinia|eucalypt|olive|\bolea|buxus|arbutus|strawberry tree|pittosporum|euonymus'),
    (1, r'cherry|prunus|pear\b|pyrus|apple|malus|whitebeam|rowan|sorbus|hawthorn|crataegus|plum|almond|hazel|elder|amelanchier|cercis|lilac|privet|acacia dealbata')]
SIZE = {0: 11, 1: 6, 2: 12, 3: 7, 4: 10, 5: 16, 7: 5}
def metres(s):
    n = [float(v) for v in re.findall(r'\d+(?:\.\d+)?', s or '')]
    return sum(n[:2]) / len(n[:2]) if n and max(n[:2]) < 50 else 0
trees = []
for q in csv.DictReader(open(f'{src}/trees.csv', encoding='utf-8-sig')):
    try: la, lo = float(q['lat']), float(q['lon'])
    except ValueError: continue
    if not inside(la, lo): continue
    what = ' '.join(q[k] for k in ('gla_name', 'common_name', 'taxon_species', 'taxon_genus')).lower()
    if 'vacant' in what or 'stump' in what: continue
    kind = next((k for k, r in KINDS if re.search(r, what)), 0)
    trees.append([round(la, 6), round(lo, 6), kind, round(metres(q['height_m']) or -SIZE[kind], 1)]) # below 0: nobody measured it
save('trees', trees)
save('ages', [[float(r[0]), float(r[1]), int(float(r[2]))] for r in csv.reader(open(f'{src}/box.csv')) if r[2] and 1000 < float(r[2]) < 2030 and inside(float(r[0]), float(r[1]))])
listed = []
for q in csv.DictReader(open(f'{src}/listed.csv', encoding='utf-8')):
    m = re.match(r'POINT \((-?[\d.]+) (-?[\d.]+)\)', q['point'] or '')
    if m and not q['end-date'] and inside(float(m[2]), float(m[1])): listed.append([float(m[2]), float(m[1]), {'I': 1, 'II*': 2}.get(q['listed-building-grade'], 3), q['name'][:80]])
save('listed', listed)
TYPES = {'Restaurant/Cafe/Canteen': 'cafe', 'Pub/bar/nightclub': 'pub', 'Takeaway/sandwich shop': 'takeaway', 'Retailers - other': 'shop', 'Retailers - supermarkets/hypermarkets': 'market', 'Hotel/bed & breakfast/guest house': 'hotel'}
# the kind of kitchen, as far as a name gives it away; the name itself stays out
SORTS = [('fish', r'fish|chipp|plaice|cod\b'), ('chicken', r'chicken|fried|wing'), ('pizza', r'pizz|ital|trattoria|pasta'), ('indian', r'india|tandoor|curry|balti|spice|masala|bengal'), ('chinese', r'chin|dragon|wok|noodle|dim sum|peking|canton'), ('kebab', r'kebab|doner|grill|shawarma|turk|ocakba'), ('coffee', r'coffee|caff|espresso|café|cafe|tea'), ('baker', r'baker|bread|bagel|patisser|pret\b|sandwich'), ('butcher', r'butcher|meat|halal'), ('chemist', r'pharma|chemist|boots'), ('news', r'news|off licen|wine|convenien|food.?(&|and).?wine|mini.?m|express|local|costcutter|londis')]
food = []
for f in sorted(glob.glob(f'{src}/fhrs*.xml')):
    for e in ET.parse(f).iter('EstablishmentDetail'):
        t, g = TYPES.get(e.findtext('BusinessType')), e.find('Geocode')
        if not t or g is None or not g.findtext('Latitude'): continue
        la, lo = float(g.findtext('Latitude')), float(g.findtext('Longitude')); name = (e.findtext('BusinessName') or '').lower()
        line = e.findtext('AddressLine1') or ''
        if inside(la, lo): food.append([round(la, 6), round(lo, 6), t, next((s for s, r in SORTS if re.search(r, name)), ''), next(iter(re.findall(r'\b\d+', line + ' ' + (e.findtext('AddressLine2') or ''))), '')])
save('food', food)
