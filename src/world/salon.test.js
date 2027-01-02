// The nail salons of the city: between three and ten, each before a house that opens under its name, where a cab can stop. CITY_ID=thessaloniki for those of Thessaloniki.
// Has the map been made anew? Then run `node --import tsx tools/salons.mjs` again.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GROUND } from '#ground';
import { CITY, ROADS } from '#here';
import { nav, town } from '../../tools/fuel.mjs';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { inPublic } from '../../tools/whole.mjs';
import { NAMES } from '../game/salons.js';
import { STANDS } from '../game/stands.js';
import { beside, nearest, plan } from '../game/stations.js';
import { salons } from './salon.js';

const all = ROADS.salons.map(plan), site = salons(ROADS.salons), where = (s) => `${nav.called(s.x, s.z)} (${Math.round(s.x)}, ${Math.round(s.z)})`;
const piece = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)];
const far = ([ax, az, bx, bz], x, z) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
const walls = (x, z) => { const [i, j] = piece(x, z); return [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => [...(town.piece(i + a, j + b)?.walls.query(x - 20, z - 20, x + 20, z + 20) || []), ...site.walls(i + a, j + b)])); };
let said = [];
const ctx = new Proxy({}, { get: (t, k) => (k === 'fillText' ? (s) => said.push(s) : k === 'measureText' ? (s) => ({ width: s.length * 12 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.fetch = async (url) => { const f = new URL(`../../public${new URL(url, 'http://localhost').pathname}`, import.meta.url); return existsSync(f) ? new Response(readFileSync(f)) : new Response(null, { status: 404 }); };
const bytes = (f) => { const b = readFileSync(inPublic(f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };

test('there are three to ten, each with a name of its own, for the page and for the workers alike', () => {
  assert.ok(all.length >= 3 && all.length <= 10, `${all.length}`);
  assert.equal(GROUND.salons, ROADS.salons);
  assert.equal(new Set(NAMES[CITY.id]).size, all.length);
});
test('a cab pulls in before each, and nothing else wants that kerb', () => {
  for (const s of all) {
    const near = walls(s.x, s.z), e = nav.nearest(...s.at(0, -s.kerb - 1), 12).e;
    assert.ok(!e.up && e.cls > 1 && e.cls < 5, where(s));
    assert.ok(!nav.offRoad(...s.at(0, -s.kerb - 0.4)) && nav.offRoad(...s.at(0, -s.kerb + 0.4)), `${where(s)}: the kerb`);
    for (let u = -9; u <= 9; u += 0.5) { const [x, z] = s.at(u, -s.kerb - 1.3), least = Math.min(...near.map((w) => far(w, x, z))); assert.ok(least > 1.05, `${where(s)}: ${least.toFixed(2)} m of room at the kerb, ${u} m along it`); }
    assert.ok(beside(s, ...s.at(3, -s.kerb - 1.3)));
    for (const [x, z] of [...STANDS.flatMap((q) => q.places.map((p) => [p.x, p.z])), ...ROADS.checks.map((q) => [q[1], q[2]])]) assert.ok(Math.hypot(x - s.x, z - s.z) > 12, `${where(s)}: a rank or the police`);
  }
});
test('they are far from each other, and nobody is asked into a garage or filled up at the same place', () => {
  const others = [...ROADS.garages, ...ROADS.fuel].map(plan);
  for (const s of all) assert.ok(nearest(all.filter((q) => q !== s), s.x, s.z).metres > 400 && nearest(others, s.x, s.z).metres > 60, where(s));
});
test('the house behind opens, and its name is over it once', async () => {
  const { work } = await import('./chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok));
  await ask({ type: 'init', height: bytes('map/height.bin'), look: true, squares: 3, fine: true });
  for (const type of ['south', 'dytika']) if (existsSync(inPublic(`${type}/height.bin`))) work({ type, height: bytes(`${type}/height.bin`) });
  for (const [n, s] of all.entries()) {
    const [x, z] = s.at(0, s.back), near = new Set([-30, 0, 30].flatMap((a) => [-30, 0, 30].map((c) => piece(x + a, z + c).join('_'))));
    let names = 0;
    for (const k of near) {
      const [i, j] = k.split('_').map(Number), from = ['south', 'map', 'dytika'].find((f) => existsSync(inPublic(`${f}/c/${k}.bin`)));
      said = [];
      const { error } = from ? await ask({ type: 'detail', from, i, j }) : {};
      assert.ok(!error, error);
      names += said.filter((t) => t === NAMES[CITY.id][n]).length;
    }
    assert.equal(names, 1, `${where(s)}: ${NAMES[CITY.id][n]}`);
  }
});
