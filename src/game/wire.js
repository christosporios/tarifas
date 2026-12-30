// The traffic on its way from the city to a page: ten bytes for each car that has moved, ten times a second. server/traffic.ts writes it, actors/traffic.js reads it.
import { LENS } from './lens.js';

export const SOUND = 1, CARS = 2; // the first byte of everything from the city that is not words
export const RULES = 2; // which rules of the wireless a page shows (page() in wireless.js). With another number everybody is asked again. The page says it to the city when somebody has it on
export const AIR = 'tarifas-air-2'; // what the browser remembers of the wireless: { since, on, rules }, what they chose, which time that it was switched on this was about, and which rules they have agreed to. With another number everybody is asked again
export const TAPED = 2; // from these on they say that it is recorded: whoever has agreed to older ones is not (server/city.ts)
export const BASE = 'Κέντρο'; // who speaks on the wireless when it is an admin, from /admin: in place of the number of a cab, and what the drivers read
export const LIT = { brake: 1, left: 2, right: 4, horn: 8 }; // and in the four bits above them which road it is on, where one runs over another (decks.js)
export const DECK = 4;
const FINE = 80; // steps in a metre: 16 bits reach 409 m to either side
export const REACH = 400;
export const CABS = 220; // 170 until 29 Dec 2026. Below 255, which is a police car's (FORCE in actors/plates.js). The highest number of a cab: that many can drive in a city at once (LAST in lib/settings.ts), each has its sign for the roof and its place among what is drawn
const TURN = 65536 / (2 * Math.PI);
// A page from before there were buses knows five kinds, and stops for good at any other. So the first byte always holds one of those, and what it really is
// goes where such a page does not look: above the ten bits of the look. In the same way a page of today shows a van for whatever comes after it.
const OLD = 4, INSTEAD = 2;

/** now: milliseconds by the city's clock. x, z: near the reader. gone: numbers. fresh: { id, kind, look }. moved: { id, x, z, h, v, lit }. all: this is everything there is, whatever has been said before. */
export function pack(now, x, z, gone, fresh, moved, all = false) {
  const b = new Uint8Array(24 + gone.length * 2 + fresh.length * 5 + moved.length * 10), d = new DataView(b.buffer);
  (x = Math.round(x)), (z = Math.round(z));
  d.setUint8(0, CARS), d.setUint8(1, all ? 1 : 0), d.setFloat64(2, now), d.setInt32(10, x), d.setInt32(14, z), d.setUint16(18, gone.length), d.setUint16(20, fresh.length), d.setUint16(22, moved.length);
  let i = 24;
  for (const id of gone) d.setUint16(i, id), (i += 2);
  for (const c of fresh) d.setUint16(i, c.id), d.setUint8(i + 2, c.kind > OLD ? INSTEAD : c.kind), d.setUint16(i + 3, c.look | (c.kind > OLD ? c.kind << 10 : 0)), (i += 5);
  for (const c of moved) {
    d.setUint16(i, c.id), d.setInt16(i + 2, Math.round((c.x - x) * FINE)), d.setInt16(i + 4, Math.round((c.z - z) * FINE));
    d.setUint16(i + 6, Math.round(c.h * TURN) & 65535), d.setUint8(i + 8, Math.min(255, Math.round(c.v * 10))), d.setUint8(i + 9, c.lit), (i += 10);
  }
  return b;
}
export function unpack(buffer) {
  const d = buffer instanceof DataView ? buffer : new DataView(buffer), x = d.getInt32(10), z = d.getInt32(14), gone = [], fresh = [], moved = [];
  let i = 24;
  for (let n = d.getUint16(18); n; n--, i += 2) gone.push(d.getUint16(i));
  for (let n = d.getUint16(20); n; n--, i += 5) {
    const kind = d.getUint8(i + 2), look = d.getUint16(i + 3), more = look >> 10;
    fresh.push({ id: d.getUint16(i), kind: LENS[more || kind] ? more || kind : INSTEAD, look: look & 1023 });
  }
  for (let n = d.getUint16(22); n; n--, i += 10) {
    const h = d.getUint16(i + 6) / TURN;
    moved.push({ id: d.getUint16(i), x: x + d.getInt16(i + 2) / FINE, z: z + d.getInt16(i + 4) / FINE, h: h > Math.PI ? h - 2 * Math.PI : h, v: d.getUint8(i + 8) / 10, lit: d.getUint8(i + 9) });
  }
  return { now: d.getFloat64(2), all: d.getUint8(1) === 1, gone, fresh, moved };
}
