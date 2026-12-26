import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { COPIES, FEE, PLAN, RATE, SERVER, VAT, total, type Day } from '@/lib/money';
import { testing } from '@/lib/pay';
import { settled } from '@/lib/settings';
import { answered } from '@/lib/stats';
import { CENTS, HOURS, MORE, NAME } from '@/src/game/fine.js';
import { lasts } from '@/src/game/lasts.js';
import { finer } from '../../actions';
import { Cash } from '../cash';
import { earned } from '../kept';
import { cents, dayName, euro, n1, pick } from '../say';

export const metadata: Metadata = { title: 'Έσοδα και κέρδος' };
const DAYS = [7, 30, 90], COSTS = [['vat', 'ΦΠΑ'], ['stripe', 'Stripe'], ['claude', 'Claude'], ['voice', 'Φωνή'], ['server', 'Διακομιστής']] as const;

const Row = ({ d, name }: { d: Day; name: string }) => (
  <tr>
    <td>{name}</td><td className="n">{d.sold || '–'}</td><td className="n">{cents(d.paid)}</td>
    {COSTS.map(([k]) => <td key={k} className="n soft">{cents(-d[k])}</td>)}
    <td className={'n' + (d.profit < 0 ? ' bad' : '')}><b>{cents(d.profit)}</b></td>
  </tr>
);

export default async function Page({ searchParams }: PageProps<'/admin/money'>) {
  await requireAdmin();
  const days = pick((await searchParams).days, DAYS, 30), [cash, today, { fine }] = await Promise.all([earned(days), answered(), settled()]), sum = total(cash.list), known = cash.list.filter((d) => cash.since && d.day >= cash.since);
  const left = sum.paid - sum.vat - sum.stripe, percent = (v: number) => `${n1(v * 100)}%`;
  return (
    <>
      <div className="head">
        <h1>Έσοδα και κέρδος</h1>
        <nav className="pick" aria-label="Διάστημα">{DAYS.map((d) => <Link key={d} href={`/admin/money?days=${d}`} aria-current={d === days ? 'true' : undefined}>{d} μέρες</Link>)}</nav>
      </div>
      {testing() && <p className="note bad">Η Stripe έχει δοκιμαστικό κλειδί: τα έσοδα δεν είναι αληθινά.</p>}
      <div className="tiles">
        <Link className="tile" href="/admin/codes?kind=paid"><span>Έσοδα</span><b>{euro(sum.paid)}</b><small>{sum.sold === 1 ? '1 πληρωμή' : `${sum.sold} πληρωμές`}</small></Link>
        <div className="tile"><span>Μένουν μετά τον ΦΠΑ και τη Stripe</span><b>{euro(left)}</b><small>{sum.paid ? `${percent(left / sum.paid)} από όσα πλήρωσαν` : '\u00a0'}</small></div>
        <div className="tile"><span>Claude, φωνή και διακομιστής</span><b>{euro(sum.claude + sum.voice + sum.server)}</b><small>περίπου</small></div>
        <div className="tile"><span>Κέρδος</span><b className={sum.profit < 0 ? 'bad' : undefined}>{euro(sum.profit)}</b><small>σε {known.length === 1 ? '1 μέρα' : `${known.length} μέρες`}, περίπου</small></div>
      </div>
      <section><Cash {...cash} /></section>
      <section>
        <h2>Ανά ημέρα</h2>
        <div className="wide table"><table className="sums">
          <thead><tr><th>Ημέρα</th><th className="n">Πληρωμές</th><th className="n">Έσοδα</th>{COSTS.map(([k, name]) => <th key={k} className="n">{name}</th>)}<th className="n">Κέρδος</th></tr></thead>
          <tbody>{[...known].reverse().map((d) => <Row key={d.day} d={d} name={dayName(d.day)} />)}</tbody>
          {known.length > 1 && <tfoot><Row d={sum} name="Σύνολο" /></tfoot>}
        </table></div>
        <p className="soft small" style={{ maxWidth: '86ch', marginTop: 14 }}>Σήμερα οι πελάτες άκουσαν {n1(today.answers)} απαντήσεις{today.each !== null && `, με περίπου ${n1((today.each * 100) / RATE)} λεπτά του ευρώ η καθεμία`}.{today.friends > 0 && ` Οι ${n1(today.friends)} ήταν με δωρεάν κωδικό.`}{today.own > 0 && ` Άλλες ${n1(today.own)} άκουσαν με δικά τους κλειδιά, χωρίς κόστος για εμάς.`}</p>
        <p className="soft small" style={{ maxWidth: '86ch', marginTop: 8 }}>Το κέρδος είναι υπολογισμός, όχι λογιστήριο. ΦΠΑ {percent(VAT)}, και στη Stripe {euro(FEE.each)} και {percent(FEE.part)} από κάθε πληρωμή. Claude και φωνή βγαίνουν από τη χρήση, με τις τιμές του καταλόγου, και ο διακομιστής είναι {SERVER.month} $ τον μήνα, και {SERVER.was} $ πριν από τις 26 Δεκεμβρίου 2026. Μαζί του μετράνε και τα αντίγραφα ασφαλείας, στο Spaces της DigitalOcean: άλλα {COPIES.month} $ τον μήνα, από τις 25 Δεκεμβρίου 2026. Το ευρώ μετράει για {RATE.toLocaleString('el')} $. Η φωνή έχει μέσα και την αναγνώριση ομιλίας, με βάση τα γράμματα που είπαν οι οδηγοί. Από τις 25 Δεκεμβρίου 2026 κάθε μέρα μετράει τουλάχιστον όσο το μερίδιό της από το πακέτο της ElevenLabs, που κάνει {PLAN.month} $ τον μήνα. Οι μονάδες του πακέτου κοστίζουν περίπου όσο λέει ο κατάλογος, γι’ αυτό δεν μπαίνει και από πάνω. Δεν μετράνε όσα γύρισαν πίσω, η Jev που ξεχωρίζει γρήγορα τι ειπώθηκε, και όσα πληρώνονται έξω από το παιχνίδι: άλλες συνδρομές, διαφήμιση, φόρος εισοδήματος.</p>
      </section>
      <form action={finer} className="form">
        <h2>{NAME} <span className="soft">{fine ? `πουλιέται, ${euro(CENTS / 100)}` : 'δεν πουλιέται'}</span></h2>
        <p className="soft" style={{ maxWidth: '76ch' }}>Το ακριβό πάσο: ό,τι έχει το απλό, για {lasts(HOURS)}. {MORE} {fine ? 'Αν το αποσύρετε, χάνεται αμέσως από το μενού, την ουρά και τους όρους. Όσοι το έχουν το κρατούν.' : 'Τώρα δεν φαίνεται πουθενά. Όσοι το έχουν το κρατούν, και οι κωδικοί που δίνετε εσείς δουλεύουν.'}</p>
        <input type="hidden" name="to" value={fine ? 'off' : 'on'} />
        <button className={fine ? 'plain' : 'go'}>{fine ? 'Αποσύρετέ το' : 'Βάλτε το σε πώληση'}</button>
      </form>
    </>
  );
}
