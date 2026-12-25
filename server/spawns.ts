// Where a shift starts: one of the places in src/cities/<id>/roads.js.
import { ROADS } from '#here';

export type Spawn = [name: string, x: number, z: number];
export const SPAWNS = ROADS.spawns as Spawn[];
const ROOM = 40, MEET = 900, ALONE = 3; // metres to the nearest cab, and those within which one is likely to come across another; a place with nobody that near is as good as one with three

/** Where somebody drives close by, so that cabs meet, but as few as possible, so that they do not all do so in the same streets. Never on top of anybody.
    closed: is the street there closed, or about to be? */
export function spawn(cabs: [x: number, z: number][], chance = Math.random, closed: (x: number, z: number) => boolean = () => false): Spawn {
  const open = SPAWNS.filter(([, x, z]) => !closed(x, z)), all = (open.length ? open : SPAWNS).map((s) => {
    const far = cabs.map(([x, z]) => Math.hypot(x - s[1], z - s[2]));
    return { s, d: Math.min(...far), n: far.filter((d) => d < MEET).length || ALONE }; // d: Infinity when nobody is driving
  });
  const free = all.filter((p) => p.d > ROOM), least = Math.min(...free.map((p) => p.n)), best = free.filter((p) => p.n === least);
  return best.length ? best[Math.floor(chance() * best.length)].s : all.sort((a, b) => b.d - a.d)[0].s;
}
