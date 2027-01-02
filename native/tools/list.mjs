// The list of all files of the game that the desktop app plays with, by what is in them (src/follow.rs): node native/tools/list.mjs <out> <to> [site]
// In the package it says what the app came with. On the site (`site`), made anew with every release, it says what the game is now, and beside it lies what browsers do not get: the app's own code, packed with Brotli. The rest stays where browsers find it, and the pictures lie in native-pics: they are large and hardly ever change.
// <to>/now is {"list": "<the list as text>", "sign": ""}; whatever else is in <to> has its SHA-256, as it is unpacked, as its name. sign: .github/workflows/for-apps.yml puts it in.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import { group } from '../../src/version.js';

export const hash = (b) => createHash('sha256').update(b).digest('hex');
const LEAST = 32768; // bytes in a part, so that the thousand small files of the code are not as many questions
/** The code in the pieces in which it changes: esbuild writes the name of each file above what it has made of it. */
export function parts(code) {
  const cuts = [0];
  for (let i = code.indexOf('\n// '); i >= 0; i = code.indexOf('\n// ', i + 1)) if (i + 1 - cuts.at(-1) >= LEAST && /^\/\/ [\w@./()-]+\.(m?js|json|css|ts)\n/.test(code.toString('latin1', i + 1, i + 200))) cuts.push(i + 1);
  return cuts.map((from, i) => code.subarray(from, cuts[i + 1] ?? code.length));
}
/** In which list a file stands. A list that has changed is fetched whole, so what changes often does not stand with what hardly ever does. */
export function home(path) {
  const dir = path.split('/').slice(0, -1).join('/'), name = path.slice(dir.length + 1);
  if (path.startsWith('spoken/')) return `spoken/${name[0]}`;
  return /^_a\/|^_o\/pics\//.test(path) ? path.split('/').slice(0, 2).join('/') : dir || 'top';
}
/** What the street asks for as somebody drives. A version can be played before all of it is there, but not without the rest. */
const later = (g, towns) => /^(map|levels|south|dytika|pieces|photo|voices|cars|spoken)(\/|$)|^_o\/pics$/.test(g.replace(towns, ''));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [out, to, site] = process.argv.slice(2), repo = fileURLToPath(new URL('../../', import.meta.url)), versions = JSON.parse(process.env.FILE_VERSIONS || '{}');
  const towns = new RegExp(`^(${readdirSync(repo + 'public').filter((d) => existsSync(`${repo}public/${d}/map`)).join('|')})/`); // the cities other than the first, which has its map at the top
  const files = (d) => readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && f.name !== '.DS_Store').map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').slice(d.length + 1)).sort();
  mkdirSync(to, { recursive: true });
  const packs = new Map(), small = promisify(brotliCompress), params = { [constants.BROTLI_PARAM_QUALITY]: 9 };
  const put = (b) => { const name = hash(b); if (!packs.has(name)) packs.set(name, site ? small(b, { params }).then((d) => writeFileSync(`${to}/${name}`, d)) : writeFileSync(`${to}/${name}`, b)); return name; };
  const groups = {}, add = (path, from, own) => {
    const b = readFileSync(from), at = home(path), is = [hash(b), b.length];
    if (path.startsWith('_o/pics/')) is[2] = { of: hash(readFileSync(repo + path.slice(8, -4))) }; // another machine makes other bytes of the same picture
    else if (/^_o\/[\w.]*(game|worker)\.js$/.test(path)) is[2] = { parts: parts(b).map((p) => [site ? put(p) : hash(p), p.length]) };
    else if (site && !own) { const v = versions[group(path)] ?? versions[path.replace(towns, '') === path ? '' : towns.exec(path)[0] + group(path.replace(towns, ''), towns.exec(path)[0])]; if (v) is[2] = { v }; }
    if (site && own && !is[2]?.parts && at !== '_o/pics') put(b);
    (groups[at] ??= {})[at === 'top' ? path : path.slice(/^spoken/.test(at) ? 7 : at.length + 1)] = is;
  };
  for (const f of files(out)) if (!/^(list\/|measure\.js$|chrome\.html$)/.test(f)) add(`_o/${f}`, `${out}/${f}`, true);
  for (const f of files(repo + 'src')) if (!/\.(js|mjs|md|ts)$/.test(f)) add(`_a/src/${f}`, `${repo}src/${f}`, true);
  for (const f of files(repo + 'public')) if (!/^(packed\/|native)/.test(f)) add(f, `${repo}public/${f}`, false);
  // what the program has to have, by name, so that nobody has to remember to say it
  const uses = [...new Set(['phone', 'browser', 'sound', 'film', 'angle', 'mirror', 'watch', 'follow'].flatMap((f) => [...readFileSync(new URL(`../web/${f}.js`, import.meta.url), 'utf8').matchAll(/(?<![\w.])(?:globalThis\.)?host\??\.(\w+)/g)].map((m) => m[1])))].sort();
  const { needs } = JSON.parse(readFileSync(new URL('../needs.json', import.meta.url), 'utf8'));
  let maps = {}; try { maps = JSON.parse(readFileSync(repo + 'public/maps.json', 'utf8')); } catch {} // made with the site, and said by the city servers as well: tools/mapver.mjs
  const list = JSON.stringify({
    format: 1, web: process.env.WEB_COMMIT || 'unknown', made: +process.env.MADE || Date.now(), needs, uses, maps, ahead: Object.keys(groups).filter((g) => !later(g, towns)),
    groups: Object.fromEntries(Object.entries(groups).map(([g, l]) => { const b = Buffer.from(JSON.stringify(l)); return [g, [put(b), b.length]]; })),
  });
  writeFileSync(`${to}/now`, JSON.stringify({ list, sign: '' }));
  await Promise.all(packs.values());
  console.log(`${Object.values(groups).reduce((n, g) => n + Object.keys(g).length, 0)} files in ${Object.keys(groups).length} lists`);
}
