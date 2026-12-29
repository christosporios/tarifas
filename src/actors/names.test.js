// What is written on the real cars and motorbikes. Their files hold only the place of a name in a list, so a new name in the wrong spot of it renames them all: on 27 Dec 2026 every Octavia said HONDA for some hours.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { KIND, MAKES, REAL, SHIFT, WORDS, file } from './makes.js';
import { MOTOS } from './motos.js';

/** The places of the names and the badges in the finest file of one, as the shaders read them. */
function written(id) {
  const b = readFileSync(`public/${file(id, 0)}`), n = b.readUInt32LE(0), v = JSON.parse(b.toString('utf8', 4, 4 + n)), from = 4 + n, on = (kind, most) => {
    const all = new Set();
    for (let i = 0; i < v.n; i++) if (b[from + v.surf[0] + i * 3 + 2] === kind) all.add(Math.round((b.readUInt16LE(from + v.color[0] + (i * 3 + 1) * 2) / 65535) * most));
    return [...all];
  };
  return { words: on(KIND.name, 256), makes: on(KIND.badge, 64) };
}
const whole = (text) => (Array.isArray(text) ? text.map(([t]) => t).join('') : text).trim().toUpperCase();

test('every car says its own name and make', async () => {
  for (const { id } of REAL) {
    const car = (await import(`../../tools/cars/${id}.js`)).default, { words, makes } = written(id);
    assert.deepEqual(words.map((k) => whole(WORDS[k < SHIFT.from ? k : k + SHIFT.by])).sort(), [...new Set(car.words.map((w) => whole(w[3])))].sort(), id);
    assert.ok(makes.every((k) => MAKES[k] === car.make), id);
  }
});
test('and so does every motorbike', async () => {
  for (const { id } of MOTOS) {
    const bike = (await import(`../../tools/bikes/${id}.js`)).default, { words } = written(id);
    assert.deepEqual(words.map((k) => WORDS[k]).sort(), [...new Set((bike.words ?? []).map((w) => whole(w.text)))].sort(), id);
  }
});
