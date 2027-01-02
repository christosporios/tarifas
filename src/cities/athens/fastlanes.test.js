// Nothing stands on a lane of the fast roads round Athens, over the whole map: lamps stood on the road beside exits (the owner, 2 Jan 2027). `npx tsx --no-wasm-code-gc --test src/cities/athens/fastlanes.test.js`
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { fast } from '../../../tools/motorway.mjs';
import { whole } from '../../../tools/halfup.mjs';
import { open } from '../../../tools/patch.mjs';
import { plazas } from '../../../tools/plazas.mjs';
import { inPublic } from '../../../tools/whole.mjs';
import { liftAt, onStreet } from '../../game/decks.js';
import { KINDS } from '../../world/motorway.js';

const Q = 50, INTO = 0.3, LAMP = [0, 1]; // metres from the edge of the road to the line along it
const nav = whole(), { all } = fast(nav), ours = new Set(all), tolled = new Set(plazas(nav).flatMap((p) => p.edges.map(({ e }) => e)));
/** How many metres that place is inside the lanes of one of them, at its own height. */
function into(x, z, up = 0) {
  let most = -9;
  for (const { e } of nav.hash.query(x - 20, z - 20, x + 20, z + 20)) {
    if (!ours.has(e) || tolled.has(e)) continue; // a toll station is narrower at both ends (plazas.mjs)
    const [d, s] = onStreet(e, x, z);
    if (Math.abs(liftAt(e, s) - up) < 1.3) most = Math.max(most, e.hw - d);
  }
  return most;
}
const found = {}, say = (what, x, z, up) => { const d = into(x, z, up); if (d > INTO) (found[what] ??= []).push(`${Math.round(x)},${Math.round(z)} (${d.toFixed(1)} m)`); };
let pieces = 0;
for (const f of fs.readdirSync(inPublic('attica/c'))) {
  const [i, j] = f.split('.')[0].split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  if (![...nav.hash.query(ox, oz, ox + CHUNK, oz + CHUNK)].some(({ e }) => ours.has(e))) continue;
  const c = open(inPublic(`attica/c/${f}`)), rows = (a, w, back) => { for (let k = 0; k < (a?.length || 0); k += w) back(a.slice(k, k + w)); }, at = (x, z) => [ox + x / Q, oz + z / Q];
  pieces++;
  rows(c.s.lamps, 4, ([x, z, , kind]) => { if (LAMP.includes(kind)) say('lamps', ...at(x, z)); else if (kind > 9) say('lamps on bridges', ...at(x, z), (kind - 10) / Q - 0.85); });
  rows(c.s.trees, 4, ([x, z]) => say('trees', ...at(x, z)));
  rows(c.s.cars, 4, ([x, z]) => say('parked cars', ...at(x, z)));
  rows(c.s.way, 8, ([a, b, u, v, kind, up]) => { if (kind !== KINDS.TOLL && kind !== KINDS.WIRE && kind !== KINDS.MAST) say('rails and walls', ...at((a + u) / 2, (b + v) / 2), up / 100); });
  for (const k of ['traffic', 'signs', 'halts', 'kiosks']) for (const [x, z] of c[k] || []) say(k, ...at(x, z));
}
test('no lamp, sign, rail, tree or parked car stands on a lane of a fast road', () => {
  assert.ok(pieces > 300, `${pieces} pieces`);
  assert.deepEqual(Object.fromEntries(Object.entries(found).map(([k, l]) => [k, [l.length, ...l.slice(0, 5)]])), {});
});

test('no slip road wanders off where it was moved over to run beside another road: see MOST and STEER in tools/merges.mjs', () => {
  const wrong = [], slips = all.filter((e) => e.one && !nav.names[e.name]?.[0] && e.len > 12);
  assert.ok(slips.length > 300, `${slips.length}`);
  for (const e of slips) {
    let there = 0, back = 0; // how far it turns to the left and to the right, in all
    for (let s = 8; s < e.len; s += 8) { const [, , a, b] = nav.at(e, s - 8), [, , c, d] = nav.at(e, s), t = Math.atan2(a * d - b * c, a * c + b * d); t > 0 ? (there += t) : (back -= t); }
    if (Math.min(there, back) > 1.1) wrong.push(`${e.i} at ${nav.at(e, e.len / 2).slice(0, 2).map(Math.round)} (${there.toFixed(1)}, ${back.toFixed(1)})`);
  }
  assert.deepEqual(wrong, []);
});
