// What is for sale: the plain pass, for as long as one chooses, the finer one (src/game/fine.js), and answers on top for whoever has either. Prices, hours and answers stand in these two places and nowhere else.
import * as FINE from '../src/game/fine.js';

/** answers: how often the passengers answer with it. Those that were sold before 26 December 2026 say nothing of that, and are good for PAYING (lib/guard.ts). */
export type Pass = { hours: number; cents: number; answers?: number; fine?: boolean; was?: number }; // was: the price for everybody else
export type Pack = { answers: number; cents: number };
export type Offer = { passes: readonly Pass[]; fine: Pass; packs?: readonly Pack[] };
export const PLAIN: readonly Pass[] = [{ hours: 168, cents: 220, answers: 100 }, { hours: 720, cents: 430, answers: 300 }]; // the first is the cheapest: «από».
export const DEAR: Pass = { hours: FINE.HOURS, cents: FINE.CENTS, answers: FINE.ANSWERS, fine: true };
/** The owner wants these almost at cost. One cent an answer: after VAT and what Stripe keeps 0.69 is left of it, and an answer took 0.62 on 25 December 2026 (lib/money.ts). They are never over. */
export const PACKS: readonly Pack[] = [{ answers: 350, cents: 350 }, { answers: 575, cents: 550 }];

/** The longer plain one for less, once, for whoever has driven for so many seconds and has no pass (soon() in lib/pay.ts). That it is two hours they read on a receipt (src/ui/hud.js) and on the page that sells it (src/ui/sale.js). The owner wants it heavily discounted. After VAT and Stripe 1.41 is left of it: with half of the answers 0.48, and with all of them it costs us 0.45. */
export const DEAL: Pass = { ...PLAIN[1], cents: 220, was: PLAIN[1].cents }, DRIVEN = 2 * 3600;

/** What was for sale until then. */
const WAS: Offer = { passes: [{ hours: 4, cents: 190 }, { hours: 48, cents: 320 }], fine: { hours: 168, cents: 550, fine: true } };
/** And until noon of 25 December 2026, with the short one as it was until the day before, and then until that evening. */
const BEFORE: readonly Pass[] = [{ hours: 4, cents: 120 }, { hours: 48, cents: 270 }, { hours: 8, cents: 120 }, { hours: 4, cents: 180 }, { hours: 48, cents: 350 }, ...WAS.passes, WAS.fine];
const GONE = Date.parse('2026-12-29T00:00:00+02:00'); // from then on nobody gets them any more, and they can be taken out here

/** What a page can show. knows: that answers run out. One from before 26 December 2026 does not: it goes on showing what was for sale until then, and sells it. deal: they get the longer one for less, and then the week, for the same money, makes no sense any more. */
export const offer = (knows: boolean, deal = false, now = Date.now()): Offer => (knows || now >= GONE ? { passes: deal ? [DEAL] : PLAIN, fine: DEAR, packs: PACKS } : WAS);

/** What a page asked for, or null if that is not for sale. It says what it shows, hours and price. One from before 25 December 2026 says no price, and one from before one could choose no hours either: that showed the price of the longer one. Of the finer one no page said anything more until 26 December 2026. */
export function wanted({ fine = false, hours, cents }: { fine?: boolean; hours?: number; cents?: number }, now = Date.now()): Pass | null {
  const before = now < GONE ? BEFORE : [];
  if (cents === undefined) return before.find((p) => !!p.fine === fine && (fine || p.hours === (hours ?? 48))) || (fine ? DEAR : null); // of the finer one it has shown what offer() says now
  return [...PLAIN, DEAR, ...before].find((p) => !!p.fine === fine && p.hours === hours && p.cents === cents) || null;
}
/** Whether that is the one for less, which not everybody gets. */
export const reduced = ({ hours, cents }: { hours?: number; cents?: number }) => hours === DEAL.hours && cents === DEAL.cents;
/** The same for answers on top. */
export const packed = ({ answers, cents }: { answers?: number; cents?: number }): Pack | null => PACKS.find((p) => p.answers === answers && p.cents === cents) || null;

/** Payments that were begun before one could choose say nothing about the hours: they were for a day, or two with the finer cab. */
export const OLD = { plain: 24, fine: 48 };
