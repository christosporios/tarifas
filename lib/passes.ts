// What is for sale: the plain pass, for as long as one chooses, and the finer one (src/game/fine.js). Prices and hours stand in these two places and nowhere else. How much talking a pass is good for is the same for all of them: PAYING in lib/guard.ts.
import * as FINE from '../src/game/fine.js';

export type Pass = { hours: number; cents: number; fine?: boolean };
export const PLAIN: readonly Pass[] = [{ hours: 4, cents: 120 }, { hours: 48, cents: 270 }];
export const DEAR: Pass = { hours: FINE.HOURS, cents: FINE.CENTS, fine: true };

/** The short one, as it was for sale until 24 December 2026, 16:50: only for pages that were opened before that and still show it. */
const BEFORE: Pass = { hours: 8, cents: 120 };

/** What a page asked for, or null if that is not for sale. Pages that were opened before one could choose ask for no hours, and showed the price of the longer one. */
export const wanted = (fine: boolean, hours?: number): Pass | null => (fine ? DEAR : hours === undefined ? PLAIN[1] : [...PLAIN, BEFORE].find((p) => p.hours === hours) || null);

/** Payments that were begun before one could choose say nothing about the hours: they were for a day, or two with the finer cab. */
export const OLD = { plain: 24, fine: 48 };
