import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ENOUGH, etas, FRESH, kept, Pace } from './eta';

let seed = 7;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** Long-tailed, as such things are: half of them longer than `half` minutes. */
const shift = (half: number, spread = 1.1) => half * Math.exp(spread * Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd()));
const past = (half: number, n = 800) => Array.from({ length: n }, () => shift(half));

/** An evening with a full city, minute by minute: what was promised to whoever joined at the back, and how long it took. */
function evening(half: number, licences: number, queue: number, hours: number) {
  const known = past(half), ends = Array.from({ length: licences }, () => ({ from: 0, to: shift(half) })), line: { at: number; eta: ReturnType<typeof etas>[number] }[] = [], all: { eta: ReturnType<typeof etas>[number]; minutes: number }[] = [];
  for (let t = 0; t < hours * 60; t++) {
    for (const s of ends) if (s.to <= t) {
      const next = line.shift();
      (s.from = t), (s.to = t + shift(half));
      if (next && t > 120) all.push({ eta: next.eta, minutes: t - next.at }); // the first two hours everybody has only just started
    }
    while (line.length < queue && rnd() < 0.7) line.push({ at: t, eta: etas(ends.map((s) => t - s.from), line.length + 1, licences, known, rnd).at(-1)! });
  }
  return all;
}

test('what the queue is told comes true at least 6 times out of 10', () => {
  for (const [half, queue] of [[15, 3], [15, 12], [30, 6], [30, 25]]) {
    const all = evening(half, 20, queue, 18), told = all.filter((a) => a.eta), right = told.filter((a) => kept(a.eta!, a.minutes)).length / told.length;
    assert.ok(told.length > all.length * 0.5, `half ${half}, ${queue} waiting: says something to ${told.length} of ${all.length}`);
    assert.ok(right > 0.6, `half ${half}, ${queue} waiting: right ${Math.round(right * 100)}%`);
    if (process.env.SHOW) console.log(`half ${half}, ${queue} waiting: told ${told.length} of ${all.length}, right ${Math.round(right * 100)}%, for example ${JSON.stringify(told.slice(0, 3))}`);
  }
});
test('it says nothing rather than something vague', () => {
  assert.deepEqual(etas([5, 5], 2, 2, past(15, ENOUGH - 1), rnd), [null, null]); // too little to go by
  assert.deepEqual(etas([], 1, 2, past(15), rnd), [null]);
  assert.equal(etas([1], 1, 1, past(30), rnd)[0], null); // one driver: it could be anything
  for (const e of etas(Array(20).fill(10), 40, 20, past(15), rnd)) if (e) assert.ok(e[0] % 5 === 0 && e[1] % 5 === 0 && e[1] > e[0]);
});
test('nobody further back is told less than somebody in front, and fewer licences mean a longer wait', () => {
  const many = etas(Array(20).fill(12), 30, 20, past(15), rnd), few = etas(Array(20).fill(12), 30, 10, past(15), rnd);
  many.reduce((was, e) => (e && was && assert.ok(e[1] >= was[1]), e || was));
  assert.ok(few[19]![0] > many[19]![1]);
});

test('where many get in past the queue with a pass, what it is told still comes true', () => {
  seed = 1077; // whatever ran before
  const LICENCES = 60, STEP = 1 / 6, known = past(24), pace = new Pace(), all: { was: ReturnType<typeof etas>[number]; is: ReturnType<typeof etas>[number]; minutes: number }[] = [];
  let seats = Array.from({ length: LICENCES }, () => ({ from: -rnd() * 24, to: shift(24) })), came = 0, line: { at: number; quits: number; told?: Pick<(typeof all)[number], 'was' | 'is'> }[] = [];
  for (let t = 0; t < 40 * 60; t += STEP) {
    const stood = line.length;
    seats = seats.filter((s) => s.to > t);
    if (rnd() < 0.5 * STEP) seats.push({ from: t, to: t + shift(40) }); // somebody with a pass, whether there is room or not
    const old = line.filter((p) => t - p.at >= FRESH).length, went = line.filter((p) => p.quits <= t), gone = went.filter((p) => t - p.at < FRESH).length;
    line = line.filter((p) => p.quits > t);
    let got = 0;
    for (; seats.length < LICENCES && line.length; got++) {
      const { at, told } = line.shift()!;
      seats.push({ from: t, to: t + shift(24) });
      if (told && at > 120) all.push({ ...told, minutes: t - at });
    }
    if (stood) pace.add(t * 60_000, { open: STEP, in: got, left: went.length - gone, waited: STEP * old, came, gone });
    came = 0;
    if (line.length >= 60 || rnd() > 5 * STEP) continue;
    const ask = rnd() < 0.1, places = line.length + 1, was = ask ? etas(seats.map((s) => t - s.from), places, LICENCES, known, rnd).at(-1)! : null;
    came++;
    // most give up almost at once, and whoever does not is patient
    line.push({ at: t, quits: t + (rnd() < 0.7 ? 1 - Math.log(1 - rnd()) * 0.6 : -Math.log(1 - rnd()) / 0.01), ...(ask && { told: { was, is: pace.etas(t * 60_000, [...line.map((p) => t - p.at), 0])?.at(-1) ?? null } }) });
  }
  const right = (k: 'was' | 'is') => { const told = all.filter((a) => a[k]); return told.filter((a) => kept(a[k]!, a.minutes)).length / told.length; };
  assert.ok(all.length > 40 && all.filter((a) => a.is).length > all.length * 0.8, `${all.length} asked`);
  assert.ok(right('is') > 0.58 && right('is') > right('was') + 0.15, `right ${Math.round(right('is') * 100)}%, and ${Math.round(right('was') * 100)}% by the shifts alone`);
});
test('how a queue moves is only said once it has moved for a while, and forgotten when the licences change', () => {
  const p = new Pace(), stood = (n: number) => Array<number>(n).fill(10), minute = (at: number) => p.add(at * 60_000, { open: 1, in: 1, left: 0, waited: 10, came: 1, gone: 0 });
  for (let m = 0; m < 9; m++) minute(m);
  assert.equal(p.etas(9 * 60_000, stood(3)), null);
  for (let m = 9; m < 30; m++) minute(m);
  const all = p.etas(30 * 60_000, stood(40))!;
  assert.ok(kept(all[19]!, 20) && kept(all[39]!, 40), JSON.stringify([all[19], all[39]]));
  all.reduce((was, e) => (e && was && assert.ok(e[1] >= was[1]), e || was));
  const next = new Pace();
  next.load(JSON.parse(JSON.stringify(p.save())));
  assert.deepEqual(next.etas(30 * 60_000, stood(40)), all); // a new version of the city goes on from there
  assert.equal(p.etas(80 * 60_000, stood(3)), null); // too long ago
  p.clear();
  assert.equal(p.etas(30 * 60_000, stood(3)), null);
});
test('those who turn away at the sight of the queue do not make it look as if everybody in it did', () => {
  const p = new Pace();
  for (let m = 0; m < 30; m++) p.add(m * 60_000, { open: 1, in: 2, left: 0, waited: 40, came: 6, gone: 4 });
  assert.ok(kept(p.etas(30 * 60_000, Array(40).fill(10))!.at(-1)!, 20)); // two a minute, and all of the forty stay
  assert.ok(kept(p.etas(30 * 60_000, Array(40).fill(1))!.at(-1)!, 7)); // but of forty who have just come only one in three will
  const old = new Pace();
  old.load([{ at: 29, open: 1, in: 20, left: 90, waited: 40 }] as never); // from a version that did not tell them apart
  assert.equal(old.etas(30 * 60_000, [10]), null);
});
test('it learns from how long those who have just got in really waited', () => {
  const now = 30 * 60_000, line = Array<number>(60).fill(10), p = new Pace(), told = () => p.etas(now, line)!.at(-1)!;
  for (let m = 0; m < 30; m++) p.add(m * 60_000, { open: 1, in: 3, left: 0, waited: 60, came: 3, gone: 0 });
  assert.ok(kept(told(), 20));
  p.took(now, 60, 20);
  assert.ok(kept(told(), 20), 'one alone changes little');
  for (let k = 0; k < 40; k++) p.took(now, 30, 20);
  assert.ok(kept(told(), 30) && !kept(told(), 19), JSON.stringify(told()));
  assert.ok(Math.abs(p.means.at(-1)! - 20) < 1, 'what it reckons itself stays the same, or it would learn from what it has learnt');
  const next = new Pace();
  next.load(JSON.parse(JSON.stringify(p.save())));
  assert.deepEqual(next.etas(now, line)!.at(-1), told());
});
test('the last ones who came are told right although phones drop out of the queue and come back', () => {
  seed = 1077;
  const S = 1 / 12, p = new Pace(), all: { eta: [number, number]; minutes: number }[] = [];
  type One = { at: number; quits: number; back: number; eta?: [number, number] | null; mean?: number };
  let line: One[] = [], away: One[] = [], credit = 0;
  const some = (mean: number) => -Math.log(1 - rnd()) * mean;
  for (let t = 0; t < 15 * 60; t += S) {
    const old = line.filter((o) => t - o.at >= FRESH).length, stood = line.length, now = t * 60_000, went = line.filter((o) => o.quits <= t || (rnd() < 0.2 * S && (o.back = t + 1 + some(1)))), lost = new Set(went), here = away.filter((o) => o.back <= t);
    let left = went.filter((o) => t - o.at >= FRESH).length, came = 0, got = 0;
    const gone = went.length - left;
    line = line.filter((o) => !lost.has(o)), away = [...away.filter((o) => o.back > t), ...went.filter((o) => o.quits > t)];
    for (const o of here) if (o.quits > t) line.push(o), t - o.at < FRESH ? came++ : left--;
    line.sort((a, b) => a.at - b.at);
    for (credit += some(2.8 * S); credit >= 1 && line.length; credit--, got++) {
      const o = line.shift()!;
      if (o.mean !== undefined) p.took(now, t - o.at, o.mean);
      if (o.eta && t > 180) all.push({ eta: o.eta, minutes: t - o.at });
    }
    if (rnd() < 8.3 * S) {
      const o: One = { at: t, quits: t + (rnd() < 0.6 ? 0.3 + some(0.5) : some(160)), back: 0 };
      line.push(o), came++;
      if (rnd() < 0.2) (o.eta = p.etas(now, line.map((q) => t - q.at))?.at(-1)), (o.mean = p.means.at(-1));
    }
    if (stood) p.add(now, { open: S, in: got, left, waited: S * old, came, gone });
  }
  const right = all.filter((a) => kept(a.eta, a.minutes)).length / all.length;
  assert.ok(all.length > 200 && right > 0.8, `right ${Math.round(right * 100)} % of ${all.length}`); // without what it learns: 44
});
test('whoever would join now gets a number also where it is too vague for those who wait, and nothing where nobody knows', () => {
  const pace = new Pace(), now = 1000 * 60_000, minute = { open: 1, in: 1, left: 0, waited: 20, came: 1, gone: 0 };
  assert.deepEqual(pace.next(now, [5, 5]), { eta: null, got: 0, open: 0 });
  for (let i = 20; i >= 1; i--) pace.add(now - i * 60_000, minute);
  const { eta, got, open } = pace.next(now, Array(20).fill(5)), alone = pace.next(now, []);
  assert.deepEqual([got, open, eta![0] < 21 && eta![1] > 21, alone.eta![1] < eta![0], alone.eta![0]], [20, 20, true, true, 0]);
  assert.equal(pace.next(now + 60 * 60_000, []).eta, null, 'an hour later that says nothing any more');
});
