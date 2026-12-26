// The pavement of the cafés along a sea front, and those who are at the edge of the water: some fish, some sit and let their legs hang. Where they are is in `terraces` and `shore` of
// src/cities/<id>/life.js; a city without them does without the models too.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SEAT } from '../actors/body.js';
import { Kit } from './kit.js';
import { chair, tableOf } from './models.js';

const C = (h) => new THREE.Color(h);
const CLOTH = [0xe8e0cd, 0xd8cfbb, 0xb9b3a4, 0x2f4a5c, 0xe8e0cd].map(C), SEATS = [0x8a5a32, 0x3b3d40, 0xd8d2c4, 0x6b4a30, 0x2c5e7a, 0xb08a58].map(C), PAILS = [0xe4e2da, 0x2b6fb0, 0xc23a2c, 0xe4e2da].map(C);
const STEP = 1.95, OUT = 0.68; // metres between two tables, and from a table to its chairs

// ---------------------------------------------------------------- models
/** A small table and its two chairs side by side, both turned a little to the street (+x), as everybody sits who has come to look. */
function pair() {
  const seat = (s) => chair().rotateY(s * 0.95).translate(-0.12, 0, s * OUT);
  return mergeGeometries([tableOf('coffee'), seat(1), seat(-1)]);
}
/** What keeps those outside warm in winter: a gas heater like a mushroom. */
function heater() {
  const k = new Kit(), steel = { rough: -0.35 };
  k.tube([0, 0, 0], [0, 0.72, 0], 0.21, 0.19, 0x3a3d40, { rough: 0.5 }, 16).tube([0, 0.72, 0], [0, 1.78, 0], 0.03, 0.03, 0xaeb3b6, steel, 8);
  k.tube([0, 1.78, 0], [0, 2.02, 0], 0.085, 0.105, 0xff7a2c, { glow: 9, rough: 0.6 }, 14);
  k.lathe([[0.43, 2.03], [0.4, 2.06], [0.12, 2.15], [0, 2.16]], 0xb9bec0, steel, 22).lathe([[0, 2.05], [0.12, 2.05], [0.43, 2.03]], 0xd8a070, { glow: 3, rough: 0.5 }, 22);
  return k.done();
}
/** A long rod held out over the water, its line down to it. */
function rod() {
  const k = new Kit(), tip = [3.35, 2.75, 0.02];
  k.tube([0.05, 1.02, 0.02], [0.75, 1.42, 0.02], 0.016, 0.013, 0x23262a, { rough: 0.4 }, 6).tube([0.75, 1.42, 0.02], tip, 0.012, 0.004, 0x5a3b24, { rough: 0.4 }, 6);
  k.tube([0.36, 1.13, 0.02], [0.36, 1.13, 0.09], 0.035, 0.035, 0xb9bec0, { rough: -0.4 }, 10);
  return k.tube(tip, [3.5, -1.35, 0.02], 0.0035, 0.0035, 0xdfe4e6, {}, 4).done();
}
/** The pail for what bites, and a box with hooks and bait. */
function pail() {
  const k = new Kit();
  k.lathe([[0, 0.01], [0.105, 0.01], [0.14, 0.27], [0.15, 0.275], [0.15, 0.285], [0.13, 0.28], [0.12, 0.2], [0, 0.2]], 0xffffff, { rough: 0.45, paint: 1 }, 16);
  return k.box(0.2, 0.15, 0.36, 0.05, 0, 0.42, 0x2f4a3a, { rough: 0.5 }).box(0.21, 0.03, 0.37, 0.05, 0.15, 0.42, 0x1c1d1e).done();
}
export const shoreModels = () => ({ pair: pair(), heater: heater(), rod: rod(), pail: pail() });

// ---------------------------------------------------------------- they are there
/** Tables along a wall. P: places.js; at: [x, z, which way the street goes, how many in a row, how many rows]. */
export function* terrace(P, c, bag, [ax, az, h, n, rows], r) {
  const { st } = P, few = st.k < 0.45, cs = Math.cos(h), sn = Math.sin(h), cloth = CLOTH[Math.floor(r() * CLOTH.length)], seat = SEATS[Math.floor(r() * SEATS.length)], cold = st.month > 9 || st.month < 3, spots = [];
  let made = 0;
  for (let i = 0; i < n; i++) for (let row = 0; row < (few ? 1 : rows); row++) {
    const u = (i - (n - 1) / 2) * STEP + (row % 2) * 0.4, wall = P.wallNear(ax + cs * u, az + sn * u, 4), talk = 0.05 + r() * 0.08, who = [r(), r()], turn = (r() - 0.5) * 0.24;
    yield;
    if (!wall || (row && who[0] > 0.8)) continue; // the second row has gaps
    const away = 0.72 + row * 1.85, a = wall.h, x = wall.x + Math.cos(a) * away, z = wall.z + Math.sin(a) * away;
    if (!P.nav.offRoad(x + Math.cos(a) * 0.5, z + Math.sin(a) * 0.5) || !P.clear(x, z, 0.62, 0.55) || !P.paved(x, z)) continue;
    const y = P.y(x, z), t = a + turn;
    if (!P.put(bag, 'pair', x, y, z, t, { tint: seat, blob: [1, 1.7], far: 95 })) return;
    for (const s of [1, -1]) if (who[s > 0 ? 0 : 1] < (few ? 0.4 : 0.66)) {
      const px = x - 0.12 * Math.cos(t) - s * OUT * Math.sin(t), pz = z - 0.12 * Math.sin(t) + s * OUT * Math.cos(t);
      P.person(bag, 'sit', px, y, pz, t - s * 0.95, { talk });
    }
    if (rows > 1 && row && i % 2 === 0) P.put(bag, 'parasol', x + Math.sin(a) * STEP * 0.5, y, z - Math.cos(a) * STEP * 0.5, t, { tint: cloth, blob: [0.7, 0.7], far: 170 });
    else if (cold && !row && i % (few ? 5 : 3) === 1) P.put(bag, 'heater', x + Math.cos(a) * 0.15 - Math.sin(a) * STEP * 0.5, y, z + Math.sin(a) * 0.15 + Math.cos(a) * STEP * 0.5, a, { far: 120, blob: [0.5, 0.5] });
    spots.push(x, z, 0.85), made++;
  }
  if (!made) return;
  P.spot(c, ...spots), P.tick(bag, () => st.sounds.keep('crowd', ax, az, 0.05, 9));
}
/** Somebody at the edge of the quay. at: [x, z, which way to the water, 1 for a rod]. */
export function ashore(P, c, bag, [x, z, h, fishing], r) {
  const y = P.y(x, z);
  if (!fishing) return void P.person(bag, 'sit', x, y + 0.03 - SEAT, z, h, { talk: 0.03 + r() * 0.05 });
  const w = P.person(bag, 'hold', x, y, z, h);
  if (!w) return;
  P.put(bag, 'rod', x, y, z, h, { far: 120 }), P.put(bag, 'pail', x - Math.sin(h) * 0.62, y, z + Math.cos(h) * 0.62, h, { tint: PAILS[Math.floor(r() * PAILS.length)], blob: [0.7, 0.9], far: 90 });
  P.spot(c, x, z, 0.5);
}
