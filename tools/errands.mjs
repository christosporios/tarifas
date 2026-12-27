// The shops that passengers ask for by their corner (src/cities/<id>/errands.js), on the map: for tools/asked.ts, which says what to record of them, and tools/pieces.mjs, which sends those that are recorded to the pages.
import { asksErrand, named } from '../src/game/asks.js';
import { raised } from '../src/game/decks.js';
import { says } from './whole.mjs';

const { ERRANDS = {}, SHOPS, titled } = await says('errands.js'), KERB = 25; // metres from the door to the middle of the street
const dm = (v) => Math.round(v * 10);
/** Whether a street of the map is one of the two at the corner: people leave out first names. */
export const meets = (at, street) => at.split(' και ').some((s) => ` ${street} `.includes(` ${s} `));
/** Those that are on this map. text: what is recorded, row: as a page gets it, [name, english, x and z where the cab stops, street, x and z of the door, voice, how they ask], to tenths of a metre. */
export const errands = (nav) => Object.entries(ERRANDS).flatMap(([who, list]) => list.flatMap((e) => {
  const [shop, at, latin, x, z] = e, [to, en] = SHOPS[shop], hit = nav.nearest(x, z, KERB, (e) => e.main && meets(at, nav.names[e.name]?.[0]) && !raised(e, x, z));
  if (!hit) return [];
  const ask = asksErrand(to, at);
  return [{ text: named(ask), row: [titled(e), `${en} at ${latin}`, dm(hit.x), dm(hit.z), hit.e.i, dm(x), dm(z), who, ask] }];
}));
