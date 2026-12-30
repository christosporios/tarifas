// What a page makes of a wedding: ribbons and tins on the first car only, gone with it, and horns that get tired.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { Weddings, weddingModels } = await import('./wedding.js'), { SHAPES } = await import('../actors/vehicles.js'), { BRIDE } = await import('../game/wedding.js');

function street(n = 5) {
  const cars = Array.from({ length: n }, (_, k) => ({ look: BRIDE + k, x: -k * 9, z: 0, h: 0, v: 5 })), put = new Set(), tones = [], where = new Map(), sound = { exterior: {}, tone: (...a) => tones.push(a) };
  const st = { t: 10, g: { car: { x: 20, z: 0 }, traffic: { cars: [...cars, { look: 7, x: 5, z: 0 }] }, sound }, things: { put: (name) => { const it = { name, id: put.size }; return put.add(it), it; }, follow() {}, drop: (it) => put.delete(it), matrix: (it, m) => where.set(it.name, m.clone()) } };
  const w = new Weddings(st), go = (secs) => { const was = tones.length; for (let k = 0; k < secs * 20; k++) (st.t += 0.05), w.update(0.05); return tones.length - was; };
  return { st, cars, put, w, go, where, sound };
}

test('only the first car is dressed, and it loses nothing on the way', () => {
  const s = street();
  s.go(1);
  assert.deepEqual([...s.put].map((t) => t.name).sort(), ['ribbons', 'tins']);
  s.cars[0].stands.setPosition(40, 1, 3), s.go(0.05);
  const at = (name) => [12, 13, 14].map((k) => Math.round(s.where.get(name).elements[k] * 10) / 10);
  assert.deepEqual(at('ribbons'), [40, 1, 3]);
  assert.deepEqual([at('tins')[0], at('tins')[2]], [37.7, 3]);
  s.st.g.traffic.cars = [], s.go(0.1);
  assert.deepEqual([s.put.size, s.cars[0].stands], [0, null]);
});
test('all of them hoot, less and less for whoever stays behind them, and not while the driver speaks', () => {
  const s = street(), first = s.go(20);
  s.go(40);
  const later = s.go(20);
  assert.ok(first > 60 && later < first / 3, `${first} ${later}`);
  s.sound.listening = true;
  assert.equal(s.go(60), 0);
});
test('the ribbons lie on the bonnet of our saloon', () => {
  const { ribbons, tins } = weddingModels(), P = ribbons.attributes.position, { deck } = SHAPES.sedan;
  let low = 0;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), k = deck.findIndex(([u]) => u <= x);
    if (x < 1 || x > 2.2 || k < 1) continue;
    const [a, ya] = deck[k - 1], [b, yb] = deck[k], y = yb + ((ya - yb) * (x - b)) / (a - b);
    if (P.getY(i) < y - 0.03) low++;
  }
  assert.ok(low < 90, `${low}`); // the leaves under the flowers go into it a little
  assert.ok(ribbons.boundingBox.max.y < 1.1 && tins.boundingBox.min.y > -0.01 && (ribbons.index.count + tins.index.count) / 3 < 1200);
});
