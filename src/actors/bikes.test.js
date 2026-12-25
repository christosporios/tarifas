import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { file } from './makes.js';
import { MOTOS, motoOf, schemeOf } from './motos.js';
import { readBike } from './plates.js';

const head = (id, v) => { const b = readFileSync(new URL(`../../public/${file(id, v)}`, import.meta.url)); return JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()); };

test('every motorbike can be met, and food comes only on the small ones', () => {
  const n = new Set(), food = new Set();
  for (let no = 0; no < 1024; no++) n.add(motoOf(no)), food.add(motoOf(no, true));
  assert.equal(n.size, MOTOS.length);
  assert.ok([...food].every((i) => MOTOS[i].box));
  assert.equal(food.size, MOTOS.filter((m) => m.box).length);
});
test('all versions of every motorbike are there, and lighter the further away they are seen', () => {
  const most = [11500, 4200, 2100, 850];
  for (const { id } of MOTOS) for (const v of [0, 1, 2, 3]) {
    assert.ok(existsSync(new URL(`../../public/${file(id, v)}`, import.meta.url)), `${id} ${v}: node tools/bikes.mjs ${id}`);
    const { index } = head(id, v);
    assert.ok(index[1] / 3 < most[v], `${id} ${v}: ${index[1] / 3} triangles`);
  }
});
test('the plainest version says what they are painted like and where one sits', () => {
  for (const { id } of MOTOS) {
    const { schemes, fit } = head(id, 3);
    assert.ok(schemes.length > 1 && schemes.every((s) => s.length === schemes[0].length && s.length <= 12), id);
    const { seat, grip, rack } = fit;
    assert.ok(seat[1] > 0.7 && seat[1] < 1, `${id}: a seat at ${seat}`);
    assert.ok(grip[0] - seat[0] > 0.2 && grip[0] - seat[0] < 0.7 && grip[1] > 0.9 && grip[1] < 1.25, `${id}: hands at ${grip}, a seat at ${seat}`);
    assert.ok(rack[0] < seat[0] - 0.3 && rack[1] > 0.55, `${id}: a rack at ${rack}`);
    const seen = new Set(Array.from({ length: 1024 }, (_, no) => schemeOf(no, schemes.length)));
    assert.equal(seen.size, schemes.length, id);
  }
});
test('a motorbike has three letters and three figures', () => {
  for (let no = 0; no < 1024; no++) assert.match(readBike(no), /^[ABEZHIKMNOPTYX]{3} [1-9]\d\d$/);
});
