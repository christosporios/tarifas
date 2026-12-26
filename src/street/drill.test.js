import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { dayAt, momentOf } from '../game/clock.js';
import { Nav } from '../game/nav.js';
import { plan } from '../game/shut.js';
import { BOXES, LANTERNS, tend, walls } from '../cities/athens/garden.js';
import { changed, dress, GATE, PACE, parade, place, ROUND, slow, STAFF, sunday, TOMB, WATCH } from './drill.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), nav = new Nav().read(read('graph'), read('places'));
const TODAY = dayAt(Date.UTC(2027, 1, 10)), T = momentOf(TODAY, 0), CYCLE = ROUND * 1000, SITES = [['monument', TOMB], ['mansion', GATE]];
const near = (a, b, d) => Math.hypot(a.x - b.x, a.z - b.z) < d;

test('at any moment two stand guard at each place, and one at the barracks', () => {
  for (const [name, site] of SITES) for (let t = 0; t < CYCLE * 2; t += 1000) {
    const all = parade(site, T + t), posts = all.filter((p) => !p.way && !p.lone && Math.abs(p.m * 3 - p.id) === 1);
    assert.ok(posts.length >= 2, `${name} ${t}: ${posts.length}`);
    assert.equal(all.filter((p) => p.lone).length, name === 'monument' ? 1 : 0);
    assert.equal(new Set(all.map((p) => p.id)).size, all.length, 'nobody is in two places');
  }
});

test('the one at the barracks stays the same all day', () => {
  for (let d = TODAY; d < TODAY + 5; d++) {
    const who = Array.from({ length: 24 }, (_, h) => parade(TOMB, momentOf(d, h + 3.01)).find((p) => p.lone));
    assert.equal(new Set(who.map((p) => `${p.id} ${p.m}`)).size, 1);
    assert.notEqual(parade(TOMB, momentOf(d + 1, 3.01)).find((p) => p.lone).id, who[0].id);
    assert.equal(dress(TOMB, who[0].m) === 'white', sunday(d) || [0].includes(new Date(momentOf(d, 11)).getUTCDay()));
  }
});
test('nobody jumps, and nobody walks through another', () => {
  for (const [name, site] of SITES) {
    let was = new Map();
    for (let t = 0; t < CYCLE * 1.5; t += 100) {
      const all = parade(site, T + t), now = new Map(all.map((p) => [p.id, p]));
      for (const [id, p] of now) { const q = was.get(id); if (q) assert.ok(near(p, q, 0.3), `${name} ${t / 1000}: ${id} from ${q.x.toFixed(2)}, ${q.z.toFixed(2)} (${q.kind}) to ${p.x.toFixed(2)}, ${p.z.toFixed(2)} (${p.kind})`); }
      for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) assert.ok(!near(all[a], all[b], 0.55), `${name} ${t / 1000}: ${all[a].id} (${all[a].kind}) and ${all[b].id} (${all[b].kind}) at ${all[a].x.toFixed(1)}, ${all[a].z.toFixed(1)}`);
      was = now;
    }
  }
});

test('the two on guard are each other\'s mirror image, step for step', () => {
  for (const [name, site] of SITES) for (let t = 15; t < 190; t += 0.7) {
    const at = Date.UTC(2027, 1, 10, 9) + (site.first + t) * 1000, [n] = changed(site, at), [a, b] = parade(site, at).filter((p) => p.m === n && Math.abs(p.id - n * 3) === 1);
    assert.deepEqual([a.kind, a.k, a.f.toFixed(6)], [b.kind, b.k, b.f.toFixed(6)], `${name} ${t}`);
    assert.ok(Math.abs(a.v + b.v) < 1e-6 && Math.abs(a.gun - b.gun) < 1e-6);
  }
});

test('a foot on the ground stays where it is while the body goes over it', () => {
  const THIGH = 0.44, SHIN = 0.41, sole = ([t, k]) => [THIGH * Math.sin(t) + SHIN * Math.sin(t - k), THIGH * Math.cos(t) + SHIN * Math.cos(t - k)];
  let was = null;
  for (let f = 0; f < 0.7; f += 0.02) {
    const s = slow(f, 0.72, {}), [x] = sole(s.stay), body = 0.72 * (f < 0.5 ? 0 : (() => { const w = (f - 0.5) / 0.5; return w * w * (3 - 2 * w); })());
    if (was !== null) assert.ok(Math.abs(x + body - was) < 0.03, `f ${f.toFixed(2)}: slid by ${(x + body - was).toFixed(3)}`);
    was = x + body;
    assert.ok([...s.stay, ...s.free].every((v) => Number.isFinite(v) && Math.abs(v) < 2.6));
  }
  assert.ok(slow(0.5, 0.72, {}).free[0] > 1.4, 'the leg goes up until it is nearly level');
});

test('the way of the relief: on the pavement, round trees and boxes, across streets at their corners only', () => {
  const things = [...LANTERNS.map(([x, z]) => [x, z, 0.2]), ...BOXES.map(([, x, z]) => [x, z, 0.75]), ...STAFF.map(([, x, z]) => [x, z, 0.25]), ...WATCH.map(([, x, z]) => [x, z, 0.25])], fences = [];
  for (const [i, j] of [[18, 26], [19, 26], [20, 26], [18, 27], [19, 27], [20, 27], [20, 28]]) {
    const buf = readFileSync(new URL(`../../public/map/c/${i}_${j}.bin`, import.meta.url)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), K = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = {};
    for (const [k, [t, off, len]] of Object.entries(head.s)) s[k] = new K[t](ab, 4 + n + off, len);
    const c = { ...head, s, shops: head.shops || [] };
    tend(c, i, j, true);
    for (const S of [c.s.trees, c.s.lamps, c.s.stuff]) for (let k = 0; S && k < S.length; k += 4) if (S !== c.s.trees || S[k + 2] < 6) things.push([X0 + i * CHUNK + S[k] / 50, Z0 + j * CHUNK + S[k + 1] / 50, 0.2]);
    fences.push(...walls(i, j).filter(([ax, az, bx, bz]) => !(Math.hypot(bx - ax, bz - az) < 7.5) && Math.hypot((ax + bx) / 2 - TOMB.x, (az + bz) / 2 - TOMB.z) > 16)); // not the gates, nor the steps of the monument
  }
  const bad = new Set(), cross = new Set();
  for (const [name, site] of SITES) for (let t = 0; t < CYCLE; t += 300) for (const { x, z, way } of parade(site, T + t)) if (way) {
    const q = things.find(([a, b, r]) => Math.hypot(a - x, b - z) < r + 0.24), f = fences.find(([ax, az, bx, bz]) => { const l = (bx - ax) ** 2 + (bz - az) ** 2, w = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); return Math.hypot(ax + (bx - ax) * w - x, az + (bz - az) * w - z) < 0.3; });
    if (q || f) bad.add(`${name} at ${x.toFixed(0)}, ${z.toFixed(0)}: ${(q || f).map((v) => v.toFixed(1))}`);
    const h = nav.nearest(x, z, 9, (e) => e.cls < 6); // over the drives of the mansions the pavement goes on
    if (h && h.d < h.e.hw + 0.25) cross.add(`${name} ${Math.round(x)} ${Math.round(z)}`);
  }
  assert.deepEqual([...bad], []);
  // over Irodou Attikou at the corner, the mouths of its side streets, the drive behind Parliament and the mouth of the car park
  const drives = { monument: [[497, 1, 8], [251, -46, 11], [101, -55, 14]], mansion: [[502, 9, 9], [504.5, 53, 7], [494.5, 138, 6], [478.5, 250.5, 6]] };
  for (const c of cross) { const [name, x, z] = c.split(' '); assert.ok(drives[name].some(([a, b, r]) => Math.hypot(x - a, z - b) < r), `on the carriageway: ${c}`); }
});

test('white on Sundays and feast days, the long coat by the season on the others', () => {
  const seen = new Set();
  for (let d = TODAY; d < TODAY + 30; d++) {
    assert.equal(sunday(d), !plan(d).some(([kind]) => kind === 'march'), 'the Sundays of the city are its days without a march');
    const n = changed(TOMB, momentOf(d, 12))[0], what = dress(TOMB, n);
    assert.equal(dayAt(momentOf(d, 12)), d);
    if (sunday(d)) assert.equal(what, 'white');
    seen.add(what);
  }
  assert.ok(seen.has('white') && [...seen].every((s) => ['white', 'winter', 'summer'].includes(s)));
});

test('nobody stands in the way of the relief', () => {
  const c = Math.cos(TOMB.yaw), n = Math.sin(TOMB.yaw);
  for (const [who, x, z] of WATCH) { const v = -n * (x - TOMB.x) + c * (z - TOMB.z); assert.ok(Math.abs(v) > 1.2, `${who} at v ${v}`); }
  assert.ok(near({ x: place(TOMB, 0, 0)[0], z: 15.6 }, TOMB, 0.01) && PACE > 1);
});
