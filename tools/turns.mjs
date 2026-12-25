// Which turns come up most, for lib/turns.json: «Δεξιά στη Σταδίου» is recorded whole, name and all, and there are too many streets to record them all (lib/streets.ts).
// Lets passengers get in where players meet them, sends them where the game would, drives them there and counts what they say on the way. On 87 rides from the log of 24 December 2026 it was right within two per cent.
// To be run again when the map gets new streets. What stays in the list keeps its recording.   usage: node tools/turns.mjs [how many] [shifts]
import { readFileSync, writeFileSync } from 'node:fs';
import { SPAWNS } from '../server/spawns.ts';
import { rnd } from './geo.mjs';

const [MOST = 520, SHIFTS = 6000] = process.argv.slice(2).map(Number), RIDES = [1, 1, 1, 1, 1, 3, 3, 3, 8, 8]; // on ten shifts
Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), location: new URL('http://localhost/?q=light') });
let n = 0;
Math.random = () => rnd(++n, 7); // the same list every time
const { Nav } = await import('../src/game/nav.js'), { Way } = await import('../src/game/way.js'), { Fares } = await import('../src/game/fares.js'), { unrecorded } = await import('../src/game/doors.js');
const read = (f) => JSON.parse(readFileSync(new URL(`../public/map/${f}.json`, import.meta.url), 'utf8')), nav = new Nav().read(read('graph'), read('places'));
const known = nav.places.famous.filter((f) => !unrecorded(f[1])).map((f) => [f[0].split(',')[0], f[1], f[2] / 10, f[3] / 10]), ways = new Way(nav, known), count = new Map();

const cap = (s) => s[0].toUpperCase() + s.slice(1), pick = (a) => a[Math.floor(Math.random() * a.length)];
const say = (el, en, end = '.') => { const k = cap(el) + end; count.set(k, [(count.get(k)?.[0] || 0) + 1, cap(en) + end]); };
/** A cab that has just taken somebody in, a few streets from there. */
function cab(x, z) {
  const a = Math.random() * 7, r = Math.random() * 260, ok = (e) => e.main && e.cls < 5, h = nav.nearest(x + Math.cos(a) * r, z + Math.sin(a) * r, 200, ok) || nav.nearest(x, z, 300, ok);
  const [px, pz, dx, dz] = nav.at(h.e, h.s, h.e.one || Math.random() < 0.5 ? 1 : -1);
  return { x: px, z: pz, h: Math.atan2(dz, dx) };
}
for (let k = 0; k < SHIFTS; k++) {
  const f = Object.assign(Object.create(Fares.prototype), { ways, known, good: 0, lately: [], tourist: false }), [, x, z] = pick(SPAWNS);
  let at = { x, z };
  for (const rides = pick(RIDES); f.good < rides; f.good++) {
    let car = cab(at.x, at.z);
    f.g = { nav, car, sound: { recorded: () => true } };
    const to = (at = f.destination());
    for (let w, i = 0; i < 25 && (w = ways.plan(car, to))?.turns.length; i++) {
      const t = w.turns[0], leg = w.legs[t.span[1]], [el, en] = ways.act(t), on = t.at > 550 && w.on && ways.now(w).find((l) => /^Όλο ευθεία στ/.test(l[0]));
      if (t.street) say(el, en);
      else if (t.stay) say(el.split(', ')[1], en.split(', ')[1]);
      if (on) say(...on.map((s) => s.split(',')[0]), ',');
      if (leg.e === to.e) break;
      const [cx, cz, dx, dz] = nav.at(leg.e, Math.min(leg.e.len * 0.6, 12), leg.dir);
      car = { x: cx, z: cz, h: Math.atan2(dz, dx) };
    }
  }
}
const all = [...count].sort((a, b) => b[1][0] - a[1][0]), sum = (l) => l.reduce((s, [, [m]]) => s + m, 0), best = all.slice(0, MOST), lines = best.map(([el, [, en]]) => [el, en]);
writeFileSync(new URL('../lib/turns.json', import.meta.url), `[\n${lines.map((l) => ' ' + JSON.stringify(l)).join(',\n')}\n]\n`);
console.log(`${best.length} of ${all.length} turns, ${Math.round((sum(best) / sum(all)) * 100)}% of what is said, ${lines.reduce((s, [el, en]) => s + el.length * 4 + en.length, 0)} letters in all voices`);
