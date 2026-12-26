// Which turns come up most, for lib/turns.json: «Δεξιά στη Σταδίου» is recorded whole, name and all, and there are too many streets to record them all (lib/streets.ts).
// Lets passengers get in where players meet them, sends them where the game would, drives them there and counts what they say on the way. On 87 rides from the log of 24 December 2026 it was right within two per cent.
// To be run again when the map gets new streets. What stays in the list keeps its recording.   usage: node tools/turns.mjs [how many] [shifts]
// For the southern suburbs, lib/turns-south.json: what comes on top for whoever drives there.          node tools/turns.mjs south [how many] [shifts]
// For the places where shifts start (server/spawns.ts), lib/turns-ring.json: what comes on top of both, the first ride before all others.   node tools/turns.mjs ring [how many] [shifts]
// For another city, src/cities/<id>/turns.json: the one list that it has, and all of it comes with the game.                              CITY_ID=thessaloniki npx tsx tools/turns.mjs [how many] [shifts]
import { readFileSync, writeFileSync } from 'node:fs';
import { CITY } from '#here';
import { SPAWNS } from '../server/spawns.ts';
import { rnd } from './grid.mjs';

const OWN = !!CITY.files, SOUTH = process.argv[2] === 'south', RING = process.argv[2] === 'ring', [MOST = RING ? 120 : 520, SHIFTS = SOUTH ? 1200 : RING ? 2000 : 6000] = process.argv.slice(SOUTH || RING ? 3 : 2).map(Number);
const FIRST = 12; // so much more counts what is said on the first ride, with RING
const RIDES = SOUTH ? [2, 3, 4, 5, 6] : [1, 1, 1, 1, 1, 3, 3, 3, 8, 8]; // on that many shifts. In the south the first is the way there
Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), location: new URL('http://localhost/?q=light') });
let n = 0;
Math.random = () => rnd(++n, 7); // the same list every time
const { Nav } = await import('../src/game/nav.js'), { Way } = await import('../src/game/way.js'), { Fares } = await import('../src/game/fares.js'), { unrecorded } = await import('../src/game/doors.js'), { both } = await import('../src/game/sheets.js'), { away } = await import('../src/game/south.js');
const read = (f) => JSON.parse(readFileSync(new URL(`../${f}.json`, import.meta.url), 'utf8')), sheet = (n) => ({ graph: read(`public/${n}/graph`), places: read(`public/${n}/places`), stops: read(`public/${n}/stops`) });
const { graph, places } = OWN ? (await import('./whole.mjs')).whole() : SOUTH || RING ? both(sheet('map'), sheet('south')) : sheet('map'), nav = new Nav().read(graph, places), had = new Set([...(SOUTH || RING ? read('lib/turns') : []), ...(RING ? read('lib/turns-south') : [])].map(([el]) => el));
const known = nav.places.famous.filter((f) => !unrecorded(f[1])).map((f) => [f[0].split(',')[0], f[1], f[2] / 10, f[3] / 10]), ways = new Way(nav, known), count = new Map();

const cap = (s) => s[0].toUpperCase() + s.slice(1), pick = (a) => a[Math.floor(Math.random() * a.length)];
let worth = 1;
const say = (el, en, end = '.') => { const k = cap(el) + end; count.set(k, [(count.get(k)?.[0] || 0) + worth, cap(en) + end]); };
/** A cab that has just taken somebody in, a few streets from there. */
function cab(x, z) {
  const a = Math.random() * 7, r = Math.random() * 260, ok = (e) => e.main && e.cls < 5, h = nav.nearest(x + Math.cos(a) * r, z + Math.sin(a) * r, 200, ok) || nav.nearest(x, z, 300, ok);
  const [px, pz, dx, dz] = nav.at(h.e, h.s, h.e.one || Math.random() < 0.5 ? 1 : -1);
  return { x: px, z: pz, h: Math.atan2(dz, dx) };
}
for (let k = 0; k < SHIFTS; k++) {
  const f = Object.assign(Object.create(Fares.prototype), { ways, known, good: SOUTH ? 4 + Math.floor(Math.random() * 8) : 0, done: 0, lately: [], tourist: false }), [, x, z] = pick(SPAWNS);
  let at = { x, z };
  for (let ride = 0, rides = pick(RIDES); ride < rides; ride++, f.good++, f.done++) {
    worth = RING && !ride ? FIRST : 1;
    let car = cab(at.x, at.z);
    if (SOUTH && ride && away(car)) break; // back in the centre
    f.g = { nav, car, sound: { recorded: () => true } };
    do at = f.destination(); while (SOUTH && !ride && away(at));
    const to = at;
    for (let w, i = 0; i < (SOUTH || RING ? 40 : 25) && (w = ways.plan(car, to))?.turns.length; i++) {
      const t = w.turns[0], leg = w.legs[t.span[1]], [el, en] = ways.act(t), on = t.at > 550 && w.on && ways.now(w).find((l) => /^Όλο ευθεία στ/.test(l[0]));
      if (t.kind === 'under' || t.kind === 'bridge'); // said without a name
      else if (t.street) say(el, en);
      else if (t.stay) say(el.split(', ')[1], en.split(', ')[1]);
      if (on) say(...on.map((s) => s.split(',')[0]), ',');
      if (leg.e === to.e) break;
      const [cx, cz, dx, dz] = nav.at(leg.e, Math.min(leg.e.len * 0.6, 12), leg.dir);
      car = { x: cx, z: cz, h: Math.atan2(dz, dx) };
    }
  }
}
const all = [...count].sort((a, b) => b[1][0] - a[1][0]), sum = (l) => l.reduce((s, [, [m]]) => s + m, 0), best = all.filter(([el]) => !had.has(el)).slice(0, MOST), lines = best.map(([el, [, en]]) => [el, en]);
writeFileSync(new URL(OWN ? `../src/cities/${CITY.id}/turns.json` : `../lib/turns${SOUTH ? '-south' : RING ? '-ring' : ''}.json`, import.meta.url), `[\n${lines.map((l) => ' ' + JSON.stringify(l)).join(',\n')}\n]\n`);
const before = sum(all.filter(([el]) => had.has(el)));
console.log(`${best.length} of ${all.length} turns, ${Math.round(((before + sum(best)) / sum(all)) * 100)}% of what is said${SOUTH || RING ? `, ${Math.round((before / sum(all)) * 100)}% without them` : ''}, ${lines.reduce((s, [el, en]) => s + el.length * 4 + en.length, 0)} letters in all voices`);
