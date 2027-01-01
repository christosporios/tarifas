// Whoever gets in can be brought where they want to go. src/game/way.js leaves the signs out of account when there is no way that keeps to them, so that nobody notices in the game: here that counts as none.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'volos'; // before anything asks which city it is: every test file is a process of its own
const [{ everything }, { inPublic }, { Way, called }, { asksDoor, asksPlace, goes, named }, { default: ROADS }, { BANS }] = await Promise.all(['../../../tools/dividers.mjs', '../../../tools/whole.mjs', '../../game/way.js', '../../game/doors.js', './roads.js', './bans.js'].map((f) => import(f)));

test('a cab gets to every place and address that is asked for, and away again, without breaking a sign', { skip: !existsSync(inPublic('map/graph.json')) && 'its map is not here yet' }, () => {
  const nav = everything(), ways = new Way(nav), said = new Set(Object.values(JSON.parse(readFileSync(new URL('./asked.json', import.meta.url), 'utf8'))).flatMap(Object.keys)), { route } = ways;
  let broken = false;
  ways.heed(BANS);
  ways.route = function (from, h, dest, bans = this.bans) { broken ||= !bans; return route.call(this, from, h, dest, bans); };
  const at = (name, x, z, i) => { const e = nav.edges[i], hit = nav.nearest(x / 10, z / 10, 25, (q) => q === e); return { name, x: x / 10, z: z / 10, e, s: hit ? hit.s : e.len / 2 }; };
  const famous = nav.places.famous.map(([to, , x, z, e]) => at(to, x, z, e)), places = nav.places.landmarks.filter((l) => goes(l) && said.has(named(asksPlace(l[0], called(nav.names[l[3]])[0])))).map((l) => at(l[0], l[4], l[5], l[6]));
  const doors = nav.places.addresses.filter(([street, no]) => said.has(named(asksDoor(nav.names[street][0], no)))).map(([street, no, x, z, e]) => at(`${nav.names[street][0]} ${no}`, x, z, e));
  assert.deepEqual([famous.length, places.length, doors.length].map((n, k) => n >= [60, 35, 700][k]), [true, true, true]);
  const starts = ROADS.spawns.map(([name, x, z]) => { const hit = nav.nearest(x, z, 60, (e) => e.main && e.cls < 6); return { name, x: hit.x, z: hit.z, e: hit.e, s: hit.s }; }), lost = [];
  const goesTo = (a, b) => { const [, , dx, dz] = nav.at(a.e, a.s, 1); (broken = false), (ways.route(a, Math.atan2(dz, dx), b) && !broken) || lost.push(`${a.name} - ${b.name}`); };
  [...famous, ...places, ...doors].forEach((to, k) => { goesTo(starts[k % starts.length], to), goesTo(to, starts[(k * 5 + 2) % starts.length]); });
  assert.deepEqual(lost, []);
});
