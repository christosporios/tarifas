// An admin can start a shift anywhere: the map in /admin/city leaves the place in the browser just before it opens the game in another tab, and the
// game takes it from there, once. It is in no address, so nobody can be sent a link that starts somewhere else.
import { kept } from './kept.js';

const SENT = 'tarifas-sent', SOON = 60_000; // milliseconds: after that nobody has come for it

/** Where a cab would stand if somebody pointed at this place of the map: by the kerb of the nearest street that is open and stays open for a while. Null if there is none. */
export function stand(nav, x, z) {
  const on = nav.nearest(x, z, 300, (e) => e.main && !nav.shut.off(e, 90));
  if (!on) return null;
  const [px, pz, dx, dz] = nav.at(on.e, on.s, 1), off = on.e.fwd.at(-1);
  return { x: px - dz * off, z: pz + dx * off, h: Math.atan2(dz, dx), street: nav.names[on.e.name]?.[0] || '' };
}
/** city: whose map it was. */
export const send = (spot, city) => localStorage.setItem(kept(SENT, city), JSON.stringify({ ...spot, at: Date.now() }));
export function sent() {
  const STORE = kept(SENT);
  try {
    const spot = JSON.parse(localStorage.getItem(STORE));
    localStorage.removeItem(STORE);
    return spot && Date.now() - spot.at < SOON ? spot : null;
  } catch {
    return null;
  }
}
