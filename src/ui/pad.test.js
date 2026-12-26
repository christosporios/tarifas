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
const { Pad, beside, printed } = await import('./pad.js'), { BUTTONS } = await import('./bits.js'), { readFileSync } = await import('node:fs');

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
  pad.map.open = false, p.put({ up: 1 }), assert.deepEqual(pad.step(), ['keydown KeyT']);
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
test('everything in the list has a name on every make, and its key is one that the game listens to', () => {
  const pad = readFileSync(new URL('./pad.js', import.meta.url), 'utf8'), game = ['../main.js', '../game/wireless.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join();
  for (const id of ['', 'dualshock', 'switch']) for (const [b] of BUTTONS) for (const one of b.split(' ')) assert.ok(printed(id)[one], one);
  const codes = [...pad.matchAll(/const (?:KEYS|HELD|TAPPED) = {(.*?)}/g)].flatMap(([, one]) => one.match(/'\w+'/g)).map((c) => c.slice(1, -1));
  assert.ok(codes.length > 10);
  for (const c of codes) assert.ok(game.includes(c.replace('Digit1', '(Digit|Numpad)[12]').replace('Digit5', '(Digit|Numpad)5')), c);
});
