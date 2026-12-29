import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { type Code, everyCode, shown } from '@/lib/codes';
import { sells, testing } from '@/lib/pay';
import { onSale } from '@/lib/prices';
import { pending } from '@/lib/refunds';
import { LEAST, MONTHS, settled } from '@/lib/settings';
import { kind } from '@/lib/sold';
import { keepPass } from '../../../actions';
import { Head } from '../../head';
import { Who } from '../../player';
import { CLOCK, at, cents, n1 } from '../../say';
import { PASSES } from '../../words';
import { Refunds } from './form';

export const metadata: Metadata = { title: 'Όλες οι αγορές' };
const MOST = 500, when = (d: Date) => at(+d, { day: 'numeric', month: 'short', ...CLOCK }), day = (d: Date) => at(+d, { weekday: 'long', day: 'numeric', month: 'long' });
const state = (c: Code) => (c.is === 'gone' ? (c.back < c.cents ? `Γύρισαν πίσω ${cents(c.back / 100)}` : 'Τα χρήματα γύρισαν πίσω') : c.is === 'good' ? `Ισχύει ως ${when(c.until!)}` : c.is === 'over' ? `Έληξε ${when(c.until!)}` : 'Δεν έχει χρησιμοποιηθεί');
const TO = { waits: 'Θα γίνει', done: 'Έγινε', kept: 'Δεν έγινε, το πάσο συνεχίζει', failed: 'Απέτυχε, κάντε την στη Stripe' };

/** Every payment, the latest first: when, what was bought and for how much, who it was, and whether the pass is still good. */
export default async function Page() {
  const edits = (await requireReader()).role === 'admin'; // whoever sees a code can use it, so a reader does not
  const [prices, list, owed, { refundDays }] = await Promise.all([onSale(), everyCode(MOST, 'paid'), pending(), settled()]), kept = list.filter((c) => c.is !== 'gone'), sum = list.reduce((n, c) => n + c.cents - c.back, 0) / 100, more = list.length >= MOST; // more: there may be older ones, so the sum would not be that of all
  return (
    <>
      <Head title="Χρήματα" />
      <section>
        <header><h2>Όλες οι αγορές</h2><span className="soft">{more ? `οι τελευταίες ${n1(list.length)}` : list.length ? `${n1(kept.length)} πληρωμές, ${cents(sum)}${list.length > kept.length ? `, και ${n1(list.length - kept.length)} που γύρισαν πίσω` : ''}` : ''}</span></header>
        <p className="lead">{sells() ? `Όποιος πληρώνει στη Stripe παίρνει το πάσο του αμέσως${testing() ? '. Τώρα με δοκιμαστικό κλειδί, χωρίς αληθινά χρήματα' : ''}.` : 'Οι πληρωμές είναι κλειστές, επειδή λείπουν τα κλειδιά της Stripe.'} Για επιστροφή χρημάτων πηγαίνετε στη σελίδα της Stripe: όταν επιστρέψετε όλο το ποσό, παύει να ισχύει και το πάσο.</p>
        {list.length ? (
          <div className="wide"><table className="codes">
            <thead><tr><th>Πότε</th><th>Τι αγόρασε</th><th className="n">Ποσό</th><th>Ποιος</th><th>Κατάσταση</th><th className="n">Απαντήσεις</th>{edits && <th>Κωδικός</th>}</tr></thead>
            <tbody>{list.map((c, i) => {
              // for a reader without the id of the payment: a key goes to the browser too, and that id opens the pass as the code does (claim in lib/pay.ts)
              const k = kind(c, prices.now), first = !i || day(list[i - 1].at) !== day(c.at);
              return (
                <tr key={edits ? c.id : i} className={c.is === 'gone' ? 'off' : undefined}>
                  <td style={{ whiteSpace: 'nowrap' }}>{first && <b>{day(c.at)}, </b>}{at(+c.at, CLOCK)}</td>
                  <td>{k ? PASSES[k] : `${n1(c.hours / 24)} μέρες${c.fine ? ', Excellence' : ''}`}</td>
                  <td className="n"><b>{cents(c.cents / 100)}</b>{c.is !== 'gone' && c.back > 0 && <span className="soft small">πήρε πίσω {cents(c.back / 100)}, η τιμή έπεσε</span>}</td>
                  <td>{c.player ? <Who id={c.player}>Ο παίκτης</Who> : <span className="soft">–</span>}</td>
                  <td>{state(c)}</td>
                  <td className="n">{n1(c.said)}</td>
                  {edits && <td>{c.code ? <span className="key small">{shown(c.code)}</span> : <span className="soft">–</span>}</td>}
                </tr>
              );
            })}</tbody>
          </table></div>
        ) : <p className="soft">Καμία ακόμα.</p>}
        {more && <p className="under">Εδώ οι τελευταίες {MOST} και όσες ισχύουν ακόμα. Το σύνολο όλων είναι στο «Έσοδα και κέρδος».</p>}
      </section>
      <section>
        <header><h2>Αυτόματες επιστροφές</h2><Link className="onward right" href="/admin/money/prices">Διαφορές από χαμηλότερη τιμή →</Link></header>
        <p className="lead">{refundDays ? `Όποιος έχει πληρώσει πάσο και μένει χωρίς ασύρματο ή εκτός πόλης για ${refundDays} μέρες ή περισσότερο παίρνει email, και μια μέρα μετά τα χρήματα για τον χρόνο που απέμενε στο πάσο όταν κόπηκε. Αν τον συγχωρήσετε πριν, κρατάει το πάσο.` : 'Είναι κλειστές.'}</p>
        {edits && <Refunds days={refundDays} least={LEAST} most={MONTHS} />}
        {owed.length > 0 && (
          <div className="wide"><table className="codes">
            <thead><tr><th>Κόπηκε</th><th>Ποιος</th><th>Γιατί</th><th className="n">Ποσό</th><th>Επιστροφή</th>{edits && <th />}</tr></thead>
            <tbody>{owed.map((r) => (
              <tr key={r.id} className={r.state === 'kept' ? 'off' : undefined}>
                <td>{when(r.at)}</td>
                <td>{r.player ? <Who id={r.player}>Ο παίκτης</Who> : <span className="soft">–</span>}</td>
                <td>{r.why === 'banned' ? 'Αποκλεισμός' : 'Χωρίς ασύρματο'}</td>
                <td className="n"><b>{cents(r.cents / 100)}</b>{r.cents < r.price && <span className="soft small">από {cents(r.price / 100)}</span>}</td>
                <td>{TO[r.state]}{r.state === 'waits' && ` ${when(r.due)}`}{r.trouble && <span className="soft small">{r.trouble}</span>}</td>
                {edits && <td>{(r.state === 'waits' || r.state === 'failed') && <form action={keepPass}><input type="hidden" name="id" value={r.id} /><button className="plain">Να κρατήσει το πάσο</button></form>}</td>}
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </section>
    </>
  );
}
