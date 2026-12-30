// Every place where a driver can buy something, for the map that has them all (src/ui/atlas.js). tools/pieces.mjs calls this before the site is built, so it always belongs to the map and to the shops as they are.
// Who sells what comes out of the same code that builds the streets on a player's machine, piece by piece (src/world/stock.js), on all processors.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { Nav } from '../src/game/nav.js';
import { rounds } from '../src/game/rubbish.js';
import { inPublic, says, whole } from './whole.mjs';

const buffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);

if (!isMainThread) {
  // without a page: the files come from the disk, and nothing is drawn
  globalThis.fetch = async (url) => new Response(readFileSync(new URL(`../public${new URL(url, 'http://localhost').pathname}`, import.meta.url)));
  globalThis.OffscreenCanvas ??= class { getContext() { return {}; } };
  globalThis.Path2D ??= class { constructor() { return new Proxy({}, { get: () => () => {} }); } }; // some signs of the measured houses are drawn with it, and their words are read here
  const { work } = await import('../src/world/chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok)), out = [];
  await ask({ type: 'init', height: buffer(readFileSync(inPublic('map/height.bin'))), look: true, list: true });
  if (existsSync(inPublic('south/height.bin'))) await work({ type: 'south', height: buffer(readFileSync(inPublic('south/height.bin'))) });
  for (const [from, i, j] of workerData) {
    const { r, bins, error } = await ask({ type: 'stock', from, i, j });
    if (error) throw new Error(`${from} ${i}_${j}: ${error}`);
    out.push([r, bins]);
  }
  parentPort.postMessage(out);
}

/** kinds: by kind [x, z, name], in metres. bins: [x, z] of every big one at a kerb. */
export async function places(sheets) {
  const of = new Map(sheets.flatMap((from) => readdirSync(inPublic(`${from}/c`)).map((f) => [f, [from, ...f.split(/[_.]/, 2).map(Number)]]))), all = [...of.values()], n = Math.min(availableParallelism(), 8), kinds = {}; // what both sheets of Athens have is drawn from the second, see `sheet` in city.js
  const parts = await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: all.filter((_, i) => i % n === k) }).once('message', ok).once('error', no))));
  for (const [r] of parts.flat()) for (const [kind, l] of Object.entries(r)) (kinds[kind] ??= new Map(), l.forEach(([x, z, name]) => kinds[kind].set(`${Math.round(x)} ${Math.round(z)}`, [Math.round(x), Math.round(z), name])));
  const { FUEL } = await says('fuel-map.js');
  if (FUEL) kinds.fuel = new Map(FUEL.map(([x, z]) => [`${x} ${z}`, [Math.round(x), Math.round(z), '']])); // no shops: they have a plot of their own
  return { bins: parts.flat().flatMap(([, bins]) => bins), kinds: Object.fromEntries(Object.entries(kinds).map(([kind, l]) => [kind, [...l.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1])])) };
}
/** The same as it is sent: x in steps, z, and the names, one to a line. */
export const packed = (kinds) => Object.fromEntries(Object.entries(kinds).map(([kind, l]) => [kind, [l.map((p, k) => p[0] - (k ? l[k - 1][0] : 0)), l.map((p) => p[1]), l.map((p) => p[2]).join('\n')]]));
/** Writes it beside the other pieces. */
export async function atlas(sheets) {
  const began = performance.now(), { kinds: all, bins } = await places(sheets), { graph, places: p } = whole(), stops = rounds(new Nav().read(graph, p), bins), what = JSON.stringify(packed(all));
  writeFileSync(inPublic('pieces/atlas.json'), what);
  writeFileSync(inPublic('pieces/rounds.bin'), stops); // for the city server alone: where the refuse lorry stops
  console.log(`${Object.entries(all).map(([kind, l]) => `${l.length} ${kind}`).join(', ')}, ${Math.round(what.length / 1024)} KB, ${stops.length / 6} stops for ${bins.length} bins, in ${((performance.now() - began) / 1000).toFixed(1)} s`);
}
