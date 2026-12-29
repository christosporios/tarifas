import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.assign(globalThis, { location: new URL('http://localhost/'), localStorage: { getItem: () => null, setItem() {} } });
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '', vendor: '' } });
const { Desk, Far } = await import('./desk.js'), { isFine } = await import('./adpcm.js');

const soon = () => new Promise((ok) => setImmediate(ok)), PCM = new Int16Array(1600);
/** An admin who listens, with a microphone. said: what goes to the city, a piece of sound as «~», and of the finer copy as «≈». */
function desk({ voice = async () => 'signed', up = true, node = {} } = {}) {
  const said = [], d = Object.create(Desk.prototype);
  Object.assign(d, { on: true, up, theirs: null, voice, held: false, asking: false, mine: false, ears: 0, note: '', far: [], A: { state: 'running' }, kept: [], show() {}, speaker: { cut: () => said.push('cut'), fresh() {}, hiss() {} } });
  d.mic = { node, air: null, open() {}, drop() {}, flush: async () => {}, allow: async () => void (d.mic.node = {}) };
  d.line = { waiting: 0, say: (m) => said.push(m.t), send: (p) => said.push(isFine(p) ? '≈' : '~'), stop() {} };
  return { d, said, speak: (n = 1) => { for (let i = 0; i < n; i++) d.mic.air?.({ pcm: PCM }); } };
}

test('what is said while the city is asked goes out first, and nothing after the button is let go', async () => {
  const { d, said, speak } = desk();
  void d.press(), speak(3);
  await soon();
  assert.deepEqual(said, ['talk']);
  d.hear({ t: 'air', licence: 'Κέντρο' }), d.hear({ t: 'mine', ears: 12 }), speak();
  assert.deepEqual([said.splice(0), d.ears, d.theirs], [['talk', 'cut', '~', '~', '~', '~'], 12, null]);
  await d.release(), speak(2);
  d.hear({ t: 'air', licence: null });
  assert.deepEqual([said, d.mine, d.note], [['over'], false, '']);
});
test('an admin reads for a while that somebody was taken off it, as the drivers do', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { d } = desk();
  d.line.n = 1;
  d.hear({ t: 'set', licences: 3, radio: 1, cuts: { n: 1, secs: 3600, kind: 'attack' } });
  assert.equal(d.lost, 'Ένας οδηγός έχασε τον ασύρματο για 1 ώρα, για βρισιές ή απειλές.');
  t.mock.timers.tick(10_000), d.hear({ t: 'set', licences: 3, radio: 1 });
  assert.ok(d.lost, 'the next word of the city does not take it away');
  t.mock.timers.tick(10_000);
  assert.equal(d.lost, '');
});
test('where it is written down a finer copy goes along, for as long as the line can take both', async () => {
  const { d, said, speak } = desk();
  void d.press(), speak(2), await soon();
  d.hear({ t: 'mine', ears: 1, fine: true }), speak();
  assert.deepEqual(said.splice(0), ['talk', 'cut', '~', '≈', '~', '≈', '~', '≈']);
  d.line.waiting = 20_000, speak(), (d.line.waiting = 0), speak();
  assert.deepEqual(said, ['~', '~']); // half of it is of no use to anybody
});
test('pressed before the line is there it waits for it, and let go before that it says nothing', async () => {
  const { d, said, speak } = desk({ up: false });
  void d.press(), speak(50);
  await soon();
  assert.deepEqual([said, d.kept.length], [[], 30]);
  d.hear({ t: 'up' }), await soon();
  assert.deepEqual(said.splice(0), ['talk']);
  d.drop(), (d.up = false);
  void d.press(), speak(), void d.release();
  d.hear({ t: 'up' }), await soon();
  assert.deepEqual([said, d.asking], [[], false]);
});
test('a short press still ends, although the city has answered after it', async () => {
  const { d, said, speak } = desk();
  void d.press(), speak(), void d.release();
  await soon();
  d.hear({ t: 'mine', ears: 0 });
  await new Promise((ok) => setTimeout(ok, 200));
  assert.deepEqual([said, d.mine], [['talk', 'cut', '~', 'over'], false]);
});
test('whoever cannot speak reads why', async () => {
  const why = async (o, then = () => {}) => { const { d, said } = desk(o); void d.press(), await soon(), then(d); return [d.note, d.asking || !!d.mine, said.includes('over')]; };
  assert.match((await why({ voice: async () => null }))[0], /Φορτώστε ξανά/); // not signed in any more
  assert.match((await why({ voice: async () => { throw new Error('offline'); } }))[0], /Φορτώστε ξανά/);
  assert.deepEqual(await why({}, (d) => d.hear({ t: 'busy' })), ['Μιλάει ήδη άλλος από το κέντρο', false, false]);
  assert.match((await why({}, (d) => (d.hear({ t: 'mine', ears: 1 }), d.hear({ t: 'down' }))))[0], /κόπηκε/);
  assert.match((await why({}, (d) => (d.hear({ t: 'mine', ears: 1 }), (d.mine -= 60_000), d.hear({ t: 'air', licence: null }))))[0], /ένα λεπτό/);
  const { d } = desk({ node: null });
  void d.press(), (d.held = false), await soon();
  assert.match(d.note, /^Έτοιμο/); // the browser has asked, and that took the finger off the button
});
test('a page that is loaded anew goes on listening, if the one before did and a moment ago', () => {
  const kept = {};
  globalThis.sessionStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = String(v)) };
  const next = () => { const { d } = desk({ up: false }); d.on = false, (d.turn = (to) => (d.on = to)), d.back(); return d.on; };
  const { d } = desk();
  assert.equal(next(), false); // the first of all
  d.leave();
  assert.equal(next(), true);
  for (const k in kept) kept[k] = String(kept[k] - 120_000); // a tab that comes back the next day
  assert.equal(next(), false);
  d.leave(), (d.on = false), d.leave();
  assert.equal(next(), false); // it had been switched off
});
test('it is said on the channel that is on, and on all of them only once each time that is asked for', async () => {
  const { d } = desk(), to = [];
  d.line.n = 3, (d.line.say = (m) => m.t === 'talk' && to.push(m.n));
  const say = async () => { void d.press(), await soon(), d.hear({ t: 'mine', ears: 1 }), await d.release(); };
  await say(), d.every(true), await say(), await say();
  assert.deepEqual([to, d.all], [[3, 0, 3], false]);
  d.every(true), void d.press(), await soon(), d.every(false), assert.equal(d.all, true, 'not in the middle of it');
  d.hear({ t: 'busy' }), assert.equal(d.all, true, 'nobody has heard it yet');
});
test('if the channel closes while they speak on it they are not heard on the first', async () => {
  const { d } = desk();
  d.line.n = 2, void d.press(), await soon(), d.hear({ t: 'mine', ears: 1 });
  d.hear({ t: 'set', radio: 1 });
  assert.deepEqual([d.mine, d.note, d.line.n], [false, 'Το 2 είναι κλειστό τώρα. Ακούτε το 1', 1]);
});
test('where the browser wants a press first, any will do', () => {
  const { d } = desk();
  let asked = 0;
  d.A = { state: 'suspended', resume: async () => void (asked++, (d.A.state = 'running')) };
  assert.equal(d.silent, true);
  d.wake(), d.wake();
  assert.deepEqual([asked, d.silent], [1, false]);
  (d.A.state = 'closed'), (d.on = false), d.wake();
  assert.equal(asked, 1);
});
test('a city that does not answer leaves no dead button behind', async (c) => {
  c.mock.timers.enable({ apis: ['setTimeout'] });
  const { d, said } = desk();
  void d.press(), void d.release();
  await soon();
  c.mock.timers.tick(4000);
  assert.deepEqual([d.asking, said.splice(0)], [false, ['talk']]);
  assert.match(d.note, /Πατήστε ξανά/);
  void d.press(), await soon();
  d.hear({ t: 'mine', ears: 3 });
  c.mock.timers.tick(4000);
  assert.deepEqual([!!d.mine, d.note, said], [true, '', ['talk', 'cut']]);
});
test('a new city that takes over in the middle of it is asked again, and nothing is lost', async () => {
  const { d, said, speak } = desk();
  void d.press(), await soon(), d.hear({ t: 'mine', ears: 3 });
  said.length = 0;
  d.hear({ t: 'up' }), speak(2), await soon();
  assert.deepEqual([said.splice(0), d.mine], [['talk'], false]);
  d.hear({ t: 'mine', ears: 3 });
  assert.deepEqual([said, !!d.mine], [['cut', '~', '~'], true]);
});
test('it says so while the microphone opens, and switched off meanwhile it stays off', async () => {
  let open;
  const { d } = desk({ node: null });
  d.mic.allow = () => new Promise((ok) => (open = () => ((d.mic.node = {}), ok())));
  void d.press();
  assert.deepEqual([d.opening, d.asking], [true, false]);
  open(), await soon();
  assert.deepEqual([d.opening, d.asking], [false, true]);
  d.drop(), (d.mic.node = null);
  void d.press(), (d.on = false), open(), await soon();
  assert.equal(d.asking, false);
});
test('a channel is chosen by its number, also while the wireless is off, and a closed one says so', () => {
  const said = [], { d } = desk(), SHUT = 'Το 2 είναι κλειστό τώρα. Ακούτε το 1', now = () => [d.channel, d.line.n, d.note];
  Object.assign(d, { on: false, up: false, channel: 0, turn: (on) => (d.on = on) }), Object.assign(d.line, { n: 1, say: (m) => said.push(m) });
  d.to(2), assert.deepEqual([d.on, said, d.line.n], [true, [], 2], 'it is what the line asks for when it is through');
  d.hear({ t: 'set', radio: 1, channel: 2 }), (d.up = true), assert.deepEqual(now(), [2, 2, '']);
  d.to(2), assert.deepEqual(said, [], 'it is there already');
  d.to(1), assert.deepEqual(said.splice(0), [{ t: 'channel', n: 1 }]);
  d.hear({ t: 'set', radio: 1, channel: 1 }), d.to(2), d.hear({ t: 'set', radio: 1, channel: 2 }), assert.deepEqual(now(), [2, 2, '']);
  d.hear({ t: 'set', radio: 1 }), assert.deepEqual(now(), [0, 1, SHUT], 'it has closed while we were on it');
  d.say(''), said.splice(0), d.to(1), assert.deepEqual([...now(), said], [0, 1, '', []]);
  d.to(2), assert.deepEqual([...now(), said], [0, 1, SHUT, []]);
  d.hear({ t: 'set', radio: 1, third: 1 }), d.to(2), assert.deepEqual([...now(), said], [1, 1, SHUT, []], 'only the third is there');
  d.to(3), assert.deepEqual(said.splice(0), [{ t: 'channel', n: 3 }]);
  d.hear({ t: 'set', radio: 1, third: 3 }), assert.deepEqual(now(), [3, 3, SHUT]);
  d.hear({ t: 'set', radio: 1 }), assert.deepEqual(now(), [0, 1, 'Το 3 είναι κλειστό. Ακούτε το 1']);
});
test('the page that comes next goes on with the same channel', () => {
  const kept = {}, { d } = desk(), next = desk().d;
  globalThis.sessionStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = String(v)) };
  Object.assign(next, { on: false, up: false, turn: (on) => (next.on = on) });
  d.line.n = 2, d.leave(), next.back(), assert.deepEqual([next.on, next.line.n], [true, 2]);
  for (const k in kept) kept[k] = kept[k].split(' ')[0]; // as a page from before there were two has left it
  Object.assign(next, { on: false }), next.back(), assert.deepEqual([next.on, next.line.n], [true, 1]);
});
/** Another city beside the desk's: what goes to it, as above. */
function far(d, voice = async () => 'signed') {
  const said = [], f = Object.create(Far.prototype);
  d.line.n ??= 1;
  Object.assign(f, { name: 'Θεσσαλονίκη', voice, changed() {}, wants: false, mine: false, ears: 0, deaf: '', kept: [], line: { n: 1, up: false, waiting: 0, say: (m) => said.push(m.t === 'talk' || m.t === 'channel' ? `${m.t} ${m.n}` : m.t), send: (p) => said.push(isFine(p) ? '≈' : '~'), join: () => (f.line.up = true), stop: () => (f.line.up = false) } });
  d.far.push(f);
  return { f, said };
}
test('another city hears it only when that is asked for, for one time, and from the first word', async () => {
  const { d, speak } = desk(), { f, said } = far(d);
  const say = async () => { void d.press(), speak(2), await soon(), d.hear({ t: 'mine', ears: 5 }), await soon(), speak(), f.hear({ t: 'mine', ears: 3 }), speak(), await d.release(); return said.splice(0); };
  assert.deepEqual([await say(), f.line.up], [['over'], false], 'nothing, not even if it says yes');
  d.widen(true), assert.equal(f.line.up, true, 'the line is there before the button is pressed');
  d.line.n = 3;
  assert.deepEqual(await say(), ['channel 3', 'talk 3', '~', '~', '~', '~', 'over']);
  assert.deepEqual([d.wide, f.line.up, await say()], [false, false, ['over']]);
  d.widen(true), d.every(true);
  assert.deepEqual((await say())[0], 'talk 0');
  assert.deepEqual([d.wide, d.all], [false, false]);
});
test('a short word reaches the other city although it answers late, and if it never does that is said', async () => {
  for (const answers of [true, false]) {
    const { d } = desk(), { f, said } = far(d);
    d.widen(true), void d.press(), d.mic.air({ pcm: PCM }), await soon(), d.hear({ t: 'mine', ears: 5 }), await soon();
    const done = d.release();
    await new Promise((ok) => setTimeout(ok, 300));
    if (answers) f.hear({ t: 'mine', ears: 3 });
    await done;
    assert.deepEqual([said, d.note, !!d.mine], [answers ? ['talk 1', '~', 'over'] : ['talk 1', 'over'], answers ? '' : 'Θεσσαλονίκη: δεν απαντά', false]);
  }
});
test('if the city of the desk says no, no other one hears it', async () => {
  const { d } = desk(), { f, said } = far(d);
  d.widen(true), void d.press(), await soon(), d.hear({ t: 'busy' }), await soon();
  assert.deepEqual([said, f.wants, d.wide, d.note], [[], false, true, 'Μιλάει ήδη άλλος από το κέντρο']);
});
test('a city that does not take it is named, and the others go on', async () => {
  for (const [m, why] of [[{ t: 'busy' }, 'μιλάει άλλος από το κέντρο'], [{ t: 'out' }, 'δεν απαντά']]) {
    const { d, said } = desk(), { f, said: there } = far(d);
    const speak = () => d.mic.air({ pcm: PCM });
    d.widen(true), void d.press(), await soon(), d.hear({ t: 'mine', ears: 5 }), await soon();
    f.hear(m), speak();
    assert.deepEqual([!!d.mine, said.at(-1), there.includes('~'), f.deaf], [true, '~', false, why]);
    await d.release();
    assert.deepEqual([d.note, f.deaf], [`Θεσσαλονίκη: ${why}`, ''], 'it still says so once they have let go, and the next time it is asked again');
  }
});
test('a new version of the other city is asked again in the middle of it', async () => {
  const { d } = desk(), { f, said } = far(d);
  d.widen(true), void d.press(), await soon(), d.hear({ t: 'mine', ears: 5 }), await soon(), f.hear({ t: 'mine', ears: 3 });
  said.length = 0, f.hear({ t: 'up' }), d.mic.air({ pcm: PCM }), await soon();
  assert.deepEqual(said.splice(0), ['talk 1']);
  f.hear({ t: 'air', licence: null }), f.hear({ t: 'mine', ears: 3 });
  assert.deepEqual([said.splice(0), f.mine], [['~'], true]);
  d.A.close = () => {}, d.turn(false), assert.deepEqual([f.mine, f.line.up, said], [false, false, ['over']]);
});
