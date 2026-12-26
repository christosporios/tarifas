// The sea front of Thessaloniki: what is drawn by hand has to lie where the map has the quay, the kerbs and the walls. A new map may move them.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is: every test file is a process of its own
const [{ inPublic }, { CHUNK, X0, Z0 }, front, plan] = await Promise.all([import('../../../tools/whole.mjs'), import('../../../tools/geo.mjs'), import('./seafront.js'), import('./seafront-plan.js')]);
const HERE = existsSync(inPublic('map/graph.json')), only = { skip: !HERE && 'its map is not here yet' }, Q = 1 / 50, FLAT = () => 1.5;
function piece(i, j) {
  const file = inPublic(`map/c/${i}_${j}.bin`);
  if (!existsSync(file)) return null;
  const b = readFileSync(file), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), s = {};
  for (const [name, [t, off, len]] of Object.entries(head.s)) s[name] = new { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }[t](buf, 4 + n + off, len);
  return { ...head, s };
}
const paper = () => { const P = { quads: 0, boxes: [], quad() { P.quads++; return P; }, box(o) { P.boxes.push(o); } }; return P; };
/** Every piece that the sea front goes through, as it is after `tend`. */
const pieces = () => { const all = []; for (let i = 19; i < 25; i++) for (let j = 26; j < 42; j++) { const c = piece(i, j); if (c) front.tend(c, i, j), all.push([c, i, j]); } return all; };

test('along the street and back again', () => {
  for (const [s, off] of [[60, -4], [400, 6.75], [777, 9], [1050, 3.2]]) { const [x, z] = front.at(s, off), [u, v] = front.beside(x, z); assert.ok(Math.hypot(u - s, v - off) < 0.3, `${s}, ${off}: ${u}, ${v}`); }
  assert.equal(front.beside(0, 400), null);
});
test('the bicycle path is one line from the port to the concert hall', () => {
  front.PATH.slice(1).forEach((p, k) => assert.ok(Math.hypot(p.a[0] - front.PATH[k].b[0], p.a[1] - front.PATH[k].b[1]) < 0.01));
  front.PATH.slice(1).forEach((p, k) => { const q = front.PATH[k]; assert.ok(p.l < 1 || q.l < 1 || p.d[0] * q.d[0] + p.d[1] * q.d[1] > 0.6, `a sharp turn at ${p.a}`); });
  assert.ok(front.PATH.at(-1).from > 3500);
});
test('the quay is paved from the kerb to the water, and nothing but benches and bins stands on it', only, () => {
  let slabs = 0, stands = 0;
  for (const [{ s }, i, j] of pieces()) {
    const T = s.stuff || [], ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    for (let k = 0; k < T.length; k += 4) { const p = front.beside(ox + T[k] * Q, oz + T[k + 1] * Q); if (p && p[1] > 0 && p[0] > front.FROM && p[0] < front.TO) stands++, assert.ok(T[k + 3] === 5 || T[k + 3] === 7); }
    for (const [name, wrong] of [['ped', false], ['walk', true], ['ground', true]]) {
      const P = s[name + 'P'], I = s[name + 'I'] || [];
      for (let k = 0; k < I.length; k += 3) {
        const [x, z] = [0, 1].map((e) => (P[I[k] * 2 + e] + P[I[k + 1] * 2 + e] + P[I[k + 2] * 2 + e]) / 3), p = front.beside(ox + x * Q, oz + z * Q);
        if (!p || p[0] < front.FROM + 2 || p[0] > front.TO - 2 || p[1] < front.PAVED[0] + 0.3 || p[1] > 12) continue;
        assert.ok(!wrong, `${name} on the quay at ${Math.round(ox + x * Q)}, ${Math.round(oz + z * Q)}`), slabs++;
      }
    }
  }
  assert.ok(slabs > 100 && stands > 30, `${slabs} pieces of paving, ${stands} things`);
});
test('the bicycle path never runs over a lawn', only, () => {
  const lawns = [];
  for (let i = 19; i < 26; i++) for (let j = 26; j < 48; j++) {
    const c = piece(i, j);
    if (!c) continue;
    front.tend(c, i, j);
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, on = front.PATH.flatMap(({ a, l, d, from }) => (from < 1040 ? [] : Array.from({ length: Math.ceil(l) }, (_, k) => k + 0.5).flatMap((u) => (u < l ? [-1, 0, 1].map((v) => [(a[0] + d[0] * u - d[1] * v - ox) / Q, (a[1] + d[1] * u + d[0] * v - oz) / Q]) : [])))).filter(([x, z]) => x > 0 && z > 0 && x < CHUNK / Q && z < CHUNK / Q);
    if (on.length) for (const name of ['grass', 'forest', 'ground']) {
      const P = c.s[name + 'P'], I = c.s[name + 'I'] || [];
      for (let k = 0; k < I.length; k += 3) {
        const [p, q, r] = [0, 1, 2].map((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]), side = (a, b, [x, z]) => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
        for (const at of on) { const t = [side(p, q, at), side(q, r, at), side(r, p, at)]; if (t.every((v) => v > 1) || t.every((v) => v < -1)) lawns.push([name, Math.round(ox + at[0] * Q), Math.round(oz + at[1] * Q)].join()); }
      }
    }
  }
  assert.deepEqual([...new Set(lawns)], []);
});
test('posts stand along the left lane, none of them across a street', only, () => {
  let posts = 0, stones = 0;
  for (const [c, i, j] of pieces()) {
    const P = paper(), { spots } = front.build(P, i, j, FLAT, false, c.s.quay);
    stones += P.quads, posts += P.boxes.length;
    for (let k = 0; k < spots.length; k += 3) if (spots[k] > -200 && spots[k + 1] < 560) { const p = front.beside(spots[k], spots[k + 1]); assert.ok(p && p[1] > 9.5 && p[1] < 14, `a bollard ${p} from the street, ${spots.slice(k, k + 2)}`); }
    for (const f of [true, false]) front.build(paper(), i, j, FLAT, f, c.s.quay);
  }
  assert.ok(posts > 300 && stones > 1500, `${posts} boxes, ${stones} quads`);
});
test('whoever sits or fishes at the water is on the edge of the quay, and looks at the water', only, () => {
  const edge = pieces().flatMap(([c, i, j]) => { const e = c.s.quay || [], out = []; for (let k = 0; k < e.length; k += 4) out.push([X0 + i * CHUNK + e[k] * Q, Z0 + j * CHUNK + e[k + 1] * Q, X0 + i * CHUNK + e[k + 2] * Q, Z0 + j * CHUNK + e[k + 3] * Q]); return out; });
  for (const [x, z, h, rod] of plan.SHORE) {
    const near = edge.map(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, t = Math.min(l, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l)); return [Math.hypot(ax + (dx * t) / l - x, az + (dz * t) / l - z), ((x - ax) * dz - (z - az) * dx) / l, (Math.cos(h) * -dz + Math.sin(h) * dx) / l]; }).sort((a, b) => a[0] - b[0])[0];
    assert.ok(near[1] > 0 && near[1] < (rod ? 0.9 : 0.4) && near[2] > 0.8, `${x}, ${z}: ${near.map((v) => v.toFixed(2))}`);
  }
});
