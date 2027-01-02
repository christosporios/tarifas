import test from 'node:test';
import assert from 'node:assert/strict';
import { CITIES } from '../src/cities/all.js';
import { further, own } from './prompts';
import { ways } from './spoken';

test('where most people speak English, every voice of theirs has what the one of the tourists says there, and nothing about Greece', () => {
  const { english, people } = CITIES.london.talk, all = further('london'), texts = new Set(all.map((l) => l.en));
  assert.deepEqual([...new Set(all.flatMap((l) => ways(l).map((w) => w.who)))], ['reece']);
  for (const l of own('london')) if (l.tourist) assert.ok(texts.has(l.en), l.en);
  for (const en of ['Yes, yes, yes.', "We're very close."]) assert.ok(texts.has(en), en);
  for (const en of texts) assert.doesNotMatch(en, /Omonia|Syntagma|Parthenon|Peristeri|Yamas/);
  assert.ok(people.filter((p: { name: string }) => /^[A-Z]/i.test(p.name)).every((p: { is: string }) => Object.values(english.cast).includes(p.is)), 'nobody gets in whose voice is not recorded');
  assert.equal(new Set([...all, ...own('london')].flatMap(ways).filter((w) => !w.file).map((w) => w.id)).size < 1200, true, 'each letter costs money');
});
test('the other cities have none', () => assert.deepEqual(Object.keys(CITIES).filter((id) => id !== 'london').flatMap((id) => further(id as never)), []));
