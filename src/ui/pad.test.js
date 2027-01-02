import test from 'node:test';
import assert from 'node:assert/strict';

const heard = {}, sent = [], classes = new Set(), names = {};
class Key extends Event {
  constructor(type, { code, key }) { super(type), Object.assign(this, { code, key }); }
}
let page = null, focus = true, connected = [];
const document = {
  hasFocus: () => focus, addEventListener() {}, activeElement: null, querySelector: (s) => (s === '.sheet:not([inert])' ? page : null),
  body: { classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)), add() {} }, style: { setProperty: (k, v) => (names[k] = v) } },
};
Object.assign(globalThis, {
  document, KeyboardEvent: Key, location: { search: '' }, matchMedia: () => ({ matches: false }), getComputedStyle: () => ({ visibility: 'visible' }),
  addEventListener: (what, f) => (heard[what] = f), dispatchEvent: (e) => sent.push(`${e.type} ${e.code}`), requestAnimationFrame: () => 1, cancelAnimationFrame() {},
});
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { getGamepads: () => connected } });
const { Pad, beside, printed } = await import('./pad.js'), { wheeled } = await import('./wheels.js'), { BUTTONS, MORE_BUTTONS } = await import('./bits.js'), { readFileSync } = await import('node:fs');

const ORDER = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'view', 'menu', 'l3', 'r3', 'up', 'down', 'left', 'right'];
/** A controller in somebody's hands. down: names of buttons, or for the triggers how far. */
const hands = (index = 0, id = 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', mapping = 'standard') => {
  const p = { index, id, mapping, connected: true, axes: [0, 0, 0, 0], buttons: ORDER.map(() => ({ pressed: false, value: 0 })) };
  p.put = (down = {}, axes = [0, 0, 0, 0]) => (ORDER.forEach((n, i) => (p.buttons[i] = { pressed: (down[n] || 0) > 0.1, value: down[n] || 0 })), (p.axes = axes));
  return p;
};
let now = 0;
const start = (...pads) => {
  connected = pads, page = null, focus = true, document.activeElement = null, sent.length = 0, classes.clear();
  const pad = new Pad({ used: () => pad.n++, first: (what) => pad.kinds.push(what) });
  Object.assign(pad, { n: 0, kinds: [], step: (ms = 16) => (pad.update((now += ms)), sent.splice(0)) });
  return pad;
};

test('sticks and triggers drive, and a worn stick at rest does nothing', () => {
  const p = hands(), pad = start(p);
  p.put({ a: 1 }), pad.step(), p.put({ rt: 0.6, lt: 0.02 }, [0.1, -0.1, -0.08, 0]), pad.step();
  assert.deepEqual([pad.gas, pad.brake, Math.abs(pad.steer), pad.look], [0.6, 0, 0, null]);
  p.put({ lt: 1 }, [-1, 0, 0.5, 0]), pad.step();
  assert.deepEqual([pad.gas, pad.brake, pad.steer], [0, 1, -1]);
  assert.ok(pad.look[0] > 0.2 && pad.look[0] < 0.5, 'gentle around the middle');
});
test('a worn stick on the table is nobody at the wheel: the licence goes to the next one', () => {
  const p = hands(), pad = start(p);
  p.put({ a: 1 }), pad.step(), p.put({}, [0.3, 0, 0.2, 0]), pad.step();
  const n = pad.n;
  for (let i = 0; i < 9; i++) pad.step();
  assert.equal(pad.n, n);
  p.put({}, [0.8, 0, 0, 0]), pad.step(), assert.equal(pad.n, n + 1);
});
test('a button is its key, down and up again, and some change with what goes on', () => {
  const p = hands(), pad = start(p);
  p.put({ lb: 1 }), assert.deepEqual(pad.step(), ['keydown Space']), assert.deepEqual(pad.step(), []);
  p.put({ lb: 1, x: 1 }), assert.deepEqual(pad.step(), ['keydown KeyH']);
  p.put({ x: 1 }), assert.deepEqual(pad.step(), ['keyup Space']);
  p.put(), assert.deepEqual(pad.step(), ['keyup KeyH']);
  pad.now = (id) => id === 'b' && 'Digit2';
  p.put({ b: 1 }), assert.deepEqual(pad.step(), ['keydown Digit2']);
  pad.now = () => null;
  p.put(), assert.deepEqual(pad.step(), ['keyup Digit2'], 'the one that went down comes up');
});
test('left and right are the indicators, and either of them held is both: the hazard lights', () => {
  const p = hands(), pad = start(p);
  p.put({ left: 1 }), assert.deepEqual(pad.step(), ['keydown KeyZ']);
  assert.deepEqual([pad.step(300), pad.step(300), pad.step(900)], [[], ['keydown KeyX'], []], 'once');
  p.put(), assert.deepEqual(pad.step(), ['keyup KeyZ', 'keyup KeyX']);
  p.put({ right: 1 }), pad.step(), p.put(), assert.deepEqual(pad.step(), ['keyup KeyX']);
  p.put({ left: 1, right: 1 }), assert.deepEqual(pad.step(), ['keydown KeyZ', 'keydown KeyX']);
  assert.deepEqual([pad.step(900), pad.step(900)], [[], []], 'where a cross can do both, holding it does not switch them off again');
});
test('the left stick pushed in is the radio, held in the cigarette, and in a turn nothing at all', () => {
  const p = hands(), pad = start(p);
  p.put({ l3: 1 }), assert.deepEqual([pad.step(), pad.step(200)], [[], []]);
  p.put(), assert.deepEqual([pad.step(), pad.step()], [['keydown KeyN', 'keyup KeyN'], []]);
  p.put({ l3: 1 }), pad.step(), assert.deepEqual([pad.step(600), pad.step(600)], [['keydown KeyF'], []]);
  p.put(), assert.deepEqual(pad.step(), ['keyup KeyF']);
  p.put({ rt: 1 }, [1, 0, 0, 0]), pad.step(), p.put({ rt: 1, l3: 1 }, [1, 0, 0, 0]);
  assert.deepEqual([pad.step(), pad.step(900)], [[], []]);
  p.put(), assert.deepEqual(pad.step(), []);
  p.put({ l3: 1 }), pad.step(), (focus = false), assert.deepEqual(pad.step(), [], 'another window is not a press');
});
test('the right stick pushed in is the open palm, and held in the GPS', () => {
  const p = hands(), pad = start(p);
  p.put({ r3: 1 }), pad.step(), p.put(), assert.deepEqual(pad.step(), ['keydown Digit5', 'keyup Digit5']);
  p.put({ r3: 1 }), pad.step(), assert.deepEqual([pad.step(600), pad.step(600)], [['keydown KeyG'], []]);
  p.put(), assert.deepEqual(pad.step(), ['keyup KeyG']);
});
test('the button of the map, held, is the window, and up is a sip of coffee: then neither the map nor the arrow, which costs half of the fare', () => {
  const p = hands(), pad = start(p);
  for (const [id, tap, long] of [['view', 'KeyM', 'KeyV'], ['up', 'KeyT', 'KeyJ']]) {
    p.put({ [id]: 1 }), assert.deepEqual(pad.step(), []);
    p.put(), assert.deepEqual(pad.step(), ['keydown ' + tap, 'keyup ' + tap]);
    p.put({ [id]: 1 }), pad.step(), assert.deepEqual([pad.step(600), pad.step(600)], [['keydown ' + long], []]);
    p.put(), assert.deepEqual(pad.step(), ['keyup ' + long]);
  }
});
test('down is the address once more, and held it asks whether the passenger is to get out. On the map it is neither', () => {
  const p = hands(), pad = start(p);
  p.put({ down: 1 }), pad.step(), p.put(), assert.deepEqual(pad.step(), ['keydown KeyR', 'keyup KeyR']);
  p.put({ down: 1 }), pad.step(), assert.deepEqual([pad.step(600), pad.step(600)], [['keydown KeyY'], []]);
  p.put(), assert.deepEqual(pad.step(), ['keyup KeyY']);
  pad.map = { open: true, push() {} };
  p.put({ down: 1 }), assert.deepEqual([pad.step(), pad.step(900)], [[], []]), p.put(), assert.deepEqual(pad.step(), []);
});
test('whoever looks at another window, or pulls the plug, lets go of everything', () => {
  const p = hands(), pad = start(p);
  p.put({ rt: 1, lb: 1 }, [1, 0, 1, 0]), pad.step();
  focus = false;
  assert.deepEqual([pad.step(), pad.gas, pad.steer, pad.look], [['keyup Space'], 0, 0, null]);
  focus = true, pad.step();
  assert.equal(pad.gas, 1);
  connected = [null];
  assert.deepEqual([pad.step(), pad.gas, pad.update(now)], [['keyup Space'], 0, false]);
});
test('the one counts whose button was pressed last, not a thing with a button that is always down', () => {
  const chair = hands(0, 'Some chair', ''), p = hands(1), pad = start(chair, p);
  chair.put({}, [-1, 0, 0, 0]), pad.step();
  assert.equal(Math.abs(pad.steer), 0);
  p.put({ a: 1 }), pad.step(), p.put({ rt: 1 }), pad.step();
  chair.put({ lb: 1 }), pad.step(), p.put({ rt: 1 });
  assert.equal(pad.index, 0, 'it was pressed');
  p.put(), pad.step(), p.put({ a: 1 }), pad.step(), p.put({ rt: 1 }, [0.9, 0, 0, 0]), pad.step(), pad.step();
  assert.deepEqual([pad.index, pad.gas], [1, 1]);
});
test('of one that is not of the standard only what is alike everywhere is taken', () => {
  const p = hands(0, 'G29 Driving Force Racing Wheel', ''), pad = start(p);
  p.put({ a: 1 }, [0.5, 0, 1, 1]), pad.step();
  assert.ok(pad.steer > 0 && pad.look === null);
  assert.deepEqual(pad.kinds, [{ id: 'G29 Driving Force Racing Wheel', standard: false }]);
  const cross = (v, down = {}) => (p.put(down, [0.5, 0, 1, 1, 0, 0, 0, 0, 0, v]), pad.step());
  cross(9 / 7), assert.deepEqual([cross(0), cross(5 / 7), cross(9 / 7), cross(-3 / 7), cross(-1 / 7)], [[], ['keydown KeyZ'], ['keyup KeyZ'], ['keydown KeyX'], ['keyup KeyX']], 'its cross is an axis: nothing, left, nothing, right, nothing');
  assert.deepEqual([cross(9 / 7, { left: 1, up: 1 }), pad.step(900)], [[], []], 'and what has the numbers of a cross is a gear');
});
const byHand = (...pads) => { const pad = start(...pads); return (pad.hand = true), pad; };
test('changed by hand, the shoulders of a controller are the gears, and talking and the handbrake are on the two that answer', () => {
  const p = hands(), pad = byHand(p);
  p.put({ y: 1 }), pad.step(), p.put(), pad.step();
  p.put({ rb: 1 }), assert.deepEqual([pad.step(), pad.step(900)], [['keydown Period', 'keyup Period'], []]), p.put(), assert.deepEqual(pad.step(), []);
  p.put({ lb: 1 }), assert.deepEqual(pad.step(), ['keydown Comma', 'keyup Comma']), p.put(), pad.step();
  p.put({ a: 1 }), assert.deepEqual(pad.step(), ['keydown Space']), p.put(), assert.deepEqual(pad.step(), ['keyup Space']);
  p.put({ b: 1 }), assert.deepEqual(pad.step(), ['keydown ShiftLeft']), p.put(), pad.step();
  assert.deepEqual([names['--pad-lb'], names['--pad-rb'], names['--pad-gu'], names['--pad-gd'], pad.names.lb], ['"A"', '"B"', '"RB"', '"LB"', 'A']);
  pad.asked = () => true;
  p.put({ a: 1 }), assert.deepEqual(pad.step(), ['keydown Digit1'], 'somebody asks'), p.put(), pad.step();
  page = { matches: () => false, querySelectorAll: () => [], querySelector: () => null };
  p.put({ rb: 1 }), assert.deepEqual(pad.step(), [], 'not on a page'), p.put(), pad.step();
  page = null, (pad.hand = false), pad.turned();
  p.put({ rb: 1 }), assert.deepEqual(pad.step(), ['keydown ShiftLeft'], 'automatic: as ever');
  assert.equal(names['--pad-lb'], '"LB"');
});
/** They choose a line on the page and press a button. */
const shows = (pad, p, what, down) => {
  let is = null, no = null;
  pad.learn(what, (got) => (is = got), (pedal) => (no = pedal)), p.put(), pad.step(), p.put(down), pad.step(), p.put(), pad.step(), pad.step(2000), pad.step();
  return is ? pad.moved.map(({ was, now }) => was + now) : no;
};
test('on a controller other buttons can change gears, and what those did goes to the two that answer', () => {
  const p = hands(), pad = byHand(p), press = (down) => { p.put(down); const a = pad.step(); return p.put(), [...a, ...pad.step()]; };
  p.put({ y: 1 }), pad.step(), p.put(), pad.step();
  assert.deepEqual(shows(pad, p, 'up', { x: 1 }), ['XB', 'LBA'], 'talking goes to A first, as ever');
  assert.deepEqual(shows(pad, p, 'down', { y: 1 }), ['XA', 'YB']);
  assert.deepEqual([press({ x: 1 }), press({ y: 1 })], [['keydown Period', 'keyup Period'], ['keydown Comma', 'keyup Comma']]);
  assert.deepEqual([press({ lb: 1 }), press({ rb: 1 })], [['keydown Space', 'keyup Space'], ['keydown ShiftLeft', 'keyup ShiftLeft']], 'these are free again');
  assert.deepEqual([press({ b: 1 }), press({ a: 1 })].map(([a]) => a), ['keydown KeyC', 'keydown KeyH']);
  assert.deepEqual([names['--pad-gu'], names['--pad-gd'], names['--pad-lb'], names['--pad-rb']], ['"X"', '"Y"', '"LB"', '"RB"']);
  pad.forget(true), assert.deepEqual([names['--pad-gu'], names['--pad-gd'], press({ x: 1 })[0]], ['"RB"', '"LB"', 'keydown KeyH']);
});
test('a button of the cross that changes gears takes what it does when it is held along', () => {
  const p = hands(), pad = byHand(p);
  p.put({ y: 1 }), pad.step(), p.put(), pad.step();
  shows(pad, p, 'up', { up: 1 }), shows(pad, p, 'down', { down: 1 });
  const at = pad.also.a === 'down' ? 'a' : 'b';
  p.put({ [at]: 1 }), assert.deepEqual([pad.step(), pad.step(600)], [[], ['keydown KeyY']]), p.put(), pad.step();
  p.put({ [at]: 1 }), pad.step(), p.put(), assert.deepEqual(pad.step(), ['keydown KeyR', 'keyup KeyR']);
  pad.forget();
});
test('up and down change places, and a trigger is a pedal until something else is', () => {
  const p = hands(), pad = byHand(p);
  p.put({ y: 1 }), pad.step(), p.put(), pad.step();
  shows(pad, p, 'up', { lb: 1 }), assert.deepEqual([names['--pad-gu'], names['--pad-gd']], ['"LB"', '"RB"']);
  assert.equal(shows(pad, p, 'up', { rt: 1 }), 'gas'), assert.equal(names['--pad-gu'], '"LB"'), pad.learn(null);
  shows(pad, p, 'gas', { a: 1 }), assert.notEqual(shows(pad, p, 'up', { rt: 1 }), 'gas'), assert.equal(names['--pad-gu'], '"RT"');
  p.put({ rt: 1 }), assert.deepEqual([pad.step(), pad.gas], [['keydown Period', 'keyup Period'], 0]), p.put(), pad.step();
  pad.forget(true), p.put({ a: 1 }), pad.step(), assert.deepEqual([names['--pad-gu'], pad.gas], ['"RB"', 1], 'only the gears are as they were');
  p.put(), pad.step(), pad.forget();
});
test('one of the two that answer may change gears, and answers all the same when somebody asks', () => {
  const p = hands(), pad = byHand(p);
  p.put({ y: 1 }), pad.step(), p.put(), pad.step();
  shows(pad, p, 'up', { b: 1 });
  p.put({ b: 1 }), assert.deepEqual(pad.step(), ['keydown Period', 'keyup Period']), p.put(), pad.step();
  pad.asked = () => true, (pad.now = () => 'Digit2');
  p.put({ b: 1 }), assert.deepEqual(pad.step(), ['keydown Digit2']), p.put(), pad.step();
  pad.forget();
});
/** A Logitech G29, as Chrome on Windows shows it. */
const G29 = (index = 0) => {
  const p = { index, id: 'G29 Driving Force Racing Wheel (Vendor: 046d Product: c24f)', mapping: '', connected: true, axes: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], buttons: [] };
  p.put = ({ turn = 0, gas = 0, brake = 0 } = {}, ...down) => ((p.axes = [turn, 1, 1 - gas * 2, 0, 0, 1 - brake * 2, 0, 0, 0, 9 / 7]), (p.buttons = Array.from({ length: 25 }, (_, i) => ({ pressed: down.includes(i), value: +down.includes(i) }))));
  return p.put(), (p.axes = p.axes.map(() => 0)), p;
};
test('a wheel that we know has its pedals, also before any button was pressed, and nobody drives off while the browser has not heard of them', () => {
  const p = G29(), pad = start(p);
  pad.step(), assert.equal(pad.gas, 0), p.put(), pad.step(), assert.deepEqual([pad.gas, pad.brake], [0, 0]);
  p.put({ gas: 1 }), pad.step(), assert.deepEqual([pad.gas, pad.brake], [1, 0]);
  p.put({ brake: 0.5 }), pad.step(), assert.deepEqual([pad.gas, pad.brake], [0, 0.5]);
  p.put();
  pad.step();
  const { n } = pad;
  for (let i = 0; i < 9; i++) pad.step();
  assert.equal(pad.n, n, 'a clutch that nobody touches is nobody at the wheel');
});
test('its paddles change gears only by hand, and its stick is in a gear or in none', () => {
  const p = G29(), pad = start(p), put = [];
  pad.put = (g) => put.push(g);
  p.put({}, 3), pad.step(), p.put(), pad.step();
  p.put({}, 4), assert.deepEqual(pad.step(), ['keydown Space'], 'automatic: as ever'), p.put(), pad.step();
  p.put({}, 14), pad.step(), assert.deepEqual([put, pad.lever], [[], null]), p.put(), pad.step();
  pad.hand = true, pad.turned();
  p.put({}, 4), assert.deepEqual(pad.step(), ['keydown Period', 'keyup Period']), p.put({}, 5), assert.deepEqual(pad.step(), ['keydown Comma', 'keyup Comma']);
  p.put(), pad.step(), assert.deepEqual(put, [], 'whoever has no stick is not in neutral');
  for (const [b, g] of [[12, 1], [null, 0], [13, 2], [17, 5], [null, 0], [18, -1]]) p.put({}, b), assert.deepEqual(pad.step(), []), assert.equal(put.at(-1), g);
  assert.deepEqual([names['--pad-gu'], names['--pad-lb']], ['"δεξί"', '"X"'].map((s, i) => (i ? names['--pad-a'] : s)));
});
test('whoever shows us which is which has it that way, and what they pressed for that does nothing else', () => {
  const p = G29(), pad = start(p), got = [];
  p.id = 'Some Racing Wheel (Vendor: 1234 Product: 5678)', p.put({}, 3), pad.step(), p.put(), pad.step();
  p.put({ gas: 1 }), pad.step(), assert.equal(pad.gas, 0, 'nobody knows where it is');
  p.put(), pad.step(), pad.learn('gas', (is) => got.push(is)), pad.step();
  for (const gas of [0.2, 0.7, 1, 1, 0.9, 0.5, 0]) p.put({ turn: 0.9, gas }), pad.step();
  assert.deepEqual([got.length, got[0].axis, got[0].rest], [1, 2, 1]);
  pad.step(2000), p.put({ gas: 1 }), pad.step(), assert.equal(pad.gas, 1), p.put(), pad.step(), assert.equal(pad.gas, 0);
  pad.learn('up', (is) => got.push(is)), pad.step(), p.put({}, 0), assert.deepEqual(pad.step(), []), assert.equal(got[1].button, 0);
  pad.hand = true, pad.turned(), assert.deepEqual([pad.step(), pad.step()], [[], []], 'still down'), p.put(), pad.step(), pad.step();
  p.put({}, 0), assert.deepEqual(pad.step(), ['keydown Period', 'keyup Period']), p.put(), pad.step();
  assert.equal(names['--pad-a'], '"1"', 'for the answer there is the key');
  pad.forget(), pad.step(), p.put({ gas: 1 }), pad.step(), assert.equal(pad.gas, 0);
});
test('both pedals on one axis: nobody has to show us those of the old Logitech ones, and whoever shows them can press at once or have the foot down already', () => {
  const p = hands(0, 'Logitech MOMO Racing  (Vendor: 046d Product: ca03)', ''), pad = start(p), got = [], both = (v, more = {}) => (p.put({ x: 0, ...more }, [0, v, 0, 0, 0, 0, 0, 0, 0, 3.3]), pad.step(), [pad.gas, pad.brake]);
  both(0, { x: 1 }), both(0);
  assert.deepEqual([both(-1), both(1), both(0)], [[1, 0], [0, 1], [0, 0]]);
  p.id = 'Some Old Wheel (Vendor: 1234 Product: 5678)', assert.deepEqual(both(-1), [0, 0]), both(0);
  const show = (what, ...way) => (pad.learn(what, (is) => got.push([is.axis, is.rest, is.full])), way.forEach((v) => both(v)), pad.step(400), pad.step(2000));
  show('gas', 0, -1, -1, 0), show('brake', 1, 1, 0.4, 0);
  assert.deepEqual(got, [[1, 0, -0.95], [1, 0, 0.95]]);
  assert.deepEqual([both(-1), both(1), both(0)], [[1, 0], [0, 1], [0, 0]]);
  show('gas', 0, -0.4, -1, -0.5, 0), assert.deepEqual(got[2], [1, 0, -0.95], 'slowly too');
  p.id = 'Driving Force GT (Vendor: 046d Product: c29a)', pad.learn('horn', () => {}), pad.step(), both(0, { menu: 1 }), both(0), pad.step(2000);
  const own = (gas, brake) => (p.put({}, [0, 1, gas, 0, 0, brake, 0, 0, 0, 3.3]), pad.step(), [pad.gas, pad.brake]);
  assert.deepEqual([own(1, 1), own(-1, 1), own(1, -1)], [[0, 0], [1, 0], [0, 1]], 'whoever has shown us only the horn keeps the pedals that we know');
  pad.forget();
});
test('a pedal of its own that goes only half way down, or through the middle, is still one that rests at its end', () => {
  for (const [way, full] of [[[-1, -0.5, 0, -0.5, -1], -0.05], [[-1, 0, 0.6, 1, 0, -1], 0.9], [[0, -1, 0.01, 1, 0.5], 0.9]]) {
    const p = hands(0, 'Some Racing Wheel (Vendor: 1234 Product: 5678)', ''), pad = start(p), got = [], at = (v) => (p.put({}, [0, 0, v, 0, 0, 0, 0, 0, 0, 3.3]), pad.step());
    pad.learn('gas', (is) => got.push([is.axis, is.rest, is.full])), way.forEach(at), pad.step(400);
    assert.deepEqual(got, [[2, -1, full]]);
    pad.forget();
  }
});
test('a wheel steers from its first degrees once somebody drives with its pedals, and one that only stands there leaves the cab to the keys', () => {
  const p = G29(), pad = start(p), turn = (v, down = {}) => (p.put({ turn: v, ...down }), pad.step(), pad.steer);
  p.put({}, 3), pad.step();
  assert.equal(turn(0.05), 0, 'it stands there, turned a little');
  assert.ok(Math.abs(turn(0.05, { gas: 0.5 }) - 0.06) < 0.01 && Math.abs(turn(0.05) - 0.06) < 0.01, 'also without the gas');
  assert.ok(turn(0.49) > 0.7 && turn(0.7) === 1 && turn(-0.7) === -1 && turn(0.005) === 0);
  heard.keydown({ isTrusted: true, code: 'KeyH' }), assert.ok(turn(0.05) > 0, 'the horn on the keyboard is no steering');
  heard.keydown({ isTrusted: true, code: 'KeyA' }), assert.equal(turn(0.05), 0);
  p.id = 'Thrustmaster T80 (Vendor: 044f Product: b66a)', assert.ok(Math.abs(wheeled(p, 0.5) - 0.495) < 0.01);
});
test('a PXN V99 is a steering wheel: it steers from the first degrees, with its pedals and gears where they are', () => {
  const p = hands(0, 'PXN-V99 (Vendor: 11ff Product: 3245)', ''), pad = start(p), at = (turn, gas = -1, brake = -1, clutch = -1) => (p.put({}, [turn, 0, gas, 0, 0, brake, clutch, 0, 0, 3.3]), pad.step(), pad.steer);
  p.buttons = Array.from({ length: 24 }, () => ({ pressed: false, value: 0 }));
  at(0), at(0, 1);
  assert.deepEqual([pad.wheel, pad.gas, pad.brake, pad.clutch], [true, 1, 0, 0]);
  const quarter = at(90 / 450), half = at(180 / 450); // of the 450° that it goes to each side
  assert.ok(quarter > 0.25 && Math.abs(half / quarter - 2) < 0.15, `${quarter} after 90°, ${half} after 180°`);
  at(0, -1, 0), assert.deepEqual([pad.gas, pad.brake], [0, 0.5]);
  const has = pad.wheels.of(p, true);
  assert.deepEqual([has.up, has.down, has['1'], has.r].map((b) => b.button), [5, 4, 16, 22]);
  assert.ok(start(hands(0, 'PXN-V9 (Vendor: 11ff Product: 0001)', '')).helm && !start(hands(0, 'PXN-P50 (Vendor: 11ff Product: 0002)', '')).helm);
});
test('whoever shows us their horn has it there for as long as they press it, and no longer where it was', () => {
  const p = G29(), pad = start(p), say = (b) => (p.put({}, b), pad.step());
  say(3), say(), assert.equal(names['--pad-x'], '"○"');
  assert.deepEqual([pad.knows('horn'), say(2), pad.pressed.horn, say()], [true, ['keydown KeyH'], 1, ['keyup KeyH']]);
  pad.learn('horn', () => {}), pad.step(), say(23), say(), pad.step(3000);
  assert.deepEqual([say(23), say(23), pad.pressed.horn, say(), say(2), say()], [['keydown KeyH'], [], 1, ['keyup KeyH'], [], []]);
  assert.deepEqual([names['--pad-x'], pad.knows('horn')], ['"κουμπί 24"', true]);
  pad.learn('horn', () => {}), pad.step(), say(4), say(), pad.step(6000);
  assert.deepEqual([say(4), say(), say(0), say()], [['keydown KeyH'], ['keyup KeyH'], ['keydown Space'], ['keyup Space']], 'they talk with another one then');
  say(4), page = { matches: () => false, querySelectorAll: () => [], querySelector: () => null }, assert.deepEqual(pad.step(), ['keyup KeyH'], 'not for ever, when a page opens'), page = null, say();
  pad.forget(), assert.deepEqual([say(2), say()], [['keydown KeyH'], ['keyup KeyH']]);
});
test('a stick on a plug of its own does not take the place of the wheel', () => {
  const p = G29(), shifter = hands(1, 'T.Rudder shifter (Vendor: 9999 Product: 0001)', ''), pad = byHand(p, shifter), put = [];
  pad.put = (g) => put.push(g);
  p.put({}, 3), pad.step(), p.put(), pad.step();
  pad.learn('2', () => {}), pad.step(), shifter.put({ x: 1 }), pad.step(), shifter.put(), pad.step(), pad.step();
  shifter.put({ x: 1 }), p.put({ gas: 1 }), pad.step();
  assert.deepEqual([pad.index, pad.gas, put.at(-1)], [0, 1, 2]);
  pad.forget();
});
test('the page speaks of the buttons for as long as somebody uses them', () => {
  const p = hands(0, 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'), pad = start(p);
  p.put({ a: 1 }), pad.step();
  assert.deepEqual([classes.has('padded'), names['--pad-a'], names['--pad-view'], pad.names.rt], [true, '"✕"', '"Create"', 'R2']);
  heard.keydown({ isTrusted: false }), assert.ok(pad.on, 'its own keys do not count');
  heard.keydown({ isTrusted: true }), assert.ok(!pad.on && !classes.has('padded'));
  p.put({}, [0.3, 0, 0, 0]), pad.step(), assert.ok(!pad.on, 'nor does a stick that is hardly moved');
  p.put({}, [0.9, 0, 0, 0]), pad.step(), assert.ok(pad.on);
});
test('every make has its own names', () => {
  const a = (id) => printed(id).a + printed(id).rt;
  assert.deepEqual(['Xbox Wireless Controller', 'Wireless Controller Extended Gamepad', '054c-09cc-Wireless Controller', 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', '8BitDo Ultimate'].map(a), ['ART', '✕R2', '✕R2', 'BZR', 'ART']);
});
test('on the map sticks move the paper, and up and down do not ask for the arrow', () => {
  const p = hands(), pad = start(p), moved = [];
  pad.map = { open: true, push: (...by) => moved.push(by) };
  p.put({ up: 1 }), assert.deepEqual(pad.step(), []);
  assert.ok(moved[0][2] > 1);
  p.put({}, [1, 0, 0, 1]), pad.step(100);
  assert.ok(moved[1][0] > 50 && moved[1][2] < 1 && pad.steer === 0);
  p.put(), assert.deepEqual(pad.step(), []);
  pad.map.open = false, p.put({ up: 1 }), pad.step(), p.put(), assert.deepEqual(pad.step(), ['keydown KeyT', 'keyup KeyT']);
});

const box = (left, top, width = 100, height = 40) => ({ left, top, right: left + width, bottom: top + height });
test('the next button is the nearest one that lies that way', () => {
  const one = box(0, 0), two = box(0, 60), right = box(120, 5), far = box(400, 0), low = box(130, 200), all = [one, two, right, far, low];
  assert.deepEqual(['down', 'right', 'left', 'up'].map((w) => all.indexOf(beside(one, all, w))), [1, 2, -1, -1]);
  assert.equal(beside(right, all, 'right'), far);
  assert.equal(beside(low, all, 'up'), right);
  const links = [box(46, 640, 90, 16), box(155, 640, 82, 16), box(46, 668, 43, 14), box(103, 668, 57, 14)]; // the foot of the menu: two rows of words, close together
  assert.equal(beside(links[2], links, 'right'), links[3]);
});
test('while a page is open the stick chooses, a presses and b goes back; whoever was steering has not chosen yet', () => {
  const button = (name, at) => ({ name, offsetWidth: 9, matches: (s) => s.includes('.' + name), getBoundingClientRect: () => at, focus() { document.activeElement = this; }, click() { this.clicked = true; } });
  const back = button('back', box(0, 0)), buy = button('buy', box(0, 100)), more = button('more', box(0, 200)), p = hands(), pad = start(p), at = () => document.activeElement?.name;
  p.put({ rt: 1 }, [0, 1, 0, 0]), pad.step();
  page = { querySelectorAll: () => [back, buy, more], querySelector: () => null };
  pad.step(), pad.step(2000);
  assert.deepEqual([at(), pad.gas], [undefined, 1]);
  p.put(), pad.step(), p.put({ down: 1 }), pad.step(), assert.equal(at(), 'buy');
  pad.step(100), assert.equal(at(), 'buy'), pad.step(500), assert.equal(at(), 'more', 'held, it goes on');
  p.put({ a: 1 }), assert.deepEqual([pad.step(), more.clicked], [[], true]);
  p.put({ b: 1 }), assert.deepEqual(pad.step(), ['keydown Escape', 'keyup Escape']);
});
test('the button that opens the menu closes it as well, and on any other page presses only a start button', () => {
  const p = hands(), pad = start(p), on = (is) => ((page = { matches: (s) => is && s === '.options', querySelectorAll: () => [], querySelector: () => null }), p.put(), pad.step(), p.put({ menu: 1 }), pad.step());
  assert.deepEqual([on(true), on(false)], [['keydown Escape', 'keyup Escape'], []]);
});
test('everything in the list has a name on every make, and its key is one that the game listens to', () => {
  const pad = readFileSync(new URL('./pad.js', import.meta.url), 'utf8'), game = ['../main.js', '../game/wireless.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join();
  for (const id of ['', 'dualshock', 'switch']) for (const [b] of [...BUTTONS, ...MORE_BUTTONS]) for (const one of b.split(' ')) assert.ok(printed(id)[one] || /^g[ud]$/.test(one), one); // those two are whichever buttons change gears
  const codes = [...pad.matchAll(/const (?:KEYS|HELD|TAPPED) = {(.*?)}/g)].flatMap(([, one]) => one.match(/'\w+'/g)).map((c) => c.slice(1, -1));
  assert.ok(codes.length > 10);
  for (const c of codes) assert.ok(game.includes(c.replace('Digit1', '(Digit|Numpad)[12]').replace('Digit5', '(Digit|Numpad)5')), c);
});
test('the clutch: known on a G29, shown to us on others, and without one there is none', () => {
  const x = hands(), none = start(x);
  x.put({ a: 1 }), none.step(), assert.deepEqual([none.clutch, none.knows('clutch')], [null, false]);
  const p = G29(), pad = start(p), at = (v) => (p.put(), (p.axes[1] = 1 - v * 2), pad.step(), pad.clutch);
  assert.ok(pad.helm && pad.knows('clutch') && !none.wheel, 'also before anything was touched');
  assert.deepEqual([at(0), at(0.6), at(0.5), at(1)], [null, 0.6, 0.5, 1], 'whoever begins with it drives with that wheel');
  assert.ok(pad.holds && pad.knows('clutch') && pad.pressed.clutch === 1 && !pad.gas && !pad.brake);
  focus = false, pad.step(), assert.equal(pad.clutch, 1, 'the engine does not die because they look at another window'), focus = true;
  p.id = 'Some Racing Wheel (Vendor: 1234 Product: 9999)', at(0), assert.equal(pad.clutch, null);
  const got = [];
  pad.learn('clutch', (is) => got.push(is.axis));
  for (const v of [0, 0.4, 1, 0.6, 0]) at(v);
  assert.deepEqual(got, [1]), pad.step(2000), assert.deepEqual([at(0), at(1)], [0, 1]);
  pad.forget(), connected = [], pad.step(), assert.equal(pad.clutch, null);
});
