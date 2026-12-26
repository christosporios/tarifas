// The boats ashore, the wall above the marina, the funfair and the squares of Καλαμαριά: none of it stands in a street, in a house or in the sea.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is: every test file is a process of its own
const [{ houses }, { CHUNK, X0, Z0 }, { Nav }, { boards, build, footprints, FURNITURE, TREES, tend, walls }, { BOARDS, CRATES, FLAGS, LAMPS, NETS, PONTOONS, POST, RODS, STRAW }] = await Promise.all(
  ['../../../tools/more.mjs', '../../../tools/geo.mjs', '../../game/nav.js', './kalamaria.js', './kalamaria-plan.js'].map((f) => import(f)),
);

const at = (f) => new URL(`../../../public/thessaloniki/map/${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const nav = new Nav().read(read('graph.json'), read('places.json'));
const away = (x, z, [a, b], [c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(a + vx * t - x, b + vz * t - z); };
/** Metres from the kerb of the nearest street that cars take. */
const near = nav.edges.filter((e) => e.main && e.pts.some(([x, z]) => x > 100 && x < 1500 && z > 5200 && z < 7400)).flatMap((e) => e.pts.slice(1).map((q, k) => [e.pts[k], q, e.hw]));
assert.ok(near.length > 200);
const street = (x, z) => near.reduce((d, [p, q, hw]) => Math.min(d, away(x, z, p, q) - hw), 30);
/** What the ground is made of at a place. */
const pieces = new Map(), SORTS = ['asphalt', 'walk', 'ped', 'grass', 'forest', 'pitch', 'sand', 'rock', 'ground', 'water'];
function piece(i, j) {
  const k = `${i}_${j}`;
  if (pieces.has(k)) return pieces.get(k);
  const buf = fs.readFileSync(at(`c/${k}.bin`)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = {};
  for (const [name, [t, off, len]] of Object.entries(head.s)) s[name] = new T[t](ab, 4 + n + off, len);
  return pieces.set(k, s), s;
}
const pieceOf = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)];
function ground(x, z) {
  const [i, j] = pieceOf(x, z), s = piece(i, j), u = (x - X0 - i * CHUNK) * 50, v = (z - Z0 - j * CHUNK) * 50;
  return SORTS.find((l) => {
    const P = s[l + 'P'], I = s[l + 'I'] || [];
    for (let k = 0; k < I.length; k += 3) {
      const [a, b, c] = [0, 1, 2].map((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]), side = (p, q) => (q[0] - p[0]) * (v - p[1]) - (q[1] - p[1]) * (u - p[0]), d = [side(a, b), side(b, c), side(c, a)];
      if (d.every((w) => w >= 0) || d.every((w) => w <= 0)) return true;
    }
    return false;
  });
}
const LAND = ['walk', 'ped', 'grass', 'forest', 'ground', 'sand', 'pitch', 'rock'], ALL = footprints(), POINTS = [...NETS, ...CRATES, ...LAMPS, ...RODS, ...FLAGS, POST, ...PONTOONS, ...BOARDS, ...STRAW], name = (p) => p.slice(0, 2).map((v) => v.toFixed(1)).join(' ');
const PIECES = [...new Set([...ALL.flat(), ...POINTS, ...FURNITURE, ...TREES].map((p) => pieceOf(p[0], p[1]).join()))].map((k) => k.split(',').map(Number));

test('whatever a cab can hit stands on land and clear of the streets', () => {
  for (const r of ALL) r.forEach((a, k) => {
    const b = r[(k + 1) % r.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let e = 0; e < n; e++) { const p = [a[0] + ((b[0] - a[0]) * e) / n, a[1] + ((b[1] - a[1]) * e) / n]; assert.ok(street(...p) > 0.6, `${name(p)}: ${street(...p).toFixed(2)} m from the street`), assert.ok(LAND.includes(ground(...p)), `${name(p)} on ${ground(...p)}`); }
  });
});
test('all the rest stands on land and clear of the streets too', () => {
  for (const p of POINTS) assert.ok(LAND.includes(ground(p[0], p[1])), `${name(p)} on ${ground(p[0], p[1])}`), assert.ok(street(p[0], p[1]) > 0.4, `${name(p)}: ${street(p[0], p[1]).toFixed(2)} m from the street`);
  for (const p of [...FURNITURE, ...TREES]) assert.ok(LAND.includes(ground(p[0], p[1])), `${name(p)} on ${ground(p[0], p[1])}`);
});
const inside = ([x, z], r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
test('nothing stands in a house', () => {
  const all = [...ALL.flat(), ...POINTS, ...FURNITURE, ...TREES];
  for (const [i, j] of PIECES) for (const h of houses(at(`c/${i}_${j}.bin`), i, j)) for (const p of all) assert.ok(!inside(p, h.rings[0]), `${name(p)} in ${h.seed}`);
});
test('each piece builds its own part, once, and every face looks the way it says', () => {
  const H = () => 1, signs = [];
  let faces = 0;
  const P = {
    quad(a, b, c, d, n) {
      const [u, v, w] = [b, c, d].map((q) => q.map((x, k) => x - a[k])), cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], e = cross(u, v), f = cross(v, w), g = e.map((x, k) => x + f[k]), l = Math.hypot(...g) * Math.hypot(...n);
      faces++, assert.ok([a, b, c, d, n].flat().every(Number.isFinite)), assert.ok(l < 1e-6 || g.reduce((s, x, k) => s + x * n[k], 0) / l > 0.3, `turned the wrong way: ${a.map((x) => x.toFixed(1))}`);
    },
    box(o, r, n, ...half) { faces += 5, assert.ok([o, r, n].flat().concat(half.slice(0, 3)).every(Number.isFinite)), assert.ok(r[0] * n[1] - r[1] * n[0] > 0.9); },
  };
  for (const [i, j] of PIECES) {
    const { glows, spots } = build(P, i, j, H, true, piece(i, j).quay || []), before = faces;
    assert.ok(glows.length % 7 === 0 && spots.length % 3 === 0 && [...glows, ...spots].every(Number.isFinite));
    signs.push(...boards(i, j, H).map((s) => s.key)), assert.ok(walls(i, j).flat().every(Number.isFinite));
    build(P, i, j, H, false, piece(i, j).quay || []), assert.ok(faces - before <= before, 'less for weak machines');
    const c = { ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK, s: { stuff: Int16Array.of(1, 2, 3, 4) } };
    tend(c), assert.deepEqual([...c.s.stuff.slice(0, 4)], [1, 2, 3, 4]), assert.ok(c.s.stuff.length % 4 === 0);
  }
  assert.ok(faces > 5000), assert.equal(new Set(signs.filter((k) => k.startsWith('kal-pier'))).size, PONTOONS.length);
  assert.deepEqual(build(P, 21, 27, H, true), { glows: [], spots: [] }); // and nothing in the centre
});
test('no bench stands in a tree of the map', () => {
  let stood = 0;
  for (const [i, j] of PIECES) {
    const { trees = [], stuff = [] } = piece(i, j), c = { ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK, s: { trees, stuff } };
    tend(c);
    for (let k = stuff.length; k < c.s.stuff.length; k += 4, stood++) for (let t = 0; t < trees.length; t += 4) assert.ok(Math.hypot(trees[t] - c.s.stuff[k], trees[t + 1] - c.s.stuff[k + 1]) > 44, `${i}_${j}: ${c.s.stuff[k]} ${c.s.stuff[k + 1]}`);
  }
  assert.ok(stood > FURNITURE.length - 5);
});
test('a board with one side has its wall behind it and nothing before it', () => {
  const flat = PIECES.flatMap(([i, j]) => boards(i, j, () => 1).filter((b) => !b.gap).map((b) => [b.key, b.x + X0 + i * CHUNK, b.z + Z0 + j * CHUNK, -b.r[1], b.r[0]]));
  assert.ok(flat.length >= 2);
  for (const [key, x, z, nx, nz] of flat) {
    const on = (d) => ALL.some((r) => inside([x + nx * d, z + nz * d], r));
    assert.ok(on(-0.3) && !on(1.5), `${key} looks into its wall`);
  }
});
