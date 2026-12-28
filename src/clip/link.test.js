// The button that gives a film a link, with a stand-in for the page, for the line and for the phone's own list of apps.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

const part = () => ({ style: { setProperty() {} }, classList: { toggle() {}, add() {} }, firstChild: { textContent: '' }, all: [], replaceChildren(...a) { this.all = a; }, append(...a) { this.all.push(...a); }, querySelector() { return this.all.find((x) => x.onclick); } });
let lines = [], asked = [], shared = [], copies = [], active = true, refuse = null, copying = true;
class Line {
  upload = {};
  constructor() { lines.push(this); }
  open(...how) { this.how = how; }
  setRequestHeader(k, v) { (this.heads ??= {})[k] = v; }
  send(body) { this.body = body; }
  abort() { this.stopped = true; this.onabort(); }
  over(status = 200, response = { until: Date.parse('2027-01-27T12:00Z') }) { Object.assign(this, { status, response }); this.onload(); }
}
Object.assign(globalThis, {
  document: { createElement: part, body: { classList: { add() {} } }, head: { appendChild: (e) => e } }, matchMedia: () => ({ matches: true }), location: new URL('http://localhost/'), XMLHttpRequest: Line, prompt() {},
  fetch: async (at, how) => (asked.push([how.method, at]), Response.json(at === 'play/share' ? { code: 'abc' } : {})),
});
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: { writeText: async (t) => { if (!copying) throw new Error('no'); copies.push(t); } }, get userActivation() { return { isActive: active }; } } });
const { Link } = await import('./link.js'), { DAYS } = await import('./days.js');
beforeEach(() => ((lines = []), (asked = []), (shared = []), (copies = []), (active = copying = true), (refuse = null)));

const soon = () => new Promise((ok) => setTimeout(ok, 5));
function opened({ phone = true, work = { mine: false, link: null, file: new Blob(['film']), made: { still: Promise.resolve(new Blob(['still'])) } } } = {}) {
  const notes = [], mine = { checked: work.mine }, button = part(), about = part(), card = { hand: async (what) => { shared.push(what); if (refuse) throw Object.assign(new DOMException('', refuse)); } };
  const link = Object.assign(new Link({ work, note: (...n) => notes.push(n), phone, slip: { ride: 'r', line: '' }, mine }), { card });
  link.sit(button, about);
  return { link, work, mine, button, about, card, notes, says: () => about.all.map((x) => x.textContent ?? x).join('') };
}
/** Pressed, and the film is on its way. */
async function going(v) { const over = v.link.press(); await soon(); return { over, line: lines.at(-1) }; }

test('nothing leaves the device before the button is pressed, and it says beforehand what will happen', async () => {
  const v = opened();
  await soon();
  assert.deepEqual([asked, lines], [[], []]);
  assert.equal(v.says(), `Ανεβαίνει στον διακομιστή μας και το βλέπει όποιος έχει τον σύνδεσμο, το πολύ ${DAYS} μέρες.`);
  v.mine.checked = true, v.link.tell();
  assert.match(v.says(), /^Ανεβαίνει με τη φωνή σας/);
});
test('the film goes up behind its picture, the button says how far it is, and a second press sends nothing again', async () => {
  const v = opened(), { over, line } = await going(v);
  assert.deepEqual([asked, line.how, line.heads['x-still'], await line.body.text()], [[['POST', 'play/share']], ['PUT', '/r/abc/film.mp4'], 5, 'stillfilm']);
  line.upload.onprogress({ loaded: 1, total: 2 });
  assert.deepEqual([v.button.firstChild.textContent, v.button.disabled, v.mine.disabled, v.card.busy], ['Ανεβαίνει, 49%', true, true, true]);
  line.over();
  await over;
  assert.deepEqual([shared.map((s) => s.url), v.button.disabled, v.card.busy, v.button.firstChild.textContent], [['http://localhost/r/abc'], false, false, 'Στείλτε σύνδεσμο']);
  assert.match(v.says(), /^Το βλέπει όποιος έχει τον σύνδεσμο, το πολύ ως 27 Ιανουαρίου\. Πάρτε το πίσω$/);
  await v.link.press();
  assert.deepEqual([lines.length, shared.length], [1, 2]);
  const again = opened({ work: v.work }); // the page was closed and opened again
  assert.match(again.says(), /Πάρτε το πίσω/);
  await again.link.press();
  assert.equal(lines.length, 1);
});
test('when it took longer than a tap counts, the button is ready and wants one more', async () => {
  for (const late of ['asked', 'refused']) {
    const v = opened(), { over, line } = await going(v);
    if (late === 'asked') active = false;
    else refuse = 'NotAllowedError';
    line.over();
    assert.equal(await over, undefined);
    assert.equal(v.button.firstChild.textContent, 'Έτοιμος. Στείλτε τον');
    (active = true), (refuse = null);
    const before = shared.length;
    await v.link.press();
    assert.deepEqual([shared.length - before, v.button.firstChild.textContent, copies], [1, 'Στείλτε σύνδεσμο', []]);
  }
  assert.equal(lines.length, 2);
});
test('on a computer the address is copied, and if the browser refuses after the wait, with the next press', async () => {
  const v = opened({ phone: false }), { over, line } = await going(v);
  copying = false, line.over();
  assert.equal(await over, undefined);
  assert.equal(v.button.firstChild.textContent, 'Έτοιμος. Αντιγράψτε τον');
  copying = true;
  assert.deepEqual([await v.link.press(), copies, lines.length], ['Αντιγράφηκε', ['http://localhost/r/abc'], 1]);
});
test('another choice about their own voice takes the place of the film under the same link, once they press', async () => {
  const v = opened(), first = await going(v);
  first.line.over(), await first.over;
  (v.mine.checked = v.work.mine = true), (v.work.file = new Blob(['loud'])), v.link.tell();
  assert.match(v.says(), /^Στον σύνδεσμο είναι ακόμη το βίντεο χωρίς τη φωνή σας\./);
  assert.equal(lines.length, 1);
  const next = await going(v);
  assert.deepEqual([next.line.how[1], await next.line.body.text(), asked.length], ['/r/abc/film.mp4', 'stillloud', 1]);
  next.line.over(), await next.over;
  assert.deepEqual([v.work.link.mine, v.work.link.code], [true, 'abc']);
});
test('closing the page stops it, unless all of it is there already', async () => {
  const v = opened(), { over, line } = await going(v);
  v.link.close(), await over;
  assert.deepEqual([line.stopped, v.work.link, shared, v.notes.at(-1)[1].why], [true, null, [], 'shut']);
  const w = opened(), late = await going(w);
  late.line.upload.onload(), w.link.close(), late.line.over(), await late.over;
  assert.deepEqual([late.line.stopped, w.work.link.code, shared], [undefined, 'abc', []], 'they find it there when they come back');
});
test('when it fails the page says so, and the next press tries again', async () => {
  for (const [status, says] of [[429, /για σήμερα/], [410, /το κατεβάσαμε/], [500, /Πατήστε ξανά/]]) {
    const v = opened(), { over, line } = await going(v);
    line.over(status, null), await over;
    assert.match(v.says(), says);
    assert.deepEqual([v.button.disabled, v.button.firstChild.textContent, v.work.link, shared], [false, 'Στείλτε σύνδεσμο', null, []]);
    await going(v);
    assert.equal(lines.length, 2);
    lines = [];
  }
});
test('their film comes back when they want it, and can be put there again', async () => {
  const v = opened(), { over, line } = await going(v);
  line.over(), await over;
  await v.about.querySelector('button').onclick();
  assert.deepEqual([asked.at(-1), v.work.link], [['DELETE', '/r/abc/film.mp4'], null]);
  assert.match(v.says(), /δεν είναι πια στον σύνδεσμο/);
  await going(v);
  assert.equal(lines.length, 2);
});
