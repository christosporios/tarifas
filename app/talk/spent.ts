import { GIVEN, type Paid } from '@/lib/guard';
import { answers } from '@/src/game/lasts.js';

/** They have had every answer of their pass, and the page says so, or they take it for broken: how many those were, of the last one if there are several, or 'today' if there are more tomorrow. */
export const spent = ({ pots }: Pick<Paid, 'pots'>): number | 'today' => {
  const last = pots.at(-1);
  return pots.some((p) => p.free && !p.once) ? 'today' : last?.free ? GIVEN : answers(last?.hours || 0);
};
