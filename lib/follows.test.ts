import assert from 'node:assert/strict';
import { test } from 'node:test';
import { home, parts } from '../native/tools/list.mjs';
import { follows } from './follows';

test('the code is cut where a file of ours begins, and what did not change is the same piece', () => {
  const file = (name: string, says: string) => `// src/${name}.js\nvar ${name} = "${says.repeat(20_000)}";\n`, cut = (...l: string[]) => parts(Buffer.from('(async () => {\n' + l.join(''))).map(String);
  const was = cut(file('a', 'aa'), file('b', 'bb'), file('c', 'cc')), is = cut(file('a', 'aa'), file('b', 'b!b'), file('c', 'cc'));
  assert.equal(was.length, 3);
  assert.equal(was.join(''), '(async () => {\n' + file('a', 'aa') + file('b', 'bb') + file('c', 'cc'));
  assert.deepEqual(is.map((p, i) => p === was[i]), [true, false, true]);
  assert.equal(cut('// a word about the code\n', 'x'.repeat(90_000), '\n// see src/a.js for why\n').length, 1, 'a comment is no file');
});
test('every file stands in the list of its folder, the recordings by their first letter', () => {
  assert.deepEqual(['x.html', 'map/c/1_2.bin', 'spoken/ab.mp3', '_a/src/ui/fonts/a.woff2', '_o/pics/src/a.png', '_o/game.js'].map(home), ['top', 'map/c', 'spoken/a', '_a/src', '_o/pics', '_o']);
});
test('where there is no list yet, that is what it says', async () => {
  const as = (o: unknown) => `data:application/json,${encodeURIComponent(JSON.stringify(o))}`;
  assert.equal(await follows(as({})), null);
  assert.equal(await follows('http://localhost:1/native.json'), null);
  assert.deepEqual(await follows(as({ list: JSON.stringify({ web: 'abc', made: 5 }), sign: '' })), { web: 'abc', at: 5 });
});
