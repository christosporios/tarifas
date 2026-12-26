// Words that more than one page of the panel says the same way.
import type { Kind as Strike } from '@/lib/moderate';
import { type Kind, PASS } from '@/lib/sold';

/** Why somebody was cut off on the wireless. */
export const KIND: Record<Strike, string> = { attack: 'Επίθεση σε παίκτη', hate: 'Μίσος', filth: 'Χυδαιότητα', contact: 'Στοιχεία επικοινωνίας' };
const days = (k: Kind) => `${PASS[k].hours / 24} μέρες`;
/** The passes on sale, as a line of a list names them. */
export const PASSES: Record<Kind, string> = { short: days('short'), long: days('long'), deal: `${days('deal')} με την προσφορά`, fine: `Ταρίφας Excellence, ${days('fine')}` };
/** So many seconds, in the two largest of days, hours and minutes that it has. */
export function long(seconds: number): string {
  const m = Math.max(1, Math.round(seconds / 60)), h = Math.floor(m / 60), d = Math.floor(h / 24), hours = (n: number) => (n === 1 ? '1 ώρα' : `${n} ώρες`);
  if (d) return `${d === 1 ? '1 μέρα' : `${d} μέρες`}${h % 24 ? ` και ${hours(h % 24)}` : ''}`;
  return h ? `${hours(h)}${m % 60 ? ` και ${m % 60}΄` : ''}` : m === 1 ? '1 λεπτό' : `${m} λεπτά`;
}
/** How long ago, from so many milliseconds. */
export const ago = (ms: number) => (ms < 60_000 ? 'λίγα δευτερόλεπτα' : long(ms / 1000));
