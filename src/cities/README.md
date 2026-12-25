# A city

Every city is a folder here and a folder of files in `public/`. Shared code never names a place: it asks `CITY` from `#here` (`src/here/page.js` says how that works), and what only one city has is `null` or `[]` in the others.

| File | What is in it | Who reads it |
| --- | --- | --- |
| `city.js` | the facts: where it lies, how large its map is, its folder in `public/` | everybody |

Rules:

- World metres: x east, z **south**, x = z = 0 in the middle of the city. Squares of 250 m. Streets, junctions and names are numbered from 0 in each city.
- These files are data. They import nothing that is shared with other cities: shared code is loaded after them and reads them at once.
- Whoever loads one city downloads nothing of another.
- The web (`app/`, `lib/`) serves all cities at once. It is told which one, and `#here` throws there.

Tools, tests and the city server take the city from `CITY_ID`, and without it from Athens: `CITY_ID=thessaloniki node tools/pieces.mjs`.
