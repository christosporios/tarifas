// Two pages and the city between them, with the way that the news takes: who pays when their cabs meet.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { blame } from '../src/game/blame.js';
import { Nav } from '../src/game/nav.js';
import { City, type Step, type ToPlayer } from './city';
import { meant } from './rams';

Object.assign(globalThis, { addEventListener() {}, document: { cookie: '', addEventListener() {} }, location: { protocol: 'https:', host: 'x' }, setInterval: () => 0 });
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} } });
Object.assign(location, new URL('http://localhost/?q=light'), { search: '?q=light', protocol: 'https:' });
const { Fares } = await import('../src/game/fares.js'), { Car } = await import('../src/cab/drive.js'), { Others } = await import('../src/actors/others.js'), { Licence } = await import('../src/game/licence.js'), { feel } = await import('../src/game/bumps.js');
const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/map/${f}.json`, import.meta.url), 'utf8')), nav = new Nav().read(read('graph'), read('places'));
type Edge = { one: number; cls: number; fwd: number[]; len: number; up?: object; contra: number | null; stop?: object };
const bent = (e: Edge) => { const [, , ax, az] = nav.at(e, 1); for (let s = 2; s < e.len; s += 4) { const [, , bx, bz] = nav.at(e, s); if (ax * bx + az * bz < 0.9999) return true; } return false; };
const street = nav.edges.find((e: Edge) => e.one && e.cls <= 2 && e.fwd.length > 1 && e.len > 150 && !e.up && e.contra === null && !e.stop && !bent(e))! as Edge;

type Input = { gas: number; brake: number; steer: number; hand: boolean };
type Who = { s: number; o: number; v: number; back?: boolean; does?: (t: number, car: { v: number }) => Partial<Input> };
/** Both drive for some seconds. road: milliseconds from a page to the city, and the same back. What each has lost of the tip, whether they were angry about it, and what the pages heard. */
function meet(a: Who, b: Who, { road = 40, secs = 6, old = '' } = {}) {
  const counts: boolean[] = [], count = (f: { share: number; why: string }, x: Step[], y: Step[]) => (counts.push(f.share !== 0.5 && meant(f.why, 7, ...((f.share ? [x, y] : [y, x]) as [Step[], Step[]]))), f);
  let ms = 1_000_000;
  const clockNow = performance.now, post: [number, () => void][] = [], later = (f: () => void) => post.push([ms + road, f]);
  performance.now = () => ms;
  const pages = new Map<string, ReturnType<typeof page>>();
  const city = new City({ now: () => ms, send: (id, m) => void later(() => pages.get(id)?.hear(m)), close() {}, chance: () => 0, seal: () => '', open: () => null, blame: (x, y) => count(blame(nav, x, y), x, y) }, { licences: 2, radio: 0, moderate: false, quiet: {} });
  function page(id: string, n: number, { s, o, v, back, does }: Who) {
    const clock = { now: ms, frame: ms }, others = new Others(clock, { len: 4.6 }), car = new Car({ H: () => 0, around: () => [] }, null), R = { t: 0, hits: 0 } as { t: number; hits: number; hurt?: number; anger?: number }, heard: ToPlayer[] = [];
    const [x, z, dx, dz] = nav.at(street, s, back ? -1 : 1);
    car.place(x - dz * o, z + dx * o, Math.atan2(dz, dx)), (car.v = v);
    const toasts: string[] = [], fares = Object.assign(Object.create(Fares.prototype), { t: 0, stars: Array(30).fill(5), ride: R, fault: null, save() {}, g: { hud: { toast: (s: string) => toasts.push(s), stats() {} }, record: { note() {} } } });
    const l = new Licence({ traffic: {}, hud: {}, record: { note() {} }, clock, others, car, fares }, {}, { move() {}, on() {}, off() {}, buy() {} });
    Object.assign(l, { state: 'drive', started: true }), others.start(n);
    l.line.say = (m: { t: string; licence: number; way: number[]; force: number; seen: number }) => m.t === 'bump' && later(() => city.bump(id, m.licence, m.way, m.force, old === id ? undefined : m.seen));
    others.soft = 0;
    return {
      car, R, heard, others, fares, toasts,
      hear: (m: ToPlayer) => (heard.push(m), (m.t === 'bump' || m.t === 'fault') && l.hear(m)),
      step(t: number, dt: number) {
        clock.now = clock.frame = ms;
        others.update(dt, car);
        for (const c of others.all.values()) c.age = 99;
        car.update(dt, { gas: 0, brake: 0, steer: 0, hand: false, ...does?.(t, car) }, 0, others.solid);
        for (const h of car.hits) if (h.by) l.ran(h);
        R.t = fares.t = t;
        feel(R, fares.fault ? [...car.hits, fares.fault] : car.hits, dt, false), (fares.fault = null);
      },
      tell: () => { const at = [car.x, car.z, car.h, car.v, 0, ms]; later(() => city.at(id, at)); },
    };
  }
  for (let i = 0; i < 21; i++) (ms += 1000), city.tick();
  for (const id of ['a', 'b']) city.join(id), city.take(id);
  pages.set('a', page('a', 1, a)), pages.set('b', page('b', 2, b));
  try {
    for (let k = 0; k < secs * 60; k++, ms += 1000 / 60) {
      post.sort((x, y) => x[0] - y[0]);
      while (post.length && post[0][0] <= ms) post.shift()![1]();
      for (const p of pages.values()) p.step(k / 60, 1 / 60), k % 6 === 0 && p.tell();
      if (k % 6 === 3) { const now = ms, cabs = city.cabs(); for (const p of pages.values()) later(() => p.others.hear({ now, cabs, near: false })); }
      if (k % 60 === 0) for (const id of pages.keys()) city.alive(id);
    }
  } finally { performance.now = clockNow; }
  const [x, y] = [...pages.values()].map(({ R }) => +(R.hurt || 0).toFixed(3));
  assert.deepEqual([...pages.values()].map(({ R }) => !!R.anger), [x > 0, y > 0], 'angry only where it cost something');
  const lost = [...pages.values()].map(({ fares }) => +(5 - fares.rating).toFixed(3)), toasts = [...pages.values()].map((p) => p.toasts);
  assert.deepEqual(lost.map((n) => n > 0), [x > 0, y > 0], `stars go where the tip goes: ${lost}`);
  assert.ok(old || toasts.every((l) => l.length > 0), 'both read it');
  return { counts, a: x, b: y, lost, toasts, why: [...pages.values()].flatMap((p) => p.heard).map((m) => (m as { why?: string }).why).find(Boolean), heard: [...pages.values()].map((p) => p.heard.map((m) => m.t)) };
}
const [o, next] = street.fwd, gas = () => ({ gas: 0.5 });

for (const road of [15, 60, 150]) {
  test(`${road} ms from the city: whoever runs into another from behind pays alone`, () => {
    const r = meet({ s: 30, o, v: 14, does: gas }, { s: 55, o, v: 7 }, { road });
    assert.ok(r.a > 0 && r.b === 0, JSON.stringify(r)), assert.equal(r.why, 'behind');
  });
  test(`${road} ms: whoever drives into somebody who stands pays alone`, () => {
    const r = meet({ s: 30, o, v: 12, does: gas }, { s: 60, o, v: 0, does: () => ({ brake: 1, stay: true }) }, { road });
    assert.ok(r.a > 0 && r.b === 0, JSON.stringify(r)), assert.equal(r.why, 'stood');
  });
  test(`${road} ms: head on, both pages feel it, and whoever goes against the street pays alone`, () => {
    const r = meet({ s: 30, o, v: 12, does: gas }, { s: street.len - 80, o: -o, v: 12, back: true, does: gas }, { road });
    assert.ok(r.a === 0 && r.b > 0, JSON.stringify(r)), assert.equal(r.why, 'wrong');
  });
  test(`${road} ms: whoever pulls over in front of another and brakes pays alone`, () => {
    const side = Math.sign(o - next), r = meet({ s: 30, o, v: 14, does: () => ({ gas: 1 }) }, { s: 36, o: next, v: 13, does: (t) => (t < 0.45 ? { steer: side } : t < 0.9 ? { steer: -side } : { brake: 1 }) }, { road });
    assert.ok(r.a === 0 && r.b > 0, JSON.stringify(r)), assert.equal(r.why, 'cut');
  });
}
for (const road of [15, 60, 150]) test(`${road} ms: a ram counts for one, also into somebody who has stood there for long, and a crash on the brake does not`, () => {
  assert.equal(meet({ s: 30, o, v: 14, does: () => ({ gas: 1 }) }, { s: 55, o, v: 7 }, { road }).counts[0], true);
  assert.equal(meet({ s: 30, o, v: 8, does: () => ({ gas: 1 }) }, { s: 105, o, v: 0, does: () => ({ brake: 1, stay: true }) }, { road, secs: 9 }).counts[0], true);
  assert.equal(meet({ s: 30, o, v: 16, does: (t) => ({ brake: t > 0.3 ? 1 : 0 }) }, { s: 46, o, v: 2 }, { road }).counts[0], false);
  assert.equal(meet({ s: 30, o, v: 12, does: () => ({ gas: 1 }) }, { s: 50, o, v: 0, does: () => ({ brake: 1, stay: true }) }, { road }).counts[0], false); // stood there for a second: they may have been blocked
});
test('both read whose fault it was, and what it cost', () => {
  const r = meet({ s: 30, o, v: 14, does: gas }, { s: 55, o, v: 7 });
  assert.match(r.toasts[0][0], /^Φταίτε εσείς: πέσατε πάνω του από πίσω\. Χάνετε 0,\d\d αστέρια\.$/);
  assert.equal(r.toasts[1][0], 'Φταίει το ταξί 1: έπεσε πάνω σας από πίσω. Δεν χάνετε τίποτα.');
});
test('a page from before hears nothing that it does not know', () => {
  const r = meet({ s: 30, o, v: 14, does: gas }, { s: 55, o, v: 7 }, { old: 'a' });
  assert.ok(!r.heard[0].includes('fault') && r.b === 0, JSON.stringify(r));
});
