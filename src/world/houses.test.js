import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { X0, Z0, CHUNK } from '../../tools/geo.mjs';
import { beside, church, forsaken, lived, PICTURES, scaffold, within } from './houses.js';
import { LampLight } from './lamplight.js';
import { housePictures } from './pictures.js';

const text = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
// the worker without a page: its files come from the disk, and its canvas swallows everything
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.fetch = async (u) => new Response(fs.readFileSync(new URL(`../../public${new URL(u, 'http://x').pathname}`, import.meta.url)));
const { work } = await import('./chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok));
const height = fs.readFileSync(new URL('../../public/map/height.bin', import.meta.url)), start = (fine) => ask({ type: 'init', height: new Uint8Array(height).buffer, look: true, squares: 3, fine });
const PIECES = [[24, 32], [18, 17], [20, 25], [22, 23], [18, 26]]; // Pangrati, Patision, Kolonaki, Lycabettus with its theatre alone, Plaka

/** One piece of the city as a good machine gets it. */
const piece = async (i, j) => {
  await start(true);
  const { r: base } = await ask({ type: 'base', i, j }), { r: detail } = await ask({ type: 'detail', i, j });
  return { base, detail, m: base.bld, ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK };
};
/** Every upright wall of a mesh of houses: seed, style, what it looks out on, floors, and the four numbers of its bays. */
const walls = (m) => Array.from({ length: m.pos.length / 3 }, (_, v) => v).filter((v) => m.info[v * 4 + 2] < 3).map((v) => ({ v, seed: m.info[v * 4], style: m.info[v * 4 + 1], flag: m.info[v * 4 + 2], floors: m.info[v * 4 + 3], empty: m.bal[v * 4 + 3], row: m.uv[v * 2 + 1] }));
const HOUSE = { style: 1, rings: [[[0, 0], [12, 0], [12, 9], [0, 9]]] };

test('about one old house in ten is left to fall down, and never one with a shop that is really there', () => {
  let n = 0;
  for (let seed = 0; seed < 256; seed++) {
    if (!forsaken({ ...HOUSE, seed, shops: [[40, 40]] })) continue;
    n++;
    assert.ok(!forsaken({ ...HOUSE, seed, shops: [[40, 40], [5, -0.4]] }) && !forsaken({ ...HOUSE, seed, kept: true }) && !forsaken({ ...HOUSE, seed, style: 0 }));
  }
  assert.ok(n > 10 && n < 40);
});

test('the shader bricks up the windows of those houses and of no others', async () => {
  const seen = { empty: 0, shop: 0, lived: 0 };
  for (const w of walls((await piece(16, 27)).m)) {
    if (w.style !== 1) continue;
    const number = forsaken({ ...HOUSE, seed: w.seed });
    if (w.empty) assert.ok(number);
    seen[w.empty ? 'empty' : number ? 'shop' : 'lived']++;
  }
  assert.ok(seen.empty > seen.shop && seen.shop && seen.lived > seen.empty, JSON.stringify(seen)); // four houses there have the number and a shop
  assert.ok(!/seed \* 37\. \+ 11/.test(text('./materials.js'))); // it no longer works this out by itself: it cannot know about the shops
});

test('windows in the drum of a dome, also on a church of one or two floors', async () => {
  for (const [i, j] of [[13, 26], [12, 24]]) {
    const all = walls((await piece(i, j)).m).filter((w) => w.style === 4), drums = all.filter((w) => w.flag === 2 && w.row === 2);
    assert.ok(drums.length && drums.every((w) => w.floors > 2)); // the shader draws nothing above the floors a house has
    assert.ok(all.some((w) => w.row < 1 && w.floors < 3)); // there was such a church
  }
});

test('no lamp hangs in the air beside a house that was made lower', async () => {
  for (const [i, j] of [[10, 27], [11, 3], [13, 15], [13, 16]]) {
    const { m, detail: { brackets: B, glows }, ox, oz } = await piece(i, j);
    assert.ok(B.length);
    for (let k = 0; k < B.length; k += 16) {
      const p = [ox + B[k + 12], oz + B[k + 14]], tops = [];
      for (let q = 0; q < m.col.length; q += 5) if (beside(p, [m.col[q], m.col[q + 1]], [m.col[q + 2], m.col[q + 3]]) < 0.3) tops.push(m.col[q + 4]);
      assert.ok(!tops.length || B[k + 13] + 5.5 < Math.max(...tops) + 1, `${i}_${j} ${p}`);
    }
  }
});

test('nobody dries washing or keeps a bicycle on the balcony of an office', () => {
  const drawn = (style) => {
    const seen = new Set(), P = { quad: (a, b, c, d, n, layer) => (seen.add(layer), { part() {} }) };
    for (let seed = 0; seed < 400; seed++) lived(P, { b: { style, seed, fh: 3.1, tint: 0 }, i: 0, bay: 3, at: (u, o, v) => [u, v, o], N3: [0, 0, 1], R3: [1, 0, 0], D: 1.25, u0: 0.1, u1: 8.9, last: 3, awnings: false, fine: true }, 1, 4, [[0, 3]]);
    return seen;
  };
  const home = drawn(0), office = drawn(2), { cloth, things, glazing } = PICTURES;
  for (const layer of [cloth, things, glazing]) assert.ok(home.has(layer) && !office.has(layer), `${layer}`);
  assert.ok(office.size); // plants they have
});

test('a scaffold stands on the pavement: over a narrow one its outer row hangs from the inner', () => {
  const feet = (room) => {
    const out = [], P = { quad: () => ({ part() {} }), thin: (a) => out.push(a) };
    scaffold(P, (u, o, v) => [u, v, o], 9, 100, 112, [0, 0, 1], [1, 0, 0], 0xffffff, room);
    return out.filter((a) => a[1] < 100.5).map((a) => a[2]);
  };
  assert.ok(Math.max(...feet(() => 1.2)) < 0.6 && Math.max(...feet(() => 3)) > 1.4);
  assert.equal(new Set(feet((u) => (u < 4 ? 1 : 3))).size, 2);
});

test('no shop sign over a ground floor that is open', async () => {
  let open = 0;
  for (const [i, j] of [[24, 32], [11, 3], [13, 16]]) {
    const { m, detail } = await piece(i, j), S = detail.signs.pos, lit = detail.signs.glow;
    for (let v = 0; v + 3 < m.pos.length / 3; v++) {
      if (m.nrm[v * 4 + 1] !== -127) continue; // a ceiling: four corners, the last two at the front
      const [a, b, c, d] = [0, 1, 2, 3].map((k) => [m.pos[(v + k) * 3], m.pos[(v + k) * 3 + 2]]), y = m.pos[v * 3 + 1], long = Math.hypot(c[0] - d[0], c[1] - d[1]);
      v += 3;
      if (Math.hypot(a[0] - d[0], a[1] - d[1]) < 4) continue; // an arcade: its shops are there
      open++;
      for (let k = 0; k < S.length; k += 12) {
        // the middle of a board that lies along the front
        const p = [(S[k] + S[k + 6]) / 2, (S[k + 2] + S[k + 8]) / 2], h = (S[k + 1] + S[k + 7]) / 2, u = ((p[0] - d[0]) * (c[0] - d[0]) + (p[1] - d[1]) * (c[1] - d[1])) / long;
        assert.ok(!(beside(p, c, d) < 0.3 && u > 0.3 && u < long - 0.3 && h > y - 1.2 && h < y + 1.4), `${i}_${j}: ${p}`);
      }
    }
  }
  assert.ok(open);
});

test('every picture a machine is asked to draw is there: the first ones for all, the rest where there is room', () => {
  const all = Object.values(PICTURES), from = all[0];
  assert.deepEqual(all, all.map((_, k) => from + k));
  assert.equal(housePictures(null, true).length, all.length);
  assert.equal(housePictures(null, false).length, PICTURES.advert - from + 1);
});

test('arcades, scaffolds and open ground floors stop no car: what is solid is the same on every machine, and nothing has a hole in its numbers', async () => {
  let more = 0;
  for (const [i, j] of PIECES) {
    const out = [];
    for (const fine of [false, true]) {
      await start(fine);
      const base = await ask({ type: 'base', i, j }), detail = await ask({ type: 'detail', i, j });
      assert.ok(!base.error && !detail.error, base.error || detail.error);
      for (const m of [base.r.bld, detail.r.props]) {
        assert.ok(m.pos.every(Number.isFinite) && (m.uv || m.pos).every(Number.isFinite));
        assert.ok(m.idx.reduce((a, k) => Math.max(a, k), -1) < m.pos.length / 3);
      }
      const top = detail.r.props.lay.reduce((a, k) => Math.max(a, k), 0);
      assert.ok(top <= (fine ? PICTURES.scaffold : PICTURES.advert) + 5, `picture ${top}`); // the smaller machines have no more than that, the three of grounds.js and the two of quarters.js
      out.push([base.r, detail.r]);
    }
    const [[a, c], [b, d]] = out;
    assert.deepEqual(a.solid, b.solid), assert.deepEqual(c.solid, d.solid);
    more += b.bld.idx.length - a.bld.idx.length;
  }
  assert.ok(more > 0); // there was something to compare
});

test('a church builds upwards only: no arm, dome or tower hangs out over the street, on whatever outline', () => {
  const turned = (r, a) => r.map(([x, z]) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)]), size = (r) => Math.abs(r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
  const shapes = { hall: [[0, 0], [24, 0], [24, 14], [0, 14]], cross: [[0, 6], [8, 6], [8, 0], [18, 0], [18, 6], [28, 6], [28, 14], [18, 14], [18, 20], [8, 20], [8, 14], [0, 14]], chapel: [[0, 0], [8, 0], [8, 5], [0, 5]], wedge: [[0, 0], [30, 0], [0, 4]], shed: [[0, 0], [3, 0], [3, 2], [0, 2]] };
  const away = (p, r) => (within(p, r) ? 0 : Math.min(...r.map((a, i) => { const b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]); })));
  const built = {};
  for (const [name, shape] of Object.entries(shapes)) for (let k = 0; k < 7; k++) {
    const ring = turned(shape, k * 0.9), pts = [];
    const done = church({ rings: [ring], area: size(ring), top: 9, seed: 100 + k }, (r, y0, y1) => { assert.ok(y1 > y0); for (const p of r) pts.push([p[0], y0, p[1]], [p[0], y1, p[1]]); }, (at, n, t) => { assert.ok(at.length === n.length && at.length === t.length); pts.push(...at); });
    built[name] = done;
    if (!done) assert.equal(pts.length, 0); // nothing half built: the old roof goes there
    for (const p of pts) assert.ok(p.every(Number.isFinite) && p[1] > 7.5 && p[1] < 28 && away([p[0], p[2]], ring) < 0.8, `${name} ${k}: ${p}`);
  }
  assert.deepEqual(built, { hall: true, cross: true, chapel: true, wedge: false, shed: false });
});

test('the lamps, cars, bins and traffic lights that one sees from afar are those that stand there from close by', async () => {
  let stood = 0;
  for (const [i, j] of [[13, 27], [18, 26], [18, 17]]) {
    const { base: { afar }, detail } = await piece(i, j), { boxes, count: [cars, cabins, scooters, posts, heads, bins], ids, lights } = afar;
    const near = [...LampLight.ofChunk(detail.lamps, [], 0, 0), ...Array.from({ length: detail.brackets.length / 16 }, (_, k) => [...detail.brackets.subarray(k * 16 + 12, k * 16 + 15)]).flat()], n = detail.lamps.length / 16;
    assert.equal(lights.length / 7, n + detail.brackets.length / 16);
    for (let k = 0; k < n; k++) for (let q = 0; q < 7; q++) assert.ok(Math.abs(lights[k * 7 + q] - near[k * 7 + q]) < 0.1, `post ${k}: ${q}`);
    for (let k = n, q = n * 7; k < lights.length / 7; k++, q += 3) assert.ok(Math.abs(Math.hypot(lights[k * 7] - near[q], lights[k * 7 + 2] - near[q + 2]) - 1.75) < 0.01);
    assert.deepEqual(afar.signals, detail.signals);
    assert.equal(boxes.length / 16, cars + cabins + scooters + posts + heads + bins);
    assert.ok(boxes.every(Number.isFinite));
    assert.equal(scooters, detail.scooters.length / 16);
    const parked = detail.cars.flatMap(({ m, v }) => Array.from(v, (id, k) => [m[k * 16 + 12], m[k * 16 + 14], id]));
    assert.equal(parked.length, cars);
    for (let k = 0; k < cars; k++) assert.ok(parked.some(([x, z, id]) => id === ids[k] && Math.hypot(x - boxes[k * 16 + 12], z - boxes[k * 16 + 14]) < 0.15));
    for (let k = boxes.length / 16 - bins; k < boxes.length / 16; k++) { // on the road, and solid
      const x = X0 + i * CHUNK + boxes[k * 16 + 12], z = Z0 + j * CHUNK + boxes[k * 16 + 14];
      assert.ok(Array.from({ length: detail.spots.length / 3 }, (_, q) => detail.spots.slice(q * 3, q * 3 + 3)).some(([X, Z, g]) => g > 0.9 && Math.hypot(X - x, Z - z) < 0.1));
    }
    stood += bins;
  }
  assert.ok(stood > 10);
});
