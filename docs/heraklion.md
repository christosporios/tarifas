# Heraklion

Heraklion is the third city of the game, built from OpenStreetMap and free satellite data without modelling a building by hand.
It is a draft and stays hidden until an admin opens it: its talk pack is marked `draft: true`, so no voice recordings have been made for it yet, and its streets are a first cut that can still change. The map is built, the city can be driven, and the pages and tests are in place.

## What is there

- `src/cities/heraklion/`: `city.js` (where it lies, the sheet, cab colours and plates, `air` and `heard` names, five quarter rings), `roads.js` (start on Νεάρχου at the Venetian harbour, 19 shift spawns, 6 weekly markets, 11 night police checks, empty `lines` and marches, `dark` light groups), `doors.js` and `talk.js` (draft talk pack, text only: 20 passengers, 34 talks, 5 tourist talks, 12 Greek + 5 English openers with `go` advice, 70 Cretan `dialect` forms of shared lines for locals, 10 `swap` lines, 133 places, enriched `prompt`, remarks, souvlaki snack, last-rank answer, four dealers and 13 radio stations; `draft: true`, no `said.json` and no recordings yet), `solo.test.js` (draft-city own openers, own-talk preference and Cretan wording along solo rides), `closed.js`, `quarters.js`, `life.js` (cafés, hawkers, pigeons, dogs, harbour visitors and Christmas decorations), `look.js` (18 urban bus fronts, 9 church bells, daily `airs`, localised shop and market lines), `march.js` and `metro.js` (empty shapes for shared code), `ground.js`, `enter*.js`, `game.js`, `map.js`, `worker.js`, tracked `poles.bin` (made by `tools/poles.mjs`), `dark.js` (made by `tools/relight.mjs`), and generated `coast.js`, `avenues-map.js`, `greens-map.js` and `hills/`.
- `tools/cities/heraklion.mjs`: what the map tools know of the city: 80 famous places (with verified `about` coordinates and an `entrance` for FORTH), 10 paved squares the map does not outline, 17 sign destinations and 24 avenue rules for direction boards, 4 street-name fixes, 5 quarter rings, tuned grove tree mix, yacht berths in the Venetian harbour, `steady: true`, `rows: true` (mapped tree rows are planted), `calm: { sigma: 8, reach: 100, fade: 80, cap: 8 }` (opt-in road-height smoothing, see `tools/gentle.mjs`), `passable: true` (houses give way where a street is too narrow for a cab), and the `shopPois` hook.
- `tools/heraklion-osm.mjs`: downloads the raw OpenStreetMap data for the Heraklion sheet into `data/raw/heraklion/` (not tracked).
- `tools/cities/heraklion-shops.mjs` and `tools/cities/heraklion-shops-data.mjs`: the checked shop and business list used for the boards on shop fronts, and the trade-to-kind mapping. The data are in two provenance tiers:
  - 953 OpenStreetMap businesses (each with its `osm` element and `https://www.openstreetmap.org/<type>/<id>` source URL), ODbL 1.0, (c) OpenStreetMap contributors;
  - 184 additional web-verified local businesses missing from OpenStreetMap, each with the source URL that was checked and `accessed: 2026-12-26` (27 hosts in all, including official business sites, xo.gr, vrisko.gr, farmakeia.gr, citymaps.gr, tsakbam.eu, kidmap.gr and kathimerini.gr).
  Entries keep only what the map uses: `name`, `cat`, `kind`, `street`, `no`, `area`, `lat`, `lon`, `status`, `osm`, `source`, `accessed`. The live OpenStreetMap layer (`shops.json`) and the curated list are merged by `shopPois()`: 1,126 POIs enter the map, 946 live OSM elements are matched or overridden by curated entries and 180 are added from the list; the built map carries 958 boards with 887 distinct names across 199 chunks, with new room kinds 6..15 for bakery, grocery, clothes, books, hair, tools, flowers, small shops, butcher and produce. If the unverified-by-hand web tier is not wanted, dropping the web-tier commit and rebuilding the map with the OSM-only list leaves a working map with 818 boards (758 names, 178 chunks); the tests for that tier use correspondingly lower thresholds.
- Tracked map: `public/heraklion/map/` (2,090 chunks, 35,051 buildings, 2,202 street names, 17,587 edges, 1,860 addresses, 74 landmarks, 80 famous places, 55 churches, 185 boats, 958 shop boards, 172 direction boards), `src/cities/heraklion/poles.bin` (made by `tools/poles.mjs`), `src/cities/heraklion/dark.js` (made by `tools/relight.mjs`) and `public/icons/heraklion.svg` (made by `tools/small-map.mjs`). `public/heraklion/pieces/` is generated and ignored.

## How it is made

The map tools are the shared ones in `tools/`; Heraklion is selected with `CITY_ID=heraklion` (Athens remains the default). General additions made for it:

- `tools/coast.mjs` and `tools/build-map.mjs`: `CITY.seaSide = 'north'` closes the sea north of the coast; ruins, fortress/castle/public/campus/stadium buildings, `place=square` plazas, `PLACE.squares`, stadium/sports-centre park kinds 10 and 11, airport runways/taxiways/aprons and parking tarmac; Venetian walls and castle ramparts as fences; `PLACE.shopPois` for map businesses; chunk jobs that hold only pavement, parks, fields, airport, fences or trees.
- `tools/chunk-worker.mjs`, `src/world/rooms.js`, `src/world/chunk.worker.js`: airport and tarmac surfaces; pedestrian streets and squares give fronts to the houses along them; shop boards are chosen by rank, capped at 150 per chunk, hung on eligible fronts of the house that contains the shop (with a 22 m fallback), and painted by trade; benches, planters and litter bins in paved squares; kinds 6..15 map to rooms.
- `tools/gentle.mjs` and `tools/build-map.mjs`: opt-in `PLACE.calm` runs `calm` before `gentle`. It eases the ground near streets toward a land-only Gaussian of the heights (`sigma` cells), fades out from `near` to `reach` metres from a street, caps each shift at `cap` metres with a smooth `tanh`, never moves water cells and fades in from the coast over `fade` metres. Only Heraklion sets it; Athens and Thessaloniki are unchanged. The rebuilt map moved 143,845 height cells (greatest shift 8.7 m, cap 8 m), kept sea cells untouched, and kept 2,090 chunks, 35,051 buildings, 958 shop boards and 172 direction boards.
- `tools/unmapped.mjs`, `tools/fetch-houses.py`, `tools/fetch-hills.py`, `tools/planet/heights.py`, `tools/small-map.mjs`: the outer-house fill accepts sparse groups (2+ missing houses in 50 m with at least half missing, any drivable street within 45 m), `fetch-houses.py heraklion` fetches Overture/Microsoft footprints for the sheet, `fetch-hills.py` has a Heraklion entry (30 km, N33E024 WorldCover), `heights.py` reads UTF-8 JSON and falls back from a 5 m to a 0.5 m dense threshold when fewer than 500 built-up pixels qualify (Heraklion's low houses), safe when no dense quarter exists, and `small-map.mjs` has Heraklion coast edges.
- `src/game/fares.js` and `src/game/pieces.js`: draft cities without recordings may ask for map landmarks and addresses (`TALK.draft`, map addresses when no doors index exists), spread destination choices in sparse outer areas, and avoid repeating the same couple of nearby places.
- `src/game/chat.js` and `src/game/talk.js`: `nextTalk` prefers a city's own talks over shared ones (`OWN = 0.8`) before applying the special-over-small-talk rule; in a draft city without a voice pack, `Talk.bring()` picks the city's own openers and reads them on the subtitle instead of requiring a shared recording. Both are general and leave Athens and Thessaloniki unchanged.
- `src/cities/signs.js`, `src/cities/all.js`, `src/cities/load.js`, `app/(game)/heraklion/page.tsx`, `next.config.ts`, `deploy/caddy/Caddyfile`, `deploy/Dockerfile`: Heraklion is appended after Thessaloniki; `FIRST` stays `'athens'`; the page is hidden (`noindex` and redirect to the first city) until opened; map and pieces are deployed and packed like Thessaloniki's. No city server is started for Heraklion yet.

## Rebuild

From the repository root, with Node 24 and a Python environment with `numpy`, `scipy`, `pillow`, `rasterio`, `pyarrow`:

```sh
# raw data (not tracked): OSM, outer houses, ground and hills
export CITY_ID=heraklion
node tools/heraklion-osm.mjs
python tools/fetch-houses.py heraklion
python tools/planet/heights.py data/raw/heraklion 35.339 25.133 -6000 -1750 48 48
python tools/fetch-hills.py

# map (wipes and rewrites public/heraklion/map) and overlays
node tools/build-map.mjs
node tools/small-map.mjs
node tools/hills.mjs
node tools/greens.mjs
node tools/poles.mjs        # writes src/cities/heraklion/poles.bin (tracked)
node tools/avenues.mjs
node tools/swaps.mjs        # no manual green swaps here; safe to rerun
node tools/relight.mjs      # writes src/cities/heraklion/dark.js (tracked)

# pieces for the page (not tracked)
node tools/pieces.mjs
```

`build-map.mjs` needs the files fetched in the first step; `hills.mjs`, `greens.mjs` and `small-map.mjs` need `data/raw/heraklion/cover.png` and `hills.f32` from `fetch-hills.py`. If the floor letters printed by `heights.py` change, paste them into `FLOORS` in `tools/cities/heraklion.mjs`. `public/heraklion/map`, `src/cities/heraklion/poles.bin`, `src/cities/heraklion/dark.js` and the generated files under `src/cities/heraklion/` are tracked; rerun the overlays and `node tools/pieces.mjs` after a rebuild.

## Honest limits

- No recorded voices yet: `talk.js` is still a draft (`draft: true`) and carries text only. Its 70 Cretan `dialect` forms, richer talks, openers and remarks are read on subtitles; there is no `said.json`, no recorded voice pack and no generated clips for Heraklion in this change. Driving, passengers, destinations, fares and receipts work, and the tests check the Greek ask forms, destinations and Cretan wording on ordinary solo rides. Upstream's three rare passengers do not appear in Heraklion while it is a draft: their voices and destination lines are recordings the city does not have yet, so there are no Heraklion destinations for them, and `src/game/rare.test.js` skips draft cities without a voice pack.
- No hand-modelled landmarks: Knossos, the Venetian walls and harbour, churches and museums are real OSM footprints drawn by the general styles; the 5 quarter rings give the harbour, old town, Nea Alikarnassos, Ammoudara/Gazi and Knossos their own paint, awnings, dishes and palms from existing looks.
- No marches, no metro, no tram, and no bus route geometry: the 18 urban bus fronts are in `look.js` but `roads.js` has `lines: []`.
- No hand-checked travel directions or pass-only areas; `EXTRA` has 46 verified places for directions only, `PLACES` has 55 runtime destinations, and the map's 80 famous rows give 133 destinations at runtime (two PLACES rows replace map duplicates).
- The map is a first cut: outer-house fill and curated shops are heuristics over open data, and one quarter of the map is still countryside or sea (the sheet is 48 x 48 squares of 250 m: x -6000..6000, z -1750..10250, sea to the north). Names and data can change while it is a draft; `tools/avenues.mjs` and `tools/small-map.mjs` must be rerun when the map changes.
- Raw data are not tracked. Sources: OpenStreetMap (ODbL 1.0), Overture Maps building footprints (ODbL 1.0), ESA WorldCover 2021 (CC BY 4.0), Copernicus DEM and Terrarium/Mapzen heights (see `tools/fetch-hills.py` and `tools/heraklion-osm.mjs`).
