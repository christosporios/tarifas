// The city server is only started anew if something it is made of has changed: deploy/up.sh has the list. What is missing there goes online on the pages alone, and the city and the pages no longer agree.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { test } from 'node:test';

/** Every file of ours that a file needs, and all that those need. */
function needs(file: string, all = new Set<string>(), web = false) {
  if (all.has(file)) return all;
  const text = readFileSync(file, 'utf8');
  if (web && /^'use client'/.test(text)) return all; // that is for the browser
  all.add(file);
  for (const [, , from] of text.matchAll(/\b(import|export)\b[^'";]*?\bfrom\s*['"]((?:\.|@\/)[^'"]+)['"]/g)) {
    const at = from.startsWith('@/') ? from.slice(2) : normalize(join(dirname(file), from)), found = [at, at + '.ts', at + '.tsx', at + '.js', at + '/index.ts'].find((f) => existsSync(f) && statSync(f).isFile());
    assert.ok(found, `${file}: ${from}`);
    needs(found, all, web);
  }
  if (/^import .* from '#here'/m.test(text)) needs(web ? 'src/here/web.js' : 'src/here/node.js', all, web); // package.json says so ...
  if (/^import .* from '#ground'/m.test(text)) needs(web ? 'src/here/web.js' : 'src/here/ground-node.js', all, web);
  for (const [, name] of text.matchAll(/\bpart\('(\w+)'\)/g)) needs(`src/cities/athens/${name}.js`, all, web); // ... and it reads these
  for (const [, name] of text.matchAll(/\bread\('(\w+)', of\)/g)) for (const of of ['map', 'south']) all.add(`public/${of}/${name}.json`); // server/traffic.ts
  return new Set([...all].map((f) => f.replaceAll('\\', '/'))); // always with /, as the list from up.sh reads
}
/** a/{b,c}.js as the shell reads it. */
const spread = (s: string): string[] => { const m = /^(.*?)\{([^}]+)\}(.*)$/.exec(s); return m ? m[2].split(',').flatMap((x) => spread(m[1] + x + m[3])) : [s]; };

test('all that the city server is made of decides whether it gets a new version', () => {
  const script = readFileSync('deploy/up.sh', 'utf8').replace(/\\\n/g, ' '), [, list] = /git ls-tree -r HEAD ([^;]+) "\$\{@:2\}";/.exec(script)!, [, maps] = /made athens ([^)]+)\)/.exec(script)!;
  const known = `${list.replace('"$1"', 'athens')} ${maps}`.trim().split(/\s+/).flatMap(spread), all = needs('server/index.ts');
  for (const f of known) assert.ok(existsSync(f), `${f} is in deploy/up.sh, and nowhere else`);
  assert.ok(all.size > 20 && all.has('src/game/nav.js') && all.has('public/map/graph.json'), [...all].join(' '));
  assert.deepEqual([...all].filter((f) => !known.some((k) => f === k || f.startsWith(k + '/'))), []);
});

test('an open page still gets the files of its own version, whichever folder they are in', () => {
  const [, folders] = /const FOLDERS = \[([^\]]+)\]/.exec(readFileSync('next.config.ts', 'utf8'))!; // the next version says 404 to whoever wants these as they were
  const [, asked] = /@files path (.+)/.exec(readFileSync('deploy/caddy/Caddyfile', 'utf8'))!; // and for these Caddy then asks the one before
  const [, towns] = /const TOWNS = \[([^\]]+)\]/.exec(readFileSync('next.config.ts', 'utf8'))!;
  const paths = asked.split(' '), missing = [...`${folders},${towns}`.matchAll(/'([\w/]+)'/g)].map(([, folder]) => `/${folder}/*`).filter((path) => !paths.includes(path));
  assert.deepEqual(missing, []);
});

test('the web is in no city, and nothing that it is made of asks for one', () => {
  const files = ['app', 'lib'].flatMap((dir) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f)).map((f) => join(dir, f)));
  assert.ok(files.length > 50);
  assert.deepEqual(files.filter((f) => needs(f, new Set(), true).has('src/here/web.js')), []);
});
