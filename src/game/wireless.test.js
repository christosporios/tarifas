import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

globalThis.location ??= new URL('http://localhost/?q=light'); // the line asks for it at once
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); // and the rides ask whether there are fingers
const { default: Wireless, Ear, Listener, asks, page } = await import('./wireless.js');
const { KEYS, MORE } = await import('../ui/bits.js'), { BASE, RULES, TAPED } = await import('./wire.js'), { Queue } = await import('./adpcm.js');

test('the passenger and the radio come back only when the last word on the wireless has been heard', async () => {
  const said = [], w = { on: true, mine: false, theirs: 7, speaker: { next: 10.05 }, g: { sound: { ctx: { currentTime: 10 }, wireless: (on) => said.push(on) } } }, hush = () => w.hush();
  Object.setPrototypeOf(w, Wireless.prototype);
  hush();
  w.theirs = null, hush();
  assert.deepEqual(said, [true]); // what they said is still on its way
  w.theirs = 8, hush(); // and somebody answers at once
  await new Promise((ok) => setTimeout(ok, 90));
  assert.deepEqual(said, [true, true]);
  w.theirs = null, hush();
  await new Promise((ok) => setTimeout(ok, 90));
  assert.deepEqual(said, [true, true, false]);
  w.mine = 1, hush(); // the driver's own turn as well
  w.mine = false, w.speaker = null, hush();
  w.theirs = 7, w.on = false, hush(); // the set is off: nothing to hear
  assert.deepEqual(said, [true, true, false, true, false, false]);
});
test('who only listens hears that it has been switched off, once, and is off the line by then', () => {
  const did = [], w = { on: true, up: true, theirs: 7, line: { stop: () => did.push('line') }, A: { close: () => did.push('sound') }, show: () => did.push(w.on), gone: () => did.push('gone') };
  Object.setPrototypeOf(w, Listener.prototype);
  w.hear({ t: 'set', licences: 20, radio: 1 });
  assert.deepEqual([did.splice(0), w.theirs], [[true], 7]); // only a word now and then: whoever speaks goes on
  w.hear({ t: 'set', licences: 20 });
  assert.deepEqual([did, w.theirs], [['line', 'sound', false, 'gone'], null]);
});
test('how a voice got through is noted: by whoever spoke, and by whoever heard holes', () => {
  const notes = [], used = [], queue = { holes: 0 };
  const w = { on: true, theirs: null, mine: false, seat: { number: 3 }, speaker: { next: 0, queue, fresh() {} }, show() {}, click() {}, drop() { this.spoke = { secs: 4, page: 130, lost: 0 }, this.mine = false; }, g: { sound: { ctx: { currentTime: 1, state: 'running' } }, record: { note: (...n) => notes.push(n), use: (id) => used.push(id) } } };
  Object.setPrototypeOf(w, Wireless.prototype);
  w.mine = 1, w.hear({ t: 'air', licence: null, late: 640 });
  assert.deepEqual(notes.splice(0), [['air', { secs: 4, page: 130, lost: 0, city: 640 }]]);
  w.theirs = 7, w.hear({ t: 'air', licence: null, late: 100 });
  assert.deepEqual([notes, used.splice(0)], [[], ['air heard']]);
  Object.assign(queue, { holes: 2, silent: 0.4321, need: 0.6 }), (w.theirs = 7), w.hear({ t: 'air', licence: null });
  assert.deepEqual(notes, [['rough', { licence: 7, holes: 2, silent: 0.4, late: 600 }]]);
  used.length = 0, (w.g.sound.ctx.state = 'interrupted'), (w.theirs = 7), w.hear({ t: 'air', licence: null });
  assert.deepEqual(used, ['air unheard']); // a call came in: the phone keeps the page silent
});
test('how uneven somebody has been lately is known before their first word, at the wheel and on the menu', () => {
  const waits = [], speaker = { fresh: (late) => waits.push(late) };
  const w = { on: true, theirs: null, seat: { number: 3, started: true }, speaker, show() {}, click() {}, g: {} }, l = { on: true, theirs: null, speaker, show() {} };
  Object.setPrototypeOf(w, Wireless.prototype), Object.setPrototypeOf(l, Listener.prototype);
  for (const who of [w, l]) who.hear({ t: 'air', licence: 7, late: 700 }), who.hear({ t: 'air', licence: 8 });
  assert.deepEqual(waits, [700, undefined, 700, undefined]);
});
test('whoever is quicker at the key is heard as whole as anybody else', () => {
  const queue = new Queue(), did = [], w = { on: true, theirs: null, mine: false, asking: true, kept: [1], seat: { number: 3, started: true }, speaker: { queue, fresh: (late) => queue.fresh(late) }, show() {}, click: (secs) => did.push(secs), g: { hud: { toast: () => did.push('busy') }, fares: { talk: { air: (to) => did.push(to) } } } };
  Object.setPrototypeOf(w, Wireless.prototype);
  for (let i = 0; i < 9; i++) queue.put(0.1, 10 + i / 10); // somebody spoke, a minute ago
  w.hear({ t: 'air', licence: 8 }), w.hear({ t: 'busy' });
  assert.deepEqual([w.asking, w.theirs, w.kept, did], [false, 8, [], [null, 0.12, 'busy']]);
  const { at } = queue.put(0.1, 70);
  assert.deepEqual([+(at - 70).toFixed(2), queue.holes], [0.4, 0]);
  assert.ok(queue.need < 0.01);
});
test('what nobody can hear now is not kept, to be told all at once later', () => {
  const played = [], ctx = { state: 'interrupted' }, w = { on: true, theirs: 7, speaker: { play: (p) => played.push(p) }, g: { sound: { ctx } } };
  Object.setPrototypeOf(w, Wireless.prototype);
  w.sound('a'), (ctx.state = 'running'), w.sound('b');
  assert.deepEqual(played, ['b']);
  w.g.sound = {}, w.sound('c'); // before the start button
  assert.deepEqual(played, ['b']);
});
test('the finer copy goes out only if the city asks for it, and never at the cost of what the others hear', () => {
  const sent = [], line = { waiting: 0, send: (b) => sent.push(b) }, w = { on: true, seat: { number: 3, line }, show() {}, g: { hud: {} } };
  Object.setPrototypeOf(w, Wireless.prototype);
  const begin = (fine) => (Object.assign(w, { asking: true, kept: [['a', 'A'], ['b', 'B']] }), w.hear({ t: 'air', licence: 3, ...(fine && { fine }) }), sent.splice(0).join(''));
  assert.equal(begin(false), 'ab');
  assert.equal(begin(true), 'aAbB');
  line.waiting = 20_000, w.send(['c', 'C']);
  line.waiting = 0, w.send(['d', 'D']); // half of it is of no use to anybody
  assert.equal(sent.splice(0).join(''), 'cd');
  assert.equal(begin(true), 'aAbB');
});
test('who is thanked sees it shine, gets half a star on their worst ride and hears it', async () => {
  const { Fares } = await import('./fares.js'), { Licence } = await import('./licence.js');
  const did = [], span = { append: (b) => did.push(b.textContent) }, hud = { to: { firstChild: span, classList: { add: (c) => did.push(c) } }, toast: (text) => did.push(text), stats: (f) => did.push(f.rating) };
  const fares = Object.assign(Object.create(Fares.prototype), { stars: [5, 1, 4, 1.5], g: { hud }, save: () => did.push('saved') }), real = globalThis.document;
  const w = Object.assign(Object.create(Wireless.prototype), { show() {}, g: { hud, fares, sound: { cash: () => did.push('sound') }, record: { note: (...n) => did.push(n) } } });
  const seat = Object.assign(Object.create(Licence.prototype), { extra: w, more() {}, g: {} });
  globalThis.document = { createElement: () => ({}) };
  try {
    seat.hear({ t: 'set', licences: 20, radio: 1 });
    assert.deepEqual(did, []);
    seat.hear({ t: 'set', licences: 20, radio: 1, thanks: true });
    assert.deepEqual([fares.stars, did.splice(0)], [[5, 1.5, 4, 1.5], ['saved', 3, 'Ευχαριστούμε που μιλάτε με τους συναδέλφους ταρίφες.', 'thanks', '+½ αστέρι', 'sound', ['thanks', { stars: 0.5, rating: 3 }]]]);
    fares.stars = [1, ...Array(29).fill(5), 4.9]; // the first one is not kept any more
    seat.hear({ t: 'set', licences: 20, radio: 1, thanks: true });
    assert.deepEqual([fares.stars[0], fares.stars.at(-1)], [1, 5]);
    did.length = 0, seat.hear({ t: 'set', licences: 20, radio: 1, thanks: true });
    assert.deepEqual(did, ['Ευχαριστούμε που μιλάτε με τους συναδέλφους ταρίφες.', 'thanks', 'sound', ['thanks', { stars: 0, rating: +fares.rating.toFixed(2) }]], 'nothing to add: only a good word');
  } finally {
    globalThis.document = real;
  }
});
test('who tells of the street first reads how many have heard it, and gets a whole star', async () => {
  const { Fares } = await import('./fares.js'), { Licence } = await import('./licence.js');
  const did = [], hud = { to: { firstChild: { append: (b) => did.push(b.textContent) }, classList: { add() {} } }, toast: (text) => did.push(text), stats() {} }, map = {};
  const fares = Object.assign(Object.create(Fares.prototype), { stars: [5, 1, 4, 5], g: { hud }, save() {} }), real = globalThis.document;
  const w = Object.assign(Object.create(Wireless.prototype), { show() {}, nudge: { star: () => true }, g: { hud, map, fares, sound: { cash() {} }, record: { note: (...n) => did.push(n) } } });
  const seat = Object.assign(Object.create(Licence.prototype), { extra: w, more() {}, g: {} }), say = (more) => (seat.hear({ t: 'set', licences: 20, radio: 1, ...more }), did.splice(0));
  globalThis.document = { createElement: () => ({}) };
  try {
    assert.deepEqual(say({ told: { what: 'check', ears: 12 } }), ['Το είπατε σε 12 συναδέλφους.', '+1 αστέρι', ['told', { what: 'check', stars: 1, asked: true, rating: 4 }]]);
    assert.deepEqual(fares.stars, [5, 2, 4, 5]);
    fares.stars = [5, 4.5], say({ told: { what: 'jam', ears: 1 } }), assert.deepEqual(fares.stars, [5, 5]);
    assert.deepEqual(say({ told: { what: 'jam', ears: 1 } }), ['Το είπατε σε έναν συνάδελφο.', ['told', { what: 'jam', stars: 0, asked: true, rating: 5 }]]);
    say({ marks: [{ id: 'check 1' }] }), assert.equal(map.marks.length, 1);
    say({ ears: 3 }), assert.equal(map.marks.length, 1);
    const { STANDS: [{ key, x, z }] } = await import('./stands.js');
    say({ marks: [], ranks: [{ key }, { key, n: 2, licence: 9 }, { key: 'of another map', n: 1, licence: 9 }] }), assert.deepEqual(map.marks, [{ key, n: 2, licence: 9, what: 'rank', x, z }], 'only where we are to go');
    say({ marks: null }), assert.equal(map.marks, null);
  } finally {
    globalThis.document = real;
  }
});
test('on a phone that is held upright the button names the street only if there is room before the pedals', () => {
  const was = [globalThis.innerWidth, globalThis.innerHeight], at = (w, h, where, touch = {}) => (([globalThis.innerWidth, globalThis.innerHeight] = [w, h]), asks({ head: 'Πορεία', where }, touch));
  assert.deepEqual([at(390, 844, 'στη Σταδίου'), at(390, 844, 'στην Πανεπιστημίου'), at(320, 568, 'στη Σταδίου'), at(844, 390, 'στην Πανεπιστημίου'), at(390, 844, 'στην Πανεπιστημίου', false)], ['Πορεία στη Σταδίου;', 'Πορεία;', 'Πορεία;', 'Πορεία στην Πανεπιστημίου;', 'Πορεία στην Πανεπιστημίου;']);
  [globalThis.innerWidth, globalThis.innerHeight] = was;
});
test('while it is worth a star the button says so, covers ✕, and ✕ comes back asleep', async () => {
  const wide = [], parts = {}, part = (q) => (parts[q] ??= {}), e = { offsetWidth: 170, dataset: {}, style: { setProperty: (name, v) => wide.push(name + ' ' + v) }, querySelector: part }, fares = { done: 1, lacks: true };
  const w = Object.setPrototypeOf({ e, on: true, nudge: {}, key: { offsetWidth: 120, querySelector: part }, hush() {}, seat: { ears: 12, air() {} }, g: { fares } }, Wireless.prototype);
  w.show(), (w.nudge.lit = { head: 'Μπλόκο', where: 'στην Αθηνάς' }), w.show(), (w.key.offsetWidth = 210);
  assert.deepEqual([e.dataset.now, parts.span.textContent, parts.small.textContent, parts['.off'].hidden, wide.splice(0)], ['lit', 'Μπλόκο στην Αθηνάς;', 'Πείτε το: +1 αστέρι', true, ['--row 170px', '--wide 120px']]);
  fares.lacks = false, w.show(), assert.equal(parts.small.textContent, 'Πείτε το στους άλλους');
  w.theirs = 7, w.show(), assert.deepEqual([e.dataset.now, wide], ['theirs', []]);
  w.theirs = null, w.show(), (w.mine = 1), (w.nudge.lit = null), w.show(), assert.deepEqual(wide, ['--wide 210px'], 'as wide as it was under the finger');
  w.mine = false, w.show(), assert.deepEqual([e.dataset.now, parts['.off'].hidden, parts['.off'].disabled], ['free', false, true]);
  await new Promise((ok) => setTimeout(ok, 1250)), assert.equal(parts['.off'].disabled, false);
});
test('an admin is «Κέντρο» wherever the number of a cab would be, and cannot be muted', () => {
  const look = (theirs) => {
    const parts = {}, part = (q) => (parts[q] ??= {}), w = { e: { dataset: {}, querySelector: part }, on: true, theirs, key: { querySelector: part }, hush() {}, seat: { air() {} }, g: { fares: { done: 1 } } };
    Object.setPrototypeOf(w, Wireless.prototype);
    w.show();
    return [parts.span.textContent, parts['.mute'].hidden, w.waiting.live];
  };
  assert.deepEqual(look(7), ['Ταξί 7', false, 'Μιλάει το ταξί 7']);
  assert.deepEqual(look(BASE), ['Κέντρο', true, 'Μιλάει το κέντρο']);
});
test('a friend who speaks has the name that we gave them, and the number after it', () => {
  const names = new Map([[7, 'Νίκος']]), parts = {}, part = (q) => (parts[q] ??= {}), w = { e: { dataset: {}, querySelector: part }, on: true, key: { querySelector: part }, hush() {}, seat: { number: 23, air() {} }, g: { mates: { names }, fares: { done: 1 } } };
  Object.setPrototypeOf(w, Wireless.prototype);
  const look = (more) => (Object.assign(w, more).show(), [parts.span.textContent, parts.small.textContent]);
  assert.deepEqual([look({ theirs: 7 }), look({ theirs: 8 }), look({ theirs: BASE })], [['Νίκος', 'ταξί 7'], ['Ταξί 8', ''], ['Κέντρο', '']]);
  names.set(8, 'Μαρία'), assert.deepEqual(look({ theirs: 8 }), ['Μαρία', 'ταξί 8']);
  assert.deepEqual(look({ theirs: null, mine: 1 }), ['Είστε το ταξί 23', 'στον αέρα']);
});
test('whoever was muted stands in the menu, and one press there lets them be heard again', () => {
  const said = [], heard = [], used = [], toasts = [], g = { hud: { toast: (t) => toasts.push(t) }, others: { mute: (...a) => heard.push(a) }, record: { use: (u) => used.push(u) } };
  const w = Object.setPrototypeOf({ on: true, theirs: 21, muted: new Set(), show() {}, seat: { line: { say: (m) => said.push(m) } }, g }, Wireless.prototype);
  assert.deepEqual(w.switches, []);
  w.mute(), assert.deepEqual([said, w.switches], [[], []], 'it asks once more first');
  w.mute(), assert.match(toasts[0], /ταξί 21 .*μενού/);
  const [s] = w.switches;
  assert.deepEqual([s.name, s.now(), w.switches.length], ['Σίγαση στο ταξί 21', true, 1]);
  s.turn(), assert.deepEqual([s.now(), w.switches], [false, []]);
  s.turn(), assert.equal(s.now(), true, 'and while the menu is open, back again');
  assert.deepEqual(said, [true, false, true].map((on) => ({ t: 'mute', licence: 21, on })));
  assert.deepEqual([heard, used], [[[21, true], [21, false], [21, true]], ['air mute', 'air unmute']]);
  w.on = false, assert.deepEqual(w.switches, [], 'with the wireless closed there is nobody to hear');
  w.on = true, (w.click = () => {}), w.hear({ t: 'air', licence: 9 }), assert.equal(w.switches.length, 1);
  w.hear({ t: 'air', licence: 21 }), assert.deepEqual(w.switches, [], 'whoever is heard is not muted: the city has forgotten it, or it is another driver');
});
test('the button says how many would hear it, and nothing as long as nobody knows', () => {
  const look = (ears, more = {}) => {
    const parts = {}, part = (q) => (parts[q] ??= {}), w = { e: { dataset: {}, querySelector: part }, on: true, key: { querySelector: part }, hush() {}, seat: { ears, number: 23, air() {} }, g: { fares: { done: 1 } }, ...more };
    Object.setPrototypeOf(w, Wireless.prototype);
    w.show();
    return [parts.span.textContent, parts.small.textContent].join('|');
  };
  assert.deepEqual([null, 0, 1, 12].map((n) => look(n)), ['ταξί 23', 'ταξί 23 · κανείς άλλος', 'ταξί 23 · 1 ακούει', 'ταξί 23 · 12 ακούν'].map((s) => `Ασύρματος|${s}`)); // and which cab they are, for whoever wants to find them
  assert.deepEqual([null, 0, 12].map((n) => look(n, { on: false, asked: true })), ['κλειστός', 'κλειστός', 'κλειστός · 12 ακούν'].map((s) => `Ασύρματος|${s}`)); // whoever has never opened it does not wait to hear something
  assert.deepEqual([look(12, { theirs: 7 }), look(12, { on: false, g: { touch: {}, fares: { done: 1 } } })], ['Ταξί 7|', 'Ασύρματος|']); // but not beside the number of a cab, nor when it is closed
  assert.deepEqual([null, 0, 1, 12].map((n) => look(n, { mine: 1 })), ['στον αέρα', 'στον αέρα', 'σας ακούει 1', 'σας ακούν 12'].map((s) => `Είστε το ταξί 23|${s}`));
});
test('who may only listen for now sees it on the button, and reads one line when they press it: no microphone is asked for', async () => {
  const parts = {}, part = (q) => (parts[q] ??= {}), said = [], asked = [], used = [], line = { say: (m) => asked.push(m) };
  const w = Object.setPrototypeOf({ e: { dataset: {}, querySelector: part }, on: true, agreed: true, key: { querySelector: part }, hush() {}, click() {}, spoken() {}, seat: { ears: 12, number: 23, started: true, only: 'paid', air() {}, line }, g: { hud: { toast: (t) => said.push(t) }, record: { use: (u) => used.push(u) }, sound: {}, fares: { done: 1, talk: { air() {}, mic: { allow: () => asked.push('microphone') } } } } }, Wireless.prototype), look = () => (w.show(), [w.e.dataset.only, parts.small.textContent]);
  assert.deepEqual(look(), ['paid', 'ταξί 23 · μόνο ακούτε']);
  await w.press(), w.seat.only = 'closed', await w.press();
  assert.deepEqual([said, asked, used], [['Τώρα μιλούν μόνο όσοι αγόρασαν πάσο.', 'Τώρα μιλάει μόνο το κέντρο.'], [], ['air only', 'air only']]);
  w.asking = true, w.hear({ t: 'busy' }); // it was changed while they pressed
  w.mine = 1, w.hear({ t: 'air', licence: null }); // or while they spoke
  assert.deepEqual([said.slice(2), w.mine, w.asking], [['Τώρα μιλάει μόνο το κέντρο.', 'Τώρα μιλάει μόνο το κέντρο.'], false, false]);
  w.on = false, w.asked = true, assert.deepEqual(look(), [undefined, 'κλειστός']);
  w.on = true, w.seat.only = undefined, assert.deepEqual(look(), [undefined, 'ταξί 23 · 12 ακούν']);
});
test('whoever has held the key for nothing reads why they have to wait, and a microphone that gives nothing at all lets go by itself', async () => {
  const toasts = [], sent = [];
  let piece, w;
  const talk = { state: 'idle', mic: { node: {}, flush: async () => {} }, air: (to) => (piece = to), another: async () => false }, hold = async (level, secs) => {
    await w.press(), w.hear({ t: 'air', licence: 3 });
    for (let i = 0; i < secs * 10; i++) piece?.({ pcm: new Int16Array(1600), level });
    await new Promise((ok) => setTimeout(ok, 170));
  };
  w = Object.setPrototypeOf({ on: true, able: true, theirs: null, kept: [], show() {}, click() {}, spoken() {}, seat: { number: 3, started: true, line: { say: (m) => sent.push(m.t), sound() {}, send() {} } }, g: { sound: {}, hud: { toast: (t) => toasts.push(t) }, record: { use() {}, note() {} }, fares: { talk } } }, Wireless.prototype), (w.send = () => {});
  await hold(0.2, 6), assert.ok(w.mine), await w.release();
  await hold(0, 3), assert.ok(w.mine), await w.release();
  await hold(0, 5), assert.equal(w.mine, false);
  w.asking = true, w.hear({ t: 'busy', mum: 28 }), w.hear({ t: 'busy', mum: 1 }), w.hear({ t: 'busy' });
  assert.deepEqual([sent.join(' '), toasts], ['talk over talk over talk over', [...Array(2).fill('Το μικρόφωνό σας δεν δίνει ήχο. Δεν σας άκουσε κανείς.'), 'Κρατάτε το κουμπί, αλλά δεν ακούγεται τίποτα. Ξανά σε 28 δευτερόλεπτα, για να μιλήσουν και οι άλλοι.', 'Κρατάτε το κουμπί, αλλά δεν ακούγεται τίποτα. Ξανά σε ένα δευτερόλεπτο, για να μιλήσουν και οι άλλοι.', 'Μιλάει άλλος. Περιμένετε να τελειώσει.']]);
});
/** A wireless at the wheel, in taxi 3, with everything that it says and shows in `log`. */
const cab = (more = {}) => {
  const log = [], hud = { toast: (t) => log.push(t), to: { classList: { add() {}, contains: () => false } }, pr: { classList: { contains: () => false } } }, talk = { state: 'idle', busy: false, mic: { node: {}, flush: async () => {} }, air: (to) => (w.piece = to) };
  const seat = { number: 3, started: true, line: { waiting: 0, say: ({ t, ...m }) => log.push([t, ...Object.values(m)].join(' ')), send: (b) => log.push(b) } };
  const w = Object.setPrototypeOf({ on: true, able: true, theirs: null, mine: false, asking: false, kept: [], muted: new Set(), show() {}, click() {}, spoken() {}, seat, g: { sound: {}, hud, record: { use: (u) => log.push(`(${u})`), note() {} }, fares: { talk, done: 4, state: 'free', hush: 0, queue: [] }, first: { on: false }, map: { open: false }, onair: { soon: false } }, log, ...more }, Wireless.prototype);
  return Object.assign(w, { took: () => log.splice(0) });
};
test('whoever presses while somebody speaks reads why, and the city hears of it: who speaks a lot lets them go first', async () => {
  const w = cab({ theirs: 7 });
  await w.press();
  assert.deepEqual([w.took(), w.asking], [['want', 'Μιλάει άλλος. Περιμένετε να τελειώσει.'], false]);
  w.channel = 1, await w.press();
  assert.deepEqual(w.took(), ['want', 'Μιλάει άλλος. Περιμένετε, ή αλλάξτε κανάλι.']);
  w.g.fares.done = 0, await w.press(), w.g.fares.done = 1;
  assert.deepEqual(w.took(), ['want', 'Μιλάει άλλος. Περιμένετε να τελειώσει.'], 'before their first passenger has paid nobody hears of another one');
  w.theirs = BASE, await w.press();
  assert.deepEqual(w.took(), ['want', 'Μιλάει άλλος. Περιμένετε να τελειώσει.'], 'an admin is on both');
});
test('whoever is kept waiting for a moment is heard from their first word, without the silence before it, and nothing that they say after they have let go', async (c) => {
  c.mock.timers.enable({ apis: ['setTimeout'] });
  let now = 1000;
  c.mock.method(performance, 'now', () => now);
  const w = cab(), say = (...levels) => levels.forEach((level) => ((now += 100), w.piece?.({ pcm: new Int16Array(1600), level })));
  let n = 0;
  w.words = function () { const all = Wireless.prototype.words.call(this); return (n = all.length), all; };
  const turn = () => (w.hear({ t: 'air', licence: 3 }), n);
  await w.press(), say(0, 0, 0, 0, 0, 0, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.3, 0.3);
  assert.equal(turn(), 10, 'also whoever begins softly'), w.drop();
  await w.press(), say(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.3, 0.3, 0.3);
  assert.equal(turn(), 8, 'a short wait is sent whole, up to eight pieces');
  w.drop(), await w.press(), say(0, 0, 0, 0, 0.3, 0.3, 0, 0, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3);
  assert.equal(turn(), 14, 'two before the first word, and all since');
  w.drop(), w.took(), await w.press(), say(0.3, 0.3);
  w.release(), say(0.3), (now += 100), say(0.3, 0.3);
  assert.equal(turn(), 3);
  say(0.3, 0.3);
  assert.deepEqual([w.took().filter((m) => typeof m === 'string'), w.mine], [['talk', '(air)', '(air turn)', 'over'], false], 'and what the microphone hears now goes nowhere');
});
test('whoever only taps the button reads that one holds it, until they have spoken once', async (c) => {
  c.mock.timers.enable({ apis: ['setTimeout'] });
  let now = 1000, lit = 0;
  c.mock.method(performance, 'now', () => now);
  const w = cab({ able: false, nudge: { again: () => lit++ } }), press = async (ms, granted = true) => {
    await w.press(), granted && w.hear({ t: 'air', licence: 3 });
    now += ms;
    const talks = w.talks;
    void w.release(), void w.release(), w.drop(), (now += 1000);
    return [talks, ...w.took().filter((m) => /Κρατ|tap/.test(m))];
  };
  assert.deepEqual([await press(200), lit], [[false, '(air tap)', 'Κρατήστε το C όσο μιλάτε'], 1]);
  w.g.touch = true, assert.deepEqual(await press(200, false), [false, '(air tap)', 'Κρατήστε το κουμπί όσο μιλάτε'], 'also before the city has given them the turn');
  w.g.pad = { on: true, names: { y: 'Y' } }, assert.deepEqual(await press(200), [false, '(air tap)', 'Κρατήστε το Y όσο μιλάτε']);
  assert.deepEqual([await press(700), (await press(200)).length], [[true], 3], 'less than a second is no sentence yet');
  assert.deepEqual([await press(2000), await press(200), lit], [[true], [false], 4]);
});
test('somebody else is on: whoever waited gives way, and a turn that comes when nobody wants it any more is given back', async () => {
  const w = cab();
  await w.press(), w.took();
  w.hear({ t: 'air', licence: 7 });
  assert.deepEqual([w.asking, w.theirs, w.kept], [false, 7, []]);
  w.theirs = null, w.hear({ t: 'air', licence: 3 });
  assert.deepEqual([w.took(), w.mine, w.theirs], [['over'], false, null]);
});
test('the switch between the two channels is there only while there are two, and nothing of the other one is heard', async () => {
  const w = cab(), says = (channel) => (w.band(channel), [w.took(), w.channel]);
  w.go(), assert.deepEqual([w.took(), w.switches], [[], []]);
  assert.deepEqual(says(1), [[], 1]);
  w.g.hud.to.classList.contains = () => true, w.learn(), assert.deepEqual(w.took(), [], 'there is something else to read');
  w.g.hud.to.classList.contains = () => false;
  for (const [what, o, k, v] of [['an instruction is up', w.g.hud.pr.classList, 'contains', () => true], ['nobody has paid yet', w.g.first, 'on', true], ['with a passenger', w.g.fares, 'state', 'riding'], ['somebody waves', w.g.fares, 'queue', [1]], ['they talk to the passenger', w.g.fares.talk, 'busy', true], ['the map is open', w.g.map, 'open', true]]) {
    const was = o[k];
    (o[k] = v), w.learn(), (o[k] = was);
    assert.deepEqual(w.took(), [], what);
  }
  w.g.hud.to.classList.contains = () => false, w.on = false, w.learn(), w.on = true, w.learn(), w.learn(), assert.deepEqual(w.took(), ['Ο ασύρματος έχει τώρα και κανάλι 2, για κουβέντα.'], 'once');
  assert.deepEqual(w.switches.map((s) => [s.name, s.now()]), [['Κανάλι 2', false]]);
  w.theirs = 7, w.go();
  assert.deepEqual([w.took(), w.channel, w.theirs], [['channel 2'], 1, 7], 'not before the city says so');
  assert.deepEqual([says(2), w.theirs, w.switches[0].now()], [[['(air other)'], 2], null, true]);
  w.theirs = 8, assert.deepEqual([says(2), w.theirs], [[[], 2], 8]);
  await w.press(), w.theirs = null, w.took(), await w.press();
  assert.deepEqual([w.took(), w.asking], [['talk', '(air)'], true]);
  assert.deepEqual([says(undefined), w.asking], [[['Το κανάλι 2 έκλεισε. Είστε ξανά στο 1.'], undefined], false], 'whoever wanted to speak there does not speak here');
  assert.deepEqual([says(1), says(undefined)], [[[], 1], [[], undefined]], 'said once, and nothing to whoever stayed on the first');
  w.on = false, assert.deepEqual([says(1), w.switches], [[[], 1], []]);
});
test('whoever goes to the second before they have read of it reads there what it is for, once', () => {
  const w = cab({ channel: 1 }), line = 'Το κανάλι 2 είναι για κουβέντα. Τα νέα του δρόμου λέγονται στο 1.', to = (n) => (w.band(n), w.took());
  w.g.hud.to.classList.contains = () => true, assert.deepEqual([to(2), to(1)], [['(air other)'], ['(air other)']], 'there is something else to read');
  w.g.hud.to.classList.contains = () => false, assert.deepEqual([to(2), to(1), to(2)], [['(air other)', line], ['(air other)'], ['(air other)']]);
  w.learn(), assert.deepEqual(w.took(), [], 'and not the other line as well');
});
test('the other channel and the key right after it, before the city has answered: what they say is for the new one', async () => {
  const w = cab({ channel: 1 });
  let now = 1000;
  const real = performance.now;
  performance.now = () => (now += 10);
  try {
    w.go(), await w.press(), w.piece({ pcm: new Int16Array(1600), level: 0.3 });
    w.band(2), assert.deepEqual([w.asking, w.kept.length], [true, 1]);
    w.hear({ t: 'air', licence: 3 }), assert.ok(w.mine), w.drop();
    await w.press(), w.go(), w.band(1), assert.equal(w.asking, false, 'the key first, and then the other channel: they want nothing here');
  } finally {
    performance.now = real;
  }
});
test('the switch shows where one is, and is not under the thumb of whoever speaks', () => {
  const b = () => ({ classList: { toggle(name, on) { this[name] = on; } } }), parts = { '.ways': { of: [b(), b(), b()], dataset: {}, querySelectorAll() { return this.of; }, querySelector: (q) => (q === '.there' ? small : elders) } }, small = {}, elders = {}, part = (q) => (parts[q] ??= {}), ways = parts['.ways'];
  const w = Object.setPrototypeOf({ e: { dataset: {}, style: { setProperty() {} }, querySelector: part }, on: true, key: { querySelector: part }, hush() {}, seat: { started: true, air() {} }, g: { fares: { done: 1 } } }, Wireless.prototype), look = (o) => (Object.assign(w, o), w.show(), ways.hidden ? null : ways.of.map((b) => (b.hidden ? '' : +b.classList.on)).join(''));
  assert.deepEqual([look({}), look({ channel: 1 }), look({ channel: 2 }), look({ theirs: 7 }), look({ theirs: null, mine: 1 }), look({ mine: false, on: false })], [null, '10', '01', '01', null, null]);
  assert.equal(ways.ariaLabel, 'Κανάλι 2 από 2. Αλλάξτε στο 1, για δουλειά');
  assert.equal(small.textContent, '');
  w.seat.there = 3, look({ on: true, channel: 1 }), assert.deepEqual([small.textContent, ways.ariaLabel], [3, 'Κανάλι 1 από 2. Αλλάξτε στο 2, για κουβέντα. Εκεί 3 ακούν'], 'so many are on the second');
  w.g.fares.done = w.seat.there = 0;
  assert.deepEqual([look({ on: true, channel: 1 }), look({ channel: 2 })], [null, '01'], 'not before the first passenger has paid, but whoever is on the second can always get back');
  assert.deepEqual([look({ channel: 1, third: true, alone: true }), ways.dataset.of, look({ channel: 3 }), ways.ariaLabel], ['10', 2, '01', 'Κανάλι 3. Αλλάξτε στο 1, για δουλειά'], 'whoever has the third is not new, and the second is not there');
  w.seat.elders = 4, w.seat.there = 0;
  assert.deepEqual([look({ channel: 2, alone: false }), ways.dataset.of, elders.textContent, small.textContent, ways.ariaLabel], ['010', 3, 4, '', 'Κανάλι 2. Αλλάξτε στο 3, για έμπειρους ταρίφες. Εκεί 4 ακούν']);
});
test('whoever has driven for long has a third channel, also while the second is closed', () => {
  const w = cab(), says = (...how) => (w.band(...how), [w.took(), w.channel]);
  assert.deepEqual([says(1, true, false), w.open, w.switches.map((s) => s.name)], [[[], 1], [1, 3], ['Κανάλι 3']]);
  w.learn(), w.crowned = true, assert.deepEqual(w.took(), [], 'nothing about a second one');
  w.go(), w.go(1), w.go(3), assert.deepEqual(w.took(), ['channel 3', 'channel 3', 'channel 3'], 'of two it is always the other one');
  assert.deepEqual([says(3, true, false), says(1, true, false), says(3, true, false)], [[['(air third)', 'Στο 3 μιλούν μόνο έμπειροι ταρίφες. Οι καινούριοι σας ακούν στο 1.'], 3], [['(air other)'], 1], [['(air third)'], 3]]);
  assert.deepEqual([says(3, true, true), w.open], [[[], 3], [1, 2, 3]], 'the second opens');
  w.go(), w.go(2), w.go(3), assert.deepEqual(w.took(), ['channel 1', 'channel 2'], 'and of three the one that they press');
  w.switches[1].turn(), w.switches[0].turn(), assert.deepEqual(w.took(), ['channel 1', 'channel 2']);
  assert.deepEqual([says(2, true, true)[1], says(1, true, false)], [2, [['Το κανάλι 2 έκλεισε. Είστε ξανά στο 1.'], 1]]);
  says(3, true, false), assert.deepEqual([says(undefined), w.open], [[['Το κανάλι 3 έκλεισε. Είστε ξανά στο 1.'], undefined], []]);
});
test('that the third is theirs they read once, in a quiet moment, and also while the wireless is off', () => {
  const kept = {}, real = globalThis.localStorage, shown = [], own = (more) => { const w = cab({ channel: 1, third: true, ...more, shine: (text, head) => shown.push([head, text.split('. ').at(-1)]) }); return w; }, took = () => shown.splice(0);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) } });
  try {
    const w = own();
    w.third = false, w.crown(), w.third = true, (w.g.fares.state = 'riding'), w.crown(), assert.deepEqual(took(), [], 'not theirs yet, and not with a passenger');
    w.g.fares.state = 'free', w.crown(), w.crown(), own().crown(), assert.deepEqual([took(), kept], [[['Κανάλι 3: δικό σας', 'Αλλάζετε κανάλι με Tab.']], { 'tarifas-third': '1' }], 'nor on the next shift');
    const other = (more, g) => { delete kept['tarifas-third']; const w = own(more); Object.assign(w.g, g), w.crown(); return took()[0]?.[1]; };
    assert.deepEqual([other({ on: false }), other({}, { touch: true }), other({}, { pad: { on: true } }), other({ channel: 3 }), other({ away: true })], ['Ανοίξτε τον ασύρματο για να μπείτε.', 'Πατήστε το 3.', 'Θα το βρείτε στο μενού.', undefined, undefined]);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: real });
  }
});
test('whoever keeps singing on the first channel reads once where there is room for it, in a quiet moment, and else not at all', (c) => {
  let now = 1000;
  c.mock.method(performance, 'now', () => now);
  const w = cab({ channel: 1, knows: true }), line = 'Τραγούδι και κουβέντα χωράνε καλύτερα στο κανάλι 2.';
  w.learn(), w.roomy(), (w.g.fares.state = 'riding'), w.learn(), assert.deepEqual(w.took(), [], 'not with a passenger');
  w.g.fares.state = 'free', w.learn(), w.learn(), assert.deepEqual(w.took(), ['(air roomy)', line]);
  w.roomy(), (now += 200e3), w.learn(), assert.deepEqual(w.took(), [], 'too late');
  w.roomy(), (w.channel = 2), w.learn(), (w.channel = 1), w.learn(), assert.deepEqual(w.took(), [], 'they have found it themselves');
  w.roomy(), (w.channel = undefined), w.learn(), assert.deepEqual(w.took(), [], 'it has closed');
  (w.g.fares.state = 'riding'), (w.channel = 2), w.roomy('moved'), w.learn(), assert.deepEqual(w.took(), ['(air moved)', 'Σας περάσαμε στο κανάλι 2, που είναι και για τραγούδι. Κανάλι αλλάζετε με Tab.'], 'whoever has been taken there reads it at once');
});
test('a few who chat with each other read it also with a passenger who says nothing, so that they find each other there', () => {
  const w = cab({ channel: 1, knows: true }), { fares } = w.g;
  (fares.state = 'ride'), (fares.hush = 2), w.roomy('all'), w.learn(), assert.deepEqual(w.took(), [], 'the passenger is speaking');
  (fares.hush = 0), w.learn(), w.learn(), assert.deepEqual(w.took(), ['(air company)', 'Η παρέα σας χωράει καλύτερα στο κανάλι 2. Το είπαμε και στους άλλους.']);
  w.roomy(true), w.learn(), assert.deepEqual(w.took(), [], 'alone they read it in an empty cab');
});
test('the button stays as wide as it was when somebody comes on: a finger on its way there finds neither ✕ nor «Σίγαση»', () => {
  const wide = [], part = () => ({}), e = { dataset: {}, style: { setProperty: (name, v) => wide.push(name + ' ' + v) }, querySelector: part };
  const w = Object.setPrototypeOf({ e, on: true, key: { offsetWidth: 123, querySelector: part }, hush() {}, seat: { ears: 12, air() {} }, g: { fares: { done: 1 } } }, Wireless.prototype);
  w.show(), w.show();
  assert.deepEqual(wide, []);
  w.theirs = 7, w.show(), (w.key.offsetWidth = 94), w.show();
  assert.deepEqual(wide, ['--wide 123px']);
});
test('«Σίγαση» says whom it means, stays for a moment after they have finished, and asks once more', (c) => {
  c.mock.timers.enable({ apis: ['setTimeout'] });
  const said = [], cuts = [], parts = {}, part = (q) => (parts[q] ??= {}), look = () => (parts['.mute'].hidden ? null : parts['.mute'].textContent), wait = (secs) => c.mock.timers.tick(secs * 1000);
  const w = Object.setPrototypeOf({ e: { dataset: {}, style: { setProperty() {} }, querySelector: part }, on: true, theirs: null, muted: new Set(), key: { querySelector: part }, hush() {}, click() {}, speaker: { next: 0, queue: {}, cut: () => cuts.push(1), fresh() {} }, seat: { started: true, number: 3, air() {}, line: { say: (m) => said.push(m.licence) } }, g: { sound: { ctx: { currentTime: 0, state: 'running' } }, fares: { done: 1, talk: { air() {} } }, record: { use() {}, note() {} }, hud: { toast() {} } } }, Wireless.prototype);
  const air = (licence) => w.hear({ t: 'air', licence }), took = () => said.splice(0);
  w.show(), assert.equal(look(), null);
  air(7), assert.equal(look(), 'Σίγαση 7');
  air(null), wait(5.9), assert.equal(look(), 'Σίγαση 7', 'they have finished, and it is still there');
  wait(0.2), assert.equal(look(), null), w.mute(), assert.equal(w.whose, null);
  w.speaker.next = 2, air(7), air(null), wait(7.5), assert.equal(look(), 'Σίγαση 7', 'their last words are heard later than they were said'), wait(1), assert.equal(look(), null), (w.speaker.next = 0);
  air(7), air(null), wait(3), air(9), assert.equal(look(), 'Σίγαση 9', 'until the next one speaks'), wait(4), assert.equal(look(), 'Σίγαση 9', 'the end of the first is nothing to the second');
  air(null), wait(1), w.mute(), assert.deepEqual([look(), took()], ['Σίγουρα το 9;', []]);
  air(7), assert.equal(look(), 'Σίγουρα το 9;', 'somebody else comes on under the finger: it still means the one it has asked about');
  cuts.length = 0, w.mute(), assert.deepEqual([took(), w.theirs, cuts, look()], [[9], 7, [], 'Σίγαση 7'], 'and whoever speaks now goes on');
  w.mute(), wait(5.1), assert.equal(look(), 'Σίγαση 7', 'no second press'), w.mute(), w.mute(), assert.deepEqual([took(), w.theirs, cuts, look()], [[7], null, [1], null]);
  air(8), air(null), w.mute(), w.mute(), assert.deepEqual([took(), look()], [[8], null], 'also once they have finished');
  air(8), air(null), air(BASE), assert.equal(look(), null), air(null), assert.equal(look(), null, 'nobody mutes an admin');
  air(8), air(null), (w.mine = 1), w.show(), assert.equal(look(), null, 'not while we speak ourselves'), (w.mine = false);
  air(8), air(null), w.cease(), assert.equal(look(), null, 'on another channel nobody has spoken');
});
test('whoever has closed it can open it again, with thumbs too', () => {
  const look = (touch, on, asked, done) => {
    const parts = {}, part = (q) => (parts[q] ??= {}), e = { dataset: {}, querySelector: part }, w = { e, on, asked, key: { querySelector: part }, hush() {}, seat: { air() {} }, g: { touch, fares: { done } } };
    Object.setPrototypeOf(w, Wireless.prototype);
    w.show();
    return [!e.hidden, !parts['.off'].hidden, w.key.ariaLabel];
  };
  assert.deepEqual(look({}, false, false, 0), [true, false, 'Ανοίξτε τον ασύρματο']);
  assert.equal(look(null, false, false, 3)[0], false); // at a keyboard it is L
  assert.deepEqual(look({}, true, false, 0), [true, true, null]);
  assert.deepEqual([look({}, false, true, 0)[0], look({}, false, true, 1)[0]], [false, true]); // before the first fare nothing of it is there
});
test('a second no to the rules at the wheel takes the button away from thumbs, and the first one does not', () => {
  const real = globalThis.localStorage;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: { setItem() {} } });
  try {
    for (const [touch, started, gone] of [[{}, true, true], [null, true, false], [{}, false, false]]) {
      let answer;
      const said = [], part = () => ({}), e = { dataset: {}, querySelector: part }, seat = { started, air() {}, line: { say() {} }, explain: (_, then) => (answer = then) };
      const w = Object.setPrototypeOf({ e, on: false, asked: true, agreed: false, refused: false, away: false, seat, key: { querySelector: part }, hush() {}, stop() {}, mark() {}, g: { touch, record: { use() {} }, hud: { toast: (t) => said.push(t) }, fares: { done: 1 } } }, Wireless.prototype);
      w.turn(true), answer(false), assert.deepEqual([e.hidden, said], [!touch, []]);
      w.turn(true), w.turn(true), answer(false), assert.deepEqual([w.away, e.hidden, said.length], [gone, gone || !touch, gone ? 2 : 1]);
    }
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: real });
  }
});
test('no key does two things: the wireless listens for its own, beside those of the game', () => {
  const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8'), codes = (text) => new Set([...text.matchAll(/code === '(\w+)'/g)].map((m) => m[1]));
  const game = codes(read('../main.js')), ours = codes(read('./wireless.js'));
  assert.ok(game.has('KeyX') && ours.has('KeyC'));
  assert.deepEqual([...ours].filter((c) => game.has(c)), []);
  const said = [...KEYS, ...MORE].flatMap(([k]) => k.split(' '));
  assert.deepEqual(said.filter((k, i) => said.indexOf(k) !== i || ours.has('Key' + k)), [], 'nor is it twice in the list, and its own two are on its button and in the menu');
});
test('the page before the first word says who hears it, and right above the mark that it is recorded, for what and for how long, and that an AI reads it, to check it and to make the game better', () => {
  for (const g of [{}, { touch: {} }, { pad: { on: true, names: { y: 'Y' } } }]) {
    const { says, tick } = page(g);
    assert.match(says[0], /ζωντανά με αληθινούς ανθρώπους/);
    assert.match(says.at(-2), /σας ακούνε οδηγοί, όσοι περιμένουν στην ουρά και όποιος/);
    assert.match(says.at(-1), /γράφονται σε κείμενο.*διαβάζει AI.*έλεγχο και βελτιώσεις.*\/aporrito/);
    assert.match(says.at(-1), /ηχογραφείται για λόγους ασφαλείας.*σε (\d+) ώρες/);
    assert.equal(+says.at(-1).match(/σε (\d+) ώρες/)[1], +readFileSync(new URL('../../lib/tapes.ts', import.meta.url), 'utf8').match(/KEEP = (\d+)/)[1]);
    assert.match(tick, /18\+.*κανόνες.*ηχογράφηση/);
  }
});
test('every kind of strike is in the sentence about the check, with the shortest and the longest silence that it gives, and extremism has one of its own', () => {
  const read = (file) => readFileSync(new URL('../../lib/' + file, import.meta.url), 'utf8'), kinds = read('talk/referee.ts').match(/enum: \['none', ([^\]]+)\]/)[1].match(/\w+/g), { says } = page({}), check = says.find((s) => /ελέγχει αυτόματα/.test(s));
  const SAYS = { attack: /επίθεση σε παίκτη/, hate: /ρατσισμό, σεξισμό, ομοφοβία/, filth: /ακραίες χυδαιότητες/, contact: /στοιχεία επικοινωνίας/ }, cuts = [...read('moderate.ts').match(/CUTS = \[(.*?)\];/)[1].matchAll(/is: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(Object.keys(SAYS).sort(), [...kinds].sort());
  for (const k of kinds) assert.match(check, SAYS[k], k);
  assert.ok(check.includes(`από ${cuts[0]} ως ${cuts.at(-1)}`));
  assert.match(check, /εξτρεμιστές.*αποκλείεστε από το παιχνίδι για πάντα/);
  assert.doesNotMatch(says.join(' '), /ναζί|Χρυσή|Κασιδιάρη|καταγγελία/, 'the owner, 1 Jan 2027: the page names none of them');
});
test('nobody has the wireless on, or hears it in the queue or on the menu, before they have agreed to the rules', () => {
  const kept = {}, real = globalThis.localStorage, was = (v) => (kept['tarifas-air-2'] = JSON.stringify(v)), now = () => JSON.parse(kept['tarifas-air-2'] || '{}');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) } });
  const el = () => ({ style: {}, dataset: {}, append() {}, addEventListener() {}, querySelector: () => el() }), doc = globalThis.document, win = globalThis.window;
  globalThis.document = { createElement: el, head: { appendChild: (e) => e } }, (globalThis.window = { addEventListener() {} });
  try {
    let asked = null, said = [], told = []; // what the page leads to, while it is there, and the lines that were shown
    const make = () => ((asked = null), Object.assign(new Wireless({ g: { hud: { root: el(), toast: (t) => said.push(t) }, record: { use() {} }, sound: { wireless() {} }, fares: { done: 0 } }, line: { say: (m) => told.push(m) }, air() {}, explain: (_, then) => (asked = then) }, 5), { show() {}, stop() {} }));
    let w = make();
    w.begin(), assert.deepEqual([w.on, asked], [false, null], 'somebody new is asked nothing before they press');
    w.press(), assert.ok(asked && !w.on);
    asked(false), assert.deepEqual([w.on, now()], [false, { since: 5, on: false, rules: 0 }]);
    for (const again of [w, make()]) {
      w = again, asked = null, said.length = 0;
      w.press(), assert.deepEqual([w.on, asked, said.length], [false, null, 1], 'who said no reads one line, also in the next shift: it was perhaps only a thumb');
      w.turn(true), assert.ok(asked && !w.on && said.length === 1, 'and the whole page if they press again');
      asked(false), asked = null, w.turn(true), assert.deepEqual([asked, said.length], [null, 2]);
      w.anew = performance.now() - 1, w.turn(true), assert.deepEqual([asked, said.length], [null, 3], 'much later is not again');
    }
    w.turn(true);
    asked(true), assert.deepEqual([w.on, now()], [true, { since: 5, on: true, rules: RULES }]);
    assert.deepEqual(told.filter((m) => m.on), [{ t: 'radio', on: true, two: true, three: true, rooms: true, rules: RULES }], 'and the city hears which rules they have agreed to: only then may it record them');
    w.turn(false), assert.deepEqual([w.on, now()], [false, { since: 5, on: false, rules: RULES }]);
    assert.deepEqual(told.at(-1), { t: 'radio', on: false, two: true, three: true, rooms: true });
    w = make(), w.begin(), w.turn(true), assert.deepEqual([w.on, asked], [true, null], 'once is enough');
    assert.ok(RULES >= TAPED);
    was({ since: 5, on: true, rules: 1 }), (told.length = 0), (w = make()), w.begin(), assert.ok(asked && !w.on && !told.length, 'who agreed before it was recorded is asked again, and the city is told nothing until then');
    asked(true), assert.deepEqual([w.on, told.at(-1)], [true, { t: 'radio', on: true, two: true, three: true, rooms: true, rules: RULES }]);
    was({ since: 5, on: false, rules: 1 }), (w = make()), w.begin(), assert.deepEqual([w.on, asked], [false, null], 'or once they press');
    w.press(), assert.ok(asked && !w.on);
    was({ since: 5, on: true }), (w = make()), w.begin(), assert.ok(asked && !w.on, 'who had it on before there were rules reads them as the shift begins');
    was({ since: 5, on: false }), (w = make()), w.begin(), assert.deepEqual([w.on, asked], [false, null], 'and who had it off is left alone');
    w.listen(), assert.ok(asked && !w.on, 'the queue');
    was({ since: 4, on: true, rules: RULES }), (w = make()), w.turn(true), assert.ok(asked && !w.on, 'an admin has switched it on anew');
    const ear = Object.assign(Object.create(Ear.prototype), { on: false, since: 5, agreed: false, g: { licence: { explain: (_, then) => (asked = then) } } });
    asked = null, ear.turn(true), assert.ok(asked && !ear.on, 'the menu');
    asked(false), assert.deepEqual([ear.on, now()], [false, { since: 5, on: false, rules: 0 }]);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: real });
    (globalThis.document = doc), (globalThis.window = win);
  }
});
test('a strike says for how long, what it was for and what the next one brings', () => {
  const said = [], signs = [], w = { drop() {}, scold: (text) => signs.push(text), g: { record: { use() {} }, hud: { toast: (text) => said.push(text) } } };
  w.hear = Wireless.prototype.hear;
  for (const [secs, next, more] of [[3600, 10800], [10800, 86400], [86400, 86400], [3600, 10800, { soon: 86400, within: 120 }], [86400, 86400, { again: true }]]) w.hear({ t: 'quiet', secs, next, kind: 'attack', ...more });
  assert.deepEqual([signs, said], [[
    'Για μία ώρα ακούτε τον ασύρματο, αλλά δεν μιλάτε. Λόγος: προσβολή ή επίθεση σε άλλον παίκτη. Την επόμενη φορά: 3 ώρες.',
    'Για 3 ώρες ακούτε τον ασύρματο, αλλά δεν μιλάτε. Λόγος: προσβολή ή επίθεση σε άλλον παίκτη. Την επόμενη φορά: 24 ώρες.',
    'Για 24 ώρες ακούτε τον ασύρματο, αλλά δεν μιλάτε. Λόγος: προσβολή ή επίθεση σε άλλον παίκτη.',
    'Για μία ώρα ακούτε τον ασύρματο, αλλά δεν μιλάτε. Λόγος: προσβολή ή επίθεση σε άλλον παίκτη. Την επόμενη φορά: 3 ώρες. Αν γίνει στα πρώτα 2 λεπτά αφού επιστρέψετε: 24 ώρες.',
    'Για 24 ώρες ακούτε τον ασύρματο, αλλά δεν μιλάτε. Λόγος: προσβολή ή επίθεση σε άλλον παίκτη, μόλις επιστρέψατε.',
  ], []]);
  const kinds = readFileSync(new URL('../../lib/talk/referee.ts', import.meta.url), 'utf8').match(/enum: \['none', ([^\]]+)\]/)[1].match(/\w+/g);
  for (const kind of kinds) signs.length = 0, w.hear({ t: 'quiet', secs: 300, next: 3600, kind }), assert.match(signs[0], /Λόγος: [α-ωά-ώ ]+\. Την/, kind); // each one that the referee knows has its word here
  signs.length = 0, w.hear({ t: 'quiet', secs: 300, next: 3600, kind: 'attack', twice: true });
  assert.match(signs[0], /Λόγος: δεύτερη προσβολή σε άλλον οδηγό μέσα σε 10 λεπτά\. Την/);
  signs.length = 0, w.hear({ t: 'quiet', secs: 300, next: 3600, kind: 'attack', pack: true });
  assert.match(signs[0], /Λόγος: πολλοί μαζί εναντίον ενός οδηγού\. Την/);
  signs.length = 0, w.hear({ t: 'quiet', secs: 300, next: 3600, kind: 'attack', press: true });
  assert.match(signs[0], /Λόγος: επίμονο φλερτ σε οδηγό που δεν το θέλει\. Την/);
  signs.length = 0, w.hear({ t: 'quiet', secs: 10800, next: 10800, kind: 'hate', worst: true, who: 'ab12cd34' }), w.hear({ t: 'quiet', secs: 86400, next: 86400, kind: 'filth', worst: true, who: 'ab12cd34' });
  assert.match(signs[0], /^Για 3 ώρες .+ Λόγος: μίσος για ανθρώπους\. Για ρατσισμό, .+ για 3 ώρες από την πρώτη φορά\. Αν έγινε λάθος, .+ hello@tarifas\.cab με τον κωδικό ab12cd34\.$/);
  assert.match(signs[1], /^Για 24 ώρες .+ Για επίθεση σε παιδί, .+ μία μέρα από την πρώτη φορά\. Αν έγινε λάθος, /);
  w.hear({ t: 'quiet', secs: 7 * 86400 }), w.hear({ t: 'quiet', secs: 86400 }), w.hear({ t: 'quiet', secs: 600 });
  assert.deepEqual(said.map((s) => s.match(/για ([^.]+)\./)[1]), ['7 μέρες', '24 ώρες', '10 λεπτά']);
  w.hear({ t: 'quiet', secs: 600, mutes: true });
  assert.match(said.pop(), /^Δέκα συνάδελφοι .* για 10 λεπτά\. Ακούτε/); // or they look for what they have said wrong
  w.hear({ t: 'quiet', secs: 600, ai: true });
  assert.match(said.pop(), /^Το AI .* για 10 λεπτά\. Δεν σας ανέφερε κανείς\. Ακούτε/); // nor for who has reported them
  w.hear({ t: 'quiet', secs: 70 * 365 * 86400 });
  assert.match(said.pop(), /κλειστός\. Ακούτε/); // for good: nobody counts the days
  w.hear({ t: 'quiet', secs: 1500, later: true });
  assert.equal(said.pop(), 'Για εσάς ο ασύρματος ανοίγει σε 25 λεπτά. Ως τότε ακούτε, αλλά δεν μιλάτε.'); // somebody new, who has done nothing
  w.sign = {}, w.hear({ t: 'quiet', secs: 7 * 86400 });
  assert.equal(said.length, 3); // the sign says it already
});
test('who has it on reads one small line when others are cut: how many, for how long and why, and only once nothing else is there to read', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const said = [], used = [], list = new Set(), w = Object.assign(Object.create(Wireless.prototype), { on: true, g: { record: { use: (u) => used.push(u) }, hud: { to: { firstChild: { textContent: '' }, classList: { add: (...c) => c.forEach((o) => list.add(o)), contains: (c) => list.has(c) } }, toast(text) { said.push(text), (this.to.firstChild.textContent = text); } } } });
  const kinds = [...readFileSync(new URL('../../lib/talk/referee.ts', import.meta.url), 'utf8').match(/enum: \['none', ([^\]]+)\]/)[1].match(/\w+/g), 'press'];
  for (const kind of kinds) w.cuts({ n: 1, secs: 43_200, kind }), assert.match(said.at(-1), /^Ένας οδηγός έχασε τον ασύρματο για 12 ώρες, για [α-ωά-ώ ]+\.$/, kind), assert.ok(said.at(-1).length < 72);
  assert.deepEqual([said.length, new Set(said).size, [...list], used], [kinds.length, kinds.length, ['aside', 'lost'], kinds.map(() => 'air cut')]);
  const line = (m) => (w.cuts(m), said.at(-1));
  assert.equal(line({ n: 1, secs: 3600, kind: 'attack' }), 'Ένας οδηγός έχασε τον ασύρματο για 1 ώρα, για βρισιές ή απειλές.');
  assert.equal(line({ n: 1, secs: 86_398 }), 'Ένας οδηγός έχασε τον ασύρματο για 1 μέρα.');
  assert.equal(line({ n: 1, secs: 70 * 365 * 86400 }), 'Ένας οδηγός έχασε τον ασύρματο για πάντα.');
  assert.equal(line({ n: 3, secs: 604_800, most: true }), '3 οδηγοί έχασαν τον ασύρματο, ως και για 7 μέρες.');
  const n = said.length;
  w.on = false, w.cuts({ n: 1, secs: 3600 }), w.on = true, list.add('on'), w.cuts({ n: 2, secs: 3600 }), t.mock.timers.tick(2500);
  assert.equal(said.length, n);
  list.delete('on'), t.mock.timers.tick(2500);
  assert.equal(said.at(-1), '2 οδηγοί έχασαν τον ασύρματο για 1 ώρα.');
  list.add('on'), w.cuts({ n: 1, secs: 3600 });
  for (let i = 0; i < 8; i++) t.mock.timers.tick(2500);
  list.delete('on'), t.mock.timers.tick(2500);
  assert.equal(said.length, n + 1, 'not when it is old');
  w.cuts({ n: 1, secs: 3600 }), w.g.hud.toast('something else'), list.add('on'), t.mock.timers.tick(5000), list.delete('on');
  assert.equal(said.at(-1), 'something else');
  t.mock.timers.tick(2500);
  assert.equal(said.at(-1), 'Ένας οδηγός έχασε τον ασύρματο για 1 ώρα.', 'it comes back if something else took its place at once');
  w.g.hud.toast('something else'), t.mock.timers.tick(30_000);
  assert.equal(said.at(-1), 'something else', 'but only once');
});
test('whoever has spoken for Golden Dawn, Kasidiaris or the Nazis reads once that it is extremism and for good, and then a line, and the others read it whatever else is there', () => {
  const said = [], used = [], signs = [], list = new Set(['on']);
  const w = Object.assign(Object.create(Wireless.prototype), { on: true, g: { record: { use: (u) => used.push(u) }, hud: { to: { classList: list }, toast: (text) => said.push(text) } }, drop() {}, scold: (...sign) => signs.push(sign) });
  const m = { t: 'quiet', secs: 70 * 365 * 86400, extreme: true, ai: true, who: '1a2b3c4d' };
  w.hear(m), w.hear(m);
  assert.equal(signs.length, 1), assert.equal(said.length, 1);
  assert.doesNotMatch([...signs[0], ...said].join(' '), /Κασιδιάρη/), assert.match(signs[0].join(' '), /ναζί.*Χρυσή Αυγή.*εξτρεμισμός.*ποτέ\..*hello@tarifas\.cab με τον κωδικό 1a2b3c4d\. .*εξτρεμισμό$/), assert.match(said[0], /για πάντα.*εξτρεμισμό/);
  w.cut('extreme'), w.on = false, w.cut('extreme');
  assert.equal(said.length, 2), assert.deepEqual(used, ['air cut']);
  assert.match(said[1], /^Άλλος οδηγός, όχι εσείς, .*για πάντα: .*ναζί.*Χρυσή Αυγή\.$/), assert.doesNotMatch(said[1], /Κασιδιάρη/);
});
test('whoever has said that they are a child reads kind words, and the wireless closes until they say once more that they are an adult', () => {
  const real = globalThis.localStorage, kept = {}, signs = [], tuned = [];
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: { setItem: (k, v) => (kept[k] = JSON.parse(v)) } });
  try {
    const w = Object.assign(Object.create(Wireless.prototype), { g: { record: { use() {} }, hud: { toast: () => assert.fail('one sign is enough') } }, since: 5, agreed: true, refused: false, on: true, drop() {}, scold: (...sign) => signs.push(sign), tune: (on) => tuned.push(on) });
    w.hear({ t: 'quiet', secs: 70 * 365 * 86400, young: true, who: '1a2b3c4d' });
    assert.deepEqual([tuned, w.want, w.agreed, w.refused, Object.values(kept)], [[false], false, false, true, [{ since: 5, on: false, rules: 0 }]]);
    const [[text, head, kind]] = signs;
    assert.match(text, /Δεν κάνατε κάτι κακό.* οριστικά\..*hello@tarifas\.cab με τον κωδικό 1a2b3c4d\.$/), assert.match(head, /18/), assert.ok(kind);
    assert.doesNotMatch(text + head, /παιδί|ανήλικ|Λόγος|προειδοποίηση/);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: real });
  }
});
test('whom an admin protects reads that it is no punishment, for how long, and where to write', () => {
  const signs = [], shut = [], w = Object.assign(Object.create(Wireless.prototype), { g: {}, agreed: true, drop() {}, scold: (...sign) => signs.push(sign), choose: (on) => shut.push(on), tune: (on) => shut.push(on) });
  w.hear({ t: 'quiet', secs: 86400, guard: true, who: '1a2b3c4d' }), w.hear({ t: 'quiet', secs: 70 * 365 * 86400, guard: true, who: '1a2b3c4d' });
  const [[text, head, kind, , judge], [ever]] = signs;
  assert.match(text, /για 24 ώρες\..*ποτέ σε αγνώστους πού μένετε\..*hello@tarifas\.cab με τον κωδικό 1a2b3c4d\.$/), assert.match(ever, /οριστικά\./), assert.match(judge, /^Δεν είναι τιμωρία/);
  assert.doesNotMatch(text + head + judge, /παιδί|ανήλικ|Λόγος|προειδοποίηση|AI/), assert.deepEqual([kind, w.agreed, shut], [true, false, [false, false, false, false]]);
});
test('who has swapped contacts for the first time reads that it is not allowed, and that they may go on speaking', () => {
  const signs = [], w = Object.assign(Object.create(Wireless.prototype), { scold: (...sign) => signs.push(sign) });
  w.swap(3600);
  const [[text, head, kind, use]] = signs;
  assert.match(text, /Instagram.*στο μενού, «Φίλοι»\. Τώρα δεν σας κλείνουμε τον ασύρματο\..*για μία ώρα\.$/), assert.match(head, /στοιχεία/), assert.deepEqual([kind, use], [true, 'air swap']);
});
test('how loud the wireless is stays in the browser, is never nothing, and is heard at once', () => {
  const kept = new Map(), before = globalThis.localStorage, said = [];
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)) } });
  try {
    const w = Object.setPrototypeOf({ on: false, theirs: null, mine: false, speaker: { turned: () => said.push('turned') }, click: () => said.push('click') }, Wireless.prototype), { knob } = w;
    assert.deepEqual([knob.now(), knob.there()], [7, false]);
    w.on = true, assert.ok(knob.there());
    knob.set(3), assert.deepEqual([knob.now(), said.splice(0)], [3, ['turned', 'click']]);
    w.theirs = 21, knob.set(10), assert.deepEqual([knob.now(), said.splice(0)], [10, ['turned']], 'they hear it by whoever speaks');
    w.theirs = null, w.mine = 1, knob.set(9), assert.deepEqual(said.splice(0), ['turned'], 'nothing goes into their own microphone');
    for (const odd of ['0', '11', '-3', 'x', '']) kept.set('tarifas-air-volume', odd), assert.equal(knob.now(), 7, odd);
    assert.equal(knob.least, 1);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: before });
  }
});
test('the channel of a few friends is the fourth here: one goes there and back like to the others, and reads its code', () => {
  const w = cab({ channel: 1 });
  w.band(4, false, false, '482913'), assert.deepEqual([w.took(), w.open, w.company.inside], [['(air room)', 'Κανάλι παρέας. Κωδικός: 482 913'], [1, 4], true]);
  w.go(), assert.deepEqual(w.took(), ['channel 1']);
  w.band(1, true, true, '482913'), w.took(), assert.deepEqual(w.open, [1, 2, 3, 4]);
  w.go(4), assert.deepEqual(w.took(), ['channel room']);
  w.band(4, true, true, '482913'), w.took(), w.company.leave(), w.band(1, true, true), assert.deepEqual([w.took(), w.company.code], [['room', 'Είστε ξανά στο κανάλι 1.'], undefined]);
  w.rooms(true, 'code'), assert.equal(w.company.wrong, 'code'), w.company.enter('123456'), assert.deepEqual([w.took(), w.company.wrong], [['room 123456'], undefined]);
});
