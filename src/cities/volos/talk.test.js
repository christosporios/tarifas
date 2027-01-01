import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TALKS, TOURIST } from '../../game/chat.js';
import { MORE } from '../../game/more.js';
import { REMARKS } from '../../game/remarks.js';
import { OPENERS, OPENERS_EN } from '../../game/tales.js';
import athens from '../athens/talk.js';
import look from '../athens/look.js';
import larissa from '../larissa/talk.js';
import patra from '../patra/talk.js';
import thessaloniki from '../thessaloniki/talk.js';
import { EXTRA } from './doors.js';
import talk from './talk.js';

const root = new URL('../../../', import.meta.url), ids = (list) => list.map((o) => o.id);
const said = (list) => list.flatMap((t) => [...t.say, ...(t.ask || []).flatMap(([, reply]) => reply)]);
const lines = [...talk.openers, ...talk.openersEn, ...talk.more.openers, ...talk.more.openersEn].flatMap((o) => [[o.el, o.en], o.go]).concat(said([...talk.talks, ...talk.tourist, ...talk.more.talks, ...talk.more.tourist]));

test('every line that is said otherwise here is still a line of the game', () => {
  const code = ['game', 'street', 'cab'].flatMap((d) => readdirSync(new URL(`src/${d}/`, root)).filter((f) => /^[a-z-]+\.js$/.test(f)).map((f) => readFileSync(new URL(`src/${d}/${f}`, root), 'utf8'))).join('\n').replaceAll("\\'", "'");
  for (const [was, now] of Object.entries(talk.swap)) assert.ok(code.includes(was), was), assert.ok(!Object.hasOwn(talk.swap, now), now);
});
test('a woman says otherwise only what somebody says', () => {
  const all = new Set(said([...talk.talks, ...talk.more.talks]).map((l) => l[0]));
  for (const line of Object.keys(talk.hers)) assert.ok(all.has(line), line);
});
test('whatever Volos adds has a name of its own', () => {
  for (const [part, all] of [['openers', OPENERS], ['openersEn', OPENERS_EN], ['talks', TALKS], ['tourist', TOURIST]]) {
    const own = ids([...talk[part], ...talk.more[part]]), theirs = ids([...all, ...MORE[part], ...[athens, larissa, patra, thessaloniki].flatMap((t) => [...t[part], ...t.more[part]])]);
    assert.equal(new Set([...own, ...theirs]).size, own.length + theirs.length, part);
    assert.ok(own.every((id) => id.startsWith('vo-')), part);
  }
});
test('there are as many remarks of a kind and writings as the shared code counts on', async () => {
  for (const kind in talk.remarks) assert.equal(talk.remarks[kind].length, REMARKS[kind].length, kind);
  assert.equal(talk.walls.length, look.slogans.length);
  const { CAUSES } = await import('./closed.js');
  if (CAUSES.length) assert.deepEqual(talk.causes, CAUSES);
});
test('nothing is about another city as if one were there, nor about what is no joke here', () => {
  for (const [el] of lines) assert.doesNotMatch(el, /Αθήνα|Σύνταγμα|Ομόνοια|Πλάκα|Ακρόπολη|Πάρνηθα|Υμηττ|Τέμπη|Τεμπών|τρένο|σταθμάρχ|πλημμ|σεισμ|Εβραί|πυρκαγ|φωτιά/i);
});
test('every line has its English, in letters that an English voice reads', () => {
  for (const [el, en] of lines) assert.match(el, /[α-ω]/i), assert.match(en, /^[ -~’…é]+$/);
});
test('every place is said once, and has its English name', () => {
  for (const at of [0, 1]) assert.equal(new Set(talk.places.map((p) => p[at])).size, talk.places.length);
  for (const [to, en, street] of talk.places) assert.match(to, /^στ(ο|η|ον|ην|α|ις|ους|ου) /), assert.match(en, /^[ -~]+$/), assert.ok(street);
  const known = new Set([...talk.places, ...EXTRA].map((p) => p[1]));
  for (const t of [...talk.talks, ...talk.more.talks]) if (t.near) assert.ok(known.has(t.near[0]), t.near[0]);
});
