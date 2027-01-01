import assert from 'node:assert/strict';
import { test } from 'node:test';

const asked = [];
let answer;
globalThis.fetch = async (url, { body }) => (asked.push([url, JSON.parse(body)]), answer());
const part = () => ({ textContent: '', value: '', on: {}, focus() {}, select() { this.selected = true; }, addEventListener(t, f) { this.on[t] = f; } });
globalThis.document = { createElement: () => {
  const field = part(), b = part(), says = part(), form = Object.assign(part(), { querySelector: (s) => ({ input: field, button: b, p: says })[s] });
  return { querySelector: () => form, form, field, b, says };
} };
const { another, went } = await import('./another.js');
const press = async (e, to) => ((e.field.value = to), e.form.onsubmit({ preventDefault() {} }));

test('it says what became of the letter, and keeps an address that was wrong', async () => {
  const e = another();
  for (const [is, says, left] of [['bad', /δεν μοιάζει/, 'a@b'], ['enough', /μεσάνυχτα/, 'a@b'], ['sent', /^Στάλθηκε\./, '']]) {
    answer = () => Response.json({ is });
    await press(e, 'a@b');
    assert.match(e.says.textContent, says);
    assert.deepEqual([e.field.value, e.b.disabled], [left, false]);
  }
  assert.deepEqual(asked[0], ['pay/mail', { to: 'a@b' }]);
  for (const bad of [() => Promise.reject(new Error('offline')), () => new Response('<html>', { status: 502 }), () => Response.json({ error: 'failed' }, { status: 502 })]) {
    answer = bad;
    await press(e, 'a@b');
    assert.match(e.says.textContent, /^Δεν στάλθηκε/);
  }
});
test('what is typed does not drive the cab, but Escape still closes the page', () => {
  const e = another();
  let kept = 0;
  for (const key of ['w', 'Escape']) e.form.on.keydown({ key, stopPropagation: () => kept++ });
  assert.equal(kept, 1);
});
test('after paying they see where the code went, and one press sends it to the address they meant', async () => {
  const was = globalThis.document, soon = () => new Promise((ok) => setTimeout(ok, 5));
  const page = () => { const has = {}; return { innerHTML: '', querySelector(s) { return !this.innerHTML.includes(s === '[role=status]' ? 'role="status"' : `class="${s.slice(1)}"`) ? null : (has[s] ??= part()); } }; };
  globalThis.document = { createElement: page };
  const at = async (to) => ((answer = () => Response.json({ to })), await 0, went('cs_1'));
  const e = await at('driver@gmail.con');
  await soon();
  assert.deepEqual(asked.at(-1), ['pay/went', { id: 'cs_1' }]);
  const [to, right, eye, yes, says] = ['.where', '.right', '.eye', '.yes', '[role=status]'].map((s) => e.querySelector(s));
  assert.deepEqual([to.textContent, right.textContent], ['•••@gmail.con', '•••@gmail.com']); // others may be watching
  eye.onclick();
  assert.deepEqual([to.textContent, right.textContent], ['driver@gmail.con', 'driver@gmail.com']);
  answer = () => Response.json({ is: 'failed' });
  await yes.onclick();
  assert.deepEqual([says.textContent.slice(0, 13), yes.disabled], ['Δεν στάλθηκε.', false]);
  answer = () => Response.json({ is: 'sent' });
  await yes.onclick();
  assert.deepEqual([asked.at(-1), yes.hidden], [['pay/mail', { to: 'driver@gmail.com' }], true]);
  const good = await at('driver@gmail.com'), none = await at(null);
  await soon();
  assert.deepEqual([good.querySelector('.where').textContent, good.querySelector('.yes'), none.innerHTML], ['•••@gmail.com', null, '']);
  globalThis.document = was;
});
