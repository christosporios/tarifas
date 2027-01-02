import type { Metadata } from 'next';
import { requireReader } from '@/lib/admin';
import { COPIES, EMAILS, FEES, MAKING, PLAN, RATE, SERVER, VAT, kept } from '@/lib/money';
import { DRIVEN } from '@/lib/passes';
import { changes, onSale } from '@/lib/prices';
import { sells, testing } from '@/lib/pay';
import { settled } from '@/lib/settings';
import { KINDS } from '@/lib/sold';
import { HOURS, MORE, NAME } from '@/src/game/fine.js';
import { lasts } from '@/src/game/lasts.js';
import { finer, retryRebates } from '../../../actions';
import { Head } from '../../head';
import { Only } from '../../only';
import { CLOCK, at, cents, euro, n1 } from '../../say';
import { PASSES } from '../../words';
import { SetPrices } from './form';

export const metadata: Metadata = { title: 'Τιμές' };
const percent = (v: number) => `${n1(v * 100)}%`;

/** What a pass costs now, whether the dear one is on sale, and how the profit of a day is worked out. */
export default async function Page() {
  await requireReader();
  const [{ fine }, { now }, past] = await Promise.all([settled(), onSale(), changes()]);
  return (
    <>
      <Head title="Χρήματα" />
      <div className="board">
        <section className="c7">
          <header><h2>Τι πουλιέται τώρα</h2><span className={sells() ? (testing() ? 'pill warn' : 'pill') : 'pill bad'}><i className={sells() ? (testing() ? 'dot warn' : 'dot') : 'dot bad'} />{sells() ? (testing() ? 'Stripe με δοκιμαστικό κλειδί' : 'Οι πληρωμές είναι ανοιχτές') : 'Οι πληρωμές είναι κλειστές'}</span></header>
          <table>
            <thead><tr><th>Πάσο</th><th className="n">Τιμή</th><th className="n">Μένουν μετά τον ΦΠΑ και τη Stripe</th></tr></thead>
            <tbody>{KINDS.filter((k) => k !== 'fine' || fine).map((k) => <tr key={k}><td>{PASSES[k]}{k === 'deal' && <><br /><span className="soft small">για όποιον έχει οδηγήσει {n1(DRIVEN / 3600)} ώρες</span></>}</td><td className="n"><b>{cents(now[k] / 100)}</b></td><td className="n">{cents(kept(now[k]))}</td></tr>)}</tbody>
          </table>
          <p className="under">{!sells() && 'Λείπουν τα κλειδιά της Stripe, οπότε κανένα πάσο δεν πουλιέται. Οι δωρεάν κωδικοί δουλεύουν κανονικά.'}</p>
        </section>
        <form action={finer} className="form c5">
          <h2>{NAME} <span className="soft">{fine ? `πουλιέται, ${euro(now.fine / 100)}` : 'δεν πουλιέται'}</span></h2>
          <p className="soft">Το ακριβό πάσο: ό,τι έχει το απλό, για {lasts(HOURS)}. {MORE} {fine ? 'Αν το αποσύρετε, χάνεται αμέσως από το μενού, την ουρά και τους όρους. Όσοι το έχουν το κρατούν.' : 'Τώρα δεν φαίνεται πουθενά. Όσοι το έχουν το κρατούν, και οι κωδικοί που δίνετε εσείς δουλεύουν.'}</p>
          <input type="hidden" name="to" value={fine ? 'off' : 'on'} />
          <Only><button className={fine ? 'plain' : 'go'}>{fine ? 'Αποσύρετέ το' : 'Βάλτε το σε πώληση'}</button></Only>
        </form>
        <Only><SetPrices now={now} names={PASSES} /></Only>
        {past.length > 0 && <section>
          <header><h2>Αλλαγές τιμών</h2></header>
          <div className="wide"><table className="codes">
            <thead><tr><th>Πότε</th><th>Πάσο</th><th className="n">Τιμή</th><th>Διαφορά σε όσους είχαν πληρώσει περισσότερα</th></tr></thead>
            <tbody>{past.map((p) => (
              <tr key={p.id} className={p.undone ? 'off' : undefined}>
                <td>{at(+p.at, { day: 'numeric', month: 'short', ...CLOCK })}</td>
                <td>{PASSES[p.sort]}</td>
                <td className="n"><b>{cents(p.cents / 100)}</b><span className="soft small">από {cents(p.was / 100)}</span></td>
                <td>{p.undone ? 'Άλλαξε ξανά μέσα σε λίγα λεπτά, δεν μετράει' : !p.refund ? <span className="soft">Χωρίς επιστροφές</span> : <>
                  {[p.done && `Στάλθηκαν ${cents(p.doneCents / 100)} σε ${n1(p.done)}`, p.waits && `περιμένουν ${cents(p.waitsCents / 100)} για ${n1(p.waits)}`, p.failed && `απέτυχαν ${cents(p.failedCents / 100)} για ${n1(p.failed)}`].filter(Boolean).join(', ') || <span className="soft">Σε κανέναν</span>}
                  {p.trouble && <span className="soft small">{p.trouble}</span>}
                </>}</td>
              </tr>
            ))}</tbody>
          </table></div>
          {past.some((p) => p.failed > 0) && <Only><form action={retryRebates}><button className="plain">Δοκιμάστε ξανά όσες απέτυχαν</button></form></Only>}
        </section>}
        <section>
          <header><h2>Πώς βγαίνει το κέρδος</h2><span className="soft">υπολογισμός, όχι λογιστήριο</span></header>
          <dl className="rows">
            <div><dt>ΦΠΑ, μέσα στην τιμή</dt><dd>{percent(VAT)}</dd></div>
            <div><dt>Stripe, από κάθε πληρωμή</dt><dd>{euro(FEES[0].each)} και {percent(FEES[0].part)} <span className="soft">ως την 1η Ιανουαρίου 2027 {euro(FEES[1].each)} και {percent(FEES[1].part)}</span></dd></div>
            <div><dt>Από πληρωμή που γύρισε πίσω, όλη ή ένα μέρος</dt><dd>η Stripe κρατάει όσα είχε πάρει</dd></div>
            <div><dt>Claude και φωνή</dt><dd>από τη χρήση, με τις τιμές του καταλόγου</dd></div>
            <div><dt>Συνδρομή στην Claude, από τις 28 Δεκεμβρίου 2026</dt><dd>{MAKING.month} $ τον μήνα</dd></div>
            <div><dt>Πακέτο της ElevenLabs, από τις 25 Δεκεμβρίου 2026</dt><dd>{PLAN.month} $ τον μήνα</dd></div>
            <div><dt>Διακομιστής, από τις 27 Δεκεμβρίου 2026</dt><dd>{SERVER[0].month} $ τον μήνα <span className="soft">πριν {SERVER[1].month} $</span></dd></div>
            <div><dt>Αντίγραφα ασφαλείας, από τις 25 Δεκεμβρίου 2026</dt><dd>{COPIES.month} $ τον μήνα</dd></div>
            <div><dt>Πακέτο της Resend για τα email, από τις 28 Δεκεμβρίου 2026</dt><dd>{EMAILS.month} $ τον μήνα</dd></div>
            <div><dt>Ένα ευρώ μετράει για</dt><dd>{RATE.toLocaleString('el')} $</dd></div>
          </dl>
          <p className="under">Η Claude έχει μέσα και τη συνδρομή μας, πάνω από όσα κοστίζουν οι απαντήσεις των πελατών. Ο διακομιστής έχει μέσα τα αντίγραφα ασφαλείας και το πακέτο της Resend. Η φωνή έχει μέσα και την αναγνώριση ομιλίας, με βάση τα γράμματα που είπαν οι οδηγοί. Κάθε μέρα μετράει τουλάχιστον όσο το μερίδιό της από το πακέτο της ElevenLabs: οι μονάδες του κοστίζουν περίπου όσο λέει ο κατάλογος, γι’ αυτό δεν μπαίνει και από πάνω. Όσα γύρισαν πίσω δεν μετράνε στα έσοδα, αλλά όσα κράτησε από αυτά η Stripe μετράνε στα έξοδα, ως επιστροφές. Δεν μετράνε η Jev που ξεχωρίζει γρήγορα τι ειπώθηκε, και όσα πληρώνονται έξω από το παιχνίδι: άλλες συνδρομές, διαφήμιση, φόρος εισοδήματος.</p>
        </section>
      </div>
    </>
  );
}
