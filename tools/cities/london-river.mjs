// What stands in the water in London. The map has all of it as buildings, and as houses they were towers of five floors in the middle of the Thames:
// the iron pillars of the first railway bridge at Blackfriars (1864, its deck went in 1985), houseboats, pontoons, and the station that stands on the second bridge.
// Heights: photographs (Wikimedia Commons). Levels here are metres above the water.
import * as G from '../geo.mjs';
import { GLASS, PLAIN, PUNCHED, SLABS, Site, circle, grow } from '../site.mjs';
import { mid } from './shapes.mjs';

const HULLS = [0x23342f, 0x1f2c40, 0x3a2420, 0x26282b, 0x4a2c22], CABINS = [0xe2ddcf, 0x35584c, 0x7c2f2a, 0x34506b, 0xb9a77f, 0x8a8f8d], RED = 0xa63b2f;
const ON_WATER = new Set(['w1550496921', 'w85436708', 'w1283412562', 'w1283412561', 'w997904232', 'w509266378', 'w509266379', 'w1028919318', 'w1028919319']), STATION = 'w147969007';

/** Is this no house, but something that stands or floats in the water? */
export const afloat = (t, id) => t.building === 'houseboat' || t['bridge:support'] === 'pier' || ON_WATER.has(id) || id === STATION;

/** All of it, by squares of 250 m, as landmarks.json has them. */
export function river({ els, P }) {
  const squares = new Map();
  for (const e of els.values()) {
    const t = e.tags || {}, id = e.type[0] + e.id;
    if (!t.building || e.type !== 'way' || !e.geometry || !afloat(t, id)) continue;
    let r = G.tidyRing(e.geometry.slice(0, -1).map(P));
    if (r.length < 3) continue;
    if (G.ringArea(r) < 0) r = r.reverse();
    const c = mid(r), key = `${Math.floor(c[0] / 250)}_${Math.floor(c[1] / 250)}`, q = (k) => G.rnd(e.id % 32749, k);
    if (!squares.has(key)) squares.set(key, Object.assign(new Site(Math.round(c[0]), Math.round(c[1])), { y: 0, H: () => 0 }));
    const S = squares.get(key), pick = (list, k) => list[Math.floor(q(k) * list.length)];
    if (t['bridge:support'] === 'pier' && Math.abs(c[0] + 3885) > 60) S.prism(r, -2, 3.4, 0xa9a396, { pat: [SLABS, 1.6, 0.8] }); // of a bridge that stands: stone up to its springing
    else if (t['bridge:support'] === 'pier') {
      // three in a row to each pier, fluted, with a capital that carries nothing any more
      S.prism(circle(...c, 2.35, 16), -2, 1.2, 0x8f8a7e, { pat: [SLABS, 1.2, 0.8] }), S.prism(circle(...c, 1.95, 16), 1.2, 7.1, RED), S.prism(circle(...c, 2.3, 16), 1.2, 1.7, RED), S.prism(circle(...c, 2.25, 16), 6.3, 6.7, RED), S.prism(circle(...c, 2.6, 16), 7.1, 7.7, RED);
    } else if (id === STATION) {
      // the platforms on the bridge of 1886, under a roof of solar panels
      S.prism(r, 7.2, 8.9, 0x9fa6a6, { pat: [PLAIN] }), S.prism(grow(r, -0.5), 8.9, 13.2, 0x6f858c, { pat: [GLASS, 1.8, 4.3], lit: 0.5 }), S.prism(grow(r, 0.3), 13.2, 14, 0x3d474e);
    } else if (t.building === 'houseboat') {
      S.prism(r, -0.4, 1.1, pick(HULLS, 1)), S.prism(grow(r, 0.08), 1, 1.16, 0xd8d3c6), S.prism(grow(r, -0.7), 1.1, 2.9 + q(2) * 0.9, pick(CABINS, 3), { pat: [PUNCHED, 2.1, 2.1], lit: 0.5, roof: 0x5b5f5e });
    } else {
      // a pontoon, and what stands on it
      const high = parseFloat(t.height) || Math.max(1, Math.min(2, parseFloat(t['building:levels']) || 1)) * 3.1;
      S.prism(grow(r, 1), -0.4, 0.9, 0x4b5152), S.prism(r, 0.9, 0.9 + high, pick([0xd9dad4, 0x8c9a9d, 0xb7a68a], 4), { pat: [PUNCHED, 2.6, 3.1], roof: 0x6b6f70 });
    }
  }
  return [...squares].map(([key, S]) => ({ name: `on the water ${key}`, x: S.x, z: S.z, y: 0, win: 0, parts: S.parts, signs: [], solid: [] }));
}

const BRICKS = [0x9a6a4c, 0xa98b62, 0x8d5440, 0xb7a079];
/** The floors over a street that runs under a house. lids: from tools/way-through.mjs. */
export function lids(list, H) {
  const squares = new Map();
  for (const { ring, from, house } of list) {
    if (house.height < from + 2) continue;
    const c = mid(ring), key = `${Math.floor(c[0] / 250)}_${Math.floor(c[1] / 250)}`;
    if (!squares.has(key)) squares.set(key, Object.assign(new Site(Math.round(c[0]), Math.round(c[1])), { y: H(...c), H }));
    const S = squares.get(key), up = H(...c) - S.y, wall = BRICKS[house.seed % BRICKS.length];
    S.prism(ring, from + up, house.height + up, wall, { pat: [PUNCHED, 3.1, 3.1], from: from + up, roof: 0x77746d }), S.prism(grow(ring, 0.06), from + up - 0.05, from + up + 0.35, 0xcfc8b8);
  }
  return [...squares].map(([key, S]) => ({ name: `over the street ${key}`, x: S.x, z: S.z, y: +S.y.toFixed(2), win: 0, parts: S.parts, signs: [], solid: [] }));
}
