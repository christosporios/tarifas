import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EXARCHIA, KOLONAKI, PLAKA, FRONTS, OLD, SHEETS, dressed, paint, quarter } from './quarters.js';
import { quarterPictures } from './quarter-pictures.js';
import { bayOf, trade } from './signs.js';

const glsl = fs.readFileSync(new URL('./materials.js', import.meta.url), 'utf8');

test('one is in Εξάρχεια, Κολωνάκι or Πλάκα where an Athenian would say so, and nowhere else', () => {
  for (const [name, x, z, q] of [
    ['Πλατεία Εξαρχείων', 0, -1130, EXARCHIA], ['Καλλιδρομίου', 330, -1184, EXARCHIA], ['Πλατεία Κολωνακίου', 560, -230, KOLONAKI], ['Σκουφά', 349, -449, KOLONAKI], ['Αδριανού', -551, 110, PLAKA], ['Κυδαθηναίων', -290, 330, PLAKA],
    ['Σύνταγμα', 0, 0, 0], ['Ζάππειο', 100, 600, 0], ['Ηρώδου Αττικού', 560, 330, 0], ['Παγκράτι', 1500, 1300, 0], ['Πατησίων', -420, -1500, 0],
  ]) assert.equal(quarter(x, z), q, name);
});

test('there too the boards hang over the shops that the wall shader draws', () => {
  const mod = (a, b) => a - b * Math.floor(a / b);
  // the shader takes its numbers from the same lists; here is what it does with them
  assert.match(glsl, /part == \$\{k \+ 1\} \? vec4\(\$\{f\}\)/);
  assert.match(glsl, /cell < F\.x \? 7 : cell < F\.y \? 15 : cell < F\.z \? 8 : cell < F\.w \? 14 : 21;/);
  const k100 = glsl.match(/float k = (mod\(c\.x \* 29\..*100\.\)) \/ 100\.;/)[1].replaceAll('c.x', 'k'), cell = new Function('k', 'seed', 'mod', `return ${k100}/100`);
  const seen = new Set();
  for (let seed = 0; seed < 256; seed++) for (let k = 0; k < 9; k++) {
    const c = cell(k, seed, mod), bld = mod(seed * 37 + 0.5, 100) / 100;
    for (const q of [EXARCHIA, KOLONAKI, PLAKA]) {
      const F = FRONTS[q], want = bld >= 0.76 ? '' : c < F[0] ? 'w' : c < F[1] ? 't' : c < F[3] ? 's' : 'b';
      assert.equal(bayOf({ seed, style: 0, levels: 5, q }, { n: 9, door: 0 }, k, true), want);
    }
    // and in the old houses of Πλάκα, those that somebody looks after
    const got = bayOf({ seed, style: 1, levels: 2, q: PLAKA, known: true, name: 'x', rings: [[[0, 0], [12, 0], [12, 9], [0, 9]]] }, { n: 9, door: 0 }, k, true);
    if (k !== 4 && got) assert.ok(mod(seed * 13 + 0.5, 10) < OLD.houses && c < OLD.window && got === (c < OLD.timber ? 't' : 'w')), seen.add(got);
  }
  assert.deepEqual([...seen].sort(), ['t', 'w']);
});

test('every line on the walls can be written: no letter is missing', () => {
  let drawn = 0;
  const g = new Proxy({}, { get: (t, k) => t[k] ?? (() => { if (k === 'stroke' || k === 'fill') drawn++; }), set: (t, k, v) => ((t[k] = v), true) });
  let n = 1;
  const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (const draw of quarterPictures(r)) draw(g);
  assert.ok(drawn > 500);
  for (const [one, two] of SHEETS) assert.ok(one.length < 24 && two.length < 24);
});

test('people there are dressed for the place, everybody else as before', () => {
  const who = () => ({ top: { set(c) { this.c = c; } }, legs: { set(c) { this.c = c; } }, kind: [0, 0, 0, 0] });
  const plain = who();
  assert.equal(dressed(plain, 0).top.c, undefined);
  for (const q of [EXARCHIA, KOLONAKI, PLAKA]) for (let s = 0; s < 60; s++) {
    let k = s;
    const one = dressed(who(), q, () => (k = (k * 37 + 11) % 101) / 101);
    assert.ok([0, 1, 2].includes(one.kind[2]) && [0, 1, 2].includes(one.kind[3]));
  }
});

test('walls have the colours of their part of town, and shops its trades', () => {
  assert.equal(paint({ q: 0, style: 0, seed: 5 }), undefined);
  assert.ok(paint({ q: PLAKA, style: 1, seed: 5 }) > 0);
  for (const q of [EXARCHIA, KOLONAKI, PLAKA]) for (const on of 'wtsb') for (let s = 0; s < 100; s++) {
    const r = (k) => ((s * 37 + k * 61) % 101) / 101, a = trade(on, r, [], q), b = trade(on, r, [a.t], q);
    assert.ok(a.word && a.col);
    assert.notEqual(a.t, b.t);
  }
});
