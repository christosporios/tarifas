// The traffic on its way from the city to a page: ten bytes for each car that has moved, ten times a second. server/traffic.ts writes it, actors/traffic.js reads it.
import { LENS } from './lens.js';

export const SOUND = 1, CARS = 2, PLACES = 3; // the first byte of everything from the city that is not words
export const RULES = 2; // which rules of the wireless a page shows (page() in wireless.js). With another number everybody is asked again. The page says it to the city when somebody has it on
export const AIR = 'tarifas-air-2'; // what the browser remembers of the wireless: { since, on, rules }, what they chose, which time that it was switched on this was about, and which rules they have agreed to. With another number everybody is asked again
export const TAPED = 2; // from these on they say that it is recorded: whoever has agreed to older ones is not (server/city.ts)
export const BASE = 'Κέντρο'; // who speaks on the wireless when it is an admin, from /admin: in place of the number of a cab, and what the drivers read
export const LIT = { brake: 1, left: 2, right: 4, horn: 8 }; // and in the four bits above them which road it is on, where one runs over another (decks.js)
export const DECK = 4;
const FINE = 80; // steps in a metre: 16 bits reach 409 m to either side
export const REACH = 400;
export const CABS = 1100; // 220 until 30 Dec 2026. The highest number of a cab: that many can drive in a city at once (LAST in lib/settings.ts). Below that of a police car (FORCE in actors/plates.js); a roof sign has room for four figures
export const KNOWN = 220; // the highest number of a cab that a page from before 30 Dec 2026 can draw: with a higher one it paints the marks of the cars on the roof, and from 255 on it takes it for the police (server/cabs.ts)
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
/** The same bytes as `pack` from what server/sheet.ts has of the cars. gone: numbers, the first `many` of them. fresh, moved: f cars, and m / 2 with what goes into `lit` after each; sheet and line say where such a car is in there. */
export function packed(now, x, z, gone, many, fresh, f, moved, m, sheet, line, all) {
  const b = new Uint8Array(24 + many * 2 + f * 5 + m * 5), d = new DataView(b.buffer);
  (x = Math.round(x)), (z = Math.round(z));
  d.setUint8(0, CARS), d.setUint8(1, all ? 1 : 0), d.setFloat64(2, now), d.setInt32(10, x), d.setInt32(14, z), d.setUint16(18, many), d.setUint16(20, f), d.setUint16(22, m / 2);
  let i = 24;
  for (let k = 0; k < many; k++, i += 2) d.setUint16(i, gone[k]);
  for (let k = 0; k < f; k++, i += 5) {
    const a = sheet(fresh[k]), o = line(fresh[k]), kind = a[o + 5];
    d.setUint16(i, a[o + 27]), d.setUint8(i + 2, kind > OLD ? INSTEAD : kind), d.setUint16(i + 3, a[o + 6] | (kind > OLD ? kind << 10 : 0));
  }
  for (let k = 0; k < m; k += 2, i += 10) {
    const a = sheet(moved[k]), o = line(moved[k]);
    d.setUint16(i, a[o + 27]), d.setInt16(i + 2, Math.round((a[o + 1] - x) * FINE)), d.setInt16(i + 4, Math.round((a[o + 2] - z) * FINE));
    d.setUint16(i + 6, Math.round(a[o + 3] * TURN) & 65535), d.setUint8(i + 8, Math.min(255, Math.round(a[o + 4] * 10))), d.setUint8(i + 9, moved[k + 1]);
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

// Where the cabs are, for a page that has said that it knows this (`cabs` in what it says first): all that is in a line of the longer form, [licence, x, z, heading, speed, flags, age], and to the same centimetre, in a third of the bytes.
// So a cab is written once, and the same bytes go to everybody who hears of it.
export const CAB = 15;
export function packCab(b, i, [licence, x, z, h, v, flags, age]) {
  const put = (o, n) => ((b[i + o] = n), (b[i + o + 1] = n >> 8)), far = (o, n) => (put(o, n), (b[i + o + 2] = n >> 16));
  put(0, licence), far(2, Math.round(x * 100)), far(5, Math.round(z * 100)), put(8, Math.round(h * 1000)), put(10, Math.round(v * 10)), (b[i + 12] = flags), put(13, Math.min(65535, age));
}
/** What goes before them. The second byte says which these are: 0, some of those nearby, 1, all of those nearby, 2, all in the city. After the last one come the trams that are late, as words, if there are any. */
export function headCabs(now) {
  const b = new Uint8Array(12);
  (b[0] = PLACES), new DataView(b.buffer).setFloat64(2, now);
  return b;
}
export function unpackCabs(buffer) {
  const d = new DataView(buffer), n = d.getUint16(10), kind = d.getUint8(1), cabs = [], far = (i) => d.getUint16(i, true) + d.getInt8(i + 2) * 65536, end = 12 + n * CAB;
  for (let i = 12; i < end; i += CAB) cabs.push([d.getUint16(i, true), far(i + 2) / 100, far(i + 5) / 100, d.getInt16(i + 8, true) / 1000, d.getInt16(i + 10, true) / 10, d.getUint8(i + 12), d.getUint16(i + 13, true)]);
  return { t: 'cabs', now: d.getFloat64(2), cabs, ...(kind < 2 && { near: true }), ...(kind === 1 && { every: true }), ...(end < d.byteLength && { trams: JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, end))) }) };
}
