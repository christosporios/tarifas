import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Held } from './held.js';

const event = (type, more) => Object.assign(new Event(type, { bubbles: true, cancelable: true }), more);
function street() {
  const on = new EventTarget(), page = new EventTarget(), held = new Held(on, page);
  const press = (code) => held.hear({ code });
  return { on, page, held, press };
}

test('a key is down until it is let go', () => {
  const { on, held, press } = street();
  press('KeyA'), press('KeyW');
  on.dispatchEvent(event('keyup', { code: 'KeyA', key: 'a' }));
  assert.deepEqual([...held], ['KeyW']);
});
test('nobody drives on by themselves after the page was not told that a key was let go', () => {
  for (const [what, more] of [['blur'], ['contextmenu'], ['keyup', { code: 'MetaLeft', key: 'Meta' }]]) {
    const { on, held, press } = street();
    press('KeyA'), on.dispatchEvent(event(what, more));
    assert.equal(held.size, 0, what);
    press('KeyA'); // and if it is still down it says so again
    assert.ok(held.has('KeyA'), what);
  }
  const { page, held, press } = street();
  press('KeyA'), (page.hidden = false), page.dispatchEvent(event('visibilitychange'));
  assert.ok(held.has('KeyA'));
  (page.hidden = true), page.dispatchEvent(event('visibilitychange'));
  assert.equal(held.size, 0);
});
test('a button that goes away while somebody holds a key does not let go of it', () => {
  const heard = [], held = new Held({ addEventListener: (what, then, early) => heard.push({ what, then, early }) }, new EventTarget());
  held.hear({ code: 'KeyW' });
  // an event of a button comes by the window only for those who asked to hear of it early
  for (const { what, then, early } of heard) if (what === 'blur' && early) then({ target: {} });
  for (const { what, then } of heard) if (what === 'blur') then({ target: {} });
  assert.ok(held.has('KeyW'));
});
