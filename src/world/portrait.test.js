import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { CORNERS, portraitsOf } from '../cities/athens/portraits/index.js';
import { nth } from './numbers.js';
import { ashore, build, forced, glows, pose, sellers, tend, UNLIT, walls, write } from './portrait.js';
import { MOVED } from '../cities/athens/portraits/moved.js';
import { strip } from '../../tools/aside.mjs';
import { look, noted } from '../../tools/measured.mjs';
import { open, whole } from '../../tools/halfup.mjs';
import { onStreet } from '../game/decks.js';

const files = await Promise.all(Object.entries(CORNERS).map(async ([name, [pieces, load]]) => [name, pieces, (await load()).PORTRAITS])), all = files.flatMap(([, , of]) => Object.values(of)).flatMap((piece) => Object.entries(piece)), sit = (seed, p) => { const b = { seed: +seed, rings: [] }; pose(b, p, 2500, -500); b.y = 60; return b; };
/** A piece as the map has it. */
const mapOf = (key) => open(['south', 'levels', 'map'].map((d) => new URL(`../../public/${d}/c/${key}.bin`, import.meta.url)).find((f) => existsSync(f)));
const area = (r) => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

test('a corner is asked for by the pieces of the map that its houses stand on, and no house has two portraits', () => {
  for (const [name, pieces, of] of files) assert.deepEqual([...pieces].sort(), Object.keys(of).sort(), name);
  const houses = files.flatMap(([, , of]) => Object.entries(of).flatMap(([k, l]) => Object.keys(l).map((seed) => `${k}/${seed}`)));
  assert.equal(new Set(houses).size, houses.length);
  assert.equal(new Set(all.map(([, p]) => p.name)).size, all.length); // their pictures are kept by name
});
test('a portrait goes round the way houses of the map do, and its parts fill each front from end to end', () => {
  for (const [seed, p] of all) {
    assert.equal(+seed, p.seed);
    const b = sit(seed, p), ring = b.rings[0];
    assert.ok(area(ring) > 0, p.name);
    assert.ok(Math.abs(area(ring) - area(p.ring)) < 1.5, `${p.name}: parts in one line leave the house as large as it was`);
    for (const [i, parts] of Object.entries(p.storeys)) {
      const A = p.ring[i], B = p.ring[(+i + 1) % p.ring.length], long = Math.hypot(A[0] - B[0], A[1] - B[1]);
      parts.forEach(([to], k) => assert.ok(to > (k ? parts[k - 1][0] : 0), p.name));
      assert.ok(Math.abs(parts.at(-1)[0] - long) < 0.1, `${p.name}, front ${i}: ${parts.at(-1)[0]} of ${long.toFixed(2)}`);
    }
  }
});
test('everything in it can be built: no number is missing, every picture is there, and nothing floats away from the house', () => {
  const near = (b, [x, y, z]) => assert.ok([x, y, z].every(Number.isFinite) && Math.min(...b.rings[0].map((q) => Math.hypot(q[0] - x, q[1] - z))) < 20 && y > 58 && y < 60 + b.height + 5, `${b.portrait.name}: ${[x, y, z]}`);
  for (const [seed, p] of all) {
    const b = sit(seed, p), used = new Set(), L = new Proxy({}, { get: (_, k) => { assert.ok(['plain', 'bars', 'ornate', 'canvas', 'plant', 'glass', 'net'].includes(k), k); return 0; } });
    walls(b, (four, n, bays, storey, layer, room) => { four.forEach((q) => near(b, q)); assert.ok(bays > 0 && room < 16 && (layer === null || (Number.isInteger(layer) && forced(layer) < 256))); });
    build({ quad: (...q) => (q.slice(0, 5).forEach((v, k) => (k < 4 ? near(b, v) : assert.ok(v.every(Number.isFinite)))), { bend: (...n) => n.flat().forEach((v) => assert.ok(Number.isFinite(v))) }), box: (o, r, n, hr, hn, h) => { near(b, o); assert.ok(hr > 0 && hn > 0 && h > 0, p.name); } }, L, b);
    write(b, (key, w, h, draw) => { assert.ok(w > 0 && w <= 2048 && h > 0 && typeof draw === 'function', key); used.add(key.slice(p.name.length + 1)); }, (_, x, y, z) => near(b, [x, y, z]));
    assert.deepEqual([...used].sort(), Object.keys(p.pictures).sort(), p.name);
    for (const g of glows(b)) assert.ok(g.length === 7 && g.every(Number.isFinite));
  }
});
test('the wall shader does as it is told where a portrait says what is in a bay', () => {
  const glsl = readFileSync(new URL('./materials.js', import.meta.url), 'utf8');
  assert.equal(forced(0), 200);
  assert.ok(glsl.indexOf('if (vBal.w > 199.5) return int(vBal.w + .5) - 200;') < glsl.indexOf('if (style == 4) return mod('));
});

/** A house of ten by ten metres whose front looks north, with whatever else is given. */
const house = (more = {}) => { const b = { seed: 1, rings: [] }; pose(b, { name: 'x', at: [0, 0], seed: 1, levels: 3, gf: 4, fh: 3, back: 0, first: 1, paint: 0xffffff, ring: [[0, 0, 1], [10, 0, 0], [10, 10, 0], [0, 10, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[10, 'flats']] }, plain: [], panes: [], boards: [], pictures: {}, ...more }, 0, 0); b.y = 0; return b; };
/** What it has written on it: the arguments of every call of flat. */
const written = (b) => { const out = []; write(b, (key, w, h, draw) => ({ key, w, h, draw }), (...a) => out.push(a)); return out; };

test('a board without light is told apart from the signs that shine a little by themselves', () => {
  const b = house({ boards: [['N', 1, 3, 1, 2, 0.1, 'a'], ['N', 1, 3, 1, 2, 0.1, 'a', 0], ['N', 1, 3, 1, 2, 0.1, 'a', 0.4]], pictures: { a: [10, 10, () => {}] } });
  assert.deepEqual(written(b).map((a) => a[7]), [UNLIT, UNLIT, 0.4]);
  assert.ok(readFileSync(new URL('./materials.js', import.meta.url), 'utf8').includes('abs(vGlow.x - ${UNLIT.toFixed(2)}) < .005 ? 0. : .16'));
});

test('a board can lean, and lie on the awning under it', () => {
  const b = house({ cloths: [['N', 0, 4, 3, 1.2, 0.6, 0]], boards: [['N', 1, 3, 2.5, 2.9, 0, 'a', 0, 'cloth'], ['N', 5, 7, 2, 3, 0.8, 'a', 0, 0.4]], pictures: { a: [10, 10, () => {}] } });
  const [cloth, own] = written(b), [n] = [b.portrait.frames.N.n];
  const out = (a) => a[1] * n[0] + a[3] * n[1] - (b.portrait.frames.N.at(0)[0] * n[0] + b.portrait.frames.N.at(0)[2] * n[1]);
  assert.ok(Math.abs(cloth[9] - 0.8) < 1e-9 && Math.abs(out(cloth) - (0.02 + 0.6 + 0.045)) < 0.01, `${cloth[9]} ${out(cloth)}`); // the middle of it is 0.3 below the edge at the wall
  assert.ok(own[9] === 0.4 && Math.abs(out(own) - 0.6) < 1e-9);
  for (const [, p] of all) for (const [f, u0, u1, , , , pic, , lean] of p.boards || []) if (lean === 'cloth') assert.ok((p.cloths || []).some(([g, a, z]) => g === f && a < (u0 + u1) / 2 && z > (u0 + u1) / 2), `${p.name} ${pic}: no awning there`);
});

// the worker without a page, as in houses.test.js
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.location ??= { search: '?q=light' };
globalThis.matchMedia ??= () => ({ matches: false });
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.fetch = async (u) => new Response(readFileSync(new URL(`../../public${new URL(u, 'http://x').pathname}`, import.meta.url)));
const { sheet, work } = await import('./chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok));
const start = (fine) => ask({ type: 'init', height: new Uint8Array(readFileSync(new URL('../../public/map/height.bin', import.meta.url))).buffer, look: true, squares: 3, fine });
await start(true);
/** The piece of a corner while something of the portraits on it is changed. */
const PLACE = [16, 21], sits = Object.values((await portraitsOf(PLACE.join('_'))));
const piece = async (type, change = {}) => {
  const old = sits.map((p) => ({ ...p })); sits.forEach((p) => Object.assign(p, change));
  const { r, error } = await ask({ type, i: PLACE[0], j: PLACE[1] }); sits.forEach((p, k) => { for (const key in change) old[k][key] === undefined ? delete p[key] : (p[key] = old[k][key]); });
  assert.ok(!error, error);
  return r;
};
const coloured = ({ props: { col } }, hex) => { let n = 0; for (let k = 0; k < col.length; k += 16) n += ((col[k] << 16) | (col[k + 1] << 8) | col[k + 2]) === hex; return n; };

test('a portrait can say what railings and awnings its flats have, and that they have none', async () => {
  const plain = await piece('detail'), [made, bare, cloth, none] = await [{ rail: 'bars', iron: 0x123456 }, { rail: 'none' }, { cloth: 0x654321 }, { cloth: false }].reduce(async (all, flats) => [...(await all), await piece('detail', { flats })], []);
  assert.ok(!coloured(plain, 0x123456) && coloured(made, 0x123456) > 20);
  assert.ok(made.props.lay.length - bare.props.lay.length >= 4 * 3 * 7, 'three sides of each');
  assert.ok(coloured(cloth, 0x654321) > 10 && !coloured(plain, 0x654321) && none.props.lay.length < cloth.props.lay.length);
});

test('a corner can take away what the map has before its houses: trees, poles, walls and what lies about', () => {
  const at = (x, z) => [x * 50, z * 50], row = (...xs) => xs.flatMap((x) => [...at(x, -2), 0, 100]), felled = [];
  const c = () => ({ ox: 0, oz: 0, portraits: { street: [{ ...house().portrait, frames: { N: { wall: 0 } }, street: [['clear', 'N', 3, 2, 1]] }] }, s: { trees: Int16Array.from(row(1, 5, 7, 9)), stuff: Int16Array.from(row(6.5, 7.5, 9)), fences: Int16Array.from([...at(6, -2), ...at(8, -2), 20, 0, ...at(0, -2), ...at(4, -2), 20, 0]) } });
  const all = c(); tend(all, 250, (ox, oz, gone) => felled.push(gone(7.4, -2.3), gone(8.4, -2)));
  assert.deepEqual([[...all.s.trees].filter((_, k) => k % 4 === 0), all.s.stuff.length, all.s.fences.length, felled], [[50, 250, 450], 4, 6, [true, false]]); // u runs from the right end of this wall as the map has it: 3 is at x = 7
  const some = c(); some.portraits.street[0].street = [['clear', 'N', 3, 2, 1, 'tree']]; tend(some, 250, () => assert.fail('no pole was meant'));
  assert.deepEqual([some.s.trees.length, some.s.stuff.length, some.s.fences.length], [12, 12, 12]);
  tend({ portraits: null }, 250), tend({ portraits: {} }, 250);
});

test('and it can put there what the photographs show: a kiosk, trees, a bench', async () => {
  const c = { ox: 0, oz: 0, kiosks: [], portraits: { street: [{ ...house().portrait, frames: { N: { wall: 0 } }, at: [100, 100], street: [['kiosk', 'N', 2, 4, 3], ['palm', 'N', 5, 3, 0.8], ['bench', 'N', 6, 1, 90], ['clear', 'N', 5, 3, 2]] }] }, s: {} };
  tend(c, 250, () => {});
  assert.deepEqual([[...c.s.trees], [...c.s.stuff], c.kiosks], [[5250, 4850, 4, 80], [5200, 4950, -1571, 5], [[5400, 4800, 3142, 300]]]);
  assert.ok(c.rooted.has('5250,4850'), 'the map may turn its own mulberries into other trees, not these');
  tend({ ...c, portraits: { street: c.portraits.street.map((p) => ({ ...p, at: [300, 100] })) } }, 250, () => {}), assert.equal(c.kiosks.length, 1);
  const known = ['clear', 'kiosk', 'orange', 'mulberry', 'pine', 'cypress', 'palm', 'plane', 'bush', 'thicket', 'fan', 'scooter', 'planter', 'cabinet', 'bench', 'bollard', 'basket', 'lamp'];
  for (const [seed, p] of all) for (const [what, f, u, o] of p.street || []) assert.ok(known.includes(what) && p.frames[f] && u > -40 && u < 60 && (what === 'clear' || o > 0.2 || u < 0 || u > sit(seed, p).portrait.frames[f].len) && o < 30, `${p.name}: ${what} ${f} ${u} ${o}`);
});

test('a piece of the map with a planted tree can be built, and a mulberry stays a mulberry', async () => {
  const has = (piece) => Object.values(piece).some((p) => p.street?.some(([what]) => what === 'mulberry')), [key, piece] = files.flatMap(([, , of]) => Object.entries(of)).find(([, piece]) => has(piece)) || [];
  if (!key) return;
  const [i, j] = key.split('_').map(Number), c = { ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK, kiosks: [], s: { kerb: mapOf(key).s.kerb }, portraits: await portraitsOf(key) };
  tend(c, CHUNK, () => {});
  const { r, error } = await ask({ type: 'base', i, j }); assert.ok(!error, error);
  for (let k = 0; k < c.s.trees.length; k += 4) if (c.s.trees[k + 2] === 1) assert.ok(Array.from({ length: r.trees[1].length / 16 }, (_, n) => n * 16).some((n) => Math.hypot(r.trees[1][n + 12] - c.s.trees[k] / 50, r.trees[1][n + 14] - c.s.trees[k + 1] / 50) < 0.1), key);
});

test('a house may have no plain walls, or no windows', () => {
  const b = house({}), got = []; delete b.portrait.plain, delete b.portrait.panes;
  walls(b, (...q) => got.push(q)); assert.deepEqual(got, []);
});

test('round pillars, corners and canopies come of one line, and look round', () => {
  const b = house({ rounds: [['N', 2, 1, 0.2, 0, 3, 0x111111], ['N', 5, 0, 2, 3, 3.3, 0x222222, -90, 90], ['N', 9, -1, 1, 0, 4, 0x333333, 0, 90, null], ['N', 9, -1, 1, 4, 7, 0, 0, 90, 21, 3, 15, 1]] }), { at, r, n } = b.portrait.frames.N, quads = [], panes = [];
  build({ quad: (...q) => { const one = { q, bent: null }; quads.push(one); return { bend: (...e) => (one.bent = e) }; } }, { plain: 0 }, b), walls(b, (...q) => panes.push(q));
  const count = (col, of) => quads.filter(({ q, bent }) => q[6] === col && !!bent === of).length;
  assert.deepEqual([count(0x111111, true), count(0x111111, false), count(0x222222, true), count(0x222222, false)], [8, 4, 16, 16]); // a lid on the pillar, above and below on the canopy
  for (const { q: [a, e, , , N, , col], bent } of quads) if (bent) {
    const c = col === 0x111111 ? at(2, 1) : at(5, 0), side = [e[0] - a[0], e[2] - a[2]], away = [a[0] - c[0], a[2] - c[2]], l = Math.hypot(...away);
    assert.ok(Math.abs(bent[0][0] * away[0] + bent[0][2] * away[1] - l) < 1e-9 && side[0] * -N[2] + side[1] * N[0] < 0); // its edges look straight away from the middle, and it is seen from outside
  }
  assert.equal(panes.length, 4 + 3), assert.deepEqual(panes.slice(-3).map((p) => p.slice(2, 6)), Array(3).fill([1, 1, 21, 15]));
  const [first, last] = [panes.at(-3)[1][0], panes.at(-1)[1][1]]; assert.ok(Math.abs(first[0] - n[0]) < 1e-9 && Math.abs(last[0] - r[0]) < 1e-9 && Math.abs(last[2] - r[1]) < 1e-9);
});

test('there is a net for scaffolds, and a machine without its picture gets cloth instead', async () => {
  const p = sits[0], rails = [[Object.keys(p.frames)[0], 0, 4, 1, 6, 1, 'net', 0xabcdef]], old = p.rails;
  const layers = ({ props: { col, lay } }) => [...lay].filter((_, k) => ((col[k * 4] << 16) | (col[k * 4 + 1] << 8) | col[k * 4 + 2]) === 0xabcdef);
  p.rails = rails;
  const fine = await piece('detail'); await start(false); const less = await piece('detail'); await start(true);
  old ? (p.rails = old) : delete p.rails;
  assert.deepEqual([layers(fine), layers(less)], [[24, 24, 24, 24], [4, 4, 4, 4]]);
});

test('the numbers beside the doors take nothing from the houses round a measured one', async () => {
  const was = globalThis.fetch, without = await piece('detail'), of = nth(...PLACE), n = 3000;
  globalThis.fetch = async (u) => (String(u).includes('numbers/') ? new Response(Uint16Array.of(of, n, ...Array(n).fill(7))) : was(u));
  const got = await piece('detail'); globalThis.fetch = was;
  const corners = ({ props: { col } }) => col.length / 4, plates = corners(got) - corners(without);
  assert.ok(plates > 0 && plates % 4 === 0, `${plates}`);
  assert.ok(got.props.pos.every(Number.isFinite));
});

test('the walls of a measured house are drawn by its own plan', async () => {
  const p = sits[0];
  const [front] = Object.keys(p.frames).filter((f) => !p.frames[f].from && p.storeys[p.frames[f].wall]);
  const { ware } = (await piece('base', { plain: undefined, panes: undefined, worn: { [front]: 128 / 255 } })).bld; // without what lies on them, so that nothing else is worn
  assert.ok(ware.some((v, k) => k % 4 === 3 && v === 128 && !ware[k - 3]));
});

test('how worn a front is reaches its walls and nothing else', async () => {
  const p = sits[0], [front] = Object.keys(p.frames).filter((f) => !p.frames[f].from && p.storeys[p.frames[f].wall]), b = house({ plain: [['N', 0, 4, 0, 4, 0, 1], ['N', 4, 8, 0, 4, 0, 1, 0.2]], panes: [['N', 1, 2, 1, 2, 0.1, 7, 15]], worn: { N: 0.6 } }), got = [];
  walls(b, (...q) => got.push(q[7])); assert.deepEqual([got, b.rings[0][0][5].ware], [[0.6, 0.2, undefined], [0, 0, 0, 153]]);
  const marked = ({ ware, info }) => { const seeds = new Set(); let n = 0; for (let k = 0; k < ware.length; k += 4) if (ware[k + 3] === 128 && !ware[k]) n++, seeds.add(info[k]); return [n > 0, [...seeds]]; };
  const [now, seeds] = marked((await piece('base', { worn: { [front]: 128 / 255 } })).bld), theirs = sits.map((q) => q.seed & 255); // every measured house of the piece is told so
  assert.deepEqual([marked((await piece('base')).bld)[0], now, seeds.includes(p.seed & 255), seeds.filter((s) => !theirs.includes(s))], [false, true, true, []]);
});

test('a picture is clipped at its edges, and leaves the canvas as it was', () => {
  const said = [], g = new Proxy({}, { get: (_, k) => (...a) => said.push([k, ...a]) });
  written(house({ boards: [['N', 1, 3, 1, 2, 0.1, 'a']], pictures: { a: [20, 10, (g, w, h) => g.fillRect(-5, -5, 3 * w, 3 * h)] } }))[0][0].draw(g);
  assert.deepEqual(said, [['save'], ['beginPath'], ['rect', 0, 0, 20, 10], ['clip'], ['beginPath'], ['fillRect', -5, -5, 60, 30], ['restore']]);
});

test('what stands before the houses comes up to the kerb of the map at most, and what has no room there is left out', () => {
  // a kerb from west to east, with the road to the south of it, and a wall 3 metres to the north that looks at it
  const kerb = [{ ax: 0, az: 10, dx: 1, dz: 0, l: 20, nx: 0, nz: 1 }], front = (z) => ({ at: (u) => [u, 0, z], r: [1, 0], n: [0, 1], len: 20 });
  assert.deepEqual(ashore(kerb, 5, 8, 0.5, front(7)), [5, 8]);
  assert.deepEqual(ashore(kerb, 5, 9.8, 0.5, front(7)), [5, 9.5]);
  assert.deepEqual(ashore(kerb, 5, 12, 0.5, front(7)), [5, 9.5]);
  assert.equal(ashore(kerb, 5, 14, 0.5, front(7)), null, 'too far away');
  assert.equal(ashore(kerb, 5, 12, 0.5, front(9.4)), null, 'in the wall');
  assert.deepEqual(ashore([], 5, 12, 0.5, front(7)), [5, 12]);
});

test('no tree, post or kiosk of a corner stands in a street', async () => {
  const nav = whole(), wrong = [];
  let n = 0;
  for (const key of new Set(files.flatMap(([, pieces]) => pieces))) {
    const [i, j] = key.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, c = { ox, oz, kiosks: [], s: { kerb: mapOf(key).s.kerb }, portraits: await portraitsOf(key) };
    tend(c, CHUNK, () => {});
    const things = [...c.kiosks.map(([x, z]) => [x, z]), ...[c.s.trees, c.s.stuff].flatMap((l) => Array.from({ length: (l?.length || 0) / 4 }, (_, k) => [l[k * 4], l[k * 4 + 1]]))].map(([x, z]) => [ox + x / 50, oz + z / 50]);
    for (const [x, z] of things) {
      n++;
      for (const { e } of nav.hash.query(x - 12, z - 12, x + 12, z + 12)) if (e && e.cls < 5 && !e.up && Math.max(...strip(e)) > onStreet(e, x, z)[0]) wrong.push(`${key}: ${Math.round(x)}, ${Math.round(z)}, ${nav.names[e.name]?.[0]}`);
    }
  }
  assert.deepEqual(wrong, []);
  assert.ok(n > 5500, `${n} things`);
});

test('a measured house goes along when the map moves its house (node tools/measured.mjs)', async () => {
  const { at, moved } = await look(noted());
  assert.deepEqual(at, noted(), 'a new corner is not in tools/measured-at.json');
  assert.deepEqual(MOVED, moved);
  const [key, of] = Object.entries(MOVED)[0], [seed, by] = Object.entries(of)[0], [, , all] = files.find(([, , l]) => l[key]?.[seed]), was = all[key][seed].at, is = (await portraitsOf(key))[seed].at;
  assert.deepEqual(is, [was[0] + by[0], was[1] + by[1]]);
});

test('the street comes with the houses that it had before if the file of a corner does not come, or never ends', async () => {
  const a = { PORTRAITS: { '1_1': { 7: { name: 'a', at: [0, 0] } } } }, corners = { a: [['1_1'], async () => a], silent: [['1_1'], () => new Promise(() => {})], broken: [['1_1'], async () => { throw new Error('404'); }] };
  assert.deepEqual(Object.keys(await portraitsOf('1_1', corners, 30)), ['7']);
});

test('the signs of a piece find room on one sheet, however many there are', () => {
  const jobs = (n) => Array.from({ length: n }, (_, k) => ({ w: 200 + ((k * 37) % 300), h: 100 - Math.floor((k * 60) / n) })), few = jobs(40), many = jobs(400);
  assert.equal(sheet(few, 2048)[1], 1);
  const [tall, small] = sheet(many, 2048);
  assert.ok(tall <= 4096 && small < 1 && small > 0.7, `${tall}, ${small}`);
  for (const a of many) {
    assert.ok(a.u + a.w * small <= 2048 && a.v + a.h * small <= tall);
    assert.ok(many.every((b) => a === b || a.u + a.w * small <= b.u || b.u + b.w * small <= a.u || a.v + a.h * small <= b.v || b.v + b.h * small <= a.v), 'no two on top of each other');
  }
});

test('a phone paints the signs as small as it shows them, and never more than it has room for', async () => {
  const Real = globalThis.OffscreenCanvas, made = [], height = () => new Uint8Array(readFileSync(new URL('../../public/map/height.bin', import.meta.url))).buffer;
  globalThis.OffscreenCanvas = class { constructor(w, h) { made.push([w, h]); } getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
  const { phone, least } = (await import('../level.js')).LEVELS;
  try {
    for (const [paper, wide, high] of [[undefined, 2048, 4096], [[phone.sheet, phone.signs], 1024, 1024], [[least.sheet, 2 * least.sheet], 512, 1024]]) {
      await ask({ type: 'init', height: height(), look: true, squares: 3, fine: !paper, sheet: paper }), (made.length = 0);
      const { signs: { uv } } = await piece('detail'), [w, h] = made.at(-1); // those of the shelters come first
      assert.ok(w === wide && h <= high && h > high / 2, `${made}`);
      assert.ok(uv.every((v) => v > -1e-6 && v < 1 + 1e-6));
    }
  } finally {
    globalThis.OffscreenCanvas = Real;
    await ask({ type: 'init', height: height(), look: true, squares: 3, fine: true, sheet: [2048, 4096] });
  }
});
test('a measured shop sells what its boards say, once for all of them, and not from upstairs', () => {
  const says = (...lines) => [100, 20, (g) => lines.forEach((s) => g.fillText(s, 0, g.measureText(s).width))];
  const p = { at: [0, 0], ring: [[20, 0, 1], [0, 0, 1], [0, -10, 0], [20, -10, 0]], frames: { S: { wall: 0 } }, storeys: {}, levels: 3, gf: 4, fh: 3, pictures: { a: says('Γρηγόρης'), b: says('φρέσκα', 'καφές'), c: says('ΣΟΥΒΛΑΚΙΑ'), d: says('ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ') },
    boards: [['S', 1, 4, 3, 3.6, 0.1, 'a'], ['S', 5, 6.5, 0, 2, 0.1, 'b'], ['S', 1, 8, 7, 8, 0.1, 'c'], ['S', 12, 16, 3, 3.6, 0.1, 'd']] };
  const b = { rings: [[[20, 0], [0, 0], [0, -10], [20, -10]]], seed: 7 };
  pose(b, p, 0, 0);
  assert.deepEqual(sellers(b).map((s) => [s.name, s.u0]), [['Γρηγόρης', 1]]);
});
