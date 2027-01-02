// When what happens in a film of a ride.
import assert from 'node:assert/strict';
import { test } from 'node:test';
globalThis.location = new URL('http://localhost/?q=phone');
globalThis.document = { createElement: () => ({ getContext: () => null }) };
globalThis.innerWidth = 390, (globalThis.innerHeight = 844), (globalThis.matchMedia = () => ({ matches: false }));
const { BESIDE, LOOKS, Road, around, lips, metres, pieces, plan } = await import('./plan.js'), { FPS } = await import('./able.js');

const p = (duration, text = 'Και τι έγινε;') => ({ who: 'p', text, gap: 0, sound: [{ duration, sampleRate: 1000, getChannelData: () => new Float32Array(duration * 1000).map((_, i) => Math.sin(i) * (i < 500 ? 0.4 : 0.02)) }] }), d = (secs, text = 'Τίποτα.') => ({ who: 'd', text, gap: 0, sound: [new Int16Array(secs * 16000)] });
const drive = (secs, v = 10) => Array.from({ length: secs * 10 + 1 }, (_, i) => ({ t: i / 10, time: i / 10, x: i * 0.1 * v, z: 0, h: 0, v, steer: 0, accel: 0, lateral: 0, travel: i * 0.1 * v, rpm: 1, gear: 2, deck: i / 10, cars: [], moves: new Float32Array() }));

test('the driver looks at whoever speaks, and ahead while they speak themselves', () => {
  const f = plan({ lines: [p(3), d(4), p(5), d(4), p(2)], road: drive(40) });
  assert.deepEqual(f.shots.map((s) => s.is), ['face', 'road', 'face', 'mirror', 'face', 'road']);
  assert.equal(f.shots[0].from, 0);
  assert.ok(f.shots.every((s, i) => !i || s.from > f.shots[i - 1].from + 1));
  assert.ok(f.paper > f.says.at(-1).to && f.end > f.paper && f.secs > f.end);
});
test('of two passengers the one who speaks is in the picture', () => {
  const f = plan({ lines: [d(2), p(2), { ...p(2), two: true }, p(2)], road: drive(20) });
  assert.deepEqual(f.shots.map((s) => s.is), ['road', 'face', 'second', 'face', 'road']);
});
test('the cab arrives with the last word, and on a short road the talk ends standing', () => {
  const long = plan({ lines: [p(3), d(4)], road: drive(40) }), short = plan({ lines: [p(3), d(9), p(9)], road: drive(6) });
  assert.ok(Math.abs(long.at(long.paper) - 40) < 1e-6 && long.at(0) > 30);
  assert.deepEqual([short.at(0), short.at(short.paper)], [0, 6]);
});
test('what is written comes in pieces that fit, cut where one breathes', () => {
  const text = 'Κάτω από την Ακρόπολη έχει δεύτερη Ακρόπολη. Εφεδρική, για τις επισκευές, και τη βγάζουν μόνο όταν έρχονται ξένοι υπουργοί στην Αθήνα.', all = pieces(text);
  assert.equal(all.join(' '), text);
  assert.ok(all.length >= 3 && all.every((s) => s.length <= 63));
  assert.equal(all[0], 'Κάτω από την Ακρόπολη έχει δεύτερη Ακρόπολη.');
  assert.deepEqual([pieces('Ναι.'), pieces('α'.repeat(100)).map((s) => s.length)], [['Ναι.'], [62, 38]]);
  const { subs, says } = plan({ lines: [d(8, text)], road: drive(20) });
  assert.ok(subs[0].from === says[0].from && Math.abs(subs.at(-1).to - says[0].to) < 1e-9);
});
test('the mouth moves with the voice, and only while the passenger speaks', () => {
  const f = plan({ lines: [p(1), d(2), p(1)], road: drive(9) }), open = lips(f), at = (t) => open[Math.round(t * FPS)];
  assert.ok(at(f.says[0].from + 0.2) > 0.5 && at(f.says[0].from + 0.8) < 0.2);
  assert.ok(open.slice(Math.ceil(f.says[1].from * FPS), Math.floor(f.says[1].to * FPS)).every((v) => v === 0));
});
test('between two places that were noted the cab goes on smoothly, also over north', () => {
  const road = drive(3);
  road.forEach((s, i) => (s.h = i < 15 ? 3.1 : -3.1));
  const r = new Road(road);
  assert.ok(Math.abs(r.at(1.234).x - 12.34) < 1e-6 && Math.abs(r.at(2.95).x - 29.5) < 1e-6 && r.at(99).x === 30);
  assert.ok(Math.abs(Math.cos(r.at(1.45).h)) > 0.99);
});
test('the other cars are where they were, and stay as they are for the game', () => {
  const road = drive(1), c = { kind: 1, x: 5, z: 0, h: 0, v: 9, licence: 7 };
  road.forEach((s, i) => ((s.cars = [c]), (s.moves = Float32Array.of(100 + i, 2, 0, 10, 0, 0, -5))));
  const [o] = new Road(road).at(0.55).cars;
  assert.ok(Math.abs(o.x - 105.5) < 1e-3 && o !== c && c.x === 5);
  assert.ok(o.deck === -5 && Math.abs(new Road(road).at(0.55).deck - 0.55) < 1e-6); // on a bridge or below it
  assert.equal(o.licence, 0); // nobody's number is in somebody else's film
});
test('after the last word comes the map, longer for a longer way, and only if there is a way to see', () => {
  const lines = [p(3), d(4)], way = (n) => Array.from({ length: n }, (_, i) => [i * 10, 0]), short = plan({ lines, road: drive(40), way: way(5) }), one = plan({ lines, road: drive(40), way: way(101) }), far = plan({ lines, road: drive(40), way: way(2000) });
  assert.deepEqual([short.map, plan({ lines, road: drive(40) }).map], [null, null]);
  assert.ok(one.map > one.says.at(-1).to && Math.abs(one.paper - one.map - 3.2) < 1e-9 && far.paper - far.map < 4.5);
  assert.ok(Math.abs(one.at(one.map) - 40) < 1e-6); // the cab has arrived by then
});
test('the whole way is on the map, clear of its edges', () => {
  const way = [[100, 100], [100, 500], [1300, 500]], { x, z, k } = around(way, [400, 700], [140, 70, 170, 50], 0.6), at = ([a, b]) => [(a - x) * k + 200, (b - z) * k + 350];
  assert.deepEqual(metres(way), [0, 400, 1600]);
  for (const [a, b] of way.map(at)) assert.ok(a > 49.9 && a < 330.1 && b > 139.9 && b < 530.1);
  assert.equal(around([[0, 0], [5, 5]], [400, 700], [0, 0, 0, 0], 0.6).k, 0.6);
});

test('a ride without a talk: the crash, what they say to it, the way and the receipt, in ten seconds', () => {
  const way = Array.from({ length: 50 }, (_, i) => [i * 10, 0]), line = p(1.8, 'Παναγία μου!'), peak = { at: 20, force: 9, line }, f = plan({ peak, road: drive(25), way });
  assert.ok(Math.abs(f.at(f.hits[0].at) - 20) < 1e-9 && f.shots[1].from > f.hits[0].at && f.shots[1].from < f.hits[0].at + 0.5);
  assert.deepEqual([f.shots.map((s) => s.is), f.subs.map((s) => s.text)], [['road', 'face'], ['Παναγία μου!']]);
  assert.equal(plan({ peak: { ...peak, line: { ...line, two: true } }, road: drive(25), way }).shots[1].is, 'second');
  assert.ok(f.map > f.says[0].to && f.paper > f.map + 2 && f.secs > 9.5 && f.secs < 10.6 && f.end === f.secs);
  assert.ok(plan({ peak: { ...peak, line: null }, road: drive(25), way }).says.length === 0); // they looked, and said nothing
  assert.equal(plan({ peak, road: drive(25), way: way.slice(0, 9) }).map, null);
  const late = plan({ peak: { at: 20, line: { ...line, sound: [], secs: 3 } }, road: drive(25), way }); // its sound is still on its way
  assert.ok(late.says[0].to - late.says[0].from === 3 && late.hits.length === 0);
  const early = plan({ peak: { ...peak, at: 1 }, road: drive(4), way });
  assert.deepEqual([early.at(0), early.at(9)], [0, 4]);
});
test('a film of only the map', () => {
  const f = plan({ flat: true, road: drive(2), way: Array.from({ length: 50 }, (_, i) => [i * 10, 0]) });
  assert.ok(f.map === 0 && f.paper > 3 && f.secs < 7 && f.at(0) === 2 && !f.says.length);
});
test('whoever sits beside the driver is looked at there, and every shot of a film knows where', () => {
  assert.deepEqual(Object.keys(BESIDE).sort(), Object.keys(LOOKS).sort());
  assert.ok(Math.abs(BESIDE.face.yaw + Math.PI / 2) < 0.2 && BESIDE.mirror.yaw < -0.6 && LOOKS.face.yaw < -2);
});
