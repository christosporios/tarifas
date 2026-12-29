// On which server of this city we drive. Athens has two with the same streets, each with drivers, a queue and a wireless of its own, and this page is good for both (`like` in ../cities/signs.js).
// The web says which one (lib/rooms.ts): the one with room, or where a friend drives. It stays the same one for as long as we may still have a cab or a place in the queue there.
import { CITY } from '#here';
import { isCity, mapOf } from '../cities/signs.js';

const STORE = 'tarifas-room', FOR = 600_000; // milliseconds: as long as a place or the cab of somebody with a pass is kept (T in server/city.ts)
let now = null, asked = false;
const fits = (id) => isCity(id) && mapOf(id) === CITY.id;
/** Where we are: mostly simply the city of the page. */
export const here = () => now ?? CITY.id;
/** Where we were a moment ago on another page, or what the address says (tarifas.cab/ath2), or nothing: then the web chooses. */
export function wanted() {
  if (now) return now;
  try {
    const u = new URL(location), said = u.searchParams.get('room');
    if (said && !asked) {
      asked = true, u.searchParams.delete('room');
      history.replaceState(history.state, '', u);
      if (fits(said)) return keep(said), said;
    }
    const { id, at } = JSON.parse(localStorage.getItem(STORE)) || {};
    return fits(id) && Date.now() - at < FOR ? id : undefined;
  } catch {}
}
/** We are there. The city gives us a new ticket every minute, and each time this is written down again (line.js). */
export function keep(id = now) {
  if (!fits(id)) return;
  now = id;
  try {
    localStorage.setItem(STORE, JSON.stringify({ id, at: Date.now() }));
  } catch {}
}
/** We have left for good. The next time the web chooses anew. */
export function leave() {
  now = null;
  try {
    localStorage.removeItem(STORE);
  } catch {}
}
