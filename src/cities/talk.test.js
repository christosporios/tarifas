import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TALKS, TOURIST } from '../game/chat.js';
import { CAUSES } from '../game/shut.js';
import { REMARKS } from '../game/remarks.js';
import { OPENERS, OPENERS_EN } from '../game/tales.js';
import { WORDS } from '../world/quarters.js';
import talk from './thessaloniki/talk.js';

const root = new URL('../../', import.meta.url), ids = (list) => list.map((o) => o.id);
const said = (list) => list.flatMap((t) => [...t.say, ...(t.ask || []).flatMap(([, reply]) => reply)]);

test('every line that is said otherwise here is still a line of the game', () => {
  const code = ['game', 'street', 'cab'].flatMap((d) => readdirSync(new URL(`src/${d}/`, root)).filter((f) => /^[a-z-]+\.js$/.test(f)).map((f) => readFileSync(new URL(`src/${d}/${f}`, root), 'utf8'))).join('\n');
  for (const line of Object.keys(talk.swap)) assert.ok(code.includes(line), line);
});
test('what is left out is there to be left out, and what comes in its place has a name of its own', () => {
  for (const [part, all] of [['openers', OPENERS], ['openersEn', OPENERS_EN], ['talks', TALKS], ['tourist', TOURIST]]) {
    for (const id of talk.without[part]) assert.ok(ids(all).includes(id), `${part}: ${id}`);
    const own = ids(talk[part]);
    assert.equal(new Set(own).size, own.length, part);
    assert.ok(own.every((id) => id.startsWith('th-')), part);
  }
});
test('there are as many remarks of a kind, causes and writings as the shared code counts on', () => {
  for (const kind in talk.remarks) assert.equal(talk.remarks[kind].length, REMARKS[kind].length, kind);
  assert.equal(talk.causes.length, CAUSES.length);
  assert.equal(talk.walls.length, WORDS.length);
});
test('they say «με λες», and only those from Athens «μου λες»', () => {
  const verb = /(^|[ «])(μου|του|της) (το |τα |τον |την |τη |τους )?(λε|λέ|είπ|έδωσ|έδειξ|έφερ|έκαν|κάν|αρέσ|φάν|φαίν|έτυχ|χρωστ|ανέβασ|πήρ|έκοψ)/i;
  const lines = [...Object.values(talk.swap), ...talk.openers.map((o) => o.el), ...said(talk.talks).map((l) => l[0]), ...Object.values(talk.remarks).flat(), ...talk.snack.remarks.filter((r) => !r.away).flatMap((r) => [r.say[0], ...r.answers?.map((a) => a[1][0]) ?? []])];
  for (const line of lines) assert.doesNotMatch(line, verb);
});
test('nothing here is about Athens as if one were there', () => {
  for (const line of [...talk.openers.map((o) => o.go[0]), ...Object.values(talk.remarks).flat()]) assert.doesNotMatch(line, /Αθήνα|Σύνταγμα|Ομόνοια|Πλάκα|Ακρόπολη|Πάρνηθα|Υμηττ/);
});
test('every place is said once, and has its English name', () => {
  for (const at of [0, 1]) assert.equal(new Set(talk.places.map((p) => p[at])).size, talk.places.length);
  for (const [to, en, street] of talk.places) assert.match(to, /^στ(ο|η|ον|ην|α|ις|ους|ου) /), assert.match(en, /^[ -~]+$/), assert.ok(street);
  const near = talk.talks.flatMap((t) => (t.near ? [t.near[0]] : [])).filter((en) => en !== 'Venizelou metro');
  for (const en of near) assert.ok(talk.places.some((p) => p[1] === en), en);
});
