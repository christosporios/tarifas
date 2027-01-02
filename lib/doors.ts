import { FIRST } from '../src/cities/signs.js';
import type { Id } from './city';
import type { Settings } from './settings';

/** Who may drive in a city: only the admin (off), whoever has a pass or a code (pass), which is for the first hours of a new one, or everybody (all). With pass and all, everybody sees it. */
export type Doors = 'off' | 'pass' | 'all';
export const DOORS: readonly Doors[] = ['off', 'pass', 'all'];
export const doors = (id: Id, { open, members }: Pick<Settings, 'open' | 'members'>): Doors => (id === FIRST ? 'all' : !open.includes(id) ? 'off' : members ? 'pass' : 'all');
/** Those of these cities that should answer and do not. What is added up without them is too little, and looked on 2 January 2027 as if most drivers had gone, while the cities were only slow to answer. */
export const silent = <T extends { doors: Doors; now: unknown }>(list: T[]) => list.filter((t) => !t.now && t.doors !== 'off');
/** Whether the start page leads whoever last drove in this city back there. While it is only for those with a pass, whoever has none would stand before its door at every visit, and not drive at all.
    asked: what the address says. A payment that comes back, and a code, are a pass. */
export const leads = async (is: Doors, asked: { pay?: unknown; code?: unknown }, held: () => Promise<unknown>) => is !== 'pass' || !!asked.pay || !!asked.code || !!(await held().catch(() => null));
