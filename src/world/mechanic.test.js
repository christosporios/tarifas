// The garages of the city: each before a real car workshop, where a cab can stop, few and far between; and the house there really opens under its band. CITY_ID=thessaloniki for those of Thessaloniki.
// Has the map been made anew? Then run `node --import tsx tools/garages.mjs` again.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GROUND } from '#ground';
import { CITY, ROADS } from '#here';
import { nav, town } from '../../tools/fuel.mjs';
import { CHUNK, toX, toZ, X0, Z0 } from '../../tools/geo.mjs';
import { inPublic } from '../../tools/whole.mjs';
import { STANDS } from '../game/stands.js';
import { beside, nearest, plan } from '../game/stations.js';
import { NAMES } from './written.js';
import { workshops } from './mechanic.js';

const { default: real } = await import(`../../tools/cities/${CITY.id}-garages.mjs`), all = ROADS.garages.map(plan), fuel = ROADS.fuel.map(plan), site = workshops(ROADS.garages), others = (s) => all.filter((q) => q !== s);
const far = ([ax, az, bx, bz], x, z) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
const piece = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)], where = (s) => `${nav.called(s.x, s.z)} (${Math.round(s.x)}, ${Math.round(s.z)})`;
const walls = (x, z) => { const [i, j] = piece(x, z); return [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => [...(town.piece(i + a, j + b)?.walls.query(x - 20, z - 20, x + 20, z + 20) || []), ...site.walls(i + a, j + b)])); };

let said = [];
const ctx = new Proxy({}, { get: (t, k) => (k === 'fillText' ? (s) => said.push(s) : k === 'measureText' ? (s) => ({ width: s.length * 12 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.fetch = async (url) => { const f = new URL(`../../public${new URL(url, 'http://localhost').pathname}`, import.meta.url); return existsSync(f) ? new Response(readFileSync(f)) : new Response(null, { status: 404 }); };
const bytes = (f) => { const b = readFileSync(inPublic(f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };

test('each is one of the real ones, for the page and for the workers alike', () => {
  assert.equal(all.length, real.length, 'run node --import tsx tools/garages.mjs');
  assert.equal(GROUND.garages, ROADS.garages);
  for (const [lat, lon] of real) assert.ok(nearest(all, toX(lon), toZ(lat)).metres < 48, `${lat}, ${lon}`);
});
test('a cab pulls in before each, but whoever drives past is not there, and nothing else wants that kerb', () => {
  for (const s of all) {
    const near = walls(s.x, s.z), e = nav.nearest(...s.at(0, -s.kerb - 1), 12).e;
    assert.ok(!e.up && e.cls > 1 && e.cls < 5, where(s));
    assert.ok(!nav.offRoad(...s.at(0, -s.kerb - 0.4)) && nav.offRoad(...s.at(0, -s.kerb + 0.4)), `${where(s)}: the kerb`);
    for (let u = -9; u <= 9; u += 0.5) { const [x, z] = s.at(u, -s.kerb - 1.3), least = Math.min(...near.map((w) => far(w, x, z))); assert.ok(least > 1.05, `${where(s)}: ${least.toFixed(2)} m of room at the kerb, ${u} m along it`); }
    assert.ok(beside(s, ...s.at(3, -s.kerb - 1.3)) && !beside(s, ...s.at(3, -s.kerb - 4)));
    for (const [x, z] of [...STANDS.flatMap((q) => q.places.map((p) => [p.x, p.z])), ...ROADS.checks.map((q) => [q[1], q[2]])]) assert.ok(Math.hypot(x - s.x, z - s.z) > 12, `${where(s)}: a rank or the police`);
  }
});
test('few, far from each other and from the petrol, and still never very far', () => {
  for (const s of all) assert.ok(nearest(others(s), s.x, s.z).metres > 1200 && nearest(fuel, s.x, s.z).metres > 150, where(s));
  const away = nav.edges.filter((e) => e.main && e.name && e.len > 20).map((e) => nearest(all, ...nav.at(e, e.len / 2)).metres).sort((a, b) => a - b), at = (q) => Math.round(away[Math.floor(q * (away.length - 1))]);
  assert.ok(at(0.5) < 2000 && at(0.8) < 2800, `half of the streets are within ${at(0.5)} m of one, eight in ten within ${at(0.8)}`);
});
test('nobody parks before it and no tree or bin stands there', () => {
  const s = all[0], [i, j] = piece(s.x, s.z), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, row = ([x, z]) => [Math.round((x - ox) * 50), Math.round((z - oz) * 50), 0, 0];
  const c = { ox, oz, s: { trees: [...row(s.at(0, 0)), ...row(s.at(30, 0))], stuff: row(s.at(2, 0.5)), cars: [...row(s.at(0, -s.kerb - 1)), ...row(s.at(0, -s.kerb - 5))] }, traffic: [] };
  site.tend(c);
  assert.deepEqual([c.s.trees.length, c.s.stuff.length, c.s.cars.length], [4, 0, 4]);
});
test('its sign is read by whoever comes up the street and whoever comes down', () => {
  for (const s of all) { const all = site.boards(...piece(s.x, s.z), () => 0); assert.equal(all.length, 2, where(s)); for (const b of all) assert.ok(b.gap && b.y - b.hh > 2.3 && Math.abs(b.r[0] * Math.cos(s.a) + b.r[1] * Math.sin(s.a)) < 1e-9, where(s)); }
});
test('whoever stops on the yellow place is there, and all of it is on the street', () => {
  for (const s of all) {
    const [i, j] = piece(s.x, s.z), paint = [];
    site.build({ box() {}, quad: (...q) => paint.push(...q.slice(0, 4)) }, i, j, () => 0);
    const at = paint.filter((p) => p[1] < 0.05).map(([x, , z]) => s.of(x + X0 + i * CHUNK, z + Z0 + j * CHUNK));
    assert.ok(at.length > 40, where(s));
    for (const [u, v] of at) assert.ok(v < -s.kerb && beside(s, ...s.at(u, v)), `${where(s)}: ${u.toFixed(1)}, ${v.toFixed(1)}`);
  }
});
test('the house behind opens, level with the pavement, and the name is over it', async () => {
  const { work } = await import('./chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok));
  await ask({ type: 'init', height: bytes('map/height.bin'), look: true, squares: 3, fine: true });
  for (const type of ['south', 'dytika']) if (existsSync(inPublic(`${type}/height.bin`))) work({ type, height: bytes(`${type}/height.bin`) });
  for (const s of all) {
    const [x, z] = s.at(0, s.back), near = new Set([-30, 0, 30].flatMap((a) => [-30, 0, 30].map((c) => piece(x + a, z + c).join('_')))); // the house may belong to the piece beside this one
    let names = 0;
    for (const k of near) {
      const [i, j] = k.split('_').map(Number), from = ['south', 'map', 'dytika'].find((f) => existsSync(inPublic(`${f}/c/${k}.bin`)));
      said = [];
      const { error } = from ? await ask({ type: 'detail', from, i, j }) : {};
      assert.ok(!error, error);
      names += said.filter((t) => t === NAMES.garage).length;
    }
    assert.equal(names, 1, `${where(s)}: its band`);
  }
});
