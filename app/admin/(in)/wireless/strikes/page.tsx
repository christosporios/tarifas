import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { type Id, built } from '@/lib/city';
import { CUTS, GRAVE, KNOWN, SPAN, WORST, wireless } from '@/lib/moderate';
import { SIGNS } from '@/src/cities/signs.js';
import { Columns } from '../../charts';
import { Fresh } from '../../fresh';
import { Back, Head } from '../../head';
import { struck } from '../../kept';
import { SPANS, along, pick } from '../../say';
import { Strikes } from '../lines';
import { what } from '../page';

export const metadata: Metadata = { title: 'Προειδοποιήσεις στον ασύρματο' };

/** Every strike of the last week, in all cities, with the button that takes it back, and how many there were day by day. */
export default async function Page({ searchParams }: PageProps<'/admin/wireless/strikes'>) {
  await requireReader();
  const days = pick((await searchParams).days, SPANS, 14), [w, g] = await Promise.all([wireless(), struck(days)]), many = built().length > 1, names = along(g.days);
  return (
    <>
      {w.on && <Fresh every={20} from={Date.now()} />}
      <Head title="Ασύρματος"><Back days={days} to={(d) => `/admin/wireless/strikes?days=${d}`} /></Head>
      <div className="board">
        <section className="c7">
          <header><h2>Προειδοποιήσεις</h2><span className="soft">{w.strikes.length > 0 && `${w.strikes.length} `}σε {KNOWN} μέρες</span></header>
          {w.strikes.length ? <Strikes list={w.strikes} town={many ? (id) => SIGNS[id as Id]?.is || id : undefined} /> : <p className="soft">Καμία.</p>}
        </section>
        <div className="c5 stack">
          <section>
            <header><h2>Ανά {days === 1 ? 'ώρα' : 'ημέρα'}</h2></header>
            <Columns colors={['var(--bad)']} unit={['προειδοποίηση', 'προειδοποιήσεις']} tops={g.days.at(-1)!.n ? [g.days.length - 1] : []} ends={days === 1 ? names.ends : [names.at[0], names.at.at(-1)]}
              data={g.days.map((d, i) => ({ at: names.at[i], n: g.since && d.day >= g.since ? d.n : null, more: what(d) }))} />
          </section>
          <section>
            <header><h2>Τι σημαίνει μια προειδοποίηση</h2></header>
            <p>Ο οδηγός ακούει αλλά δεν μιλάει: {CUTS[0].is} την πρώτη φορά, {CUTS[1].is} τη δεύτερη μέσα σε {SPAN} μέρες, {CUTS[2].is} την τρίτη, {CUTS[3].is} κάθε επόμενη. Ρατσιστική ή ομοφοβική επίθεση σε οδηγό, απειλή και βρισιά για μάνα: τουλάχιστον {WORST.is} από την πρώτη. Επίθεση σε παιδί, σεξουαλικά λόγια για ανήλικους και κάλεσμα σε βία με ονοματεπώνυμο: τουλάχιστον {GRAVE.is}. Αν την πάρετε πίσω, μιλάει ξανά αμέσως και δεν μετράει για τις επόμενες.</p>
            <p>Όποιος ανταλλάξει στοιχεία επικοινωνίας φιλικά για πρώτη φορά βλέπει μόνο ένα μήνυμα και συνεχίζει να μιλάει. Στη λίστα γράφει «Δεν μετράει». Αν κάποιος στην κουβέντα έχει πει ότι είναι κάτω από 18, κόβεται όπως πάντα.</p>
            <p className="under"><Link className="onward" href="/admin/wireless/settings">Ρυθμίσεις του ελέγχου →</Link></p>
          </section>
        </div>
      </div>
    </>
  );
}
