// A crash in the middle of a ride: what is heard of the passenger, and when nothing is.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const box = new Map();
globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
const { Fares } = await import('./fares.js'), { RAMMED } = await import('./cries.js'), { LAST } = await import('./bumps.js');

/** A cab with a passenger, and `crash`, which lets it run into something and waits for what they say. */
function cab(p = {}) {
  const said = [], films = [], R = { t: 0, hits: 0, p: { voice: 'stavros', ...p }, dest: {} };
  const f = Object.assign(Object.create(Fares.prototype), {
    t: 100, ride: R, toldAt: -99, talk: { busy: false }, hold() {}, tape: { moment: (_, m) => films.push(m.line) }, cut: (el) => (said.push(el), 1), say: (el) => (said.push(el), 1),
    g: { car: { hits: [] }, hud: { toast() {} }, record: { note() {} }, sound: { recorded: () => true } },
  });
  const step = (hits) => { f.g.car.hits = hits; f.bump(R, 0.05); R.t += 0.05; };
  const crash = (h) => { const n = said.length; for (step([h]); R.t % 30 < 29.9; ) step([]); R.t += 0.2; return said.slice(n); };
  return { R, f, said, films, crash };
}
const wall = (own) => ({ own, force: own, kind: 'wall' });
/** With a dice that always shows this. */
const thrown = (n, run) => { const { random } = Math; Math.random = () => n; try { return run(); } finally { Math.random = random; } };

test('they cry out, or only hold on, and the crash is in the film either way', () => {
  const { crash, films } = cab();
  assert.equal(thrown(0.5, () => crash(wall(9))).length, 1);
  assert.equal(thrown(0.01, () => crash(wall(9))).length, 0);
  assert.ok(films.length === 2 && films[0].text && !films[1]);
});
test('the last warning is never left out', () => {
  const { crash, said } = cab();
  thrown(0.01, () => { for (let k = 0; k < 4 && !said.length; k++) crash(wall(14)); });
  assert.ok(LAST.some(([el]) => el === said[0]), said[0]);
});
test('the next passenger does not begin with what the one before has said', () => {
  const first = thrown(0.5, () => cab().crash(wall(9)))[0], next = thrown(0.5, () => cab().crash(wall(9)))[0];
  assert.ok(first && next && first !== next);
  assert.ok(JSON.parse(box.get('tarifas-cries')).includes(next));
});
test('another driver who runs into the cab gets a word, once in a while, and it costs nothing', () => {
  const { R, crash } = cab(), rams = { own: 0, force: 6, kind: 'car', shoved: true };
  const [says] = thrown(0.5, () => crash(rams));
  assert.ok(RAMMED.some(([el]) => el === says), says);
  assert.ok(!R.hits && !R.hurt);
  assert.equal(thrown(0.5, () => crash({ ...rams, force: 1 })).length, 0, 'not for a nudge');
});
