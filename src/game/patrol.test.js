import test from 'node:test';
import assert from 'node:assert/strict';
import { Patrol, FreeAccount, ShiftAccount, credit, TIMES } from './patrol.js';
import { Pursuit } from './pursuit.js';
import { Car } from '../cab/drive.js';

const dt = .05;
function setup(money = 0) {
  const car = { x: 10, z: 0, h: 0, v: 20, side: 0 };
  const e = { speed: 50, cls: 3, hw: 4, len: 2000, name: 1 };
  const nav = {
    names: [null, ['Εγνατία']], under: c => ({ e, d: Math.abs(c.z), s: c.x, x: c.x, z: 0 }),
    at: (e, s) => [s, 0, 1, 0], signal: () => 2,
  };
  const store = new Map();
  const storage = { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) };
  const account = new FreeAccount(storage);
  account.money = money;
  const p = new Patrol(account);
  function run(seconds) {
    for (let i = 0; i < Math.round(seconds/dt); i++) {
      car.x += Math.cos(car.h) * car.v * dt;
      p.update(dt, car, nav, i*dt);
    }
  }
  return { p, nav, e, car, run, account, storage };
}

test('speeding needs a sustained excess on the road, not a lane change, transfer or brief overshoot', () => {
  const { p, run, car } = setup();
  run(.8);
  car.v = 55/3.6;
  run(1.1);
  car.v = 24;
  car.z = 8;
  run(1.2);
  assert.equal(p.limit, 0);
  car.z = 0;
  run(.65);
  car.x += 120;
  run(.6);
  assert.equal(p.active, false);
  run(.5);
  assert.equal(p.pending.rule, 'speed');
  assert.equal(p.pending.street, 'Εγνατία');
  assert.equal(p.pending.limit, 50);
});

test('front bumper crosses the actual stop line in either direction, only on red', () => {
  for (const dir of [-1, 1]) for (const light of [0, 1, 2]) {
    const { p, nav, car, run, e } = setup();
    e.len = 100;
    e.stop = { [dir]: { s: 14 } };
    nav.signal = (_, d, t) => { assert.equal(d, dir); assert.ok(Number.isFinite(t)); return light; };
    Object.assign(car, { x: dir > 0 ? 10 : 90, v: 5, h: dir > 0 ? 0 : Math.PI });
    run(.3);
    assert.ok(!p.active);
    run(.1);
    assert.equal(p.pending?.rule, light === 2 ? 'red' : undefined);
  }
  const { p, car, e, run } = setup();
  e.stop = { 1: { s: 50 } };
  run(.1);
  car.x = 51;
  run(.1);
  assert.ok(!p.active);
});

test('wrong way requires driving forward against a one-way street, not reversing or turning', () => {
  const { p, run, car, e } = setup();
  e.one = 1;
  car.v = -5;
  run(1.6);
  car.h = Math.PI;
  car.v = 6;
  run(1);
  assert.ok(!p.active);
  run(.5);
  assert.equal(p.pending.rule, 'wrong');
});

test('ignores a rear-end hit and kerbs, counts a substantial impact caused by the taxi', () => {
  const { p, run, car } = setup();
  car.hits = [{ kind: 'car', force: 10, own: 0 }, { kind: 'wall', force: 10, own: 10 }];
  run(.1);
  assert.ok(!p.active);
  car.hits = [{ kind: 'parked', force: 8, own: 7 }];
  run(.1);
  assert.equal(p.pending.rule, 'crash');
});

test('one voluntary stop, one debit, only the uncovered cents become debt; fares repay it once', () => {
  const { p, car, run, account, storage } = setup(7.36);
  run(1.1);
  assert.equal(p.phase, 'order');
  car.v = 0;
  run(.6);
  assert.equal(account.money, 7.36);
  run(.5);
  assert.equal(p.phase, 'ticket');
  assert.equal(p.last.paid, 7.36);
  assert.equal(p.last.forced, false);
  assert.equal(account.money, -2.64);
  run(TIMES.ticket + 1);
  assert.equal(p.active, false);
  const resumed = new Patrol(new FreeAccount(storage));
  assert.equal(resumed.active, false);
  assert.equal(resumed.account.road.tickets.length, 1);
  assert.equal(resumed.account.money, -2.64);
  assert.equal(credit(resumed.account, 1.01), 1.01);
  assert.equal(credit(resumed.account, 5), 1.63);
  assert.equal(resumed.account.money, 3.37);
});

test('stopping after refusal adds one surcharge, survives reload and uses available funds', () => {
  const { p, car, nav, run, storage } = setup(45);
  run(1.2 + TIMES.order);
  assert.equal(p.phase, 'chase');
  p.keep();
  const again = new Patrol(new FreeAccount(storage));
  assert.equal(again.phase, 'chase');
  assert.equal(again.left, p.left);
  car.v = 0;
  for (let i = 0; i < 30; i++) again.update(dt, car, nav, 0);
  assert.equal(again.last.fine, 30);
  assert.equal(again.last.forced, false);
  assert.equal(again.account.money, 15);
});

test('a chase overrides throttle, steering, reverse, brakes progressively in rain and holds a single ticket', () => {
  const { p, run, nav, account } = setup(-2.01);
  run(1.3 + TIMES.order + TIMES.chase);
  assert.equal(p.phase, 'brake');
  const car = new Car({ H: () => 0, around: () => [] }, null);
  car.place(0, 0, 0);
  Object.assign(car, { v: 55, side: 3 });
  for (let i = 0; i < 160; i++) {
    const controls = { gas: 1, hand: true, brake: 0, steer: 1 };
    p.control(car, controls);
    assert.deepEqual(controls, { gas: 0, hand: false, brake: 1, steer: 0, stay: true });
    car.update(dt, controls, 1, []);
    p.update(dt, car, nav, 0);
    if (!i) assert.ok(car.v > 50 && car.v < 55);
  }
  assert.equal(p.phase, 'ticket');
  assert.equal(p.last.forced, true);
  assert.equal(p.last.paid, 0);
  assert.equal(account.money, -32.01);
  assert.equal(Math.hypot(car.v, car.side, car.yaw), 0);
  car.v = -5;
  p.update(dt, car, nav, 0);
  assert.equal(car.v, 0);
  assert.equal(account.road.tickets.length, 1);
});

test('free drive pays only measured road travel and cannot earn by jumping or fleeing', () => {
  const { car, run, account, storage } = setup(-8);
  car.v = 10;
  run(25);
  car.x += 650;
  run(25);
  assert.equal(account.money, -8);
  run(.2);
  assert.equal(account.money, -3);
  assert.equal(new FreeAccount(storage).money, -3);
  const m = account.metres;
  car.v = 40;
  run(12);
  assert.equal(account.metres, m);
});

test('patrol car follows the route round a corner on the same deck and leaves after the ticket', () => {
  const { car, nav } = setup();
  const chase = new Pursuit(), state = { active: false };
  for (let x = 0; x < 42; x++) chase.update(dt, { ...car, x, deck: 4 }, state, nav);
  state.active = true;
  state.phase = 'order';
  const unit = chase.update(dt, { ...car, x: 42, z: 1, deck: 4 }, state, nav);
  assert.ok(unit.siren && unit.x < 20 && unit.z === 0);
  state.phase = 'chase';
  for (let z = 2; z < 100; z++) chase.update(dt, { ...car, h: Math.PI/2, x: 42, z, deck: 4 }, state, nav);
  assert.equal(unit.x, 42);
  assert.equal(unit.deck, 4);
  assert.ok(unit.z < 94 && unit.z >= 85);
  state.phase = 'ticket';
  chase.update(dt, { ...car, x: 42, z: 99, v: 0 }, state, nav);
  assert.equal(unit.siren, false);
  state.active = false;
  assert.equal(chase.update(dt, car, state, nav), null);
});

test('shift debt survives a new shift without negative spending cash, and a fare repays it once', () => {
  let saved;
  const fares = { money: 7.36, save() { saved = JSON.stringify({ money: this.money, road: this.road }); } };
  const account = new ShiftAccount(fares);
  account.road.pending = { rule: 'speed', phase: 'order', left: 3 };
  const p = new Patrol(account);
  const ticket = p.stop({ v: 0 });
  assert.equal(ticket.paid, 7.36);
  assert.equal(fares.money, 0);
  assert.equal(fares.road.debt, 2.64);
  const next = new ShiftAccount({ ...JSON.parse(saved), money: 0 });
  assert.equal(new Patrol(next).active, false);
  assert.equal(next.road.tickets.length, 1);
  assert.equal(next.earn(1.01), 1.01);
  assert.equal(next.fares.money, 0);
  assert.equal(next.earn(5), 1.63);
  assert.equal(next.fares.money, 3.37);
  assert.equal(next.earn(1), 0);
  assert.equal(next.fares.money, 4.37);
  assert.equal(next.road.debt, 0);
});

test('only approaching traffic on the same road level makes room', () => {
  const { car, nav } = setup();
  const chase = new Pursuit();
  const unit = chase.update(dt, { ...car, x: 40 }, { active: true, phase: 'chase' }, nav);
  const part = { lane: true };
  const lead = { x: 36, z: 1, h: 0, pass: null, slip: null, kind: 1 };
  assert.ok(unit.room(lead, part));
  for (const change of [{ h: Math.PI }, { deck: 5 }, { pass: 1 }, { z: 10 }, { x: 1 }, { halt: 1 }])
    assert.equal(unit.room({ ...lead, ...change }, part), false);
  assert.equal(unit.room(lead, { lane: false }), false);
});
