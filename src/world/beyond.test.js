// The houses round the map: they stand outside it, on the hills as these are now, and nobody loads them who is not near.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CELL, CENTRE, DYTIKA, SOUTH, WEST } from '../../tools/geo.mjs';
import { land } from '../../tools/beyond.mjs';
import { round } from '../../tools/pieces.mjs';
import { drawn } from '../../tools/dytika.mjs';
import { Far } from './far.js';

const read = (f) => readFileSync(new URL(f, import.meta.url)), raw = read('../cities/athens/beyond.bin'), all = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), squares = JSON.parse(read('../cities/athens/beyond.json'));
const inside = ({ x0, z0, nx, nz }, x, z) => x > x0 && x < x0 + (nx - 1) * CELL && z > z0 && z < z0 + (nz - 1) * CELL;

test('each stands outside the map, or just inside its edge, and on the ground', () => {
  const H = land();
  let at = 0, wrong = 0;
  for (const [, x0, z0, n] of squares) for (const end = at + n * 8; at < end; at += 8) {
    const x = (all[at] + x0) / 5, z = (all[at + 1] + z0) / 5, [w, d, turn, , low] = all.subarray(at + 2, at + 7), c = Math.cos(turn / 1000), s = Math.sin(turn / 1000);
    assert.ok((![CENTRE, SOUTH].some((s) => inside(s, x, z)) && !([WEST, DYTIKA].some((s) => inside(s, x, z)) && drawn(x, z))) || Math.min(x - CENTRE.x0, z - CENTRE.z0, CENTRE.x0 + (CENTRE.nx - 1) * CELL - x) < 300, `${x} ${z}`);
    const under = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => H(x + (p * w * c - q * d * s) / 20, z + (p * w * s + q * d * c) / 20)));
    if (Math.abs(under - low / 10) > 0.6) wrong++;
  }
  assert.equal(at, all.length);
  assert.ok(wrong < 100, `${wrong} houses do not stand on the ground: node tools/beyond.mjs`);
});

test('they come to whoever is near, and to nobody else', async () => {
  const files = round(new Map([['far', []]]), all, squares, 0), asked = [], far = new Far((s) => (s.g = {}), async (f) => { asked.push(f); const b = files.get(`far/${f}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); });
  const drive = async (x, z) => { for (let k = 0; k < 60; k++) far.look(x, z, 900), await new Promise((go) => setTimeout(go)); };
  await far.begin(files.get('far'), new ArrayBuffer(0));
  far.calm = true;
  await drive(0, 0);
  assert.equal(asked.length, 0);
  await drive(0, -6600);
  const near = far.squares.filter((s) => s.d < 900);
  assert.ok(near.length > 1 && near.every((s) => s.have === s.n && s.g.instanceCount === s.n));
  assert.ok(far.squares.some((s) => !s.have));
  await drive(0, 0);
  assert.ok(far.squares.every((s) => !s.have && !s.g && !s.files.length)); // and nothing of them is kept
});
