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
test('a motorbike that did not come leaves its place on the pavement to another, and its colours are to be had', async () => {
  Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} }, location: { search: '' }, document: { createElement: () => ({ getContext: () => null }) } });
  const { Bikes } = await import('./bikes.js');
  for (const gone of [[0], [MOTOS.length - 1], [...MOTOS.keys()].slice(1)]) {
    const all = new Bikes(MOTOS.map((m, i) => (gone.includes(i) ? undefined : { ...m, schemes: head(m.id, 3).schemes })));
    for (let no = 0; no < 1024; no++) {
      const i = all.parked(no);
      assert.ok(!gone.includes(i) && (i === motoOf(no) || gone.includes(motoOf(no))));
      assert.ok([...all.dress(i, no).toArray(), ...all.tint(i, no).toArray()].every(Number.isFinite));
    }
  }
});
test('every number in their shader is one that a graphics card can read', async () => {
  const { Bikes } = await import('./bikes.js');
  let s;
  new Bikes([]).coat({ lit: (name, material, change) => change((s = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>' })) }, null, { rows: 40, width: 1024 });
  assert.match(s.fragmentShader, /badgeOf/);
  assert.doesNotMatch(s.vertexShader + s.fragmentShader, /Infinity|NaN|undefined/);
});
test('no part of a motorbike is taken for the gap between two doors, or its wheels would come off', async () => {
  globalThis.fetch = async (url) => new Response(readFileSync(new URL(`../../public/${String(url).replace(/^.*?cars/, 'cars').replace(/\?.*/, '')}`, import.meta.url)));
  const { first } = await import('./models.js');
  for (const m of await first(MOTOS)) {
    m.wear(0), await m.finer(0);
    for (const { attributes: { hubs } } of [m.plain, m.worn[0].g]) {
      const met = new Set();
      for (let i = 0; i < hubs.count; i++) met.add([hubs.getX(i), hubs.getY(i), hubs.getZ(i)].map((v) => ((v * 32767) / 8192).toFixed(2)).join());
      assert.ok(met.delete('0.00,0.00,0.00') && met.size === 2 && [...met].every((h) => /^-?0\.\d+,0\.[23]\d,-?0\.00$/.test(h)), `${m.id}: ${[...met].join(' and ')}`);
    }
  }
});

test('a cyclist has a helmet of their own kind or none, and both hands on the bar', async () => {
  const { riderGeometry } = await import('../world/scooters.js'), { cycle } = await import('../cities/london/cycle.js');
  for (const lite of [false, true]) {
    const [worn, bare] = [false, true].map((b) => cycle(lite, riderGeometry, b)), top = (g) => (g.computeBoundingBox(), g.boundingBox.max.y);
    assert.ok(worn.index.count > bare.index.count && top(worn) > top(bare) && top(worn) - top(bare) < 0.06, 'it sits close on the head');
    for (const g of [worn, bare]) {
      const P = g.attributes.position, C = g.attributes.color, hands = [];
      assert.ok(!P.array.some(Number.isNaN) && !C.array.some(Number.isNaN));
      for (let i = 0; i < P.count; i++) if (Math.abs(P.getZ(i)) > 0.16 && P.getX(i) > 0.3 && P.getY(i) > 0.95) hands.push(Math.hypot(P.getX(i) - 0.39, P.getY(i) - 1.02));
      assert.ok(hands.length > 4 && Math.max(...hands) < 0.2, `${Math.max(...hands)}`);
    }
  }
});

test('a cyclist who waves has one hand on the bar, and the other arm straight up from the shoulder', async () => {
  const { riderGeometry } = await import('../world/scooters.js'), { cycle, waver } = await import('../cities/london/cycle.js'), seen = (g) => [...new Set(g.index.array)].map((i) => [0, 1, 2].map((k) => g.attributes.position.array[i * 3 + k]));
  const whole = cycle(false, riderGeometry, true);
  for (const side of [-1, 1]) {
    const g = cycle(false, riderGeometry, true, side), { at, arm } = waver(riderGeometry, side), on = (s) => seen(g).filter(([x, y, z]) => z * s > 0.16 && x > 0.3 && x < 0.5 && y > 0.95 && y < 1.1).length;
    assert.equal(whole.index.count, g.index.count + arm.index.count);
    assert.ok(on(-side) > on(side) + 10, `${on(-side)} ${on(side)}`);
    const P = seen(arm), up = P.reduce((a, b) => (b[1] > a[1] ? b : a));
    assert.ok(up[1] > 0.42 && up[1] < 0.75 && Math.hypot(up[0], up[2]) < 0.22, `${up}`), assert.ok(Math.min(...P.map((p) => p[1])) > -0.3, `${Math.min(...P.map((p) => p[1]))}`);
    assert.ok(at[1] > 1.3 && at[1] < 1.6, `${at}`);
  }
});
test('a cyclist who is about to turn stretches out the arm on that side, whoever is near enough to see it', async () => {
  const { Traffic } = await import('./traffic.js'), { Matrix4, Color, Vector3 } = await import('three'), tells = (c, dt = 1, d = 20) => Traffic.prototype.tells(c, dt, d);
  const pool = () => ({ n: 0, most: 8, paint: { array: new Float32Array(24) }, mesh: { setMatrixAt: (i, m) => (placed = m.clone()), before() {} } });
  let placed;
  const full = { waving: [-1, 1].map((side) => ({ side, at: [0, 1.4, side * 0.16], arm: pool(), on: [pool(), pool()] })) };
  for (const side of [-1, 1]) { // 1: right
    const c = { x: 0, z: 0, h: 0, look: 0, blink: side, paint: new Color() };
    assert.ok(tells(c) && Traffic.prototype.waves(full, c, new Matrix4(), { x: -10, z: 0 }));
    const hand = new Vector3(0, 0.6, 0).applyMatrix4(placed);
    assert.ok(hand.z * side > 0.7 && Math.abs(hand.y - 1.4) < 0.01, `${hand.toArray()}`);
    assert.ok(!tells({ blink: side }, 1, 90) && !tells({ blink: 2 }) && !tells({ blink: 0 }));
    c.blink = 0;
    assert.ok(tells(c, 0.1) && !tells(c, 1)); // it goes down again, and not at once
  }
});
