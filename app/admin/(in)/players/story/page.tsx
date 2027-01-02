import type { Metadata } from 'next';
import { plays, requireReader } from '@/lib/admin';
import { READINGS, settled } from '@/lib/settings';
import { type Half, told } from '@/lib/story';
import { TRIALS } from '@/lib/trials';
import { Gauge } from '../../charts';
import { Head } from '../../head';
import { cents, n1 } from '../../say';
import { tabs } from '../tabs';
import { Mine, Tell } from './form';

export const metadata: Metadata = { title: 'Ιστορία που συνεχίζει' };
const SAYS = { early: ['pill pass', 'Νωρίς ακόμα'], uneven: ['pill bad', 'Κάτι δεν πάει καλά'], better: ['pill', 'Η ιστορία βοηθάει'], worse: ['pill bad', 'Η ιστορία κάνει κακό'], same: ['pill off', 'Καμία διαφορά'] } as const;
const each = (n: number, h: Half) => (h.people ? n1(n / h.people) : '–');
const points = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${n1(Math.abs(v * 100))}`;

const Row = ({ name, h }: { name: string; h: Half }) => <tr><td>{name}</td><td className="n">{n1(h.people)}</td><td className="n">{each(h.rides, h)}</td><td className="n">{each(h.minutes, h)}</td><td className="n">{h.due ? `${n1((h.next / h.due) * 100)}%` : '–'}</td><td className="n">{h.buyers ? `${n1(h.buyers)}, ${cents(h.cents / 100)}` : '–'}</td></tr>;
/** One of the two trials, once somebody is in it. */
function Trial({ name, first, t, per }: { name: string; first: string; t: Awaited<ReturnType<typeof told>>['half']; per: number }) {
  if (!(t.on.people + t.off.people)) return null;
  return (
    <section>
      <header><h2>{name}</h2><span className={SAYS[t.says][0]}>{SAYS[t.says][1]}</span></header>
      <div className="wide"><table>
        <thead><tr><th>{first}</th><th className="n">Παίκτες</th><th className="n">Κούρσες ο καθένας</th><th className="n">Λεπτά ο καθένας</th><th className="n">Ξανάπαιξαν την επομένη</th><th className="n">Αγόρασαν πάσο</th></tr></thead>
        <tbody><Row name="Με ιστορία" h={t.on} /><Row name="Όπως πριν" h={t.off} /></tbody>
      </table></div>
      <p className="under">Την απόφαση τη δίνει το αν ξανάπαιξαν την επομένη, όταν η κάθε ομάδα έχει {n1(per)} παίκτες που πέρασε η επομένη τους.{t.apart && t.says !== 'early' ? ` Διαφορά ${points(t.apart.by)} στους 100, και μπορεί να είναι από ${points(t.apart.from)} έως ${points(t.apart.to)}.` : ''}</p>
    </section>
  );
}

/** The story that goes on between rides (lib/story.ts): what it did today, how the trial goes, the switch, and a way to try it alone. */
export default async function Page() {
  await requireReader();
  const [t, s, me, more] = await Promise.all([told(), settled(), plays(), tabs()]), { today, half, nine } = t, full = t.most ? today.readings / t.most : 1;
  return (
    <>
      <Head title="Παίκτες" more={more}><span className="sign all">Όλες οι πόλεις</span></Head>
      <div className="board">
        <section>
          <header><h2>Τι κάνει</h2></header>
          <p className="lead">Πριν από την τρίτη κούρσα με κουβέντα, και μετά κάθε πέντε, το Claude διαβάζει τι ειπώθηκε και αφήνει ένα ή δύο μικρά πράγματα για επόμενους πελάτες. Κάποιος τα αναφέρει μέσα στην κουβέντα, με μία πρόταση, και ποτέ σε δύο κούρσες στη σειρά.</p>
          <p>Σήμερα διάβασε {today.readings === 1 ? '1 φορά' : `${n1(today.readings)} φορές`}, από {n1(t.most)} το πολύ, και {today.brought === 1 ? '1 πελάτης είχε κάτι να πει' : `${n1(today.brought)} πελάτες είχαν κάτι να πουν`}. Κόστισε {today.cost.toLocaleString('el', { style: 'currency', currency: 'USD' })}.</p>
          <Gauge part={full} warn={full > 0.8} />
        </section>
        <Mine key={String(!!me && s.storyFor.includes(me))} known={!!me} on={!!me && s.storyFor.includes(me)} />
        <Tell key={`${s.story} ${s.storyShare} ${s.storyReadings}`} now={s.story} share={s.storyShare} readings={s.storyReadings} most={READINGS} />
        <Trial name="Η δοκιμή με 9 στους 10" first="Ομάδα" t={nine} per={TRIALS.storyMost.per} />
        <Trial name="Η δοκιμή με τους μισούς" first="Μισό" t={half} per={TRIALS.story.per} />
      </div>
    </>
  );
}
