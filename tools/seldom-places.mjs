// Where the odd scenes of the street may turn up (src/game/seldom.js says how often): measured on the finished pieces of the map, so that nobody stands in a tree, in a kiosk or on the road.
//   [CITY_ID=…] nice npx tsx --no-wasm-code-gc tools/seldom-places.mjs [witnesses …]        writes src/cities/<id>/seldom-map.js. Again after a change of the streets or houses: src/street/seldom.test.js says when
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { CITY } from '#here';
import { SELDOM } from '../src/game/seldom.js';
import { Hash, rnd } from './grid.mjs';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { FOLDERS, ground, inCity, inPublic, whole } from './whole.mjs';

const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { createElement: () => ({ getContext: () => ctx }) };
globalThis.window ??= globalThis;
globalThis.location ??= new URL('http://localhost/?q=high');
globalThis.fetch = async (url) => { const f = new URL(`../public${new URL(url, 'http://localhost').pathname}`, import.meta.url); return existsSync(f) ? new Response(readFileSync(f)) : new Response(null, { status: 404 }); };

const { Nav } = await import('../src/game/nav.js'), { Places } = await import('../src/street/places.js'), { middles } = await import('../src/street/room.js'), { work } = await import('../src/world/chunk.worker.js');
const ask = (m) => new Promise((ok) => work(m, ok)), bytes = (f) => { const b = readFileSync(inPublic(f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };

/** The finished city as src/street/places.js looks at it, a piece at a time. */
export async function town() {
  const { graph, places, stops } = whole(), nav = new Nav().read(graph, places).serve(stops), chunks = new Map(), H = ground();
  await ask({ type: 'init', height: bytes('map/height.bin'), look: true, squares: 3, fine: true });
  for (const type of ['south', 'dytika']) if (existsSync(inPublic(`${type}/height.bin`))) work({ type, height: bytes(`${type}/height.bin`) });
  const make = async (i, j) => {
    const k = `${i}_${j}`, from = FOLDERS.find((f) => existsSync(inPublic(`${f}/c/${k}.bin`)));
    if (chunks.has(k)) return chunks.get(k);
    if (!from) return chunks.set(k, null), null;
    const base = await ask({ type: 'base', from, i, j }), more = await ask({ type: 'detail', from, i, j });
    if (base.error || more.error) return chunks.set(k, null), null; // the edge of the map, whose pieces are made by tools/pieces.mjs: nobody looks for a place there
    const walls = new Hash(12), W = base.r.bld.col, { surf } = base.r, d = more.r;
    for (let q = 0; q < W.length; q += 5) walls.insert(Math.min(W[q], W[q + 2]), Math.min(W[q + 1], W[q + 3]), Math.max(W[q], W[q + 2]), Math.max(W[q + 1], W[q + 3]), [...W.slice(q, q + 5)]);
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, taken = []; // the game asks nobody to keep off these, for they came before whoever stands in the street
    for (let q = 0; q < d.bins.length; q += 5) taken.push(d.bins[q], d.bins[q + 2], 0.8);
    for (let q = 0; q < d.scooters.length; q += 16) taken.push(ox + d.scooters[q + 12], oz + d.scooters[q + 14], 0.6);
    const c = { i, j, walls, solid: Float32Array.of(...base.r.solid, ...taken), group: { position: { x: X0 + i * CHUNK, z: Z0 + j * CHUNK }, children: [{ geometry: { index: { array: surf.idx }, attributes: { position: { array: surf.pos }, layer: { array: surf.lay } } } }] }, d: { solid: d.solid, bins: d.bins, scooters: d.scooters, spots: d.spots, mapped: d.spots, built: { pos: d.props.pos, nrm: d.props.nrm, lay: d.props.lay }, get rails() { return middles(d.props.pos, rails(d.props.pos), ox, oz); } } };
    chunks.set(k, c);
    return c;
  };
  const cells = (x, z, r) => { const out = []; for (let i = Math.floor((x - r - X0) / CHUNK); i <= Math.floor((x + r - X0) / CHUNK); i++) for (let j = Math.floor((z - r - Z0) / CHUNK); j <= Math.floor((z + r - Z0) / CHUNK); j++) out.push([i, j]); return out; };
  const city = { H: H.at ?? H, around: (x, z, r) => cells(x, z, r + 20).map(([i, j]) => chunks.get(`${i}_${j}`)).filter(Boolean) };
  const at = Object.assign(Object.create(Places.prototype), { city, nav });
  return { nav, city, at, /** Has everything within r metres ready. False if some of it is not to be had. */ ready: async (x, z, r = 40) => { let all = true; for (const [i, j] of cells(x, z, r + 20)) all = !!(await make(i, j)) && all; return all; }, /** And forgets it: the whole city does not fit. */ forget: () => chunks.clear() };
}

const run = (it) => { for (;;) { const { done, value } = it.next(); if (done) return value; } };
const name = (nav, e) => nav.names[e.name]?.[0] || '', r1 = (v) => Math.round(v * 100) / 100;

// ---------------------------------------------------------------- can they be seen
const AHEAD = [8, 34], SIDE = Math.cos(0.96), BODY = 0.35; // metres before them at which a driver should see them, how far to the side one still looks through the windscreen, and half of a person
const TALL = { car: [2.2, 0.95], bin: [0.65, 0.6], bike: [0.9, 0.35] }; // half of the length and of the width of what hides them
/** Does the line from a to b cross a box at x, z that is turned by h? */
function crosses(ax, az, bx, bz, x, z, h, [long, wide]) {
  const c = Math.cos(h), s = Math.sin(h), ux = (ax - x) * c + (az - z) * s, uz = (az - z) * c - (ax - x) * s, dx = (bx - ax) * c + (bz - az) * s, dz = (bz - az) * c - (bx - ax) * s;
  let lo = 0, hi = 1;
  for (const [p, d, half] of [[ux, dx, long], [uz, dz, wide]]) {
    if (Math.abs(d) < 1e-9) { if (Math.abs(p) > half) return false; continue; }
    const [a, b] = [(-half - p) / d, (half - p) / d].sort((m, n) => m - n);
    (lo = Math.max(lo, a)), (hi = Math.min(hi, b));
  }
  return lo < hi;
}
/** How much of the way towards them a driver in that street sees somebody at these spots, 0 to 1: past parked cars, bins, motorbikes and corners of houses. What is ready round them counts. */
export function seen({ nav, city }, e, spots) {
  const [mx, mz] = spots[Math.floor(spots.length / 2)], boxes = [], walls = [], R = AHEAD[1] + 5 + Math.max(...spots.map(([x, z]) => Math.hypot(x - mx, z - mz)));
  for (const c of city.around(mx, mz, R)) {
    const { solid: S, bins: B, scooters: M } = c.d, { x: ox, z: oz } = c.group.position;
    for (let k = 0; k < S.length; k += 3) boxes.push([S[k], S[k + 1], S[k + 2], TALL.car]);
    for (let k = 0; k < B.length; k += 5) boxes.push([B[k], B[k + 2], B[k + 3], TALL.bin]);
    for (let k = 0; k < M.length; k += 16) boxes.push([ox + M[k + 12], oz + M[k + 14], Math.atan2(-M[k + 2], M[k]), TALL.bike]);
    walls.push(...c.walls.query(mx - R, mz - R, mx + R, mz + R));
  }
  const near = boxes.filter(([x, z]) => Math.hypot(x - mx, z - mz) < R), { n, at, lane } = nav.usual(e);
  let all = 0, free = 0;
  for (const dir of e.one ? [1] : [1, -1]) {
    const o = dir * at + (e.one ? 0 : (lane * n) / 2) - 0.35; // the driver sits on the left
    for (let s = 2; s < e.len; s += 2) {
      const [cx, cz, dx, dz] = nav.at(e, s, dir), ax = cx - dz * o, az = cz + dx * o;
      for (const [x, z] of spots) {
        const far = Math.hypot(x - ax, z - az);
        if (far < AHEAD[0] || far > AHEAD[1] || ((x - ax) * dx + (z - az) * dz) / far < SIDE) continue;
        const nx = (-(z - az) / far) * BODY * 0.5, nz = ((x - ax) / far) * BODY * 0.5;
        all += 2;
        for (const side of [-1, 1]) {
          const bx = x + nx * side, bz = z + nz * side;
          free += !near.some(([px, pz, h, half]) => crosses(ax, az, bx, bz, px, pz, h, half)) && !walls.some(([x0, z0, x1, z1]) => {
            const d = (bx - ax) * (z1 - z0) - (bz - az) * (x1 - x0); if (Math.abs(d) < 1e-9) return false;
            const u = ((x0 - ax) * (z1 - z0) - (z0 - az) * (x1 - x0)) / d, v = ((x0 - ax) * (bz - az) - (z0 - az) * (bx - ax)) / d;
            return u > 0 && u < 1 && v > 0 && v < 1;
          });
        }
      }
    }
  }
  return all ? free / all : 0;
}
export const PLAIN = 0.8, STILL = 0.65; // so much of it is wanted of a new place: a parked car or two may be in the way, but not a row. And so much is left at least when bins and parked cars have changed since
/** For the tests: enough of a scene's places are as good as when they were chosen. A page passes over the others (src/street/room.js), so not every change of the map needs new ones. good: whether each still is. */
export function holds(kind, good) {
  const n = good.filter(Boolean).length;
  if (n < good.length * 0.8) throw new Error(`${kind}: only ${n} of ${good.length} places on the map are still good. Run nice npx tsx --no-wasm-code-gc tools/seldom-places.mjs ${kind}`);
}
/** And a driver still comes by about as many of them as the budget counts on. */
export function meets(kind, now, was) {
  if (Math.abs(now / was - 1) > 0.3) throw new Error(`${kind}: a driver passes ${now} of the places in an hour, and not ${was}. Run nice npx tsx --no-wasm-code-gc tools/seldom-places.mjs ${kind}`);
}
/** The two who stand, as `seen` wants them; h: which way they look. */
export const both = ([x, z, h]) => [-0.74, 0.74].map((v) => [x - Math.sin(h) * v, z + Math.cos(h) * v]);

// ---------------------------------------------------------------- the places
const BUSY = ['Σύνταγμα', 'Ομόνοια', 'Πανεπιστήμιο', 'Μοναστηράκι', 'Βικτώρια', 'Αττική', 'Συγγρού-Φιξ', 'Ακρόπολη', 'Ευαγγελισμός', 'Αμπελόκηποι', 'Πανόρμου', 'Κεραμεικός', 'Νέος Κόσμος', 'Άγιος Ιωάννης', 'Δάφνη', 'Μεταξουργείο', 'Σταθμός Λαρίσης', 'Εθνική Άμυνα', 'Άγιος Αντώνιος', 'Σεπόλια', 'Μέγαρο Μουσικής'];
/** Beside the stairs that people come up, at the inner edge of the pavement and out of their way: [x, z, which way they look]. */
async function witnesses(t) {
  const out = [], { stations } = JSON.parse(readFileSync(inPublic('map/rail.json'), 'utf8'));
  for (const s of stations.filter((q) => BUSY.includes(q.name))) {
    let best = null;
    for (const [x, z] of s.ents) {
      await t.ready(x, z, 95);
      for (const back of [3.2, 2.6, 2, 1.6]) for (const tried = [...out]; ; ) {
        const p = run(t.at.kerb(x, z, 40, 1.15, back, tried)), far = p && Math.hypot(p.x - x, p.z - z);
        if (!p) break;
        tried.push(p);
        if (far < 5 || p.e.cls > 4) continue;
        const sight = seen(t, p.e, both([p.x, p.z, p.h])), worth = Math.min(sight, PLAIN) * 100 - far + back * 3; // nearer is better among those that one sees
        if (sight >= PLAIN && (!best || worth > best.worth)) best = { ...p, sight, worth };
      }
    }
    if (best) out.push(best), console.log(' ', s.name, name(t.nav, best.e), r1(best.x), r1(best.z), 'seen', r1(best.sight));
    else console.log('  none at', s.name);
    t.forget();
  }
  return out.map((p) => [r1(p.x), r1(p.z), r1(p.h)]);
}

const CENTRE = CITY.id === 'athens' ? [-200, -700, 3300] : [0, 0, 1e9]; // x, z and metres round it: further out hardly anybody passes

/** Corners of Plaka and round Ermou where people stroll and a cab gets near: x, z. */
const STROLLS = CITY.id === 'athens' ? { 'Ερμού, κάτω από το Σύνταγμα': [-84, -20], 'Ερμού, Καπνικαρέα': [-440, -85], 'Ερμού, προς Θησείο': [-1000, -170], 'Μητροπόλεως': [-420, 25], 'Μοναστηράκι': [-770, -110], 'Κυδαθηναίων': [-190, 330], 'Λυσικράτους': [-330, 520], 'Διονυσίου Αρεοπαγίτου': [-480, 640], 'Μακρυγιάννη': [-440, 720], 'Αδριανού': [-560, 130], 'Φιλελλήνων': [-120, 190], 'Αποστόλου Παύλου': [-1190, -60], 'Αιόλου': [-600, -160] } : {};
/** The barrel organ, at the kerb. */
async function laterna(t) {
  const out = [];
  for (const [at, [x, z]] of Object.entries(STROLLS)) {
    await t.ready(x, z, 80);
    let best = null;
    for (const back of [1.5, 1.1, 2.2]) { best = run(t.at.kerb(x, z, 70, 1.05, back, out)); if (best) break; }
    if (best && out.every((o) => Math.hypot(o.x - best.x, o.z - best.z) > 45)) out.push(best), console.log(' ', at, '->', name(t.nav, best.e), r1(best.x), r1(best.z));
    else console.log('  none at', at);
    t.forget();
  }
  return out.map((p) => [r1(p.x), r1(p.z), r1(p.h)]);
}

const GAP = [8.4, 13], BLOCKS = 120, ROWS = 90; // metres from the middle of one parked car to the next with a place free between them; metres between two chairs, and how many of them
const FLAT = [2.4, 9.5], NIGH = [2.5, 13]; // metres: how high above the street the balcony is, and how far from the chair
/** A free place in a row of parked cars of a street where people live, with a balcony over it: [x, z, which way the street goes, and she at her rail: x, metres above the street, z, which way she looks]. */
async function chair(t) {
  const { nav, city } = t, all = [];
  for (const e of nav.edges) if (e?.main && e.cls === 4 && !e.up && e.name && !e.bare && e.len > 50 && Math.hypot(e.pts[0][0] - CENTRE[0], e.pts[0][1] - CENTRE[1]) < CENTRE[2]) all.push({ e, k: rnd(Math.round(e.pts[0][0]), Math.round(e.pts[0][1]), 9) });
  const out = [];
  for (const { e } of all.sort((a, b) => a.k - b.k)) {
    if (out.length >= ROWS) break;
    const [mx, mz] = nav.at(e, e.len / 2, 1);
    if (out.some((o) => Math.hypot(o[0] - mx, o[1] - mz) < BLOCKS) || !(await t.ready(mx, mz, e.len / 2 + 20))) continue;
    const near = city.around(mx, mz, e.len / 2 + 10), rows = { 1: [], '-1': [] };
    for (const { d } of near) for (let k = 0; k < d.solid.length; k += 3) {
      const [x, z, h] = [d.solid[k], d.solid[k + 1], d.solid[k + 2]], hit = nav.nearest(x, z, e.hw + 1, (q) => q === e);
      if (!hit) continue;
      const [cx, cz, dx, dz] = nav.at(e, hit.s, 1), o = (x - cx) * -dz + (z - cz) * dx;
      if (Math.abs(Math.cos(h) * dx + Math.sin(h) * dz) > 0.98 && Math.abs(o) > e.hw - 1.5) rows[o > 0 ? 1 : -1].push({ s: hit.s, o });
    }
    let best = null;
    for (const row of Object.values(rows)) {
      row.sort((a, b) => a.s - b.s);
      for (let i = 1; i < row.length; i++) {
        const [a, b] = [row[i - 1], row[i]], s = (a.s + b.s) / 2, o = (a.o + b.o) / 2;
        if (b.s - a.s < GAP[0] || b.s - a.s > GAP[1] || Math.abs(a.o - b.o) > 0.25 || s < 10 || s > e.len - 10) continue;
        const [cx, cz, dx, dz] = nav.at(e, s, 1), x = cx - dz * o, z = cz + dx * o;
        if (nav.offRoad(x, z) || !t.at.clear(x, z, 0.8, 1.2)) continue;
        const her = rail(t, near, x, z);
        if (her && (!best || her.d < best.d)) best = { d: her.d, at: [r1(x), r1(z), r1(Math.atan2(dz, dx)), ...her.at] };
      }
    }
    if (best) out.push(best.at), console.log(' ', name(nav, e), ...best.at);
    t.forget();
  }
  return out;
}
/** The rails of balconies, each by its first corner, found as `balconies` in src/street/places.js does. */
function rails(P) {
  const out = [];
  for (let v = 0, n = P.length / 3 - 3; v < n; v += 4) {
    const a = v * 3, b = a + 3, d = a + 6;
    if (Math.abs(P[d + 1] - P[b + 1] - 1.02) < 0.004 && Math.abs(P[a + 1] - P[b + 1]) < 0.004 && Math.hypot(P[b] - P[a], P[b + 2] - P[a + 2]) > 2.1) out.push(v);
  }
  return out;
}
/** The nearest balcony that looks at x, z. */
function rail({ city }, near, x, z) {
  let best = null;
  for (const c of near) {
    const { pos: P, nrm: N } = c.d.built, ox = c.group.position.x, oz = c.group.position.z;
    for (const v of rails(P)) {
      const a = v * 3, b = a + 3;
      const nx = N[v * 4] / 127, nz = N[v * 4 + 2] / 127, px = ox + (P[a] + P[b]) / 2, pz = oz + (P[a + 2] + P[b + 2]) / 2, dx = x - px, dz = z - pz, far = Math.hypot(dx, dz), up = P[a + 1] - city.H(px, pz);
      if (far < NIGH[0] || far > NIGH[1] || up < FLAT[0] || up > FLAT[1] || (dx * nx + dz * nz) / far < 0.5) continue;
      const score = far + up * 0.8;
      if (!best || score < best.d) best = { d: score, at: [r1(px - nx * 0.46), r1(up), r1(pz - nz * 0.46), r1(Math.atan2(nz, nx))] };
    }
  }
  return best;
}

// ---------------------------------------------------------------- how often one drives past
const PACE = 7, HOURS = 400, TRIP = [900, 5500]; // m/s that a cab makes with lights and all (rare.js), hours that are driven here, metres of a fare
/** How many different ones of these places a driver passes in an hour within `near` metres, if every one of them has its scene. */
export function passes(nav, spots, near = 28) {
  const goes = nav.places.famous.map((q) => nav.nearest(q[2] / 10, q[3] / 10, 60, (e) => e.main && e.cls < 5)).filter(Boolean), cell = new Hash(60);
  spots.forEach((p, k) => cell.insert(p[0] - near, p[1] - near, p[0] + near, p[1] + near, { p, k }));
  let n = 0, seed = 7;
  const luck = () => rnd(seed++, 3, 1), any = () => goes[Math.floor(luck() * goes.length)];
  let at = any();
  for (let h = 0; h < HOURS; h++) {
    const met = new Set();
    for (let left = PACE * 3600; left > 0; ) {
      const to = any(), far = Math.hypot(to.x - at.x, to.z - at.z), way = far > TRIP[0] && far < TRIP[1] && nav.route(at, 0, to);
      if (!way) { if (luck() < 0.02) at = any(); continue; }
      left -= way.dist, at = to;
      for (const { e, dir } of way.legs) for (let s = 6; s < e.len; s += 14) { const [x, z] = nav.at(e, s, dir); for (const { p, k } of cell.query(x - 1, z - 1, x + 1, z + 1)) if (Math.hypot(p[0] - x, p[1] - z) < near) met.add(k); }
    }
    n += met.size;
  }
  return n / HOURS;
}

export const NEAR = { laterna: 45, chair: 16 }; // metres from which it is met, where that is not the usual: an organ is heard, and a chair is only met in its own street
const KINDS = { witnesses, laterna, chair };
if (process.argv[1]?.endsWith('seldom-places.mjs')) {
  const file = inCity('seldom-map.js'), was = existsSync(file) ? (await import(file)).default : {}, only = process.argv.slice(2), t = await town(), now = {};
  for (const [kind, find] of Object.entries(KINDS)) {
    if (only.length && !only.includes(kind)) { if (was[kind]) now[kind] = was[kind]; continue; }
    console.log(kind);
    const at = await find(t), met = Math.round(passes(t.nav, at, NEAR[kind]) * 100) / 100;
    now[kind] = { met, at };
    console.log(' ', at.length, 'places,', met, 'of them passed in an hour; wanted', SELDOM[kind]);
  }
  writeFileSync(file, `// Where the odd scenes of ${CITY.id} may turn up, in metres. Made by tools/seldom-places.mjs.\n// met: how many of the places a driver passes in an hour at the wheel\nexport default {\n${Object.entries(now).map(([k, { met, at }]) => `  ${k}: { met: ${met}, at: ${JSON.stringify(at)} },`).join('\n')}\n};\n`);
}
