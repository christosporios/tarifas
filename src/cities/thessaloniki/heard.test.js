// Its streets, its landmarks and its addresses are recorded, each in the voices that say them. Does something here fail after the map or its names changed? Then the list and the recordings have to follow: tools/turns.mjs, tools/street-voices.ts.
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';

Object.assign(process.env, { CITY_ID: 'thessaloniki', LOCAL_DB: 'memory://', DATABASE_URL: '' }); // before anything asks which city it is: every test file is a process of its own
const [{ ELSEWHERE, streets }, { ways }, { asked }, { whole }, { called }] = await Promise.all(['lib/streets.ts', 'lib/spoken.ts', 'tools/asked.ts', 'tools/whole.mjs', 'src/game/way.js'].map((f) => import(`../../../${f}`)));
const { lines, made } = ELSEWHERE.thessaloniki, PLACES = JSON.parse(readFileSync(new URL('./asked.json', import.meta.url), 'utf8')), places = await asked();
/** The seconds of a recording fit its words, and its file (40 kbit/s) fits the seconds. */
const right = ({ id, text }, secs) => secs > 0.6 && secs < 1.6 + text.length * 0.1 && Math.abs(statSync(new URL(`../../../public/spoken/${id}.mp3`, import.meta.url)).size / 5000 - secs) < 0.3;

test('the turns into its streets that come up most are recorded in every voice', () => {
  const wanted = lines.flatMap(ways);
  assert.ok(lines.length > 1000 && wanted.length > 2500);
  assert.deepEqual(wanted.filter((w) => !made[w.id]).map((w) => `${w.who}: ${w.text}`), []);
  assert.deepEqual(Object.keys(made).sort(), [...new Set(wanted.map((w) => w.id))].sort()); // and none that nobody hears
  assert.deepEqual(wanted.filter((w) => !right(w, made[w.id])).map((w) => `${w.who}: ${w.text} ${made[w.id]}`), []);
});
test('they are streets of its map', () => {
  const names = new Set(whole().graph.names.filter((n) => n?.[0]).flatMap(called)), street = (t) => t.match(/(?:στ[ηο]ν?|^Συνεχίζει [ηο]|onto|along|^Staying on) (.+?)[.,]$/)?.[1].replace(/ Οδό /, ' Οδός ');
  assert.deepEqual(lines.map((l) => l.el || l.en).filter((t) => !names.has(street(t))), []);
});
test('where its passengers want to go is recorded: every landmark in two voices, two hundred addresses in each', () => {
  const wanted = places.flatMap(ways);
  assert.deepEqual(wanted.filter((w) => PLACES[w.who]?.[w.text]?.[0] !== w.id).map((w) => `${w.who}: ${w.text}`), []);
  assert.deepEqual(wanted.filter((w) => !right(w, PLACES[w.who][w.text][1])).map((w) => `${w.who}: ${w.text} ${PLACES[w.who][w.text][1]}`), []);
  assert.deepEqual(Object.keys(PLACES).sort(), ['anna', 'chrysa', 'miltiadis', 'stavros']);
  for (const [who, o] of Object.entries(PLACES)) assert.ok(Object.keys(o).filter((t) => /\d/.test(t)).length >= 200, who);
});
test('no voice has to read a sign, a number in a name or an initial', () => {
  const read = (l) => l.aloud ?? (l.el || l.en), house = / \d{1,3}(?=[;,.])/; // the number of a house is read well
  assert.deepEqual([...lines, ...places.map((l) => ({ ...l, aloud: read(l).replace(house, '') }))].map(read).filter((t) => /[&΄'"«»`\d]|(^| )\p{Lu}\p{L}{0,3}\. (?!Είναι)/u.test(t)), []);
  const say = Object.fromEntries(lines.map((l) => [l.el || l.en, read(l)])), of = (name) => Object.keys(say).filter((t) => t.includes(name)).map((t) => say[t]);
  assert.ok(of('25ης').length && of('25ης').every((t) => t.includes('Εικοστής Πέμπτης Μαρτίου')));
});
test('a page of this city is told of its own streets', async () => {
  const here = await streets('anna', 'thessaloniki');
  assert.equal(here.length, lines.flatMap(ways).filter((w) => w.who === 'anna').length);
  assert.ok(here.every(([text, plain, file, secs]) => (plain || /^Συνεχίζει/.test(text)) && made[file.slice(0, -4)] === secs));
  assert.deepEqual(await streets('anna', 'nowhere'), []);
});
