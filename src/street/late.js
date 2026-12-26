// Late at night in Athens (CITY.late): where the women stand who wait along Συγγρού, and over which doors round Φυλής a lamp is lit. It is that part of the city as it is, and no scene: nobody
// speaks, nobody waves, and no ride has to do with it. Both change from one night to the next, so no real house and no real corner is ever meant.
// No picture in here: that is in night.js. chunk.worker.js asks it which doors to name.
import { CITY } from '#here';
import { rnd } from '../../tools/grid.mjs';
import { dayAt, momentOf } from '../game/clock.js';

const MIDDAY = momentOf(0, 12) - momentOf(0, 0);
/** Which night it is: one goes on until the next midday. */
export const nightAt = (ms) => dayAt(ms - MIDDAY);

// ---------------------------------------------------------------- Συγγρού
/** The carriageway towards the sea, from Φιξ to where the park of the Niarchos Foundation begins. They stand on its right, on the pavement of the side road where there is one. */
export const AVENUE = [[-697.7, 1196.2], [-903.7, 1396.6], [-1053.6, 1543.6], [-1193.7, 1681.3], [-1439.8, 1923], [-1996.3, 2469.1], [-2354.1, 2820.9], [-2655, 3116.5]];
export const STREETS = ['Ανδρέα Συγγρού', 'Πάροδος Συγγρού'], ASIDE = 14; // metres from the middle of the carriageway to that of the side road
export const HOURS = [22, 5], GROUPS = 8; // few: one of them every 340 metres
export const ROOM = 35; // metres: nobody hails a cab that near to them, so that no driver stops for the wrong one

const runs = (line) => { const at = [0]; for (let k = 1; k < line.length; k++) at.push(at[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1])); return at; };
const RUN = runs(AVENUE), LONG = RUN.at(-1);
export const late = (hour, [from, till] = HOURS) => hour > from || hour < till;

/** The groups of a night: [{ n, x, z, dx, dz, many, phone, walks }], where x and z are on the side road or beside the avenue, which runs along dx and dz. n: a number of their own, phone: she looks at hers, walks: a few steps up and down. */
export function groups(night) {
  return Array.from({ length: GROUPS }, (_, k) => {
    const n = night * GROUPS + k, s = ((k + 0.15 + 0.7 * rnd(n, 1)) / GROUPS) * LONG, i = RUN.findIndex((r) => r > s), [ax, az] = AVENUE[i - 1], [bx, bz] = AVENUE[i], l = RUN[i] - RUN[i - 1], t = (s - RUN[i - 1]) / l;
    const many = rnd(n, 2) < 0.4 ? 2 : 1, phone = many === 1 && rnd(n, 3) < 0.35;
    return { n, x: ax + (bx - ax) * t - ((bz - az) / l) * ASIDE, z: az + (bz - az) * t + ((bx - ax) / l) * ASIDE, dx: (bx - ax) / l, dz: (bz - az) / l, many, phone, walks: many === 1 && !phone && n % 3 !== 0 };
  });
}

const TOPS = [0x17181c, 0x5b1524, 0xb08a5a, 0xdedad0, 0x24304a, 0x3a2a24, 0x17181c, 0x4e3a55], LEGS = [0x15161a, 0x1c1e22, 0x24304a, 0x2c2224], HAIR = [0x120d0a, 0x32241a, 0x5a3f25, 0x8a6a3e, 0x20150e, 0x4a1f16];
/** What one of them wears, over what `look` in people.js has made up: a coat or a jacket with a skirt or trousers, for an evening out in winter. Grown women, all of them, and as tall as such. */
export function clothes(who, n) {
  let k = 20;
  const r = () => rnd(n, k++), pick = (a) => a[Math.floor(r() * a.length)];
  who.top.set(pick(TOPS)), who.legs.set(pick(LEGS)), who.hair.set(pick(HAIR));
  who.size = 0.97 + 0.05 * r();
  const q = r();
  who.kind = [0.86 + 0.05 * r(), 1, q < 0.4 ? 1 : q < 0.75 ? 2 : 0, r() < 0.7 ? 2 : 0];
  return who;
}

// ---------------------------------------------------------------- Φυλής
/** From Ιουλιανού behind Πλατεία Βικτωρίας to Θήρας. */
export const LANE = [[-605.7, -1811.7], [-589.4, -1895.2], [-572.2, -1983.9], [-533.8, -2180.9], [-513.3, -2286.1], [-516, -2334.7], [-507, -2464.4], [-485.8, -2789.6], [-471.7, -2900], [-459.5, -2961.1]];
const FRONT = 11, ROUND = 60, BOX = [Math.min(...LANE.map((p) => p[0])) - ROUND, Math.min(...LANE.map((p) => p[1])) - ROUND, Math.max(...LANE.map((p) => p[0])) + ROUND, Math.max(...LANE.map((p) => p[1])) + ROUND];
const SHARE = { old: 0.3, flats: 0.13, round: 0.4 }; // of the old houses and of the blocks of flats on the street itself, and how many of those there are in the streets that cross it
const DUSK = [20.6, 22.4], DAWN = [4.6, 6.2]; // hours: when the first lamp and the last one goes on, and off

/** How far a place is from the middle of the street, or nothing if it is not near it. */
export function aside(x, z) {
  if (!CITY.late || x < BOX[0] || x > BOX[2] || z < BOX[1] || z > BOX[3]) return null;
  let best = ROUND;
  for (let k = 1; k < LANE.length; k++) {
    const [ax, az] = LANE[k - 1], dx = LANE[k][0] - ax, dz = LANE[k][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z));
  }
  return best < ROUND ? best : null;
}
/** The lamp over a door tonight, or null: { red, on, off }, in hours. Most are red; now and then somebody has screwed in a plain bulb. */
export function lampOver(x, z, old, night) {
  const far = aside(x, z), n = Math.round(x * 4) * 7 + night, m = Math.round(z * 4);
  if (far === null || rnd(n, m, 11) > (old ? SHARE.old : SHARE.flats) * (far < FRONT ? 1 : SHARE.round)) return null;
  const hour = ([a, b], k) => a + (b - a) * rnd(n, m, k);
  return { red: rnd(n, m, 12) < 0.85, on: hour(DUSK, 13), off: hour(DAWN, 14) };
}
