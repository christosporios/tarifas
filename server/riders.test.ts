import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Spoken } from '../lib/moderate';
import type { Pass } from '../lib/riders';
import { RIDER } from '../src/game/riders.js';
import { Riders, type Seat, T, type ToDriver, type ToRider } from './riders';

const PIECE = new Uint8Array(404).fill(4), PASS: Pass = { ride: 'r1', driver: 'streamer', rider: 'follower', name: 'maria_k', place: 2, until: 1e15 };

/** A city with one cab, and everything that it was told. */
function town() {
  const o = { at: 1e6, on: true, cab: true, quiet: {} as Record<string, number>, told: [] as ToDriver[], heard: [] as Uint8Array[], spoke: [] as Spoken[], ended: [] as [string, boolean][] };
  const riders = new Riders({
    now: () => o.at, tell: (_, m) => void o.told.push(m), bytes: (_, b) => void o.heard.push(b), cab: () => (o.cab ? { licence: 42, at: [10, 20, 1] } : null), on: () => o.on, taped: () => false,
    quiet: (id) => o.quiet[id] || 0, spoke: (s) => void o.spoke.push(s), ended: (ride, thrown) => void o.ended.push([ride, thrown]),
  });
  const seat = (player = 'follower') => {
    const s = { said: [] as ToRider[], bytes: [] as Uint8Array[], closed: false };
    return Object.assign(s, { seat: { player, say: (m) => void s.said.push(m), bytes: (b) => void s.bytes.push(b), close: () => void (s.closed = true) } as Seat });
  };
  /** Both are in the cab. */
  const ride = () => {
    const f = seat();
    assert.equal(riders.sit(f.seat, PASS), true);
    riders.driver('streamer', { ride: 'r1', is: 'hail', to: [500, 600] }), riders.driver('streamer', { ride: 'r1', is: 'in', to: [500, 600] });
    return f;
  };
  return { ...{ o, riders, seat, ride } };
}
const is = (o: { told: ToDriver[] }) => o.told.map((m) => m.is);

test('a follower who comes is announced to the streamer, and reads where the cab is', () => {
  const { o, riders, ride } = town(), f = ride();
  assert.deepEqual(o.told[0], { t: 'rider', ride: 'r1', is: 'here', name: 'maria_k', place: 2, as: 0 });
  riders.tick();
  assert.deepEqual(f.said.at(-1), { t: 'ride', phase: 'in', licence: 42, at: [10, 20, 1], to: [500, 600] });
});

test('the streamer hears who the follower wants to look like, and nothing that is no such number', () => {
  for (const [as, is] of [[3, 3], [99, 0], ['x', 0]]) {
    const { o, riders, seat } = town();
    riders.sit(seat().seat, PASS, as);
    assert.equal((o.told[0] as { as?: number }).as, is);
  }
});

test('what they say is heard by the other at once, by nobody else, and is checked only afterwards', () => {
  const { o, riders, ride } = town(), f = ride();
  riders.rider(f.seat, { t: 'talk' });
  assert.deepEqual(f.said.at(-1), { t: 'mine', fine: true });
  assert.equal(riders.sound('follower', PIECE, f.seat), true);
  assert.equal(o.heard.length, 1), assert.equal(o.heard[0][0], RIDER), assert.equal(o.heard[0].length, 405);
  assert.equal(o.spoke.length, 0);
  riders.rider(f.seat, { t: 'over' });
  assert.equal(o.spoke.length, 1), assert.equal(o.spoke[0].id, 'follower'), assert.equal(o.spoke[0].pieces.length, 1);
  riders.driver('streamer', { ride: 'r1', is: 'talk' }), riders.sound('streamer', PIECE);
  assert.equal(f.bytes.length, 1);
  assert.equal(riders.sound('somebody', PIECE), false, 'and the sound of everybody else goes to the wireless');
});

test('both may speak at once, and nobody before they are in the cab', () => {
  const { o, riders, seat } = town(), f = seat();
  riders.sit(f.seat, PASS), riders.driver('streamer', { ride: 'r1', is: 'hail' }), riders.rider(f.seat, { t: 'talk' });
  assert.equal(riders.sound('follower', PIECE, f.seat), false);
  riders.driver('streamer', { ride: 'r1', is: 'in' }), riders.rider(f.seat, { t: 'talk' }), riders.driver('streamer', { ride: 'r1', is: 'talk' });
  assert.ok(riders.sound('follower', PIECE, f.seat) && riders.sound('streamer', PIECE));
  assert.ok(is(o).includes('mine') && is(o).includes('air'));
});

test('whoever is thrown out is silent from that moment, does not come back, and the list hears of it', () => {
  const { o, riders, seat, ride } = town(), f = ride();
  riders.rider(f.seat, { t: 'talk' }), riders.driver('streamer', { ride: 'r1', is: 'end', why: 'thrown' });
  assert.equal(riders.sound('follower', PIECE, f.seat), false);
  assert.deepEqual(f.said.at(-1), { t: 'end', why: 'thrown' }), assert.ok(f.closed);
  assert.deepEqual(o.ended, [['r1', true]]);
  const again = seat();
  assert.equal(riders.sit(again.seat, PASS), false), assert.ok(again.closed);
});

test('whoever breaks the rules loses their voice for the ride, and a child or worse does not stay', () => {
  const { o, riders, ride } = town(), f = ride();
  riders.rider(f.seat, { t: 'talk' }), riders.struck('follower', 60);
  assert.equal(riders.sound('follower', PIECE, f.seat), false);
  assert.equal(is(o).at(-1), 'mute'), assert.deepEqual(f.said.at(-1), { t: 'quiet', secs: 60 });
  o.at += 3600e3, riders.rider(f.seat, { t: 'talk' });
  assert.equal(riders.sound('follower', PIECE, f.seat), false, 'also when the minute is over');
  riders.struck('follower', 3600, true);
  assert.deepEqual(o.told.at(-1), { t: 'rider', ride: 'r1', is: 'end', why: 'rules' });
});

test('whoever is off the wireless is not let in', () => {
  const { o, riders, seat } = town(), f = seat();
  o.quiet.follower = o.at + 1000;
  assert.equal(riders.sit(f.seat, PASS), false), assert.deepEqual(f.said, [{ t: 'end', why: 'rules' }]);
});

test('nobody gets in with the pass of somebody else, or in place of whoever is there', () => {
  const { riders, seat, ride } = town();
  assert.equal(riders.sit(seat('thief').seat, PASS), false);
  ride();
  assert.equal(riders.sit(seat('other').seat, { ...PASS, ride: 'r2', rider: 'other' }), false);
});

test('a cut line is waited for, and then given up', () => {
  const { o, riders, seat, ride } = town(), f = ride();
  riders.gone(f.seat), assert.equal(is(o).at(-1), 'away');
  o.at += T.away - 1000, riders.tick();
  assert.equal(riders.sit(seat().seat, PASS), true), assert.equal(is(o).at(-1), 'here');
  o.cab = false, riders.tick(), o.at += T.lost + 1000, riders.tick();
  assert.deepEqual(o.told.at(-1), { t: 'rider', ride: 'r1', is: 'end', why: 'lost' });
});

test('a page of the streamer that was loaded anew knows of nobody, and the switch ends it all', () => {
  const a = town(), f = a.ride();
  a.riders.driver('streamer', { is: 'none' }), assert.deepEqual(f.said.at(-1), { t: 'end', why: 'lost' });
  const b = town(), g = b.ride();
  b.o.on = false, b.riders.tick(), assert.deepEqual(g.said.at(-1), { t: 'end', why: 'off' });
});

test('after a ride that was paid they say once how it was', () => {
  const { o, riders, ride } = town(), f = ride();
  riders.driver('streamer', { ride: 'r1', is: 'end', why: 'paid', fare: 7.4 });
  assert.deepEqual(f.said.at(-1), { t: 'end', why: 'paid', fare: 7.4 }), assert.equal(f.closed, false);
  riders.rider(f.seat, { t: 'stars', n: 9 }), riders.rider(f.seat, { t: 'stars', n: 5 }), riders.rider(f.seat, { t: 'stars', n: 1 });
  assert.deepEqual(o.told.filter((m) => m.is === 'stars'), [{ t: 'rider', ride: 'r1', is: 'stars', n: 5 }]), assert.ok(f.closed);
});

test('nobody speaks for longer than their turn', () => {
  const { o, riders, ride } = town(), f = ride();
  riders.rider(f.seat, { t: 'talk' });
  for (let n = 0; n < 400; n++) riders.sound('follower', PIECE, f.seat);
  assert.equal(o.heard.length, T.speech / 100 + T.spare);
  o.at += T.speech + 2000, riders.tick();
  assert.deepEqual(f.said.filter((m) => m.t === 'over'), [{ t: 'over' }]), assert.equal(o.spoke.length, 1);
});

test('at the end the follower sets the tip, never above the most, while both still talk', () => {
  const { o, riders, ride } = town(), f = ride();
  riders.rider(f.seat, { t: 'tip', n: 3, done: true });
  assert.ok(!is(o).includes('tip'), 'not before they are there');
  riders.driver('streamer', { ride: 'r1', is: 'pays', fare: 12.4, most: 6.7, secs: 30 });
  assert.deepEqual((f.said.at(-1) as { pays?: object }).pays, { fare: 12.4, most: 6.7, secs: 30 });
  o.at += 10_000, riders.tick();
  assert.deepEqual((f.said.at(-1) as { pays?: object }).pays, { fare: 12.4, most: 6.7, secs: 20 });
  riders.rider(f.seat, { t: 'talk' }), assert.equal(riders.sound('follower', PIECE, f.seat), true);
  for (const [n, out] of [[3.21, 3.2], [1e9, 6.7], [-5, 0]]) riders.rider(f.seat, { t: 'tip', n, done: false }), assert.deepEqual(o.told.at(-1), { t: 'rider', ride: 'r1', is: 'tip', n: out, done: false });
  const many = o.told.length;
  for (const n of [Number.NaN, '4', null]) riders.rider(f.seat, { t: 'tip', n, done: true });
  assert.equal(o.told.length, many);
  riders.rider(f.seat, { t: 'tip', n: 4, done: true }), assert.deepEqual(o.told.at(-1), { t: 'rider', ride: 'r1', is: 'tip', n: 4, done: true });
});
