import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EXARCHIA, KASTELLA, KOLONAKI, KOUKAKI, MIKROLIMANO, PASALIMANI, PLAKA, PORT, RIVIERA, SMYRNI, FRONTS, OLD, SHEETS, dressed, paint, plant, quarter } from './quarters.js';
import { quarterPictures } from './quarter-pictures.js';
import { bayOf, trade } from './signs.js';

const ALL = [EXARCHIA, KOLONAKI, PLAKA, PORT, PASALIMANI, MIKROLIMANO, KASTELLA, SMYRNI, RIVIERA, KOUKAKI];
const glsl = fs.readFileSync(new URL('./materials.js', import.meta.url), 'utf8');

test('one is in Εξάρχεια, Πλάκα or Μικρολίμανο where somebody from there would say so, and nowhere else', () => {
  for (const [name, x, z, q] of [
    ['Πλατεία Εξαρχείων', 0, -1130, EXARCHIA], ['Καλλιδρομίου', 330, -1184, EXARCHIA], ['Πλατεία Κολωνακίου', 560, -230, KOLONAKI], ['Σκουφά', 349, -449, KOLONAKI], ['Αδριανού', -551, 110, PLAKA], ['Κυδαθηναίων', -290, 330, PLAKA],
    ['Σύνταγμα', 0, 0, 0], ['Ζάππειο', 100, 600, 0], ['Ηρώδου Αττικού', 560, 330, 0], ['Παγκράτι', 1500, 1300, 0], ['Πατησίων', -420, -1500, 0],
    ['Ακτή Μιαούλη', -8000, 3500, PORT], ['Πασαλιμάνι', -7560, 4300, PASALIMANI], ['Μικρολίμανο', -6620, 4170, MIKROLIMANO], ['Προφήτης Ηλίας', -6950, 3950, KASTELLA], ['Πλατεία Νέας Σμύρνης', -1600, 3400, SMYRNI], ['Γλυφάδα, Μεταξά', 1450, 12850, RIVIERA],
    ['Βεΐκου', -866, 1101, KOUKAKI], ['Δράκου', -894, 998, KOUKAKI], ['Γεωργάκη Ολυμπίου', -1066, 1472, KOUKAKI], ['Συγγρού', -669, 1182, 0], ['Λόφος Φιλοπάππου', -1150, 850, 0], ['Μουσείο Ακρόπολης', -480, 730, 0],
    ['Φάληρο, ο σταθμός', -5900, 3500, 0], ['Αργυρούπολη', 2900, 8300, 0],
  ]) assert.equal(quarter(x, z), q, name);
});

test('there too the boards hang over the shops that the wall shader draws', () => {
  const mod = (a, b) => a - b * Math.floor(a / b);
  // the shader takes its numbers from the same lists; here is what it does with them
  assert.match(glsl, /FRONTS\.map\(\(f, k\) => \(k && `\$\{f\}` !== `\$\{FRONTS\[0\]\}` \? `part == \$\{k\} \? vec4\(\$\{f\}\) : ` : ''\)\)\.join\(''\)\}vec4\(\$\{FRONTS\[0\]\}\);/);
  assert.match(glsl, /OLD\.in\.map\(\(k\) => `part == \$\{k\}`\)/);
  assert.match(glsl, /cell < F\.x \? 7 : cell < F\.y \? 15 : cell < F\.z \? 8 : cell < F\.w \? 14 : 21;/);
  const k100 = glsl.match(/float k = (mod\(c\.x \* 29\..*100\.\)) \/ 100\.;/)[1].replaceAll('c.x', 'k'), cell = new Function('k', 'seed', 'mod', `return ${k100}/100`);
  const seen = new Set();
  for (let seed = 0; seed < 256; seed++) for (let k = 0; k < 9; k++) {
    const c = cell(k, seed, mod), bld = mod(seed * 37 + 0.5, 100) / 100;
    for (const q of ALL) {
      const F = FRONTS[q], want = bld >= 0.76 ? '' : c < F[0] ? 'w' : c < F[1] ? 't' : c < F[3] ? 's' : 'b';
      assert.equal(bayOf({ seed, style: 0, levels: 5, q }, { n: 9, door: 0 }, k, true), want);
    }
    // and in the old houses of Πλάκα and Μικρολίμανο, those that somebody looks after
    const got = bayOf({ seed, style: 1, levels: 2, q: OLD.in[seed % OLD.in.length], known: true, name: 'x', rings: [[[0, 0], [12, 0], [12, 9], [0, 9]]] }, { n: 9, door: 0 }, k, true);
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
  for (const q of ALL) for (let s = 0; s < 60; s++) {
    let k = s;
    const one = dressed(who(), q, undefined, () => (k = (k * 37 + 11) % 101) / 101);
    assert.ok([0, 1, 2].includes(one.kind[2]) && [0, 1, 2].includes(one.kind[3]));
  }
});

test('walls have the colours of their part of town, and shops its trades', () => {
  assert.equal(paint({ q: 0, style: 0, seed: 5 }), undefined);
  assert.ok(paint({ q: PLAKA, style: 1, seed: 5 }) > 0);
  for (const q of ALL) for (const on of 'wtsb') for (let s = 0; s < 100; s++) {
    const r = (k) => ((s * 37 + k * 61) % 101) / 101, a = trade(on, r, [], q), b = trade(on, r, [a.t], q);
    assert.ok(a.word && a.col);
    assert.notEqual(a.t, b.t);
  }
});

test('palms stand along the sea in the south, and every other street keeps its trees', () => {
  // four hundred orange trees, one every five metres
  const row = (x, z) => { const c = { s: { trees: Array.from({ length: 400 }, (_, k) => [(k % 20) * 5, Math.floor(k / 20) * 5, 1, 30]).flat() } }; plant(c, x, z, 1); return c.s.trees.filter((_, k) => k % 4 === 2); };
  for (const [name, x, z] of [['Πατησίων', -420, -1500], ['Κολωνάκι', 560, -330], ['Καστέλλα', -6990, 3950], ['Νέα Σμύρνη', -1700, 3300]]) assert.ok(row(x, z).every((k) => k === 1), name);
  const palms = row(-6640, 4110).filter((k) => k === 4 || k === 8).length;
  assert.ok(palms > 250, `${palms} of 400 in Μικρολίμανο`);
});
