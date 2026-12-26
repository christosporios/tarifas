import type { Moment } from '@/lib/crowd';
import { Columns } from './charts';
import { n1 } from './say';

/** The colours of who is in a city, on every chart of them: with a free licence, with a pass, waiting. */
export const CROWD = ['var(--data)', 'var(--ink)', 'var(--queue)'], NAMES = ['Με δωρεάν άδεια', 'Με πάσο', 'Στην ουρά'];
const all = ({ full }: Moment) => full.online + full.waiting;
/** The fullest of them, if anybody was there at all. */
export const fullest = (list: Moment[]) => { const m = list.reduce((a, b) => (all(b) > all(a) ? b : a)); return all(m) ? { ...m, all: all(m) } : null; };
/** Who drove with a free licence and who with a pass, and on top of them who waited, in the fullest minute of each stretch of time. licences: how many free ones the city gives now, as a line across. small: one that only shows, for a row of a table, and what it is called there. */
export function Crowd({ list, when, ends, licences, small }: { list: Moment[]; when: (m: Moment) => string; ends: string[]; licences?: number; small?: string }) {
  return (
    <Columns unit={(n) => `${n1(n)} μαζί`} colors={CROWD} ends={ends} limit={licences} kind="thin" {...(small ? { still: small, tall: 72, wide: 6, lines: 1 } : { tall: 290, wide: 14, lines: 4 })}
      data={list.map((m) => ({ at: when(m), n: [m.full.online - m.full.paid, m.full.paid, m.full.waiting], more: all(m) ? `${n1(m.full.online - m.full.paid)} με δωρεάν άδεια, ${n1(m.full.paid)} με πάσο, ${n1(m.full.waiting)} στην ουρά` : undefined }))} />
  );
}
