// The old houses of the Άνω Πόλη and what stands between them: that nobody up there looks into a house from above, and that what was put by hand stands on its place and shows its front.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is: every test file is a process of its own
const [{ inPublic }, { CHUNK, rnd, X0, Z0 }, { aged, quarter }, folk, castle, { laid }] = await Promise.all(['../../../tools/whole.mjs', '../../../tools/geo.mjs', '../../world/quarters.js', './upper.js', './castle.js', './setts.js'].map((f) => import(f)));
const Q = 1 / 50, file = (i, j) => inPublic(`map/c/${i}_${j}.bin`), HERE = existsSync(inPublic('map/graph.json')), only = { skip: !HERE && 'its map is not here yet' }, at = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)];
function open(i, j) {
  if (!existsSync(file(i, j))) return null;
  let buf = readFileSync(file(i, j));
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = gunzipSync(buf);
  const n = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + n).toString()), all = Uint8Array.from(buf).buffer, s = {};
  for (const [k, [t, off, len]] of Object.entries(head.s)) s[k] = new { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }[t](all, 4 + n + off, len);
  return { ...head, s, ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK };
}
function houses(c) {
  const B = c.s.bld || [], list = (c.list = []);
  for (let p = 0; p < B.length; ) {
    const b = { style: B[p], levels: B[p + 1], height: B[p + 2] / 10, seed: B[p + 3], area: B[p + 4], rings: [] }, n = B[p + 5];
    p += 6;
    for (let r = 0; r < n; r++) b.rings.push(Array.from({ length: B[p++] }, () => [B[p++] * Q, B[p++] * Q, B[p++] & 3]));
    b.q = quarter(c.ox + b.rings[0][0][0], c.oz + b.rings[0][0][1]);
    if (aged(b)) b.style = 1;
    folk.mark(b, false), list.push(b);
  }
  return list;
}
const inside = (x, z, R) => { let odd = false; for (let i = 0, k = R.length - 1; i < R.length; k = i++) if (R[i][1] > z !== R[k][1] > z && x < ((R[k][0] - R[i][0]) * (z - R[i][1])) / (R[k][1] - R[i][1]) + R[i][0]) odd = !odd; return odd; };
/** Metres to the nearest kerb of a piece. */
const kerb = (c) => ([x, , z]) => {
  const K = c.s.kerb || [];
  let best = 99;
  for (let k = 0; k < K.length; k += 4) {
    const ax = K[k] * Q - x, az = K[k + 1] * Q - z, dx = (K[k + 2] - K[k]) * Q, dz = (K[k + 3] - K[k + 1]) * Q, t = Math.max(0, Math.min(1, -(ax * dx + az * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(ax + dx * t, az + dz * t));
  }
  return best;
};

test('the old houses are whole under their tiles, and their σαχνισιά hang over the pavement and not over the lane', only, () => {
  let old = 0, bays = 0;
  for (const [i, j] of [at(590, -1164), at(818, -1068), at(1070, -790), at(1615, -960)]) {
    const c = open(i, j), toKerb = kerb(c);
    for (const b of houses(c)) {
      if (!b.tiled) continue;
      Object.assign(b, { y: 0, gf: b.levels > 1 ? folk.LOW : b.height, fh: 3.05, top: b.height, parapet: 0.25, tint: 1 }), folk.ready(b, c, toKerb, Q);
      for (const v of b.folk?.bays || []) {
        const [x, z] = v.S.at((v.u0 + v.u1) / 2, 0);
        bays++, assert.ok(Math.max(v.o0, v.o1) < toKerb([x, 0, z]), `${b.seed}: ${v.o0} ${v.o1}`);
      }
      if (b.tiled.flat) continue;
      const R = b.rings[0], xs = R.map((p) => p[0]), zs = R.map((p) => p[1]), [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
      let open = 0;
      for (let k = 0; k < 40; k++) { const x = x0 + (x1 - x0) * rnd(k, 1, 1), z = z0 + (z1 - z0) * rnd(k, 2, 2); if (inside(x, z, R) && !b.tiled.faces.some(([f]) => inside(x, z, f))) open++; }
      old++, assert.ok(open < 2, `${b.seed} at ${Math.round(c.ox + R[0][0])}, ${Math.round(c.oz + R[0][1])}: ${open} holes`);
    }
  }
  assert.ok(old > 300 && bays > 120, `${old} houses, ${bays} of the others`);
});

test('what stands there by hand is drawn once, and every shape shows its front', () => {
  const sub = (a, b) => a.map((v, k) => v - b[k]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  class Shapes {
    n = 0; wrong = [];
    quad(a, b, c, d, n) { this.n++; const w = cross(sub(c, a), sub(d, b)); if (!(dot(w, n) >= 0)) this.wrong.push([a, n].map((p) => p.map((v) => +v.toFixed(2))).join(' | ')); return this; }
    part() { return this; }
    thin() { this.n++; }
    box(o, r, n) { this.n++; assert.ok(Math.abs(n[0] + r[1]) < 1e-6 && Math.abs(n[1] - r[0]) < 1e-6, `a box inside out at ${o}`); }
  }
  const [i0, j0] = at(300, -1460), [i1, j1] = at(1960, -480), wrong = [];
  let signs = 0, spots = 0, n = 0;
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const P = new Shapes(), made = castle.build(P, i, j, () => 80, true);
    (n += P.n), (spots += made.spots.length / 3), wrong.push(...P.wrong), (signs += castle.boards(i, j, () => 80).length);
    assert.ok(P.n < 6000, `${i} ${j}: ${P.n}`);
  }
  assert.deepEqual(wrong.slice(0, 5), []);
  assert.ok(signs > 9 && spots > 40 && n > 5000, `${signs} signs, ${spots} shadows, ${n} shapes`);
});

test('the café Τσινάρι is an old house again, and the tomb takes the place of the house that the map has there', only, () => {
  const café = open(...at(590.5, -1165)), before = Array.from(café.s.bld);
  castle.tend(café, ...at(590.5, -1165));
  assert.equal(Array.from(café.s.bld).filter((v, k) => v !== before[k]).length, 2, 'two houses change their kind, and nothing else');
  assert.ok(houses(café).find((b) => b.seed === 7481).folk, 'and the café gets the windows of one');
  const c = open(...at(818, -1068));
  castle.tend(c, ...at(818, -1068)), assert.equal(c.gone?.length, 1);
});

test('the lanes with stones are the ones that have them', () => {
  assert.ok(laid(544, -1210), 'Αλεξάνδρας Παπαδοπούλου');
  assert.ok(!laid(649, 640), 'the seafront');
});
