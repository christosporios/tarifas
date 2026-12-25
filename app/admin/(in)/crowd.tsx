import type { Moment } from '@/lib/crowd';
import { Columns } from './charts';
import { n1 } from './say';

const who = ({ online, waiting }: Moment['full']) => `${n1(online)} ${online === 1 ? 'οδηγούσε' : 'οδηγούσαν'}, ${n1(waiting)} στην ουρά`;
/** Who drove, and on top of them who waited, in the fullest minute of each stretch of time. */
export function Crowd({ title, list, when, ends }: { title?: string; list: Moment[]; when: (m: Moment) => string; ends: string[] }) {
  const all = ({ full }: Moment) => full.online + full.waiting, most = list.reduce((a, b) => (all(b) > all(a) ? b : a));
  return (
    <Columns title={title} sub={all(most) ? `Οι πιο πολλοί: ${n1(all(most))}, ${when(most)}` : 'Κανείς σε αυτό το διάστημα'} kinds={['Οδηγούσαν', 'Στην ουρά']} unit={['μαζί', 'μαζί']} ends={ends}
      data={list.map((m) => ({ at: when(m), n: all(m), over: m.full.waiting, more: all(m) ? who(m.full) : undefined }))} />
  );
}
