// The sea front of Thessaloniki: what is drawn by hand has to lie where the map has the quay, the kerbs and the walls. A new map may move them.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is: every test file is a process of its own
const [{ inPublic }, { CENTRE, CHUNK, makeHeight, X0, Z0 }, { readHeights }, front, plan] = await Promise.all([import('../../../tools/whole.mjs'), import('../../../tools/geo.mjs'), import('../../../tools/gentle.mjs'), import('./seafront.js'), import('./seafront-plan.js')]);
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
const pieces = (to = 42) => { const all = []; for (let i = 19; i < 26; i++) for (let j = 26; j < to; j++) { const c = piece(i, j); if (c) front.tend(c, i, j, true), all.push([c, i, j]); } return all; };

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
test('nothing stands on the bicycle path, nor along Νίκης between it and the kerb', only, () => {
  const found = [];
  let behind = 0;
  for (const [c, i, j] of pieces(48)) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, all = [...(c.traffic || []), ...(c.signs || []), ...(c.halts || []), ...(c.kiosks || [])].map(([x, z]) => [x, z]);
    for (const [A, n] of [[c.s.stuff, 4], [c.s.lamps, 4], [c.s.signals, 5], [c.s.trees, 4]]) for (let k = 0; k < (A?.length || 0); k += n) all.push([A[k], A[k + 1]]);
    for (const [u, v] of all) {
      const x = ox + u * Q, z = oz + v * Q, p = front.beside(x, z), quay = p && p[0] > front.FROM + 2 && p[0] < front.TO - 20;
      if (quay && Math.abs(p[1] - front.ROW) < 0.1) behind++;
      if (quay ? p[1] > 4.5 && p[1] < 8.2 : front.PATH.some(({ a, l, d }) => { const t = (x - a[0]) * d[0] + (z - a[1]) * d[1]; return t > 0 && t < l && Math.abs((z - a[1]) * d[0] - (x - a[0]) * d[1]) < 1.4; })) found.push(`${Math.round(x)}, ${Math.round(z)}`);
    }
  }
  assert.deepEqual(found, []), assert.ok(behind > 50, `${behind} posts, lights, signs and bins behind it`);
});
test('people walk between the benches and the water, and whoever waits for a cab stands at the kerb', only, async () => {
  const { Nav } = await import('../../game/nav.js'), nav = new Nav().read(JSON.parse(readFileSync(inPublic('map/graph.json'), 'utf8')));
  let streets = 0;
  for (const e of nav.edges) for (const side of [1, -1]) {
    const wide = plan.STROLL[nav.names[e.name]?.[0]]?.(e, side);
    if (!wide) continue;
    streets++;
    for (let s = 3; s < e.len - 3; s += 5) for (const off of wide) { const [x, z, dx, dz] = nav.at(e, s, 1), p = front.beside(x - dz * (e.hw + off), z + dx * (e.hw + off)); assert.ok(!p || p[0] > 1072 || (p[1] > 8.5 && p[1] < 10.6), `${p}`); }
  }
  assert.ok(streets > 8, `${streets} streets`);
});
test('Νίκης and the promenade are level', only, () => {
  const H = makeHeight(readHeights(inPublic('map/height.bin')), CENTRE);
  for (let s = 40; s < 1090; s += 5) for (const off of [-8, 0, 6.75, 12]) { const y = H(...front.at(s, off)); assert.ok(Math.abs(y - plan.LEVEL) < 0.03, `${y.toFixed(2)} m at ${s}, ${off}`); }
  for (const { a, l, d } of front.PATH) for (let t = 0; t < l; t += 10) { const y = H(a[0] + d[0] * t, a[1] + d[1] * t); assert.ok(Math.abs(y - plan.LEVEL) < 0.03, `${y.toFixed(2)} m on the promenade at ${a}`); }
});
test('the lines of the bicycle path lie on paving, and neither sink into it nor float', only, () => {
  const H = makeHeight(readHeights(inPublic('map/height.bin')), CENTRE), off = [];
  let lines = 0;
  for (const [c, i, j] of pieces(48)) {
    const M = c.s.markHigh || [], ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, ground = [];
    for (const name of ['walk', 'ped', 'grass', 'forest', 'ground']) for (let k = 0, P = c.s[`${name}P`], I = c.s[`${name}I`] || []; k < I.length; k += 3) ground.push([name, ...[0, 1, 2].map((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]])]);
    for (let k = 0; k < M.length; k += 8) for (const t of [0.1, 0.5, 0.9]) {
      const [x, z] = [0, 1].map((e) => M[k + e] + (M[k + 2 + e] - M[k + e]) * t), h = (px, pz) => H(ox + px * Q, oz + pz * Q), y = h(M[k], M[k + 1]) * (1 - t) + h(M[k + 2], M[k + 3]) * t;
      if (M[k + 6] !== 14 || x < 0 || z < 0 || x * Q > CHUNK || z * Q > CHUNK) continue; // a bridge; or it reaches over into the next piece
      lines++;
      for (const [name, p, q, r] of ground) {
        const area = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), all = area(p, q, r), [u, v, w] = [area(q, r, [x, z]) / all, area(r, p, [x, z]) / all, area(p, q, [x, z]) / all];
        if (!all || Math.min(u, v, w) < 0) continue;
        const sunk = u * h(...p) + v * h(...q) + w * h(...r) - y;
        if (!/walk|ped/.test(name) || sunk > 0.015 || sunk < -0.05) off.push(`${name} ${Math.round(ox + x * Q)},${Math.round(oz + z * Q)} ${sunk.toFixed(3)}`);
        break;
      }
    }
  }
  assert.ok(lines > 3000, `${lines} lines`);
  assert.deepEqual(off, []);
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
