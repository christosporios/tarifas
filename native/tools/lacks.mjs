// What does the web's code call that the app's stand-in for a browser has no word for? node native/tools/lacks.mjs <bundle> [--keep]
// Goes by names alone, so it says where to look and not what is broken. lacks.txt holds the names that somebody has looked at; only others are reported, and then it ends with 1.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import ts from 'typescript';
const here = (p) => new URL(p, import.meta.url).pathname, [bundle, keep] = process.argv.slice(2), list = here('lacks.txt');
const parse = (f, text = readFileSync(f, 'utf8')) => ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, /\.ts$/.test(f) ? ts.ScriptKind.TS : ts.ScriptKind.JS);
const walk = (n, see) => (see(n), ts.forEachChild(n, (c) => walk(c, see)));

const lib = here('../../node_modules/typescript/lib/'), browser = new Map(); // name -> who has it
walk(parse(lib + 'lib.dom.d.ts'), (n) => {
  const owner = ts.isInterfaceDeclaration(n) ? n.name.text : null;
  if (owner) for (const m of n.members) if (m.name?.text) browser.set(m.name.text, [...(browser.get(m.name.text) ?? []), owner]);
  if ((ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n)) && n.name?.text) browser.set(n.name.text, ['globalThis']);
});
const words = (d, end) => (existsSync(here(d)) ? readdirSync(here(d)) : []).filter((f) => end.test(f)).flatMap((f) => readFileSync(here(d + f), 'utf8').match(/[\w$]+/g));
const has = new Set([...words('../web/', /\.js$/), ...words('../src/', /\.rs$/)]); // some names stand only in the program
const known = new Set(existsSync(list) ? readFileSync(list, 'utf8').split('\n').map((l) => l.split(' ')[0]) : []);

const found = new Map();
for (const f of readdirSync(bundle).filter((f) => /(game|worker)\.js$/.test(f))) {
  const src = parse(`${bundle}/${f}`), own = new Set();
  walk(src, (n) => { if ((ts.isMethodDeclaration(n) || ts.isPropertyDeclaration(n) || ts.isPropertyAssignment(n) || ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n) || ts.isParameter(n) || ts.isBindingElement(n)) && n.name?.text) own.add(n.name.text); });
  walk(src, (n) => {
    const name = ts.isPropertyAccessExpression(n) ? n.name.text : ts.isIdentifier(n) && !ts.isPropertyAccessExpression(n.parent) && browser.get(n.text)?.[0] === 'globalThis' ? n.text : null;
    if (!name || !browser.has(name) || has.has(name) || own.has(name) || found.has(name)) return;
    found.set(name, `${browser.get(name).slice(0, 3).join(', ')}: ${n.parent.getText().replace(/\s+/g, ' ').slice(0, 90)}`);
  });
}
const all = [...found].sort(([a], [b]) => (a < b ? -1 : 1)), fresh = all.filter(([n]) => !known.has(n));
if (keep) writeFileSync(list, all.map(([n, w]) => `${n} ${w}`).join('\n') + '\n');
for (const [n, w] of keep ? all : fresh) console.log(`${n}  ${w}`);
console.log(`${found.size} names the app does not know, ${fresh.length} of them new`);
process.exit(fresh.length && !keep ? 1 : 0);
