import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const kept = {}, shown = [];
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] } });
let drawn = null;
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { keyboard: { getLayoutMap: async () => new Map(Object.entries(drawn || { KeyA: 'α' })) } } });
globalThis.document = { querySelectorAll: () => shown };
const { ACTIONS, FIXED, arrows, choose, doer, hear, keyFor, moved, nameOf, recall, refused, reset, wait } = await import('./keys.js');
const { KEYS, MORE, cap, kbd } = await import('./bits.js'), { Held } = await import('./held.js');

/** As in a browser: what a press says of itself is on its prototype, and cannot be written to. */
class Press {
  #is;
  constructor(type, code, more) { this.#is = { type, code, key: code.replace(/^(Key|Digit)/, '').toLowerCase(), isTrusted: true, repeat: false, target: null, ...more }; }
  get type() { return this.#is.type; }
  get code() { return this.#is.code; }
  get key() { return this.#is.key; }
  get isTrusted() { return this.#is.isTrusted; }
  get repeat() { return this.#is.repeat; }
  get target() { return this.#is.target; }
  get metaKey() { return !!this.#is.metaKey; }
  get ctrlKey() { return !!this.#is.ctrlKey; }
  get altKey() { return !!this.#is.altKey; }
  preventDefault() { this.defaultPrevented = true; }
  stopImmediatePropagation() { this.over = true; }
}
/** A window with the game in it: down(), up() say what the game hears of a press. */
function street() {
  const all = [], on = { addEventListener: (type, f) => all.push([type, f]) };
  hear(on);
  const held = new Held(on, { addEventListener() {} });
  on.addEventListener('keydown', (e) => held.hear(e));
  const tell = (type) => (code, more) => {
    const e = new Press(type, code, more);
    for (const [t, f] of all) if (t === type && !e.over) f(e);
    return e;
  };
  return { held, down: tell('keydown'), up: tell('keyup') };
}
const says = (e) => (e.over ? null : [e.code, e.key]);
const press = (code, key = '') => ({ code, key });
const fresh = () => (reset(), wait(null), (shown.length = 0));

test('whoever has changed nothing: no press is touched, and nothing is kept', () => {
  fresh();
  const { down, up } = street();
  for (const [code, key] of [['KeyW', 'w'], ['ShiftRight', 'Shift'], ['Numpad5', '5'], ['ArrowUp', 'ArrowUp'], ['Equal', '+'], ['Slash', '-'], ['Escape', 'Escape'], ['F5', 'F5']]) {
    for (const e of [down(code, { key }), down(code, { key, repeat: true }), up(code, { key })]) assert.deepEqual([says(e), Object.keys(e), moved(e), !!e.defaultPrevented], [[code, key], [], false, false]);
  }
  assert.deepEqual(kept, {});
  for (const [names] of [...KEYS, ...MORE]) assert.equal(keyFor(names), names);
});
test('their key does what the usual one did, and that one nothing any more', () => {
  fresh();
  choose('KeyH', press('KeyI'));
  const { down, up } = street(), e = down('KeyI');
  assert.deepEqual([says(e), moved(e)], [['KeyH', ''], true]);
  assert.deepEqual([says(up('KeyI')), says(down('KeyH')), says(up('KeyH')), says(down('KeyW'))], [['KeyH', ''], ['', ''], ['', ''], ['KeyW', 'w']]);
  assert.deepEqual([doer(press('KeyI')), doer(press('KeyH')), JSON.parse(kept['tarifas-keys'])], ['KeyH', undefined, { KeyH: 'KeyI' }]);
});
test('a key that is taken changes places with it, there and back', () => {
  fresh();
  choose('KeyH', press('KeyN'));
  assert.deepEqual([doer(press('KeyN')), doer(press('KeyH')), keyFor('H'), keyFor('N')], ['KeyH', 'KeyN', 'N', 'H']);
  choose('KeyM', press('KeyN'));
  assert.deepEqual(['H', 'N', 'M'].map(keyFor), ['M', 'H', 'N']);
  choose('KeyM', press('KeyM')), choose('KeyH', press('KeyH'));
  assert.deepEqual([['H', 'N', 'M'].map(keyFor), kept], [['H', 'N', 'M'], {}]);
});
test('each thing has one key and each key one thing, whatever they choose', () => {
  fresh();
  const all = [...ACTIONS.keys()], keys = [...all, 'ArrowUp', 'ArrowLeft', 'KeyI', 'Digit7'].filter((c) => c !== 'Equal' && c !== 'Minus');
  for (let i = 0, n = 7; i < 3000; i++) {
    n = (n * 1103515245 + 12345) % 2147483648;
    choose(all[n % all.length], press(keys[(n >> 8) % keys.length]));
    const now = all.map((is) => keyFor(nameOf(is)));
    assert.equal(new Set(now).size, all.length, now.join(' '));
    assert.ok(!now.includes('–'));
  }
});
test('only some of them can go back to the usual ones, and nothing is left without a key', () => {
  fresh();
  choose('Period', press('KeyE')), choose('Comma', press('KeyQ')), choose('KeyH', press('KeyI'));
  assert.deepEqual([', .', 'Q E', 'H'].map(keyFor), ['Q E', ', .', 'I']);
  reset(['Period', 'Comma']);
  assert.deepEqual([', .', 'Q E', 'H'].map(keyFor), [', .', 'Q E', 'I']);
  fresh();
});
test('the arrows drive as well, until they get something else to do', () => {
  fresh();
  const { down } = street();
  choose('KeyW', press('KeyI'));
  assert.deepEqual([says(down('ArrowUp', { key: 'ArrowUp' })), arrows()], [['ArrowUp', 'ArrowUp'], true]);
  choose('KeyH', press('ArrowUp'));
  assert.deepEqual([says(down('ArrowUp', { key: 'ArrowUp' })), arrows(), keyFor('H')], [['KeyH', 'ArrowUp'], false, '↑']);
});
test('both Shifts are one key, and so are the figures beside the letters and on the right', () => {
  fresh();
  const { down } = street();
  choose('KeyV', press('ShiftRight', 'Shift')), choose('KeyB', press('Numpad7', '7'));
  assert.deepEqual([says(down('ShiftLeft', { key: 'Shift' }))[0], says(down('ShiftRight', { key: 'Shift' }))[0], says(down('KeyV'))[0], says(down('Digit7'))[0], says(down('Numpad7', { key: '7' }))[0]], ['KeyV', 'KeyV', 'ShiftLeft', 'KeyB', 'KeyB']);
});
test('how loud it is goes by what is printed on the key, wherever that is', () => {
  fresh();
  const { down } = street();
  assert.equal(doer(press('BracketRight', '+')), 'Equal');
  assert.equal(doer(press('Minus', 'ß')), undefined);
  choose('Equal', press('PageUp', 'PageUp'));
  assert.deepEqual([says(down('PageUp', { key: 'PageUp' })), says(down('Equal', { key: '=' })), says(down('NumpadAdd', { key: '+' })), says(down('Minus', { key: '-' }))], [['Equal', '+'], ['', ''], ['', ''], ['Minus', '-']]);
  choose('KeyH', press('Minus', '-'));
  assert.deepEqual([says(down('Minus', { key: '-' })), says(down('KeyH')), keyFor('− +')], [['KeyH', ''], ['Minus', '-'], 'H PageUp']);
  choose('Equal', press('Equal', '+'));
  assert.deepEqual([says(down('Equal', { key: '+' })), says(down('PageUp', { key: 'PageUp' }))], [['Equal', '+'], ['PageUp', 'PageUp']]);
});
test('a key that is let go lets go of what it pressed, also if it does something else by now', () => {
  fresh();
  choose('KeyW', press('KeyI'));
  const { held, down, up } = street();
  down('KeyI');
  assert.deepEqual([...held], ['KeyW']);
  choose('KeyS', press('KeyI'));
  down('KeyI', { repeat: true });
  assert.deepEqual([...held], ['KeyW']);
  up('KeyI');
  assert.deepEqual([...held], []);
  down('KeyI');
  assert.deepEqual([...held], ['KeyS']);
  up('KeyI', { target: { closest: () => ({}) } });
  assert.deepEqual([...held], [], 'in a text field too');
});
test('after the window was left, or Cmd was down on a Mac, nothing stays pressed', () => {
  fresh();
  choose('KeyW', press('KeyI'));
  const { held, down, up } = street();
  down('KeyI'), up('MetaLeft', { key: 'Meta' });
  assert.deepEqual([...held], []);
  reset();
  down('KeyI');
  assert.deepEqual([...held], ['KeyI'], 'a new press is what it is now');
});
test('what is written in a field stays what it is', () => {
  fresh();
  choose('KeyH', press('KeyN'));
  const { down, up } = street(), target = { closest: (s) => (/input/.test(s) ? {} : null) };
  assert.deepEqual([says(down('KeyN', { target })), says(up('KeyN', { target })), says(down('KeyH', { target }))], [['KeyN', 'n'], ['KeyN', 'n'], ['KeyH', 'h']]);
});
test('the buttons of a controller press the usual keys, whatever is on them', () => {
  fresh();
  choose('KeyH', press('KeyN'));
  const { down, up } = street();
  assert.deepEqual([says(down('KeyH', { isTrusted: false, key: '' })), says(up('KeyH', { isTrusted: false, key: '' }))], [['KeyH', ''], ['KeyH', '']]);
  wait(() => assert.fail(), () => true);
  assert.deepEqual(says(down('KeyH', { isTrusted: false, key: '' })), ['KeyH', '']);
});
test('with Cmd, Ctrl or Alt their key is the browser\'s, and presses nothing here', () => {
  fresh();
  choose('KeyC', press('KeyR')), choose('Tab', press('KeyI'));
  const { down } = street();
  for (const how of ['metaKey', 'ctrlKey', 'altKey']) assert.deepEqual([says(down('KeyR', { [how]: true })), says(down('KeyI', { [how]: true }))], [['', ''], ['', '']]);
});
test('while a key is awaited nobody else hears of it, until it is let go', () => {
  fresh();
  const { down, up } = street(), got = [];
  wait((is, why) => got.push([is.code, why]), () => true);
  assert.equal(down('KeyW', { repeat: true }).over, true, 'one that was down before is no answer');
  assert.deepEqual(got, []);
  const f5 = down('F5', { key: 'F5' });
  assert.deepEqual([f5.over, f5.defaultPrevented], [true, undefined]);
  assert.deepEqual([says(down('Escape', { key: 'Escape' })), says(down('KeyR', { metaKey: true }))], [['Escape', 'Escape'], ['KeyR', 'r']]);
  down('Enter', { key: 'Enter' });
  const e = down('Space', { key: ' ' });
  wait(null);
  assert.deepEqual([e.defaultPrevented, down('Space', { key: ' ', repeat: true }).over, up('Space', { key: ' ' }).defaultPrevented], [true, true, true]);
  assert.deepEqual(got, [['F5', 'system'], ['Enter', 'fixed'], ['Space', undefined]]);
  assert.deepEqual(says(down('Space', { key: ' ' })), ['Space', ' ']);
  wait(() => assert.fail(), () => false);
  assert.deepEqual(says(down('KeyW')), ['KeyW', 'w'], 'the page has gone');
});
test('what the game always needs, or the browser, cannot be chosen', () => {
  const why = (...codes) => [...new Set(codes.map((c) => refused(press(c))))];
  assert.deepEqual(why('Escape', 'Enter', 'Digit1', 'Numpad2', 'Slash', 'Backquote'), ['fixed']);
  assert.deepEqual(why('F5', 'F11', 'MetaLeft', 'ControlLeft', 'AltRight', 'CapsLock', 'ContextMenu', 'AudioVolumeUp', ''), ['system']);
  assert.deepEqual(why(...ACTIONS.keys(), 'ArrowUp', 'Numpad7', 'ShiftRight', 'Quote'), [undefined]);
});
test('what was kept comes back, and what makes no sense in it is as if it were not there', () => {
  const from = (text) => ((kept['tarifas-keys'] = text), recall(), ['H', 'N', 'W'].map(keyFor));
  assert.deepEqual(from('{"KeyH":"KeyI"}'), ['I', 'N', 'W']);
  for (const bad of ['', '{', 'null', '7', '"KeyI"', '["KeyI"]', '{"KeyH":"F5"}', '{"KeyH":7,"KeyN":null,"KeyW":["KeyI"]}', '{"Nope":"KeyI","__proto__":{"KeyH":"KeyI"}}']) assert.deepEqual(from(bad), ['H', 'N', 'W'], bad);
  assert.deepEqual(from('{"KeyH":"KeyI","KeyN":"KeyI","KeyW":"KeyO"}'), ['I', 'N', 'O'], 'one key for two');
  assert.equal(keyFor('O'), '–', 'the game got a key of its own on one that they had taken');
  choose('KeyO', press('KeyP'));
  assert.deepEqual([keyFor('O'), keyFor('P')], ['P', '–']);
  const { localStorage } = globalThis;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('denied'); } });
  recall(), choose('KeyH', press('KeyI'));
  assert.equal(keyFor('H'), 'I', 'for as long as the page is open');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: localStorage });
  fresh();
  assert.deepEqual(kept, {});
});
test('the page says their keys, also where it stood before', () => {
  fresh();
  shown.push({ dataset: { key: 'W A S D' } }, { dataset: { key: 'Esc' } });
  choose('KeyA', press('IntlBackslash', '<'));
  assert.deepEqual(shown.map((e) => e.textContent), ['W < S D', 'Esc']);
  assert.match(kbd('A'), /data-key="A">&lt;<\/kbd>/);
  assert.match(cap('lb'), /var\(--pad-lb\)"><\/kbd>/);
  assert.match(cap('a', 1), />1<\/kbd>/);
});
test('on other keyboards it is the letter that is printed there, and on a Greek one ours', async () => {
  fresh();
  const on = async (map) => ((drawn = map), hear({ addEventListener() {} }), await new Promise((ok) => setTimeout(ok)), ['W A S D', 'Z', '5', 'Shift', 'Space', '− +'].map(keyFor));
  assert.deepEqual(await on({ KeyA: 'α', KeyW: 'ς', KeyQ: ';' }), ['W A S D', 'Z', '5', 'Shift', 'Space', '− +']);
  assert.deepEqual(await on({ KeyA: 'q', KeyW: 'z', KeyS: 's', KeyD: 'd', KeyZ: 'w', Digit5: '(' }), ['Z Q S D', 'W', '5', 'Shift', 'Space', '− +']);
});
test('every key that the game listens to can be changed, or is one of the few that stay', () => {
  for (const file of ['../main.js', '../game/wireless.js', './whole.js']) {
    const found = [...readFileSync(new URL(file, import.meta.url), 'utf8').matchAll(/'(Key[A-Z]|Space|Tab|Enter|Slash|Comma|Period|Backquote|Escape|Shift(?:Left|Right))'/g)].map((m) => m[1]);
    assert.ok(found.length);
    assert.deepEqual(found.filter((code) => !ACTIONS.has(code) && !FIXED.test(code) && code !== 'ShiftRight'), [], `${file}: a new key needs its line in ACTIONS of keys.js`);
  }
});
