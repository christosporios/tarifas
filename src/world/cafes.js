// The doors of the cafés in a piece of the map: out of one of them somebody brings a new freddo to a driver who stops there (street/coffee.js). Nothing is built for them.
import { KAFE, ROOM } from './rooms.js';

const BAR = /ΜΠΑΡ|ΚΟΚΤΕΗΛ|ΠΑΜΠ|ΡΑΚΑΔ|(^|[^A-ZΑ-Ω])BAR([^A-ZΑ-Ω]|$)|COCKTAIL|(^|[^A-Z])PUB([^A-Z]|$)|WINE|BEER/; // the same room has bars, and they make no coffee
const SAID = [ROOM.cafe, ROOM.taverna, ROOM.bakery]; // where the word on the sign means what it says: a καφενείο has the room of a taverna
const IN = 0.6; // metres from the end of its front, for the tables stand before the middle of each bay
const bare = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

/** Whether a shop has coffee: every one whose sign says so, and whatever else looks like a café through its window. Such a shop is never shut: from a cab nobody could tell why. */
export function pours(s) {
  const name = bare(s.name ?? s.word ?? '');
  return (SAID.includes(s.room) && KAFE.test(name)) || (s.room === ROOM.cafe && !BAR.test(name));
}
/** shops: as `fronts` in chunk.worker.js finds them. [x, z, which way the wall looks in x and z], one after another. */
export const cafes = (shops) => shops.filter(pours).map((s) => [...s.at(s.dice(43) < 0.5 ? s.u0 + IN : s.u1 - IN, 0), ...s.n]);
