// The police at an alcohol test, without a picture: what it costs our own cab, and when.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, document: { createElement: () => ({ getContext: nothing }) }, window: globalThis });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { Police } = await import('./check.js'), { SAY } = await import('../game/check.js'), { POLICE } = await import('../game/flow.js'), { bought, RIGGED } = await import('../game/bought.js');

/** A street from west to east with a line at 0, and a cab 30 m before it. money: in its pocket, luck: what every die shows. */
function street({ money = 50, luck = 0.9, ride = null, now = Date.UTC(2027, 4, 1), smoker = {}, talk = {}, at = 0 } = {}) {
  const o = { id: 7, n: 1, name: 'Αθηνάς', e: { hw: 5 }, x: 0, z: 0, dx: 1, dz: 0, from: 0, to: 1e9 }, said = [], notes = [], toasts = [], car = { x: -30, z: 2, h: 0, v: 0, len: 4.6 };
  const g = {
    car, nav: { checks: { on: [o], now: 1000 } }, clock: { now }, cabin: { smoker }, sound: { left: 0, say: () => 0 }, record: { note: (...n) => notes.push(n) }, hud: { subtitle: (t) => said.push(t), stats() {}, toast: (t) => (t.startsWith('Τροχαία: ') && said.push(t.slice(9)), toasts.push(t)) },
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
  const ride = { p: { voice: 'anna' }, rig: RIGGED };
  const seen = street({ luck: 0.39, ride }), missed = street({ luck: 0.41, ride }), poor = street({ luck: 0.39, ride, money: 17.3 }), broke = street({ luck: 0.39, ride, money: 1.5 }), ran = street({ luck: 0.39, ride });
  for (const s of [seen, missed, poor, broke]) s.drive(8, 9, -1), s.drive(0, 12);
  assert.deepEqual([seen, missed, broke].map((s) => [s.g.fares.money, s.which().at(-1), s.toasts, s.notes[0][1].fine, s.notes[0][1].meter]), [
    [30, 'meter', ['Πρόστιμο για το ταξίμετρο: −20 €'], 20, true], [50, 'zero', [], undefined, undefined], [1.5, 'broke', [], undefined, undefined]]);
  assert.equal(poor.notes[0][1].fine, 8, 'never more than half of what they have');
  const honest = street({ luck: 0.39, ride: { ...ride, rig: 1 } }), empty = street({ luck: 0.39 }), unlucky = street({ luck: UNLUCKY });
  for (const s of [honest, empty, unlucky]) s.drive(8, 9, -1), s.drive(0, 12);
  assert.deepEqual([honest.g.fares.money, honest.which().at(-1)], [50, 'zero'], 'in the drawer of the garage nobody sees it');
  assert.deepEqual([empty.g.fares.money, empty.which().at(-1)], [50, 'zero'], 'without a passenger it does not run, and nobody sees it');
  assert.deepEqual([unlucky.g.fares.money, unlucky.which().at(-1), unlucky.notes[0][1].meter], [40, 'fined', undefined], 'all else they are fined for as ever');
  ran.drive(9, 9), assert.deepEqual([ran.g.fares.money, ran.which().at(-1), ran.notes[0][1].meter], [40, 'gone', undefined]);
});
test('whoever has no POS, and has been asked for one, is now and then fined for that, on top of the rest', (t) => {
  const none = () => (bought.has.delete('pos'), delete bought.called.card), pays = (luck, charm = 0) => { bought.luck(charm); const s = street({ luck, now: Date.UTC(2027, 0, 5) }); return s.drive(8, 9, -1), s.drive(0, 12), [s.which().at(-1), 50 - s.g.fares.money, s.toasts[0], s.notes[0][1].pos]; }, fined = ['pos', 10, 'Πρόστιμο, δεν έχετε POS: −10 €', true], other = ['fined', 10, 'Πρόστιμο: −10 €', undefined];
  t.after(() => (none(), bought.luck(0)));
  none(), assert.deepEqual(pays(0.09), other, 'nobody has asked them yet');
  bought.called.card = 1, assert.deepEqual([pays(0.09), pays(0.11), pays(0.31)[1], pays(0.04, 3), pays(0.06, 3)], [fined, other, 0, fined, other]);
  bought.has.add('pos'), assert.deepEqual(pays(0.09), other);
});
test('with the coin of a vasilopita they are fined half as often, in January only, and whoever drives through pays all the same', (t) => {
  t.after(() => bought.luck(0));
  const jan = Date.UTC(2027, 0, 5), ride = { p: { voice: 'anna' }, rig: RIGGED }, pays = (o, charm) => { bought.luck(charm); const s = street(o); return s.drive(8, 9, -1), s.drive(0, 12), 50 - s.g.fares.money; };
  assert.deepEqual([0.14, 0.16, 0.31].map((luck) => [0, 3].map((charm) => pays({ luck, now: jan }, charm))), [[10, 10], [10, 0], [0, 0]]);
  assert.deepEqual([0.19, 0.21].map((luck) => [0, 3].map((charm) => pays({ luck, ride, now: jan }, charm))), [[20, 20], [20, 0]], 'a meter that shows too much as well');
  assert.equal(pays({ luck: 0.16, now: Date.UTC(2027, 1, 1) }, 3), 10, 'in February the luck is gone');
  const ran = street({ now: jan });
  ran.drive(9, 9), assert.equal(ran.g.fares.money, 40);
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

/** A cab on an open road with one patrol car so many metres away, that runs into somebody. */
function crash({ money = 50, away = 30, look = POLICE, hit = {}, talk = {} } = {}) {
  const s = street({ money, talk }), { police, g } = s, them = {}, saw = (more = {}) => police.witness([{ kind: 'car', own: 6, by: null, them, ...hit, ...more }]);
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
test('the fine stays to be read also while the passenger talks', () => {
  for (const own of [false, true]) {
    const s = crash({ talk: { busy: true } });
    s.saw(own ? { them: s.patrol } : {}), s.wait(3), assert.deepEqual([s.which(), s.toasts.length, s.toasts[0].startsWith('Πρόστιμο')], [[own ? 'ours' : 'crash'], 1, true]);
  }
});
test('whose fault a crash with another player was stays to be read next to the fine', () => {
  const s = crash(), { fares } = s.g;
  Object.assign(fares, { t: 100, toldAt: 100, told: 'Φταίτε εσείς.' }), s.police.caught(), (fares.t = 101.5), s.wait(3);
  assert.deepEqual(s.toasts, ['Φταίτε εσείς. Πρόστιμο, τρακάρατε μπροστά σε περιπολικό: −10 €']);
});
test('no fine where nobody saw it, or where it was nobody’s fault, or not ours', () => {
  for (const [why, more] of [['too far', { away: 60 }], ['no police', { look: 5 }], ['a touch', { hit: { own: 1 } }], ['a bump that leaves nothing behind', { hit: { own: 4.9 } }], ['they ran into us', { hit: { own: -4 } }], ['they drove into us while we rolled', { hit: { own: 2, way: [0, 1], them: { v: 7, h: -Math.PI / 2 } } }], ['a wall', { hit: { kind: 'wall' } }], ['a player: the city decides', { hit: { by: {} } }]]) {
    const s = crash(more);
    s.saw(), s.wait(3), assert.deepEqual([s.g.fares.money, s.notes], [50, []], why);
  }
});
test('whoever runs into a car that comes towards them more slowly, or drives away, pays', () => {
  for (const them of [{ v: 3, h: Math.PI }, { v: 5, h: 0 }, { v: -3, h: 0 }]) {
    const s = crash({ hit: { way: [1, 0], them } });
    s.saw(), s.wait(3), assert.equal(s.g.fares.money, 40);
  }
});
test('whoever another player throws into a car pays nothing for it, unless the city blames them', () => {
  const s = crash(), shove = () => s.police.witness([{ kind: 'car', own: 0, force: 9, shoved: true }]);
  shove(), s.saw(), s.wait(1), s.saw(), s.wait(3), assert.deepEqual([s.g.fares.money, s.notes], [50, []], 'at once, or a second later');
  shove(), s.police.caught(), s.wait(3), assert.equal(s.g.fares.money, 40, 'their own fault');
  s.wait(20), s.saw(), s.wait(3), assert.equal(s.g.fares.money, 30, 'and later on they pay for what they hit');
});
test('the patrol car itself has its own words, a player who is to blame pays, and who has nothing is let off', () => {
  const own = crash(), blamed = crash(), broke = crash({ money: 1 });
  own.saw({ them: own.patrol }), own.wait(3), assert.deepEqual([own.which(), own.notes[0][1]], [['ours'], { crash: true, own: true, fine: 10 }]);
  blamed.police.caught(), blamed.wait(3), assert.equal(blamed.g.fares.money, 40);
  const light = crash();
  light.police.caught(null, 4), light.wait(3), assert.equal(light.g.fares.money, 50, 'also for a player it has to be a real hit');
  light.police.caught(null, 6), light.wait(3), assert.equal(light.g.fares.money, 40);
  broke.saw(), broke.wait(3), assert.deepEqual([broke.which(), broke.g.fares.money], [['spared'], 1]);
});
