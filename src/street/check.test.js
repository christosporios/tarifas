// The police at an alcohol test, without a picture: what it costs our own cab, and when.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, document: { createElement: () => ({ getContext: nothing }) }, window: globalThis });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { Police } = await import('./check.js'), { SAY } = await import('../game/check.js'), { bought } = await import('../game/bought.js'), { POLICE } = await import('../game/flow.js');

/** A street from west to east with a line at 0, and a cab 30 m before it. money: in its pocket, luck: what every die shows. */
function street({ money = 50, luck = 0.9, ride = null, smoker = {}, talk = {}, at = 0 } = {}) {
  const o = { id: 7, n: 1, name: 'Αθηνάς', e: { hw: 5 }, x: 0, z: 0, dx: 1, dz: 0, from: 0, to: 1e9 }, said = [], notes = [], toasts = [], car = { x: -30, z: 2, h: 0, v: 0, len: 4.6 };
  const g = {
    car, nav: { checks: { on: [o], now: 1000 } }, clock: { now: Date.UTC(2027, 4, 1) }, cabin: { smoker }, sound: { left: 0, say: () => 0 }, record: { note: (...n) => notes.push(n) }, hud: { subtitle: (t) => said.push(t), stats() {}, toast: (t) => (t.startsWith('Τροχαία: ') && said.push(t.slice(9)), toasts.push(t)) },
    fares: { money, ride, hush: -1, queue: [], talk, saved: 0, save() { this.saved++; }, tell() {} }, traffic: { cars: [] },
  };
  const police = new Police({ g, sounds: { whistle() {}, once() {} }, sights: [] }), lane = { v: 2, open: 0, stop: { x: 0, z: 3, wave: 0 }, test: { x: at, z: 3 } }, p = { o, voice: 'stavros', lanes: [lane], staff: [], cones: [], over: false };
  police.window = () => {}, (police.posts = [p]);
  const which = () => said.map((t) => Object.keys(SAY).find((k) => SAY[k].includes(t)));
  /** Drives on like this for so many seconds, or until its nose is so far past the line. */
  const drive = (v, secs, until = Infinity) => {
    const real = Math.random;
    Math.random = () => luck;
    try { for (let t = 0; t < secs && car.x + 2.3 < until; t += 0.05) (car.v = v), (car.x += v * Math.cos(car.h) * 0.05), police.play(p, 0.05, true); } finally { Math.random = real; }
  };
  return { g, car, drive, which, notes, toasts, p, police };
}
const UNLUCKY = 0.1;

test('whoever stops and blows pays nothing, or a fine for something else', () => {
  const free = street(), dear = street({ luck: UNLUCKY }), poor = street({ luck: UNLUCKY, money: 9 }), broke = street({ luck: UNLUCKY, money: 1.5 });
  for (const s of [free, dear, poor, broke]) s.drive(8, 9, -1), s.drive(0, 12);
  assert.deepEqual([free, dear, poor, broke].map((s) => [s.g.fares.money, s.which().at(-1), s.toasts, s.notes[0][1].fine]), [
    [50, 'zero', [], undefined], [40, 'fined', ['Πρόστιμο: −10 €'], 10], [5, 'fined', ['Πρόστιμο: −4 €'], 4], [1.5, 'broke', [], undefined]]);
  assert.deepEqual([free.g.fares.saved, dear.g.fares.saved, dear.notes.length], [0, 1, 1]);
  dear.drive(8, 9), assert.deepEqual([dear.g.fares.money, dear.notes.length], [40, 1], 'and then they may go');
});
test('what it is for is true: a cigarette, or somebody in the back', () => {
  const smokes = street({ luck: UNLUCKY, smoker: { on: true } }), cigar = street({ luck: UNLUCKY, smoker: { on: true, cigar: true } }), two = street({ luck: UNLUCKY, ride: { p: { voice: 'anna' } } }), rare = street({ luck: UNLUCKY, ride: { p: { voice: 'anna', guest: 'frappes' } } });
  for (const s of [smokes, cigar, two, rare]) s.drive(8, 9, -1), s.drive(0, 12);
  assert.deepEqual([smokes, cigar, two, rare].map((s) => s.which().at(-1)), ['smoke', 'fined', 'belt', 'fined']);
});
test('a meter that shows too much is seen now and then, costs more than anything else, and is seen by nobody who drives through', (t) => {
  t.after(() => bought.has.delete('meter'));
  bought.has.add('meter');
  const seen = street({ luck: 0.39 }), missed = street({ luck: 0.41 }), poor = street({ luck: 0.39, money: 17.3 }), broke = street({ luck: 0.39, money: 1.5 }), ran = street({ luck: 0.39 });
  for (const s of [seen, missed, poor, broke]) s.drive(8, 9, -1), s.drive(0, 12);
  assert.deepEqual([seen, missed, broke].map((s) => [s.g.fares.money, s.which().at(-1), s.toasts, s.notes[0][1].fine, s.notes[0][1].meter]), [
    [30, 'meter', ['Πρόστιμο για το ταξίμετρο: −20 €'], 20, true], [50, 'zero', [], undefined, undefined], [1.5, 'broke', [], undefined, undefined]]);
  assert.equal(poor.notes[0][1].fine, 8, 'never more than half of what they have');
  ran.drive(9, 9), assert.deepEqual([ran.g.fares.money, ran.which().at(-1), ran.notes[0][1].meter], [40, 'gone', undefined]);
});
test('whoever drives through is shouted at, and pays for certain', () => {
  const s = street();
  s.drive(9, 3.7), assert.deepEqual([s.which(), s.g.fares.money], [['ran'], 50], 'first only a shout');
  s.drive(9, 6), assert.deepEqual([s.which(), s.g.fares.money, s.toasts, s.notes], [['ran', 'gone'], 40, ['Πρόστιμο, δεν σταματήσατε: −10 €'], [['check', { ran: true, fine: 10 }]]]);
  const broke = street({ money: 1 });
  broke.drive(9, 9), assert.deepEqual([broke.which(), broke.g.fares.money, broke.notes], [['ran'], 1, [['check', { ran: true }]]]);
});
test('whoever stops at the shout is tested like anybody else', () => {
  const s = street({ at: 7 }); // one of them has come after the cab
  s.drive(6, 9, 9), s.drive(0, 14);
  assert.deepEqual([s.which()[0], s.which().at(-1), s.g.fares.money, s.notes[0][1].ran], ['ran', 'zero', 50, undefined]);
});
test('over the pavement, by the other lane or at a crawl is no way round, turning back is', () => {
  for (const [z, v] of [[-4, 9], [7.5, 9], [2, 1.1]]) { const s = street(); (s.car.z = z), s.drive(v, 70), assert.equal(s.g.fares.money, 40, `${z} m to the side, ${v} m/s`); }
  const next = street(), back = street();
  (next.car.z = 20), next.drive(9, 9), assert.deepEqual([next.g.fares.money, next.which()], [50, []], 'another street');
  back.drive(9, 9, -8), (back.car.h = Math.PI), back.drive(9, 5), assert.deepEqual([back.g.fares.money, back.which()], [50, []]);
});
test('whoever drives off in the middle of it pays as well', () => {
  const s = street();
  s.drive(8, 9, -1), s.drive(0, 1.5), assert.ok(s.police.visit), s.drive(9, 5);
  assert.deepEqual([s.which().at(-1), s.g.fares.money, s.notes.map(([, m]) => [m.left, m.fine])], ['gone', 40, [[true, 10]]]);
});
/** A cab on an open road with one patrol car so many metres away, that runs into somebody. */
function crash({ money = 50, away = 30, look = POLICE, hit = {} } = {}) {
  const s = street({ money }), { police, g } = s, them = {}, saw = (more = {}) => police.witness([{ kind: 'car', own: 6, by: null, them, ...hit, ...more }]);
  police.posts = [], (g.nav.checks.on = []), (g.traffic.cars = [{ x: g.car.x + away, z: g.car.z, look }]);
  police.st.sounds.whoop = () => {};
  const wait = (secs) => { for (let t = 0; t < secs; t += 0.1) police.update(0.1, true); };
  return { ...s, saw, wait, patrol: g.traffic.cars[0] };
}
test('a crash within sight of a patrol car costs a fine, once', () => {
  const s = crash();
  s.saw(), assert.equal(s.g.fares.money, 50, 'the passenger cries out first');
  s.saw(), s.wait(3), assert.deepEqual([s.which(), s.g.fares.money, s.toasts, s.notes], [['crash'], 40, ['Πρόστιμο, τρακάρατε μπροστά σε περιπολικό: −10 €'], [['check', { crash: true, fine: 10 }]]]);
  s.saw(), s.wait(3), assert.equal(s.g.fares.money, 40, 'the same crash goes on');
  s.wait(20), s.saw(), s.wait(3), assert.equal(s.g.fares.money, 30, 'this is another one');
});
test('no fine where nobody saw it, or where it was nobody’s fault, or not ours', () => {
  for (const [why, more] of [['too far', { away: 60 }], ['no police', { look: 5 }], ['a touch', { hit: { own: 1 } }], ['they ran into us', { hit: { own: -4 } }], ['a wall', { hit: { kind: 'wall' } }], ['a player: the city decides', { hit: { by: {} } }]]) {
    const s = crash(more);
    s.saw(), s.wait(3), assert.deepEqual([s.g.fares.money, s.notes], [50, []], why);
  }
});
test('the patrol car itself has its own words, a player who is to blame pays, and who has nothing is let off', () => {
  const own = crash(), blamed = crash(), broke = crash({ money: 1 });
  own.saw({ them: own.patrol }), own.wait(3), assert.deepEqual([own.which(), own.notes[0][1]], [['ours'], { crash: true, own: true, fine: 10 }]);
  blamed.police.caught(), blamed.wait(3), assert.equal(blamed.g.fares.money, 40);
  broke.saw(), broke.wait(3), assert.deepEqual([broke.which(), broke.g.fares.money], [['spared'], 1]);
});
test('they speak also while the passenger does, and what they say can be read then as well', () => {
  for (const luck of [0.9, UNLUCKY]) {
    const s = street({ luck, ride: { p: { voice: 'anna' } }, talk: { busy: true } });
    s.drive(8, 9, -1), s.drive(0, 16);
    assert.equal(s.which().length, 2, 'the test, and what comes of it'), assert.ok(['blow', 'both'].includes(s.which()[0]));
    assert.match(s.toasts[0], /^Τροχαία: ./), assert.equal(s.toasts.length, 2);
    assert.equal(s.toasts[1].startsWith('Πρόστιμο: '), luck < 0.5), assert.ok((luck < 0.5 ? ['fined', 'belt'] : ['zero']).includes(s.which()[1]));
  }
});
test('nobody pays who has not heard a word: whoever goes on before it is shouted at first', () => {
  const s = street({ talk: { busy: true } });
  s.drive(8, 9, -1), s.drive(0, 1.5), assert.ok(s.police.visit), assert.deepEqual(s.which(), []);
  s.drive(9, 1), assert.deepEqual([s.which(), s.g.fares.money], [['ran'], 50]);
  s.drive(9, 5), assert.deepEqual([s.which(), s.g.fares.money, s.notes.map(([, m]) => m.ran)], [['ran', 'gone'], 40, [true]]);
  const back = street({ talk: { busy: true } });
  back.drive(8, 9, -1), back.drive(0, 1.5), assert.ok(back.police.visit);
  (back.car.h = Math.PI), back.drive(9, 5), assert.deepEqual([back.which(), back.g.fares.money, back.notes], [[], 50, []], 'and turning back is allowed');
});
test('whoever stops well before the line is tested where they stand, once somebody has come to them', () => {
  for (const nose of [-14, -9, -6]) {
    const s = street({ at: nose - 2 });
    s.drive(8, 9, nose), s.drive(0, 14), assert.deepEqual([s.which().at(-1), s.g.fares.money, s.notes.length], ['zero', 50, 1], `${nose} m`);
  }
  const far = street({ at: 20 }), up = street({ at: 20 }), away = street();
  far.drive(8, 9, -14), far.drive(0, 6), assert.deepEqual(far.which(), [], 'nobody shouts it from the line'), far.drive(0, 12), assert.equal(far.which().at(-1), 'zero', 'but they do not wait for ever');
  up.drive(8, 9, -14), up.drive(0, 4), up.drive(2, 9, -1), assert.deepEqual([up.which(), up.g.fares.money], [[], 50], 'moving up to the line is no offence'), up.drive(0, 14), assert.equal(up.which().at(-1), 'zero');
  away.drive(8, 9, -20), away.drive(0, 14), assert.deepEqual([away.which(), away.notes], [[], []], 'further away nobody has stopped for them');
});
