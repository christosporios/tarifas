import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { built } from '@/lib/city';
import { moment } from '@/lib/crowd';
import { RATE, total, type Day } from '@/lib/money';
import { testing } from '@/lib/pay';
import { type Kind, PASS, kind, played, rate, sorts } from '@/lib/sold';
import { answered } from '@/lib/stats';
import { Columns, Flow, Key, type Mark, Strip } from '../charts';
import { Head } from '../head';
import { arrived, earned, payers, sales, waits } from '../kept';
import { CLOCK, at, cents, dayName, euro, n1, pick } from '../say';
import { PASSES } from '../words';

export const metadata: Metadata = { title: 'Έσοδα και κέρδος' };
const DAYS = [7, 14, 30, 90], ROWS = 14, HOUR = 3600e3; // so many days have a row of their own where every payment is a mark
const COSTS = [['vat', 'ΦΠΑ'], ['stripe', 'Stripe'], ['claude', 'Claude'], ['voice', 'Φωνή'], ['server', 'Διακομιστής']] as const, TAKES: Record<(typeof COSTS)[number][0], string> = { vat: 'ο ΦΠΑ', stripe: 'η Stripe', claude: 'η Claude', voice: 'η φωνή', server: 'ο διακομιστής' };
const COLOR: Record<Kind, string> = { short: 'var(--p7)', long: 'var(--p30)', deal: 'var(--p30)', fine: 'var(--pfine)' }, BEFORE = ['Καθόλου', 'Ως 10 λεπτά', '10 λεπτά ως 2 ώρες', 'Πάνω από 2 ώρες'];
const percent = (v: number) => `${n1(v * 100)}%`, times = (n: number) => (n === 1 ? '1 αγορά' : `${n1(n)} αγορές`), hours = (h: number) => (h < 1 ? `${n1(Math.round(h * 60))} λεπτά` : `${n1(Math.round(h))} ώρες`);

const Row = ({ d, name }: { d: Day; name: string }) => (
  <tr>
    <td>{name}</td><td className="n">{d.sold || '–'}</td><td className="n">{cents(d.paid)}</td>
    {COSTS.map(([k]) => <td key={k} className="n soft">{cents(-d[k])}</td>)}
    <td className={'n' + (d.profit < 0 ? ' bad' : '')}><b>{cents(d.profit)}</b></td>
  </tr>
);

/** What the players paid and what is left of it: where it goes, what sells, when they buy, and whether a queue makes them. */
export default async function Page({ searchParams }: PageProps<'/admin/money'>) {
  await requireAdmin();
  const days = pick((await searchParams).days, DAYS, 14), now = Date.now(), [cash, today, list, spans, who, came] = await Promise.all([earned(days), answered(), sales(days), waits(days), payers(days), arrived(days)]);
  const sum = total(cash.list), known = cash.list.filter((d) => cash.since && d.day >= cash.since), of = (d: Day, n: number) => (cash.since && d.day >= cash.since ? Math.round(n * 100) / 100 : null), most = [...COSTS].sort((a, b) => sum[b[0]] - sum[a[0]])[0][0];
  const sold = sorts(list), best = Math.max(...sold.map((s) => s.paid), 0.01), starts = cash.list.map((d) => moment(`${d.day} 00:00`)!), r = rate(list, spans, starts[0], now), bins = played(list), top = Math.max(...bins, 1);
  const strip = cash.list.slice(-ROWS).map((d, i, shown) => {
    const from = starts[cash.list.length - shown.length + i], to = Math.min(from + 24 * HOUR, now);
    return {
      name: at(from + 12 * HOUR, { weekday: 'short', day: 'numeric' }), today: i === shown.length - 1,
      bands: spans.flatMap(([a, b]): [number, number][] => (a < to && b > from ? [[(Math.max(a, from) - from) / HOUR, (Math.min(b, to) - from) / HOUR]] : [])),
      marks: list.filter((b) => b.at >= from && b.at < to).map((b): Mark => { const k = kind(b); return { t: (b.at - from) / HOUR, kind: k || 'old', say: `${at(b.at, CLOCK)}, ${cents(b.cents / 100)}, ${k ? PASSES[k] : 'παλιότερο πάσο'}` }; }),
    };
  });
  const inQueue = r.queue.n, all = r.queue.n + r.free.n, more = r.queue.each !== null && r.free.each ? r.queue.each / r.free.each : null;
  return (
    <>
      <Head title="Χρήματα">
        {built().length > 1 && <span className="sign all">Όλες οι πόλεις</span>}
        <nav className="pick" aria-label="Διάστημα">{DAYS.map((d) => <Link key={d} href={`/admin/money?days=${d}`} aria-current={d === days ? 'true' : undefined}>{d} μέρες</Link>)}</nav>
      </Head>
      {testing() && <p className="note bad">Η Stripe έχει δοκιμαστικό κλειδί: τα έσοδα δεν είναι αληθινά.</p>}
      <div className="board">
        <div className="tiles t4">
          <Link className="tile" href="/admin/money/sales"><span>Έσοδα</span><b>{cents(sum.paid)}</b><small>{sum.sold === 1 ? '1 πληρωμή' : `${n1(sum.sold)} πληρωμές`}{sum.sold > 0 && ` · ${cents(sum.paid / sum.sold)} η καθεμία`}</small></Link>
          <div className="tile"><span>Κέρδος, περίπου</span><b className={sum.profit < 0 ? 'bad' : 'good'}>{cents(sum.profit)}</b><small>{sum.paid > 0 ? `${percent(sum.profit / sum.paid)} των εσόδων` : `σε ${known.length === 1 ? '1 μέρα' : `${known.length} μέρες`}`}</small></div>
          <div className="tile"><span>Πλήρωσαν</span><b>{came.now.players ? percent(who.players / came.now.players) : '–'}</b><small>{n1(who.players)} από {n1(came.now.players)} παίκτες</small></div>
          <div className="tile"><span>Μια απάντηση πελάτη κοστίζει</span><b>{today.each === null ? '–' : `${n1((today.each * 100) / RATE)} λεπτά`}</b><small>{n1(today.answers)} απαντήσεις σήμερα</small></div>
        </div>
        <section className="c7">
          <header><h2>Πού πάνε τα χρήματα</h2><span className="soft">{days} μέρες, σε ευρώ</span></header>
          {sum.paid > 0 ? <>
            <p className="lead">{sum.profit >= 0 ? <>Από κάθε ευρώ που πληρώνουν οι παίκτες μένουν <b>{n1(Math.round((sum.profit / sum.paid) * 100))} λεπτά</b>.</> : <>Για κάθε ευρώ που πληρώνουν οι παίκτες ξοδεύονται <b>{cents(1 - sum.profit / sum.paid)}</b>.</>} Τα πιο πολλά τα παίρνει {TAKES[most]}.</p>
            <Flow steps={[['Έσοδα', sum.paid], ...COSTS.map(([k, name]): [string, number] => [name, sum[k]])]} say={euro} />
          </> : <p className="soft">Καμία πληρωμή σε αυτό το διάστημα. Τα έξοδα ήταν {cents(-sum.profit)}.</p>}
        </section>
        <section className="c5">
          <header><h2>Τι πουλάει</h2><Link className="onward right" href="/admin/money/sales">Όλες οι αγορές →</Link></header>
          {sold.length ? <table className="bars">
            <thead><tr><th>Πάσο</th><th /><th className="n">Αγορές</th><th className="n">Έσοδα</th></tr></thead>
            <tbody>{sold.map((s) => <tr key={s.kind || 'old'}><td>{s.kind ? PASSES[s.kind] : 'Παλιότερα πάσα'}{s.kind && <><br /><span className="soft small">{cents(PASS[s.kind].cents / 100)}</span></>}</td><td><i className="meter" style={{ width: `${(s.paid / best) * 100}%`, background: s.kind ? COLOR[s.kind] : 'var(--pale)' }} /></td><td className="n">{n1(s.n)}</td><td className="n"><b>{cents(s.paid)}</b></td></tr>)}</tbody>
          </table> : <p className="soft">Καμία αγορά σε αυτό το διάστημα.</p>}
          <p className="under">{who.ever ? `Από τους ${n1(who.ever)} που έχουν πληρώσει ως τώρα, ${who.again === 1 ? 'ένας πλήρωσε' : `${n1(who.again)} πλήρωσαν`} πάνω από μία φορά.` : 'Κανείς δεν έχει πληρώσει ακόμα.'}</p>
        </section>
        <section>
          <header><h2>Έσοδα και κέρδος την ημέρα</h2><span className="soft">το κέρδος χωρίς ΦΠΑ, Stripe, Claude, φωνή και διακομιστή</span></header>
          <Key of={[['Έσοδα', 'var(--data)'], ['Κέρδος', 'var(--ok)'], ['Ζημιά', 'var(--bad)']]} />
          <Columns tall={230} wide={20} side colors={['var(--data)', 'var(--ok)']} unit={euro} top={(v) => n1(Math.round(v))} tops={[cash.list.length - 1]} lines={5} ends={cash.list.map((d) => dayName(d.day).split(' ').slice(0, 2).join(' '))}
            data={cash.list.map((d) => ({ at: dayName(d.day), n: [of(d, d.paid), of(d, d.profit)], more: cash.since && d.day >= cash.since ? `${d.profit < 0 ? 'Ζημιά' : 'Κέρδος'} ${cents(Math.abs(d.profit))}, ${d.sold === 1 ? '1 πληρωμή' : `${d.sold} πληρωμές`}` : undefined }))} />
        </section>
        <section className="c8">
          <header><h2>Πότε αγοράζουν</h2><span className="soft">κάθε σημάδι είναι μία αγορά, στην ώρα της</span></header>
          <p className="lead">{all ? <><b>{n1(inQueue)} από τις {n1(all)} αγορές</b> έγιναν σε ώρες που κάποια πόλη είχε ουρά.</> : 'Καμία αγορά σε αυτό το διάστημα.'}{days > ROWS && ` Εδώ οι τελευταίες ${ROWS} μέρες.`}</p>
          <ul className="kinds"><li><i className="mark short" />{PASSES.short}</li><li><i className="mark long" />{PASSES.long}</li><li><i className="mark deal" />{PASSES.deal}</li><li><i className="mark fine" />Excellence</li><li><i className="band" />Ώρες με ουρά</li></ul>
          <Strip rows={strip} />
        </section>
        <section className="c4">
          <header><h2>Η ουρά πουλάει;</h2></header>
          {more !== null && <p className="lead">{more >= 1.15 ? <>Ναι. Όσο υπάρχει ουρά γίνονται <b>{n1(Math.round(more * 10) / 10)} φορές</b> οι αγορές της ώρας χωρίς ουρά.</> : more <= 0.87 ? 'Όχι: με ουρά γίνονται λιγότερες αγορές την ώρα.' : 'Όχι ιδιαίτερα: με ουρά και χωρίς γίνονται περίπου οι ίδιες αγορές την ώρα.'}</p>}
          <table className="bars"><tbody>
            {([['Ώρες με ουρά', r.queue, 'var(--queue)'], ['Ώρες χωρίς ουρά', r.free, 'var(--data)']] as const).map(([name, q, color]) => (
              <tr key={name}><td>{name}<br /><span className="soft small">{times(q.n)} σε {hours(q.hours)}</span></td><td><i className="meter" style={{ width: `${((q.each || 0) / Math.max(r.queue.each || 0, r.free.each || 0, 1e-9)) * 100}%`, background: color }} /></td><td className="n"><b>{q.each === null ? '–' : n1(Math.round(q.each * 100) / 100)}</b><br /><span className="soft small">την ώρα</span></td></tr>
            ))}
          </tbody></table>
          <p className="under">Ποιος από όσους περίμεναν αγόρασε δεν το ξέρουμε: η ουρά δεν κρατάει ποιος ήταν.</p>
          <header><h2>Πόσο είχαν παίξει πριν αγοράσουν</h2></header>
          <table className="bars"><tbody>{BEFORE.map((name, i) => <tr key={name}><td>{name}</td><td><i className="meter" style={{ width: `${(bins[i] / top) * 100}%` }} /></td><td className="n"><b>{n1(bins[i])}</b></td></tr>)}</tbody></table>
        </section>
        <section>
          <header><h2>Ανά ημέρα</h2><Link className="onward right" href="/admin/money/prices">Πώς βγαίνει το κέρδος →</Link></header>
          <div className="wide"><table className="sums">
            <thead><tr><th>Ημέρα</th><th className="n">Πληρωμές</th><th className="n">Έσοδα</th>{COSTS.map(([k, name]) => <th key={k} className="n">{name}</th>)}<th className="n">Κέρδος</th></tr></thead>
            <tbody>{[...known].reverse().map((d) => <Row key={d.day} d={d} name={dayName(d.day)} />)}</tbody>
            {known.length > 1 && <tfoot><Row d={sum} name="Σύνολο" /></tfoot>}
          </table></div>
          <p className="under">Σήμερα οι πελάτες άκουσαν {n1(today.answers)} απαντήσεις.{today.friends > 0 && ` Οι ${n1(today.friends)} ήταν με δωρεάν κωδικό.`}{today.own > 0 && ` Άλλες ${n1(today.own)} άκουσαν με δικά τους κλειδιά, χωρίς κόστος για εμάς.`}</p>
        </section>
      </div>
    </>
  );
}
