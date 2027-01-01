// Moves back the kiosks that stand in a street. The map (tools/chunk-worker.mjs) asked only for the middle of one to be off the road, and tools/widen.mjs moves kerbs: some had a corner in the lane, and a driver met one.
// Those that we invented (tools/kiosks.mjs) had one more fault: the awning, with its poles, hung over the lane, and many stood on the island between two halves of an avenue or on the strip beside the railway. Those move back, or go
//   usage: [CITY_ID=thessaloniki] node tools/kiosks-back.mjs        some seconds. DRY=1: only says where. After tools/widen.mjs, before pieces.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { Hash } from './geo.mjs';
import { whole, write } from './halfup.mjs';
import { Pieces } from './middles.mjs';
import { inPublic } from './whole.mjs';

const Q = 50; // stored units per metre
const FREE = 0.35; // metres from the edge of the street to its nearest corner
const LEAST = 0.1; // what reaches in less than that, nobody notices
const ALONG = 16, STEP = 1; // metres: where there is no room straight behind it, a little further along the pavement. Where there is none there either it stood on an island between two halves of an avenue, among the hedges, and goes

const OURS = CITY.id === 'athens' ? 0 : 2.8; // how wide the invented ones are. In Athens the map has the real ones, and people know where those stand
const ROOF = 1.32; // metres that the awning reaches out on each side (src/world/kiosk.js)
const ISLAND = 9; // metres from asphalt to asphalt, through the middle of one: with less it stands between two halves of an avenue
const TRAIN = 2; // metres from the middle of the tracks that a train needs

/** Its corners and the middles of its sides, on the ground. As wide and deep as src/world/kiosk.js builds it. */
export const foot = (x, z, a, wide, more = 0) => {
  const hw = wide / 2 + more, hd = Math.min(1.1, (wide / 2) * 0.75) + more, c = Math.cos(a), s = Math.sin(a);
  return [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([i, j]) => [x + i * hw * c - j * hd * s, z + i * hw * s + j * hd * c]);
};
/** How far it reaches into a street, and the way out of there: { by, x, z }. */
export function reach(nav, ring) {
  let worst = { by: -99, x: 0, z: 0 };
  for (const [x, z] of ring) {
    const q = nav.nearest(x, z, 14, (e) => !e.up && !e.none && e.hw);
    if (!q) continue;
    const d = Math.hypot(x - q.x, z - q.z), by = q.e.hw - d;
    if (by > worst.by) worst = { by, x: (x - q.x) / (d || 1), z: (z - q.z) / (d || 1), e: q.e };
  }
  return worst;
}
const road = (e) => !e.up && !e.none && e.hw;
const paved = (nav, x, z) => { const q = nav.nearest(x, z, 14, road); return !!q && Math.hypot(x - q.x, z - q.z) < q.e.hw; };
/** Is there asphalt on both sides of it, and close? */
export function island(nav, x, z) {
  const far = (t) => { for (let s = 0.5; s < ISLAND; s += 0.5) if (paved(nav, x + Math.cos(t) * s, z + Math.sin(t) * s)) return s; return 99; };
  for (let i = 0; i < 8; i++) if (far((i * Math.PI) / 8) + far((i * Math.PI) / 8 + Math.PI) < ISLAND) return true;
  return false;
}
/** The tracks of the railway, a point every metre. rail.json has them in tenths of one: where each begins, and how far it is from one point to the next. */
function railway() {
  const out = new Hash(12), f = inPublic('map/rail.json');
  for (const [x, z, ...more] of fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).tracks || [] : []) for (let k = 0, u = x / 10, v = z / 10; k < more.length; k += 2) {
    const dx = more[k] / 10, dz = more[k + 1] / 10, n = Math.max(1, Math.ceil(Math.hypot(dx, dz)));
    for (let m = 0; m < n; m++) { const p = [u + (dx * m) / n, v + (dz * m) / n]; out.insert(...p, ...p, p); }
    (u += dx), (v += dz);
  }
  return out;
}
const RAIL = railway(), onRail = (ring) => { const [x, z] = [0, 1].map((k) => ring.reduce((s, p) => s + p[k] / ring.length, 0)), r = Math.max(...ring.map((p) => Math.hypot(p[0] - x, p[1] - z))) + TRAIN; return [...RAIL.query(x - r, z - r, x + r, z + r)].some(([u, v]) => ring.some(([a, b]) => Math.hypot(a - u, b - v) < TRAIN) || within(u, v, ring)); };
const cross = (ax, az, bx, bz, cx, cz) => (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
const meet = ([ax, az, bx, bz], [cx, cz, dx, dz]) => cross(ax, az, bx, bz, cx, cz) * cross(ax, az, bx, bz, dx, dz) < 0 && cross(cx, cz, dx, dz, ax, az) * cross(cx, cz, dx, dz, bx, bz) < 0;
const within = (x, z, ring) => { let n = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, az] = ring[i], [bx, bz] = ring[j]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) n = !n; } return n; };

/** Does a house, a tree or something else that stays stand there? */
function taken(pieces, ring, own) {
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const sides = ring.map((p, k) => [...p, ...ring[(k + 1) % ring.length]]);
  return pieces.within(x0 - 25, z0 - 25, x1 + 25, z1 + 25).some(({ c, ox, oz }) => {
    const B = c.s.bld || [];
    for (let q = 0; q < B.length; ) for (let rings = B[(q += 6) - 1]; rings > 0; rings--) {
      const m = B[q++], house = Array.from({ length: m }, (_, k) => [ox + B[q + k * 3] / Q, oz + B[q + k * 3 + 1] / Q]);
      q += m * 3;
      if (within(mx, mz, house) || house.some(([x, z]) => within(x, z, ring)) || house.some((p, k) => sides.some((s) => meet(s, [...p, ...house[(k + 1) % m]])))) return true;
    }
    for (const [name, step] of [['trees', 4], ['lamps', 4], ['signals', 5], ['stuff', 4]]) { const T = c.s[name] || []; for (let k = 0; k < T.length; k += step) if (within(ox + T[k] / Q, oz + T[k + 1] / Q, ring)) return true; }
    for (const [name, r] of [['signs', 0], ['traffic', 0], ['halts', 3], ['kiosks', 3.4]]) for (const [x, z] of c[name] || []) { const X = ox + x / Q, Z = oz + z / Q; if (Math.hypot(X - own[0], Z - own[1]) > 0.1 && (r ? Math.hypot(X - mx, Z - mz) < r : within(X, Z, ring))) return true; }
    return false;
  });
}

/** Every one of the map: the piece it is in, how it is written there, and what that means. */
const all = (pieces) => [...pieces.town.files.keys()].flatMap((k) => pieces.at(...k.split('_').map(Number))).flatMap((p) => (p.c.kiosks || []).map((h) => ({ p, h, x: p.ox + h[0] / Q, z: p.oz + h[1] / Q, a: h[2] / 1000, wide: h[3] / 100 })));
/** What must be clear of the street: the cabin, and of an invented one the awning as well. */
const ground = (x, z, a, wide) => foot(x, z, a, wide, wide === OURS ? ROOF : 0);
/** What is wrong with where one stands, or ''. */
const wrong = (nav, { x, z, a, wide }) => (wide === OURS && island(nav, x, z) ? 'on an island' : wide === OURS && onRail(ground(x, z, a, wide)) ? 'on the tracks' : reach(nav, ground(x, z, a, wide)).by > LEAST ? 'in the street' : '');
/** Where one stands in a street, or where no kiosk would. */
export const met = (nav, pieces) => all(pieces).filter((k) => wrong(nav, k)).map(({ x, z }) => [Math.round(x), Math.round(z)]);

/** How many reached in, and what became of them. */
export function back(nav = whole(), pieces = new Pieces()) {
  const count = { kiosks: 0, inside: 0, moved: 0, gone: 0 }, seen = new Map(); // two pieces may have the same one: it goes to the same place in both
  for (const { p, h, x, z, a, wide } of all(pieces)) {
    const key = `${x.toFixed(1)} ${z.toFixed(1)}`;
    if (!seen.has(key)) {
      count.kiosks++;
      const was = reach(nav, ground(x, z, a, wide)), why = wrong(nav, { x, z, a, wide }), free = wide === OURS ? 0.05 : FREE;
      let to = null;
      if (why) {
        count.inside++;
        for (let n = 0; !to && why !== 'on an island' && n <= (ALONG / STEP) * 2; n++) {
          const off = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * STEP;
          let u = x - was.z * off, v = z + was.x * off;
          for (let m = 0; m < 4; m++) { const r = reach(nav, ground(u, v, a, wide)); if (r.by <= -free + 0.03) break; (u += r.x * (r.by + free)), (v += r.z * (r.by + free)); }
          if (reach(nav, ground(u, v, a, wide)).by < -free + 0.08 && !taken(pieces, foot(u, v, a, wide, wide === OURS ? ROOF : 0.15), [x, z]) && !wrong(nav, { x: u, z: v, a, wide })) to = [u, v];
        }
        count[(to ??= false) ? 'moved' : 'gone']++;
        console.log(' ', key, nav.names[was.e.name]?.[0] || '', why, `${was.by.toFixed(2)} m in`, to ? `moves ${Math.hypot(to[0] - x, to[1] - z).toFixed(1)} m` : 'goes: no room');
      }
      seen.set(key, to);
    }
    const to = seen.get(key);
    if (to === false) p.c.kiosks.splice(p.c.kiosks.indexOf(h), 1), pieces.changed.add(p);
    if (to) (h[0] = Math.round((to[0] - p.ox) * Q)), (h[1] = Math.round((to[1] - p.oz) * Q)), pieces.changed.add(p);
  }
  if (!process.env.DRY) for (const { file, c } of pieces.changed) write(file, c);
  console.log(JSON.stringify(count), 'in', pieces.changed.size, 'pieces');
  return count;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) back();
