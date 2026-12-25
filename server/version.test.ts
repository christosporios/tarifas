// The city server is only started anew if something it is made of has changed: deploy/up.sh has the list. What is missing there goes online on the pages alone, and the city and the pages no longer agree.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { test } from 'node:test';

/** Every file of ours that a file needs, and all that those need. */
function needs(file: string, all = new Set<string>()) {
  if (all.has(file)) return all;
  all.add(file);
  const text = readFileSync(file, 'utf8');
  for (const [, , from] of text.matchAll(/\b(import|export)\b[^'";]*?\bfrom\s*['"](\.[^'"]+)['"]/g)) {
    const at = normalize(join(dirname(file), from)), found = [at, at + '.ts', at + '.js', at + '/index.ts'].find((f) => existsSync(f) && statSync(f).isFile());
    assert.ok(found, `${file}: ${from}`);
    needs(found, all);
  }
  for (const [, map] of text.matchAll(/\bread\('(\w+)'\)/g)) all.add(`public/map/${map}.json`); // server/traffic.ts
  return all;
}
/** a/{b,c}.js as the shell reads it. */
const spread = (s: string): string[] => { const m = /^(.*?)\{([^}]+)\}(.*)$/.exec(s); return m ? m[2].split(',').flatMap((x) => spread(m[1] + x + m[3])) : [s]; };

test('all that the city server is made of decides whether it gets a new version', () => {
  const [, list] = /git ls-tree -r HEAD ([^;]+);/.exec(readFileSync('deploy/up.sh', 'utf8').replace(/\\\n/g, ' '))!, known = list.trim().split(/\s+/).flatMap(spread), all = needs('server/index.ts');
  for (const f of known) assert.ok(existsSync(f), `${f} is in deploy/up.sh, and nowhere else`);
  assert.ok(all.size > 20 && all.has('src/game/nav.js') && all.has('public/map/graph.json'), [...all].join(' '));
  assert.deepEqual([...all].filter((f) => !known.some((k) => f === k || f.startsWith(k + '/'))), []);
});
