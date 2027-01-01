// Words that more than one page of the panel says the same way.
import type { Mark } from '@/lib/moderate';
import type { State } from '@/lib/runs';
import { type Kind, PASS } from '@/lib/sold';

/** Why somebody was cut off on the wireless. */
export const KIND: Record<Mark, string> = { attack: 'Επίθεση σε παίκτη', hate: 'Μίσος', filth: 'Χυδαιότητα', contact: 'Στοιχεία επικοινωνίας', extreme: 'Εξτρεμισμός', young: 'Είπε ότι είναι παιδί' };
const days = (k: Kind) => `${PASS[k].hours / 24} μέρες`;
/** The passes on sale, as a line of a list names them. */
export const PASSES: Record<Kind, string> = { short: days('short'), long: days('long'), deal: `${days('deal')} με την προσφορά`, fine: `Ταρίφας Excellence, ${days('fine')}` };
/** How a package of adverts stands: «που …». */
export const STATES: Record<State, string> = { off: 'είναι σβηστό', wait: 'δεν άρχισε ακόμα', runs: 'παίζει τώρα', over: 'τελείωσε' };
/** The same on its own, and the look of that. */
export const PILL: Record<State, [string, string]> = { off: ['pill off', 'Δεν παίζει'], wait: ['pill pass', 'Δεν άρχισε ακόμα'], runs: ['pill', 'Παίζει τώρα'], over: ['pill off', 'Τελείωσε'] };
export { ago, long } from './say';
