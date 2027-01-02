# A city

Every city is a folder here and a folder of files in `public/`. Shared code never names a place: it asks `CITY` from `#here` (`src/here/page.js` says how that works), and what only one city has is `null` or `[]` in the others.

| File | What is in it | Who reads it |
| --- | --- | --- |
| `city.js` | the facts: where it lies, how large its map is, its folder in `public/`, the colours of its cabs and of its first page, what drivers name on the wireless (`air`) and to passengers (`heard`) | everybody: `CITY` from `#here` |
| `roads.js` | what one needs to drive: where shifts start, closed streets, police checks, doors and sights (`ROADS` from `#here`) | pages and the city server |
| `ground.js` | what the workers lay over the pieces: rails, greens, yards, arrows, rim, building sites, parts drawn by hand (`GROUND` from `#ground`) | workers, tools |
| `look.js` | how it looks apart from its map (`LOOK` from `#look`): see below | the page |
| `quarters.js` | parts of the city with walls, shops, awnings and clothes of their own | everybody |
| `talk.js` | what passengers say and where they go, what they know of the city, the radio stations, shop names. `swap` and `dialect`: how lines that all cities share are said here. `places`: where passengers want to go, for a city whose places did not come with the first recordings. `draft: true`: nothing of it is recorded yet | page and web: `TALK` from `#talk` |
| `said.json` | the recordings of what is said here only, and their seconds. Made by `tools/said.ts`; the sounds are in `public/spoken` | the web: `lib/spoken.ts` |
| `turns.json` | the turns into its streets that come up most, Greek and English: `tools/turns.mjs`, to be run when the map is final. How a date or an abbreviation in a street name is read: `SAID_IN` in `lib/streets.ts` | the web: `lib/streets.ts` |
| `turns-made.json`, `asked.json` | the recordings of those turns, and of the landmarks and addresses that passengers ask for (which ones, and how a name is read: `ELSEWHERE` in `tools/asked.ts`), with their seconds. Made by `tools/street-voices.ts`. A landmark or an address without a recording is not asked for, and a renamed street needs a new one | the web, `tools/pieces.mjs` |
| `errands.js` | shops that experienced drivers are sent to by their corner alone, «Στο φαρμακείο, Κυψέλης και Σκύρου», each with the voice that says it. May be left out | `tools/errands.mjs`, for `tools/asked.ts` and `tools/pieces.mjs` |
| `coast.js` | the outline for the small maps, made by `tools/small-map.mjs` | the page |
| `stands-map.js` | the taxi ranks: how busy, and a place at the kerb for each cab, made by `tools/stands.mjs` from the real ones in `tools/cities/<id>-stands.mjs` | `ROADS.stands` for pages and the city server, `GROUND.stands` for the workers |
| `enter*.js`, `game.js`, `map.js`, `worker.js` | the ways in: copy them | the bundler |

Every key is explained where Athens has it. Those that are easily forgotten for a new city, because Athens' own words would show there instead:

- `LOOK.heavy`: bus lines, coaches and what is on lorries. `LOOK.town`: who gave the driver the card on the dashboard. `LOOK.march` (`march.js`): banners, placards, flags and the giant things of its marches, one set for each of the `CAUSES` in `closed.js` (at most six), and the tapes with the slogans; without a tape only the drum and the crowd are heard. `LOOK.says`: banners at the back of a march and prices on the market stalls. `LOOK.slogans`: on walls.
- `ROADS.abreast`: how many lanes each way traffic may use at most on an avenue with two directions (2 where it is left out).
- `ROADS.beyond`: streets where people do not walk by the kerb because a bicycle path or a railing runs there, and how far from it they do (`beyond` in `src/game/nav.js`).
- `CITY.guests`: the share of those at the kerb who are rare passengers (`src/game/rare.js`), where it is not the usual one in ten. Those of advertisers do not go by it.
- `CITY.pedlars`: false where nobody comes to the window at a red light with a tray or a sponge (London). What they sell is then to be had in the other cities only.
- `CITY.cab.notice`: its cabs have the blue notice of the Greek tax authority about receipts and cards on the rear right window (`src/actors/notice.js`).
- `CITY.cab.dark`: one cab in so many is a dark grey and the others silver, each in a colour in which that car was sold (Larissa, `src/actors/cab-paint.js`). Without it all have `cab.paint`.
- `CITY.river`: true, with `sea: false`, for a city at a river (Larissa). Its water comes from the map of the river (`tools/river.mjs`), and all heights are measured from it; quays, boats and waves are left out.
- `LOOK.metro`: null for a city without one. Else colours, sign, map and ends of its metro. May be left out: `behind` (round the ring), `board` (back and letters of a name), `sign` and `roof` (functions that build a tall sign of its own and a roof over every stairs, see `thessaloniki/station.js`; `iron`, the colour of iron railings; `sign: false` for none, where the city puts up signs in another way), `posts` (where those signs stand: `tools/metro-posts.mjs`).
- `LOOK.life`: squares with cafés, sellers, pigeons, dogs, and all of Christmas. `terraces` (tables along a wall) and `shore` (who fishes or sits at the water) may be left out: `src/street/shore.js`.
- `LOOK.climber` and `LOOK.degrees`: what grows up old houses, and the temperature on the dashboard by month.
- `LOOK.windows`: true where a landmark has the wall kind SHOP, a shop window that one looks into.
- `LOOK.airs`: how thick the haze is on the days of the city, one factor per day in turn (Olympus is there on some days only). Without it every day is alike.
- `LOOK.clouds`: the share of the clear sky that is clouded over all the same, 0 to 1. Only to be seen: when it rains is the same in all cities. Without it none.
- `LOOK.film`: a line of GLSL at the end of the grade (`GRADED` in `src/view.js`), with the colour `c` and its brightness `m`. Without it the picture is that of Athens.
- `LOOK.grain`: how many times as much film grain as in the other cities. Only on the levels of graphics that have any (`fine`).
- `LOOK.tints`: the colours of the houses far away, as many as `TINTS` in `src/world/city.js`. `LOOK.adverts`: the words of the faded adverts on side walls, for a city that does not read Greek. `LOOK.planes`: its big street trees are planes.
- `GROUND.stone`: (x, z) → true where whatever is left between the houses is paved, and not earth.
- `walls` in a quarter of `quarters.js`: how many out of ten bare side walls have a painting. Every quarter needs its `paint`; without it no piece of the map that touches it loads.
- `LOOK.bent` and `LOOK.metal`: lamps and traffic lights on bent pipes, and the colour of their metal (Thessaloniki: bare zinc). `LOOK.privet`: the ninth kind of tree is a privet.
- `LOOK.afloat`: what moves or stands in this city only and is fetched once the city stands (London, `london/afloat.js`): the boats, Tower Bridge, the people in the parks, Hammersmith (`hammersmith.js`) and Trellick Tower (`trellick.js`), each made when somebody comes near. May be left out.
- `LOOK.flag`: a flag that hangs in the cab. `LOOK.cycle`: how a cyclist looks. May be left out.
- `GROUND.plate`: (canvas, w, h, name, x, z) → draws a street's name at its corner, for a city whose parts have signs of their own (London, `nameplate.js`).
- `GROUND.zinc`: (x, z, on a bridge) → true where the street lamps are grey and not black. `GROUND.sites`: what changes or adds to a piece of the map before it is made, each with `tend` and, if it needs it, `build`: the railings, limits, cameras and boards of London's motorways (`trunks.js`, made by `tools/london-trunks.mjs`), or the Greek shops of Bayswater (`greek.js`).
- `ROADS.swift`: (name, street) → true where nobody may cycle because the road is like a motorway.
- `GROUND.trees`: how many of the map's mulberries are bitter oranges, and how many privets. Left out: two of three are bitter oranges, as in Athens.
- `GROUND.quarters` and `GROUND.says`: adverts that name a part of Athens, and the second lines on shop signs.
- `GROUND.trades`: shops that are common in this city only, such as the bougatsa of Thessaloniki, in the words of `TRADES` in `src/world/signs.js`. `GROUND.local`: the same for a quarter, by its look, where the shops that go with that look are wrong: Larissa is not at the sea.
- `GROUND.streets`: which lines, slabs, railings and posts a street really has, by photographs (`tools/lines.mjs`, `src/world/streets.js`, `src/world/edges.js`). May be left out.
- `ROADS.lanes`, `plans`, `greens`, `walks` with `GROUND.posts`: which way the lanes before the lights really lead, and junctions with a green for those who turn left (`tools/lanes.mjs`, `src/game/turns.js`). A street with a lane that only turns left into those who come towards it is left out until `PLACE.turns` gives its junction such a green. May be left out: then the game works out who turns off from which lane.
- `GROUND.stop`: the pole, the plate and the roof of its bus stops, if they are not like those of Athens (Thessaloniki: `halts.js`, `src/world/stops.js`).
- `GROUND.works.WORDS`: what is printed on the hoardings of building sites.
- `GROUND.folk` with `LOOK.folk`: a kind of old house that only this city has, its shape and the pictures of its walls (Thessaloniki: `upper.js`, `upper-look.js`).
- `LOOK.posters`: other pictures in place of some of the game's own adverts in the shelters, by their name in `src/world/posters.js` (Thessaloniki: `posters.js`, for the three that are about Athens).
- `LOOK.setts`: which streets are laid with stones and not with asphalt, and how those look (Thessaloniki: `setts.js`).
- `GROUND.sites[].rooms`: a real shop drawn by hand in a wall of the map, open to the street (`src/world/inside.js`, example `thessaloniki/yannis.js`).
- `GROUND.sites[].arcades`: shops at the back of the arcades of landmarks (`src/world/arcades.js`, example `thessaloniki/centre.js`).
- `ROADS.haunts`: places that passengers ask for more often than others: `[name, from hour, to hour, one ride in how many]`.
- `LOOK.lean`: how the slope turns the view where a shift begins; `LOOK.kerb`, which may be left out: how many metres to the right of the driver people walk there, if a bicycle path comes first. The start page needs it for the post of its road signs, and four pictures of that view next to its page, with where the post is seen in them (`app/(game)/still.tsx`).
- `CITY.late`: whether late.js knows its nights.
- `CITY.left`: they drive on the left (London; Cyprus would). The map is laid out as in a mirror, x = metres **west**, and what a person sees, hears, says and does is turned round once more: `src/side.js` says where, and `src/turned.js` draws all writing for it. Whoever adds a left or a right, a dial or a picture with words asks there.
- `CITY.miles`: signs and dials are in miles. The game counts in km/h everywhere.
- `CITY.plain`: the map has one name for a street, not a Greek and a Latin one.
- `CITY.cab.shape`: every cab is this car of `src/actors/makes.js` (`only`), and a few ordinary cars too. `CITY.plates.british`: number plates.
- `GROUND.abroad`: not in Greece. No pergolas, bitter oranges or yellow guiding strips, and none of the shops and words that all Greek cities share. `GROUND.plate`: draws the name of a street at its corner.
- `GROUND.folk` may also say how high its parapet is (`PARAPET`) and what its ground floors sell (`bay`), and `PLACE.storeys` in `terrace.js` how many floors a row has.
- `LOOK.heavy.double`: red buses with a second floor.
- `PLACE.park`, `PLACE.bays` (`tools/cities/london-bays.mjs`): cars stand only in painted bays, on the sides that OpenStreetMap says. Without them they line the wide streets, as in Greece.
- `LOOK.numbers`: what the numbers of the houses look like. `LOOK.clean`: hardly anything sprayed on walls. `CITY.police`: the word on police cars, which then have a chequered band.
- `TALK.english`: how many of a hundred speak English though they are no visitors, and with which voices. `TALK.greets`: nobody there knows the open palm, so they wave back and say one of these (`src/street/greets.js`).

Made by tools and never by hand: `*-map.js`, `bans.js`, `beyond.*`, `coast.js`, `dividers.js`, `narrow.js`, `hills/`.

What the tools that build the map know of a city is in `tools/cities/<id>.mjs` (`PLACE`). After `tools/build-map.mjs` they run in this order: poles, aside, dividers, halfup, boards (real direction signs, where `tools/cities/<id>-boards.mjs` has some: Athens), avenues, lines (only with `ground` or `avenues` in its `PLACE`), bans, greens, yards, beyond, swaps, relight, lanes (the real lanes before the lights, and lights with a direction of their own; after it avenues and lines once more), pieces, small-map, stands (it needs to know where the cars are parked). For Thessaloniki then metro-posts, egnatia and corners (railings, low walls and stone cubes at the large junctions: `thessaloniki/corners-plan.js`), and airport (the boards over its roads: `tools/cities/thessaloniki-airport.mjs`, drawn by `src/world/gantry.js` like those of Athens' delta), and `tools/cities/thessaloniki-more.mjs` (famous buildings that came after the map was made, as `tools/more.mjs` has them for Athens; whatever new map gives a house another number needs that number there too).

Fields of `PLACE` for a large city at a wide river (London): `river` (`of`: which water of the map is the river), `parts` (landmarks that mappers have built in 3D are taken as well as the city's own recipes), `highest` (the highest house in metres; otherwise 130), `gone` (what is no house, by its tags and its id), `raised` (`names`, `high`, `grade`: roads on stilts that stay up between their bridges), `beneath` (houses that stand under such a road, and are kept below it), `gravel` (rings of sand and gravel, such as a parade ground) `paved` ((x, z) → true where what nobody has mapped is not taken for a meadow), `slabs` (islands in the road are paved, but for the gardens of the map) and `strolled` (shopping streets without cars).

Fields of `PLACE` that a city may leave out: `board` (what a shop is called on its sign, by its name and kind on the map: most pharmacies there carry the names of people), `turns` (junctions where whoever turns left has an arrow and a green of their own), `trees` (its `slim`: what stands where a crown has no room), `treeless`, `evergreen` (streets lined with privets), `leafy` (a tree every few metres), `rows` (rows of trees that somebody has mapped as a line), `central` (avenues that go to the middle of their gap, as the small streets do), `lined` (avenues with cars along the kerb, where the map counts one lane too many), `kiosks`, `psv` and `shared` (bus lanes), `laned` (white lines between the lanes of an avenue with two directions), `ridges`, `divided`, `flats` (what is level by the sea, see `shore` in `tools/coast.mjs`), `openAir`, `tended`, `spelt` and `latin` (names put right, in Greek and in Latin letters), `steady` (a corrected name moves the trees of its own street only: every new city should have it), `newer` (streets that have changed since they were mapped), `renewed` (the same, for a map that is finished: `tools/renew.mjs`, before halfup), `poles`, `shed`, `fast` (expressways: no pavement, no people, no scooters, no addresses), `wild.lawn` (mown, not bare earth), `sunk` (buildings that are below the ground), `walled` (which parts of an outline have walls, where it has roofs over a road in it), `passable` (houses give way where a cab would not fit through: every new city should have it), `unlit` (crossings that say they have lights, and have none), `level` (where a deck stays up between two crossings, as along a terminal) and `ramps` (a piece of it that is mapped as a bridge and is the way down), `swaps` (junctions where one of two big streets needs the other green, or they stand in each other's way all day: `tools/swaps.mjs`), `spans` (a bridge over the sea with ships under it: from where to where, how high and how it bends there; Patra), `metro.latin`, `districts` and `across` (what blue boards that are older than a part of the city say as well). `athens.mjs` and `thessaloniki.mjs` say at each what it does.

`tools/fetch-city.mjs` asks Overpass for the map of a city that is not worth reading the whole planet file for, and `tools/planet/heights.py` makes its ground. **Patra** has all its landmarks in `tools/cities/patra-landmarks.mjs`, its corrected names in `patra-names.mjs`, its ranks in `patra-stands.mjs` and its petrol stations in `patra-fuel.mjs`. After the build: hills, widen, dividers, aside, poles, aside, straight, middles, rehang, kiosks-back, poles, stairs, bollards, tunnels, camber, even, tunnels (once more: even moves the ground), dry (the coast roads out of the sea), dividers, bans, yards, greens, carparks (with data/raw/patra/tile_0_0.json), beyond, swaps, relight, lanes, avenues, small-map, stands, pieces, fuel, garages, pieces.

Rules:

- World metres: x east (west where `CITY.left` is true), z **south**, x = z = 0 in the middle of the city. Squares of 250 m. Streets, junctions and names are numbered from 0 in each city.
- A city is a woman in Greek unless `him` in `SIGNS` (`signs.js`) says otherwise, as for Βόλος. So no text writes «στην» or «η» before the name of a city that may change: `where`, `real`, `into` and `the` in `signs.js` do.
- These files are data. They import nothing that is shared with other cities: shared code is loaded after them and reads them at once.
- Whoever loads one city downloads nothing of another.
- The web (`app/`, `lib/`) serves all cities at once. It is told which one, and `#here` throws there.

Tools, tests and the city server take the city from `CITY_ID`, and without it from Athens: `CITY_ID=thessaloniki node tools/pieces.mjs`.
