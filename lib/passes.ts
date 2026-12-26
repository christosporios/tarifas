// What is for sale: the plain pass, for as long as one chooses, and the finer one (src/game/fine.js). Prices and hours stand in these two places and nowhere else. How much talking a pass is good for is the same for all of them: PAYING in lib/guard.ts.
import * as FINE from '../src/game/fine.js';

export type Pass = { hours: number; cents: number; fine?: boolean; was?: number }; // was: the price for everybody else
export const PLAIN: readonly Pass[] = [{ hours: 168, cents: 290 }, { hours: 720, cents: 430 }];
export const DEAR: Pass = { hours: FINE.HOURS, cents: FINE.CENTS, fine: true };
/** The month for less, once, for whoever has driven for so many seconds and has no pass (soon() in lib/pay.ts). That it is two hours they read on a receipt (src/ui/hud.js). The price is the owner's choice. After VAT and Stripe 2.40 is left of 3.50, which is 387 answers at what one took on 25 December 2026 (lib/money.ts). */
export const DEAL: Pass = { ...PLAIN[1], cents: 350, was: PLAIN[1].cents }, DRIVEN = 2 * 3600;
/** What there is for them: that one, and of the others what costs less still. */
export const REDUCED: readonly Pass[] = [...PLAIN.filter((p) => p.cents < DEAL.cents), DEAL];

/** What was for sale before there was a week and a month. Until noon of 25 December 2026, with the short one as it was until the day before, then until that evening, and then until these: only for pages that were opened by then and still show it. */
const BEFORE: readonly Pass[] = [{ hours: 4, cents: 120 }, { hours: 48, cents: 270 }, { hours: 8, cents: 120 }, { hours: 4, cents: 180 }, { hours: 48, cents: 350 }, { hours: 4, cents: 190 }, { hours: 48, cents: 320 }];
const GONE = Date.parse('2026-12-30T00:00:00+02:00'); // from then on nobody gets them any more, and they can be taken out here
/** The finer one as it was until 26 December 2026. A page that was opened before then says no price for it, and showed this one. */
const WAS: Pass = { ...DEAR, cents: 550 };

/** What a page asked for, or null if that is not for sale. It says what it shows, hours and price. One from before noon of 25 December 2026 says no price, and one from before one could choose no hours either: that showed the price of the longer one. For the finer one a page says the price since 26 December 2026. */
export function wanted({ fine, hours, cents }: { fine?: boolean; hours?: number; cents?: number }, now = Date.now()): Pass | null {
  if (fine) return cents === DEAR.cents ? DEAR : cents === undefined ? (now < GONE ? WAS : DEAR) : null;
  const before = now < GONE ? BEFORE : [];
  return (cents === undefined ? before.find((p) => p.hours === (hours ?? 48)) : [...PLAIN, ...before].find((p) => p.hours === hours && p.cents === cents)) || null;
}
/** Whether that is the one for less, which not everybody gets. */
export const reduced = ({ hours, cents }: { hours?: number; cents?: number }) => hours === DEAL.hours && cents === DEAL.cents;

/** Payments that were begun before one could choose say nothing about the hours: they were for a day, or two with the finer cab. */
export const OLD = { plain: 24, fine: 48 };
