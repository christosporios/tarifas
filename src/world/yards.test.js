// The fences, the schools and the groves of the centre: none of it stands in a street, in a house or where others have been at work, and the map still fits (tools/yards.mjs). And the slabs of the pavements.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { houses } from '../../tools/more.mjs';
import { CENTRE, CHUNK, pointInRing, X0, Z0 } from '../../tools/geo.mjs';
import { Nav } from '../game/nav.js';
import { layer } from './grounds.js';
import { paving, turns } from './paving.js';
import { boards, build, GATE, tend, walls } from './yards.js';
import { GROVES, LINES, SCHOOLS } from '../cities/athens/yards-map.js';

const at = (f) => new URL(`../../public/map/${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8')), nav = new Nav().read(read('graph.json'), read('places.json'));
const points = (s) => { const out = []; let x = 0, z = 0; for (let k = 0; k + 1 < s.length; k += 2) out.push([(x += s[k]) / 10, (z += s[k + 1]) / 10]); return out; };
/** A piece of the map as the worker has it before it is changed. */
function piece(i, j) {
  const buf = fs.readFileSync(at(`c/${i}_${j}.bin`)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = {};
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
  for (const [name, [t, off, len]] of Object.entries(head.s)) s[name] = new T[t](ab, 4 + n + off, len);
  return { ...head, s };
}
const area = (P, I) => { let sum = 0; for (let k = 0; P && k < I.length; k += 3) { const [a, b, d] = [I[k] * 2, I[k + 1] * 2, I[k + 2] * 2]; sum += Math.abs((P[b] - P[a]) * (P[d + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[d] - P[a])) / 5000; } return sum; };
const over = ([x, z], P, I) => { for (let k = 0; P && k < I.length; k += 3) if (pointInRing(x, z, [0, 1, 2].map((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]))) return true; return false; };
const cell = (x, o) => Math.floor((x - o) / CHUNK), ALL = [];
for (let i = 0; i < CENTRE.ni; i++) for (let j = 0; j < CENTRE.nj; j++) if (walls(i, j).length) ALL.push([i, j]);
const H = () => 1, PANGRATI = [cell(1034, X0), cell(708, Z0)];

test('streets stay open: every metre of every fence is off the carriageway, gates too', () => {
  let metres = 0;
  for (const [i, j] of ALL) for (const [a, b, c, d] of walls(i, j)) {
    const l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l));
    metres += l;
    for (let k = 0; k <= n; k++) { const x = a + ((c - a) * k) / n, z = b + ((d - b) * k) / n, h = nav.nearest(x, z, 20, (e) => e.main && e.cls < 6 && !e.lift); assert.ok(!h || h.d > h.e.hw + 0.25, `${x.toFixed(1)} ${z.toFixed(1)}: ${h?.d.toFixed(2)} of ${h?.e.hw}, ${nav.names[h?.e.name]?.[0]}. Has the map changed? node tools/yards.mjs`); }
  }
  assert.ok(metres > 90000, `${metres | 0} m`);
});
test('the National Garden, the Zappeion and the library of Gennadius are left alone', () => {
  for (const [w, n, e, s] of [[-160, -60, 570, 680], [1078, -555, 1240, -305]]) {
    const off = ([x, z]) => x < w + 0.2 || x > e - 0.2 || z < n + 0.2 || z > s - 0.2;
    for (const l of LINES) for (const p of points(l.slice(2))) assert.ok(off(p), `${p}`);
    for (const g of [...GROVES.flatMap(points), ...SCHOOLS.map((q) => [q[1] / 10, q[2] / 10])]) assert.ok(off(g), `${g}`);
  }
});
test('no school has its gate in a house', () => {
  const by = new Map();
  for (const [, x, z] of SCHOOLS) { const k = `${cell(x / 10, X0)}_${cell(z / 10, Z0)}`; by.has(k) ? by.get(k).push([x / 10, z / 10]) : by.set(k, [[x / 10, z / 10]]); }
  for (const [k, gates] of [...by].slice(0, 60)) { const [i, j] = k.split('_').map(Number); for (const h of houses(at(`c/${k}.bin`), i, j)) for (const p of gates) assert.ok(!pointInRing(...p, h.rings[0]), `${p}`); }
});
test('each piece builds its own part, once; weak machines get less of it', () => {
  const count = [0, 0], ends = new Set();
  for (const [i, j] of ALL) for (const fine of [true, false]) {
    let n = 0;
    const own = (p) => assert.ok(p.every(Number.isFinite) && p[0] > -26 && p[0] < CHUNK + 26 && p[2] > -26 && p[2] < CHUNK + 26, `${i}_${j}: ${p}`), P = { quad: (a, b, c, d, N, pic) => { [a, b, c, d].forEach(own), assert.ok(pic >= 0, `${pic}`), n++; }, box: (c) => { own(c), (n += 5); } };
    const { glows, spots } = build(P, i, j, H, fine);
    assert.ok([...glows, ...spots].every(Number.isFinite) && spots.length % 3 === 0);
    assert.ok(n < (fine ? 6000 : 2600), `${i}_${j}: ${n}`);
    count[+fine] += n;
  }
  assert.ok(count[0] < count[1] * 0.75, `${count}`);
  for (const [i, j] of ALL) for (const w of walls(i, j)) { const k = w.map((v) => v.toFixed(2)).join(); assert.ok(!ends.has(k), k); ends.add(k); }
  assert.ok(layer(0, true) === 0 && GATE > 1.5);
});
test('schools have their name over the gate, in capitals', () => {
  const signs = ALL.flatMap(([i, j]) => boards(i, j, H)), names = signs.filter((s) => s.key.startsWith('school '));
  assert.equal(signs.filter((s) => s.key === 'flag').length, SCHOOLS.length);
  assert.ok(names.length > 250, `${names.length}`);
  for (const { key } of names) assert.doesNotMatch(key.slice(7).replace(/\d+(ος|ο|η|α)/g, ''), /[a-zα-ωά-ώ]/, key);
});
test('in a grove there is earth and no lawn, pines and no orange trees, and as much ground as before', () => {
  const was = piece(...PANGRATI), now = piece(...PANGRATI), ring = GROVES.map(points).find((r) => pointInRing(1034, 708, r));
  assert.ok(ring, 'the grove of Pangrati');
  tend(now, ...PANGRATI, true);
  const [ox, oz] = [X0 + PANGRATI[0] * CHUNK, Z0 + PANGRATI[1] * CHUNK], sum = (c) => area(c.s.grassP, c.s.grassI) + area(c.s.forestP, c.s.forestI);
  assert.ok(Math.abs(sum(was) - sum(now)) < 0.5, `${sum(was)} ${sum(now)}`);
  assert.ok(area(now.s.forestP, now.s.forestI) > 1000);
  const T = now.s.trees, kinds = {};
  for (let k = 0; k < T.length; k += 4) if (pointInRing(ox + T[k] / 50, oz + T[k + 1] / 50, ring)) kinds[T[k + 2]] = (kinds[T[k + 2]] || 0) + 1;
  assert.ok(!kinds[0] && !kinds[1] && !kinds[5] && kinds[2] > 20 && kinds[6] > 5, JSON.stringify(kinds));
});
test('what seeds itself behind the wall of a grove stays off the street and its pavement, where the outline of the grove does not', () => {
  let bushes = 0;
  for (const [i, j] of ALL) {
    const c = piece(i, j), was = new Set(), T = () => c.s.trees || [], key = (k) => T().slice(k, k + 4).join();
    for (let k = 0; k < T().length; k += 4) was.add(key(k));
    tend(c, i, j, true);
    for (let k = 0; k < T().length; k += 4) {
      if (T()[k + 2] !== 6 || was.has(key(k))) continue;
      bushes++;
      for (const l of ['asphalt', 'walk']) assert.ok(!over([T()[k], T()[k + 1]], c.s[l + 'P'], c.s[l + 'I']), `${l} ${(X0 + i * CHUNK + T()[k] / 50).toFixed(1)} ${(Z0 + j * CHUNK + T()[k + 1] / 50).toFixed(1)}`);
    }
  }
  assert.ok(bushes > 300, `${bushes}`);
});
test('slabs go on to the houses, never over the street, and the strip for the blind stays on the pavement', () => {
  let long = 0, blind = 0;
  for (const [i, j] of [[22, 30], [15, 23], [19, 15], [23, 26]]) {
    const c = piece(i, j), { walkP: P, walkI: I, asphaltP: A, asphaltI: AI } = c.s, { guides, fronts } = paving(c, X0 + i * CHUNK, Z0 + j * CHUNK, turns(P, I)), mid = ([a, b, d, e], t = 0.5, u = 0.5) => [0, 1].map((k) => (a[k] * (1 - t) + b[k] * t) * (1 - u) + (e[k] * (1 - t) + d[k] * t) * u);
    for (const q of [...guides, ...fronts]) assert.ok(q.slice(0, 4).flat().every(Number.isFinite) && q[4] >= 0 && q[4] <= 255);
    const some = (l) => l.filter((_, k) => k % 7 === 0), share = (l, f) => some(l).filter(f).length / some(l).length;
    assert.ok(share(fronts, (q) => over(mid(q, 0.5, 0.95), A, AI)) < 0.03, `${i}_${j}`);
    assert.ok(share(guides, (q) => over(mid(q), P, I)) > 0.96, `${i}_${j}`);
    for (const [a, b] of fronts) long += Math.hypot(a[0] - b[0], a[1] - b[1]) / 50;
    for (const [a, b] of guides) blind += Math.hypot(a[0] - b[0], a[1] - b[1]) / 50;
  }
  assert.ok(long > 5000 && blind > 2000, `${long | 0} ${blind | 0}`);
});
