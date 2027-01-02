import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PHASE_PRODUCTION_BUILD } from 'next/constants.js';
import { group, MARKED, ALWAYS } from '../version.js';

if (!existsSync(new URL('../../public/pieces', import.meta.url))) execFileSync('node', ['tools/pieces.mjs', 'all'], { cwd: new URL('../..', import.meta.url) }); // the build makes them, and the tests run without one
const config = (await import('../../next.config.ts')).default;
const at = new URL('../../public/', import.meta.url), towns = ['thessaloniki', 'patra', 'larissa', 'volos', 'london'].filter((t) => existsSync(new URL(`${t}/map/graph.json`, at))), folders = ['map', 'levels', 'south', 'dytika', 'attica', 'pieces', 'photo', 'voices', 'cars', ...towns.flatMap((t) => [`${t}/map`, `${t}/pieces`])];
/** Where the version of a file is, as src/files.js asks for it. */
const its = (p) => { const town = towns.find((t) => p.startsWith(t + '/')); return town ? `${town}/${group(p.slice(town.length + 1), town + '/')}` : group(p); };
const paths = folders.flatMap((f) => readdirSync(new URL(f, at), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => `${e.parentPath.slice(fileURLToPath(at).length)}/${e.name}`));

test('what belongs together has one version, and what does not has its own', () => {
  assert.equal(group('map/graph.json'), 'map/graph.json');
  assert.equal(group('south/c/8_15.bin'), group('south/c/15_8.bin'));
  assert.notEqual(group('south/c/7_8.bin'), group('south/c/8_8.bin'));
  assert.notEqual(group('south/c/8_8.bin'), group('map/c/8_8.bin'));
  assert.equal(group('map/c/0_0.bin', 'london/'), group('map/c/31_31.bin', 'london/'));
  assert.equal(group('voices/anna/hello.mp3'), 'voices/anna');
  assert.equal(group('pieces/rim/0_10.bin'), 'pieces/rim');
});
test('a piece with a mark in its name never needs another version, and one without does', () => {
  assert.equal(group('pieces/side/3_4.0a1b2c.json'), 'pieces' + MARKED);
  assert.equal(group('cars/golf4.0.4f5c0d.bin'), 'cars' + MARKED);
  for (const f of ['first.json', 'far.json', 'far.bin', 'landmarks.json']) assert.equal(group('pieces/' + f), 'pieces/' + f);
});
test('every file has a version when the game is built, the browser may keep it, and one from before is not here', async () => {
  delete process.env.FILE_VERSIONS;
  process.env.BUILD_SHA = 'abcdefg';
  const built = config(PHASE_PRODUCTION_BUILD), versions = JSON.parse(process.env.FILE_VERSIONS);
  delete process.env.FILE_VERSIONS;
  for (const p of paths) assert.ok(versions[its(p)], p);
  assert.ok(Object.keys(versions).length < 640, 'the page has them all with it, those of every city');
  const { beforeFiles } = await built.rewrites(), away = beforeFiles.filter((r) => r.destination === '/not-here');
  assert.equal(away.length, folders.length);
  for (const f of folders) {
    const { value } = away.find((r) => r.source === `/${f}/:file*`).missing[0], known = new RegExp(`^${value}$`); // as Next reads it
    for (const [of, v] of Object.entries(versions)) if (of.startsWith(f + '/')) assert.match(v, known);
    assert.doesNotMatch('0123456789', known), assert.doesNotMatch('', known);
    assert.ok(value.length < 4096, 'Vercel takes no longer pattern');
  }
  assert.match(ALWAYS, new RegExp(`^${away.find((r) => r.source.startsWith('/pieces')).missing[0].value}$`));
});
