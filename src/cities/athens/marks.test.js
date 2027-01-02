// Statues, monuments and footbridges stand off the road, in a piece of the map that there is, and not in a house.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { GROUND } from '#ground';
import { houses } from '../../../tools/more.mjs';
import { readHeights } from '../../../tools/gentle.mjs';
import { CENTRE, CHUNK, makeHeight, SOUTH, X0, Z0 } from '../../../tools/geo.mjs';
import { both } from '../../game/sheets.js';
import { Nav } from '../../game/nav.js';
import * as greens from '../../world/greens.js';
import { boards, build, draw, FAR, feet, GONE, MARKS, put, SORTS, standing, tend, walls } from './marks.js';

const at = (f) => new URL(`../../../public/${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const sheet = (n) => ({ graph: read(`${n}/graph.json`), places: read(`${n}/places.json`), stops: read(`${n}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south'), sheet('dytika'), sheet('attica')), nav = new Nav().read(graph, places);
const away = (x, z, [a, b], [c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(a + vx * t - x, b + vz * t - z); };
/** Metres from the edge of the nearest carriageway; less than nothing: on it. Not nav.nearest, which goes by the middle of the street. */
const nearby = (x, z) => nav.edges.filter((e) => e.main && e.cls < 6 && e.pts.some((p, k) => k && away(x, z, e.pts[k - 1], p) < 90));
const street = (x, z, edges) => { let d = 40; for (const e of edges) for (let k = 1; k < e.pts.length; k++) { const [p, q] = [e.pts[k - 1], e.pts[k]], m = d + e.hw; if (Math.min(p[0], q[0]) < x + m && Math.max(p[0], q[0]) > x - m && Math.min(p[1], q[1]) < z + m && Math.max(p[1], q[1]) > z - m) d = Math.min(d, away(x, z, p, q) - e.hw); } return d; };
const pieceOf = ([, x, z]) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)], PIECES = [...new Set(MARKS.map((m) => pieceOf(m).join()))].map((k) => k.split(',').map(Number));
const file = (i, j) => ['levels', 'map', 'south', 'dytika', 'attica'].map((d) => at(`${d}/c/${i}_${j}.bin`)).find((f) => fs.existsSync(f));
const round = (r) => r.flatMap((a, k) => { const b = r[(k + 1) % r.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); return Array.from({ length: n }, (_, q) => [a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n]); });
const inside = ([x, z], r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
/** The famous buildings, and the outline of a part of one. */
const FAMOUS = ['../../../public/map/landmarks.json', '../../../public/south/landmarks.json', './more.json', './more-south.json', './more-dytika.json', './more-attica.json'].flatMap((f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')));
const corners = (l, r) => Array.from({ length: r.length / 2 }, (_, k) => [l.x + r[2 * k] / 100, l.z + r[2 * k + 1] / 100]);
/** A piece of the map as the worker has it. */
function piece(i, j) {
  const buf = fs.readFileSync(file(i, j)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = {};
  for (const [name, [t, off, len]] of Object.entries(head.s)) s[name] = new T[t](ab, 4 + n + off, len);
  return { ...head, s, ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK };
}

test('the workers lay them over the map', () => {
  assert.ok(GROUND.sites.some((s) => s.build === build && s.walls === walls && s.tend === tend));
});
test('each stands clear of the road, in a piece that there is, and in no house', () => {
  for (const m of MARKS) {
    const [i, j] = pieceOf(m), name = `${m[0]} at ${m[1]} ${m[2]}`;
    assert.ok(file(i, j), `${name}: no piece ${i}_${j}`);
    const near = [...houses(file(i, j), i, j)].filter((h) => !GONE[`${i}_${j}`]?.some(([seed]) => seed === h.seed)), rings = feet(m), edges = nearby(m[1], m[2]);
    for (const r of rings) for (const p of round(r)) assert.ok(street(...p, edges) > 1, `${name}: ${street(...p, edges).toFixed(2)} m from the road at ${p.map((v) => v.toFixed(1))}`);
    for (const h of near) for (const r of rings) for (const p of [...round(r), [m[1], m[2]]]) assert.ok(!inside(p, h.rings[0]), `${name} in house ${h.seed}`);
    for (const l of FAMOUS) if (Math.hypot(l.x - m[1], l.z - m[2]) < 300) for (const s of l.parts) if (Array.isArray(s[8]?.[0]) && s[0] < 200) for (const r of rings) for (const p of [...round(r), [m[1], m[2]]]) assert.ok(!inside(p, corners(l, s[8][0])), `${name} in ${l.name}`);
  }
});
test('no tree stands in one of them, and a cab stops at each', () => {
  for (const [i, j] of PIECES) {
    const c = piece(i, j), own = MARKS.filter((m) => pieceOf(m).join() === `${i},${j}`);
    tend(c, i, j, true), greens.tend(c, i, j, true);
    for (const m of own) for (const [x, z, r] of standing(m)) for (const k of ['trees', 'stuff', 'lamps']) for (let q = 0, S = c.s[k] || []; q < S.length; q += 4) assert.ok(Math.hypot(c.ox + S[q] / 50 - x, c.oz + S[q + 1] / 50 - z) >= r, `${k} in ${m[0]}`);
    assert.equal(walls(i, j).length, 4 * own.reduce((n, m) => n + SORTS[m[0]].slice(3).length, 0));
  }
});
test('people walk round all that stops a cab', () => {
  for (const [i, j] of PIECES) {
    const { spots } = build({ quad() {} }, i, j, () => 0, false), all = Array.from({ length: spots.length / 3 }, (_, k) => spots.slice(k * 3, k * 3 + 3));
    for (const m of MARKS.filter((m) => pieceOf(m).join() === `${i},${j}`)) for (const r of feet(m)) for (const p of round(r)) assert.ok(all.some(([x, z, g]) => Math.hypot(p[0] - x, p[1] - z) < g * 1.6 + 0.2), `${m[0]} at ${p}`);
  }
});
test('they are closed from outside, as tall as they are, and few enough faces for a phone', () => {
  for (const m of MARKS) for (const fine of [true, false]) {
    const [i, j] = pieceOf(m), [who] = m;
    let faces = 0, top = 0;
    const P = { quad: (a, b, c, d, n) => {
      const u = [0, 1, 2].map((k) => c[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - b[k]), w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      assert.ok([...a, ...b, ...c, ...d, ...n].every(Number.isFinite) && Math.abs(Math.hypot(...n) - 1) < 1e-3 && w[0] * n[0] + w[1] * n[1] + w[2] * n[2] > -1e-6, `${who} is inside out`);
      faces++, (top = Math.max(top, a[1], c[1]));
    } }, glows = put(P, m, X0 + i * CHUNK, Z0 + j * CHUNK, () => 0, fine);
    if (FAR[who]) draw(i, j, () => 0, fine, (a, b, c, d, n) => P.quad(a, b, c, d, n));
    assert.ok(glows.length % 7 === 0 && glows.every(Number.isFinite));
    assert.ok(faces > 5 && faces < (fine ? 1100 : 600), `${who}: ${faces} faces`);
    assert.ok(Math.abs(top - SORTS[who][1]) < 0.5, `${who} is ${top.toFixed(1)} m tall, not ${SORTS[who][1]}`);
  }
  assert.deepEqual(build(null, 0, 0, () => 0, true), { glows: [], spots: [] });
});
const BRIDGES = ['katehaki', 'kalamaki', 'kifisias', 'olp'];
test('cabs drive freely under a footbridge', () => {
  const H = makeHeight(readHeights(at('map/height.bin')), CENTRE), S = makeHeight(readHeights(at('south/height.bin')), SOUTH);
  for (const m of MARKS.filter(([who]) => FAR[who])) {
    const [i, j] = pieceOf(m), [who, x, z] = m, high = Number.isFinite(H(x, z)) && fs.existsSync(at(`map/c/${i}_${j}.bin`)) ? H : S, edges = nearby(x, z);
    let over = 0;
    draw(i, j, high, true, (...four) => { for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]]) for (let t = 0; t < 1; t += 0.05) {
      const p = [0, 1, 2].map((k) => four[a][k] + (four[b][k] - four[a][k]) * t);
      if (street(p[0], p[2], edges) > 0.3) continue;
      over++, assert.ok(p[1] - high(p[0], p[2]) > 4.9, `${who}: ${(p[1] - high(p[0], p[2])).toFixed(2)} m over the road at ${p.map((v) => v.toFixed(1))}`);
    } });
    if (BRIDGES.includes(who)) assert.ok(over > 100, `${who} crosses no road`);
  }
  assert.ok(BRIDGES.every((b) => FAR[b] && MARKS.some(([who]) => who === b)));
});
test('the sign of the airline is written on both sides', () => {
  const all = PIECES.flatMap(([i, j]) => boards(i, j, () => 0));
  assert.deepEqual(all.map((b) => [b.key, b.gap > 0.12]), [['olympic0', true]]);
});
