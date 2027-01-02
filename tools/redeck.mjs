// The bridges and cuttings of the fast roads round Athens once more, where merges.mjs has moved a road on them, and with a deck between two that part up there: theirs closed no gap wider than three metres.
//   node tools/redeck.mjs        after merges.mjs and plazas.mjs, before motorway.mjs; reads what merges.mjs left beside the map, and does nothing without it
import { fork } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gores, slabs } from './gores.mjs';
import { fast } from './motorway.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { roofs } from './roofs.mjs';
import { ground, inPublic, whole } from './whole.mjs';
import { Nav } from '../src/game/nav.js';

const list = `${inPublic('attica/graph.json')}.bent`, TOGETHER = 3;
if (!fs.existsSync(list)) console.log('nothing to do');
else if (process.argv[2] === '--part') {
  const [k, n] = process.argv[3].split('/').map(Number), { graph, places } = whole(), nav = new Nav().read(graph, places), { all, from } = fast(nav), now = new Set(), gone = {};
  for (const [i, was] of JSON.parse(fs.readFileSync(list, 'utf8'))) { const e = nav.edges[i + from]; if (e.up) (e.had = was.up), (e.was = was), now.add(e.i); }
  roofs(nav);
  for (const e of all) if (e.roof && !now.has(e.i)) (e.had = e.up), now.add(e.i); // and every tunnel gets its roof again
  const more = slabs(gores(nav, all), nav, all);
  // a deck is made of all the streets in a piece, so the ones beside a new slab may stay as they are
  nav.edges.push(...more), more.forEach((e) => now.add(e.i));
  const patch = patcher(nav, ground(), (e) => now.has(e.i)), names = [...piecesOf(nav, nav.edges.filter((e) => now.has(e.i)))];
  let count = 0;
  for (const name of names.filter((_, q) => q % n === k)) {
    const f = inPublic(`attica/c/${name}.bin`), r = fs.existsSync(f) && patch(name, f);
    if (!r) continue;
    write(f, r.c), count++;
    for (const [what, m] of Object.entries(r.gone)) gone[what] = (gone[what] || 0) + m;
  }
  console.log(count, 'pieces,', now.size - more.length, 'streets,', more.length, 'slabs', JSON.stringify(gone));
} else {
  await Promise.all(Array.from({ length: TOGETHER }, (_, k) => new Promise((done, failed) => fork(fileURLToPath(import.meta.url), ['--part', `${k}/${TOGETHER}`]).on('exit', (code) => (code ? failed(new Error(`part ${k}`)) : done())))));
  fs.rmSync(list);
}
