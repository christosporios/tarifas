import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { type Id, built } from '@/lib/city';
import { CUTS, SPAN, wireless } from '@/lib/moderate';
import { SIGNS } from '@/src/cities/signs.js';
import { Columns } from '../../charts';
import { Fresh } from '../../fresh';
import { Head } from '../../head';
import { struck } from '../../kept';
import { dayName, pick } from '../../say';
import { Strikes } from '../lines';
import { what } from '../page';

export const metadata: Metadata = { title: 'Προειδοποιήσεις στον ασύρματο' };
const DAYS = [7, 14, 30, 90];

/** Every strike of the last week, in all cities, with the button that takes it back, and how many there were day by day. */
export default async function Page({ searchParams }: PageProps<'/admin/wireless/strikes'>) {
  await requireAdmin();
  const days = pick((await searchParams).days, DAYS, 14), [w, g] = await Promise.all([wireless(), struck(days)]), many = built().length > 1;
  return (
    <>
      {w.on && <Fresh every={20} from={Date.now()} />}
      <Head title="Ασύρματος"><nav className="pick" aria-label="Διάστημα">{DAYS.map((d) => <Link key={d} href={`/admin/wireless/strikes?days=${d}`} aria-current={d === days ? 'true' : undefined}>{d} μέρες</Link>)}</nav></Head>
      <div className="board">
        <section className="c7">
          <header><h2>Προειδοποιήσεις</h2><span className="soft">{w.strikes.length > 0 && `${w.strikes.length} `}σε {SPAN} μέρες</span></header>
          {w.strikes.length ? <Strikes list={w.strikes} town={many ? (id) => SIGNS[id as Id]?.is || id : undefined} /> : <p className="soft">Καμία.</p>}
        </section>
        <div className="c5 stack">
          <section>
            <header><h2>Ανά ημέρα</h2></header>
            <Columns colors={['var(--bad)']} unit={['προειδοποίηση', 'προειδοποιήσεις']} tops={g.days.at(-1)!.n ? [g.days.length - 1] : []} ends={[dayName(g.days[0].day), dayName(g.days.at(-1)!.day)]}
              data={g.days.map((d) => ({ at: dayName(d.day), n: g.since && d.day >= g.since ? d.n : null, more: what(d) }))} />
          </section>
          <section>
            <header><h2>Τι σημαίνει μια προειδοποίηση</h2></header>
            <p>Ο οδηγός ακούει αλλά δεν μιλάει: {CUTS[0].is} την πρώτη φορά, {CUTS[1].is} τη δεύτερη μέσα σε {SPAN} μέρες, {CUTS[2].is} κάθε επόμενη. Αν την πάρετε πίσω, μιλάει ξανά αμέσως και δεν μετράει για τις επόμενες.</p>
            <p className="under"><Link className="onward" href="/admin/wireless/settings">Ρυθμίσεις του ελέγχου →</Link></p>
          </section>
        </div>
      </div>
    </>
  );
}
