// All cities side by side, as they are at this moment, for the first page of /admin. Everything else there that is about one city is about the one that the panel is in.
import { SIGNS } from '../src/cities/signs.js';
import { type Headcount, type Id, built, count, everywhere } from './city';
import { type Doors, doors } from './doors';
import { settled } from './settings';
import { byCity } from './stats';

/** now: null when its city server does not answer, or there is none yet. players, rides: of today. */
export type Town = { id: Id; is: string; doors: Doors; now: Pick<Headcount, 'free' | 'paid' | 'licences' | 'waiting'> | null; players: number; rides: number };
/** players: of today in all of them, everybody once. both: of those, in more than one. */
export type Towns = { list: Town[]; players: number; both: number };

/** running: what the city servers say, where somebody has just asked them. */
export async function towns(running?: Awaited<ReturnType<typeof everywhere>>): Promise<Towns> {
  const ids = built(), [run, today, set] = await Promise.all([running || everywhere(), byCity(1), Promise.all(ids.map((id) => settled(id)))]);
  return {
    players: today.players, both: today.both,
    list: ids.map((id, i) => {
      const s = run.find((r) => r.city === id)?.now, { free, paid, licences, waiting } = s ? count(s) : ({} as Headcount), day = today.list.find((d) => d.city === id);
      return { id, is: SIGNS[id].is, doors: doors(id, set[i]), now: s ? { free, paid, licences, waiting } : null, players: day?.players || 0, rides: day?.rides || 0 };
    }),
  };
}
