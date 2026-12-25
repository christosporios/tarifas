import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { TALKS, TOURIST } from '../game/chat.js';
import { CAUSES } from '../game/shut.js';
import { REMARKS } from '../game/remarks.js';
import { OPENERS, OPENERS_EN } from '../game/tales.js';
import look from './athens/look.js';
import athens from './athens/talk.js';
import { EXTRA } from './thessaloniki/doors.js';
import talk from './thessaloniki/talk.js';

const root = new URL('../../', import.meta.url), ids = (list) => list.map((o) => o.id);
const said = (list) => list.flatMap((t) => [...t.say, ...(t.ask || []).flatMap(([, reply]) => reply)]);

test('every line that is said otherwise here is still a line of the game', () => {
  const code = ['game', 'street', 'cab'].flatMap((d) => readdirSync(new URL(`src/${d}/`, root)).filter((f) => /^[a-z-]+\.js$/.test(f)).map((f) => readFileSync(new URL(`src/${d}/${f}`, root), 'utf8'))).join('\n');
  for (const line of Object.keys({ ...talk.swap, ...talk.dialect })) assert.ok(code.includes(line), line);
});
test('whatever a city adds has a name of its own, and what it says otherwise is said once', () => {
  for (const [part, all] of [['openers', OPENERS], ['openersEn', OPENERS_EN], ['talks', TALKS], ['tourist', TOURIST]]) {
    const own = ids(talk[part]), theirs = [...ids(all), ...ids(athens[part])];
    assert.equal(new Set([...own, ...theirs]).size, own.length + theirs.length, part);
    assert.ok(own.every((id) => id.startsWith('th-')), part);
  }
  const swaps = { ...talk.swap, ...talk.dialect };
  for (const said of Object.values(swaps)) assert.ok(!Object.hasOwn(swaps, said), said); // else it would change once more when it is said
});
test('a woman, somebody from Athens and a tourist say it each in their own way', () => {
  const as = (line, R, city) => execFileSync(process.execPath, ['--input-type=module', '-e', `import { told } from './src/game/local.js'; process.stdout.write(JSON.stringify(told(${JSON.stringify(line)}, ${JSON.stringify(R)})))`], { cwd: fileURLToPath(root), encoding: 'utf8', env: { ...process.env, CITY_ID: city } });
  const wow = ['Μη μου το λέτε!', "You don't say!"], where = ['Εδώ, στην Αθήνα;', 'Here, in Athens?'], him = { p: {} }, her = { p: { woman: true } }, away = { p: {}, person: { away: true } }, abroad = { p: {}, tourist: true };
  const at = (line, R, city = 'thessaloniki') => JSON.parse(as(line, R, city));
  assert.deepEqual([at(wow, him)[0], at(wow, away)[0], at(wow, abroad)[1], at(wow, him, 'athens')[0]], ['Μη με το λέτε!', wow[0], wow[1], wow[0]]);
  assert.deepEqual([at(where, him), at(where, away), at(where, abroad)], Array(3).fill(['Εδώ, στη Θεσσαλονίκη;', 'Here, in Thessaloniki?']));
  assert.deepEqual(at(where, him, 'athens'), where);
  assert.equal(at(['Στα Εξάρχεια έμενα φοιτητής. Τρεις σε ένα δωμάτιο, και ένα μπουζούκι.', ''], her, 'athens')[0], 'Στα Εξάρχεια έμενα φοιτήτρια. Τρεις σε ένα δωμάτιο, και ένα μπουζούκι.');
});
test('there are as many remarks of a kind, causes and writings as the shared code counts on', () => {
  for (const kind in talk.remarks) assert.equal(talk.remarks[kind].length, REMARKS[kind].length, kind);
  assert.equal(talk.causes.length, CAUSES.length);
  assert.equal(talk.walls.length, look.slogans.length);
});
test('they say «με λες», and only those from Athens «μου λες»', () => {
  const verb = /(^|[ «])(μου|του|της) (το |τα |τον |την |τη |τους )?(λε|λέ|είπ|έδωσ|έδειξ|έφερ|έκαν|κάν|αρέσ|φάν|φαίν|έτυχ|χρωστ|ανέβασ|πήρ|έκοψ)/i;
  const lines = [...Object.values(talk.swap), ...Object.values(talk.dialect), ...talk.openers.map((o) => o.el), ...said(talk.talks).map((l) => l[0]), ...Object.values(talk.remarks).flat(), ...talk.snack.remarks.filter((r) => !r.away).flatMap((r) => [r.say[0], ...r.answers?.map((a) => a[1][0]) ?? []])];
  for (const line of lines) assert.doesNotMatch(line, verb);
});
test('nothing here is about Athens as if one were there', () => {
  for (const line of [...talk.openers.map((o) => o.go[0]), ...Object.values(talk.remarks).flat()]) assert.doesNotMatch(line, /Αθήνα|Σύνταγμα|Ομόνοια|Πλάκα|Ακρόπολη|Πάρνηθα|Υμηττ/);
});
test('every place is said once, and has its English name', () => {
  for (const at of [0, 1]) assert.equal(new Set(talk.places.map((p) => p[at])).size, talk.places.length);
  for (const [to, en, street] of talk.places) assert.match(to, /^στ(ο|η|ον|ην|α|ις|ους|ου) /), assert.match(en, /^[ -~]+$/), assert.ok(street);
  const near = talk.talks.flatMap((t) => (t.near ? [t.near[0]] : []));
  for (const en of near) assert.ok([...talk.places, ...EXTRA].some((p) => p[1] === en), en);
});
