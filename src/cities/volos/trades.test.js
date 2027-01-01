// What the shops of Volos sell: every window has goods for what is written over it, in every look that a quarter can have.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'volos';
const [{ trade }, { LOCAL, TRADES }, { GROUND }] = await Promise.all(['../../world/signs.js', './trades.js', '#here'].map((f) => import(f)));

test('every window has its goods, and the trades of the city are among those that come up', () => {
  assert.equal(GROUND ? GROUND.trades : TRADES, TRADES);
  const met = new Set();
  for (const part of [0, ...Object.keys(LOCAL).map(Number)]) for (const on of 'wtsb') for (let s = 0; s < 400; s++) {
    const t = trade(on, (k) => ((s * 37 + k * 61) % 401) / 401, [], part);
    met.add(t.word);
    assert.ok(!'wt'.includes(on) || t.room > 0, `${t.word} · ${t.sub} in ${part}`);
  }
  for (const list of [TRADES, ...Object.values(LOCAL)]) for (const [words] of list) assert.ok(words.split('|').some((w) => met.has(w)), words);
});
