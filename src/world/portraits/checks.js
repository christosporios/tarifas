// What has to be true of the measured houses of every city: each has a test of its own that asks for this one, since a process knows only one city (src/here/node.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { corners } from '../../../tools/corner-files.mjs';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { strip } from '../../../tools/aside.mjs';
import { look, noted } from '../../../tools/measured.mjs';
import { open, whole } from '../../../tools/halfup.mjs';
import { inPublic } from '../../../tools/whole.mjs';
import { onStreet } from '../../game/decks.js';
import { build, forced, glows, pose, tend, walls, write } from '../portrait.js';
import { run } from './brought.js';

/** A piece as the map has it. */
const mapOf = (key) => open(['south', 'levels', 'map'].map((d) => inPublic(`${d}/c/${key}.bin`)).find((f) => existsSync(f)));
const area = (r) => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
/** How far p is from the wall between a and b: a big building has a lot of front that is far from every corner. */
const away = ([x, z], a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))); return Math.hypot(a[0] + t * u - x, a[1] + t * v - z); };
const sit = (seed, p) => { const b = { seed: +seed, rings: [] }; pose(b, p, 2500, -500); b.y = 60; return b; };
/** What a portrait is without its code: that is another function each time. */
const plain = (of) => JSON.stringify(of, (_, v) => (typeof v === 'function' ? 'draws' : v));

/** ask: a worker of that city (chunk.worker.js). more: houses with more to them than the walls of their ring. least: how many trees, posts and the like stand before them all. */
export async function inOrder({ CORNERS, portraitsOf }, MOVED, ask, { more = [], least = 0 } = {}) {
  const files = await Promise.all(Object.entries(CORNERS).map(async ([name, [pieces, load]]) => [name, pieces, (await load()).PORTRAITS])), all = files.flatMap(([, , of]) => Object.values(of)).flatMap((piece) => Object.entries(piece));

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
    const near = (b, [x, y, z], wide = more.includes(b.portrait.name)) => assert.ok([x, y, z].every(Number.isFinite) && Math.min(...b.rings[0].map((q, k, all) => away([x, z], q, all[(k + 1) % all.length]))) < (wide ? 30 : 20) && y > 56 && y < 60 + b.height + (wide ? 20 : 5), `${b.portrait.name}: ${[x, y, z]}`);
    for (const [seed, p] of all) {
      const b = sit(seed, p), used = new Set(), L = new Proxy({}, { get: (_, k) => { assert.ok(['plain', 'bars', 'ornate', 'canvas', 'plant', 'glass', 'net'].includes(k), k); return 0; } });
      walls(b, (four, n, bays, storey, layer, room) => { four.forEach((q) => near(b, q)); assert.ok(bays > 0 && room < 16 && (layer === null || (Number.isInteger(layer) && forced(layer) < 256))); });
      build({ quad: (...q) => (q.slice(0, 5).forEach((v, k) => (k < 4 ? near(b, v) : assert.ok(v.every(Number.isFinite)))), { bend: (...n) => n.flat().forEach((v) => assert.ok(Number.isFinite(v))) }), box: (o, r, n, hr, hn, h) => { near(b, o); assert.ok(hr > 0 && hn > 0 && h > 0, p.name); } }, L, b);
      write(b, (key, w, h, draw) => { assert.ok(w > 0 && w <= 2048 && h > 0 && typeof draw === 'function', key); used.add(key.slice(p.name.length + 1)); }, (_, x, y, z) => near(b, [x, y, z]));
      assert.deepEqual([...used].sort(), Object.keys(p.pictures).sort(), p.name);
      for (const g of glows(b)) assert.ok(g.length === 7 && g.every(Number.isFinite));
    }
  });
  test('what a corner puts on the street or lays on an awning is something that there is, and has a place', () => {
    const known = ['clear', 'kiosk', 'orange', 'mulberry', 'pine', 'cypress', 'palm', 'plane', 'bush', 'thicket', 'fan', 'privet', 'scooter', 'planter', 'cabinet', 'bench', 'bollard', 'basket', 'lamp'];
    for (const [seed, p] of all) for (const [what, f, u, o] of p.street || []) assert.ok(known.includes(what) && p.frames[f] && u > -40 && u < 60 && (what === 'clear' || o > 0.2 || u < 0 || u > sit(seed, p).portrait.frames[f].len) && o < 30, `${p.name}: ${what} ${f} ${u} ${o}`);
    for (const [, p] of all) for (const [f, u0, u1, , , , pic, , lean] of p.boards || []) if (lean === 'cloth') assert.ok((p.cloths || []).some(([g, a, z]) => g === f && a < (u0 + u1) / 2 && z > (u0 + u1) / 2), `${p.name} ${pic}: no awning there`);
  });
  test('a piece of the map with a planted tree can be built, and a mulberry stays a mulberry', async () => {
    const has = (piece) => Object.values(piece).some((p) => p.street?.some(([what]) => what === 'mulberry')), [key, piece] = files.flatMap(([, , of]) => Object.entries(of)).find(([, piece]) => has(piece)) || [];
    if (!key) return;
    const [i, j] = key.split('_').map(Number), c = { ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK, kiosks: [], s: { kerb: mapOf(key).s.kerb }, portraits: await portraitsOf(key) };
    tend(c, CHUNK, () => {});
    const { r, error } = await ask({ type: 'base', i, j }); assert.ok(!error, error);
    for (let k = 0; k < c.s.trees.length; k += 4) if (c.s.trees[k + 2] === 1) assert.ok(Array.from({ length: r.trees[1].length / 16 }, (_, n) => n * 16).some((n) => Math.hypot(r.trees[1][n + 12] - c.s.trees[k] / 50, r.trees[1][n + 14] - c.s.trees[k + 1] / 50) < 0.1), key);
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
    assert.ok(n >= least, `${n} things`);
  });
  test('a measured house goes along when the map moves its house (node tools/measured.mjs)', async () => {
    const { at, moved } = await look(noted());
    assert.deepEqual(at, noted(), 'a new corner is not in tools/measured-at.json');
    assert.deepEqual(MOVED, moved);
    for (const [key, of] of Object.entries(MOVED).slice(0, 1)) {
      const [seed, by] = Object.entries(of)[0], [, , all] = files.find(([, , l]) => l[key]?.[seed]), was = all[key][seed].at;
      assert.deepEqual((await portraitsOf(key))[seed].at, [was[0] + by[0], was[1] + by[1]]);
    }
  });
  test('the built game finds the same houses in the file of a corner as everybody else, and may forget them', async () => {
    const names = Object.keys(CORNERS), made = names.length ? await corners(names) : new Map(), read = (n) => new TextDecoder().decode(made.get(`${n}.js`));
    assert.equal(made.size, names.length);
    for (const [n, , portraits] of files) {
      const { PORTRAITS } = run(read(n));
      assert.equal(plain(PORTRAITS), plain(portraits), n);
      assert.notEqual(PORTRAITS, run(read(n)).PORTRAITS, 'nothing keeps what was run before');
    }
  });
}
