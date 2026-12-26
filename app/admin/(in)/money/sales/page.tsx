import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { type Code, everyCode, shown } from '@/lib/codes';
import { sells, testing } from '@/lib/pay';
import { kind } from '@/lib/sold';
import { Head } from '../../head';
import { Who } from '../../player';
import { CLOCK, at, cents, n1 } from '../../say';
import { PASSES } from '../../words';

export const metadata: Metadata = { title: 'Όλες οι αγορές' };
const MOST = 500, when = (d: Date) => at(+d, { day: 'numeric', month: 'short', ...CLOCK }), day = (d: Date) => at(+d, { weekday: 'long', day: 'numeric', month: 'long' });
const state = (c: Code) => (c.is === 'gone' ? 'Τα χρήματα γύρισαν πίσω' : c.is === 'good' ? `Ισχύει ως ${when(c.until!)}` : c.is === 'over' ? `Έληξε ${when(c.until!)}` : 'Δεν έχει χρησιμοποιηθεί');

/** Every payment, the latest first: when, what was bought and for how much, who it was, and whether the pass is still good. */
export default async function Page() {
  await requireAdmin();
  const list = await everyCode(MOST, 'paid'), kept = list.filter((c) => c.is !== 'gone'), sum = kept.reduce((n, c) => n + c.cents, 0) / 100, more = list.length >= MOST; // more: there may be older ones, so the sum would not be that of all
  return (
    <>
      <Head title="Χρήματα" />
      <section>
        <header><h2>Όλες οι αγορές</h2><span className="soft">{more ? `οι τελευταίες ${n1(list.length)}` : list.length ? `${n1(kept.length)} πληρωμές, ${cents(sum)}${list.length > kept.length ? `, και ${n1(list.length - kept.length)} που γύρισαν πίσω` : ''}` : ''}</span></header>
        <p className="lead">{sells() ? `Όποιος πληρώνει στη Stripe παίρνει το πάσο του αμέσως${testing() ? '. Τώρα με δοκιμαστικό κλειδί, χωρίς αληθινά χρήματα' : ''}.` : 'Οι πληρωμές είναι κλειστές, επειδή λείπουν τα κλειδιά της Stripe.'} Για επιστροφή χρημάτων πηγαίνετε στη σελίδα της Stripe: όταν επιστρέψετε όλο το ποσό, παύει να ισχύει και το πάσο.</p>
        {list.length ? (
          <div className="wide"><table className="codes">
            <thead><tr><th>Πότε</th><th>Τι αγόρασε</th><th className="n">Ποσό</th><th>Ποιος</th><th>Κατάσταση</th><th className="n">Απαντήσεις</th><th>Κωδικός</th></tr></thead>
            <tbody>{list.map((c, i) => {
              const k = kind(c), first = !i || day(list[i - 1].at) !== day(c.at);
              return (
                <tr key={c.id} className={c.is === 'gone' ? 'off' : undefined}>
                  <td style={{ whiteSpace: 'nowrap' }}>{first && <b>{day(c.at)}, </b>}{at(+c.at, CLOCK)}</td>
                  <td>{k ? PASSES[k] : `${n1(c.hours / 24)} μέρες${c.fine ? ', Excellence' : ''}`}</td>
                  <td className="n"><b>{cents(c.cents / 100)}</b></td>
                  <td>{c.player ? <Who id={c.player}>Ο παίκτης</Who> : <span className="soft">–</span>}</td>
                  <td>{state(c)}</td>
                  <td className="n">{n1(c.said)}</td>
                  <td>{c.code ? <span className="key small">{shown(c.code)}</span> : <span className="soft">–</span>}</td>
                </tr>
              );
            })}</tbody>
          </table></div>
        ) : <p className="soft">Καμία ακόμα.</p>}
        {more && <p className="under">Εδώ οι τελευταίες {MOST} και όσες ισχύουν ακόμα. Το σύνολο όλων είναι στο «Έσοδα και κέρδος».</p>}
      </section>
    </>
  );
}
