# A city

Every city is a folder here and a folder of files in `public/`. Shared code never names a place: it asks `CITY` from `#here` (`src/here/page.js` says how that works), and what only one city has is `null` or `[]` in the others.

| File | What is in it | Who reads it |
| --- | --- | --- |
| `city.js` | the facts: where it lies, how large its map is, its folder in `public/`, the colours of its cabs and of its first page, what drivers name on the wireless | everybody: `CITY` from `#here` |
| `roads.js` | what one needs to drive: where shifts start, doors and places, streets that close | page and city server: `ROADS` from `#here` |
| `ground.js` | what is laid over the pieces of the map: signs, arrows, squares, works | the workers that draw the pieces: `GROUND` from `#ground` |
| `look.js`, `dress.js` | what the page builds by hand: sights, night, slogans on the walls | the page: `LOOK` from `#look` |
| `talk.js` | what passengers say and where they go, what they know of the city, the radio stations, shop names. `swap` and `dialect`: how lines that all cities share are said here. `places`: where passengers want to go, for a city whose places did not come with the first recordings. `draft: true`: nothing of it is recorded yet | page and web: `TALK` from `#talk` |
| `said.json` | the recordings of what is said here only, and their seconds. Made by `tools/said.ts`; the sounds are in `public/spoken` | the web: `lib/spoken.ts` |
| `quarters.js`, `coast.js` | neighbourhoods with their own look; the outline for the small maps, made by `tools/small-map.mjs` | the files above |
| `enter*.js`, `game.js`, `map.js`, `worker.js` | the ways in. The same in every city: copy them | |

Rules:

- World metres: x east, z **south**, x = z = 0 in the middle of the city. Squares of 250 m. Streets, junctions and names are numbered from 0 in each city.
- These files are data. They import nothing that is shared with other cities: shared code is loaded after them and reads them at once.
- Whoever loads one city downloads nothing of another.
- The web (`app/`, `lib/`) serves all cities at once. It is told which one, and `#here` throws there.

Tools, tests and the city server take the city from `CITY_ID`, and without it from Athens: `CITY_ID=thessaloniki node tools/pieces.mjs`.
