import { FIRST } from '../src/cities/signs.js';
import type { Id } from './city';
import type { Settings } from './settings';

/** Who may drive in a city: only the admin (off), whoever has a pass or a code (pass), which is for the first hours of a new one, or everybody (all). With pass and all, everybody sees it. */
export type Doors = 'off' | 'pass' | 'all';
export const DOORS: readonly Doors[] = ['off', 'pass', 'all'];
export const doors = (id: Id, { open, members }: Pick<Settings, 'open' | 'members'>): Doors => (id === FIRST ? 'all' : !open.includes(id) ? 'off' : members ? 'pass' : 'all');
