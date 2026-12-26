// The bundler puts files of the workers together and may run them before the worker has been told in which city it is, as soon as two cities share one of them. Whatever reads GROUND while it loads
// then stops the worker, and no street comes up: 26 December 2026, for twelve minutes, with every test green. So only chunk.worker.js, which comes last, may do it.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const NOBODY = `data:text/javascript,export const GROUND = new Proxy({}, { get(_, what) { throw new Error('asks for GROUND.' + String(what) + ' while it loads'); } });`;
registerHooks({ resolve: (what, from, next) => (what === '#ground' ? { url: NOBODY, shortCircuit: true } : next(what, from)) });

test('no file of the workers asks what lies on the ground before there is a city', async () => {
  const files = readdirSync(import.meta.dirname).filter((f) => f.endsWith('.js') && !f.endsWith('.test.js') && f !== 'chunk.worker.js' && /from '#ground'/.test(readFileSync(`${import.meta.dirname}/${f}`, 'utf8')));
  assert.ok(files.length > 5);
  for (const f of files) await assert.doesNotReject(import(`./${f}`), f);
});
