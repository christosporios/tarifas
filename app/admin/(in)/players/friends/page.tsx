import type { Metadata } from 'next';
import Link from 'next/link';
import { Fragment } from 'react';
import { requireAdmin } from '@/lib/admin';
import { cityOf } from '@/lib/city';
import { LONG, STEPS, type Step, friendly, numbers } from '@/lib/friends';
import { type Brought, ORDERS, type Order, type Referral, broughtBy, referrals, worth } from '@/lib/referrals';
import { DAILY, settled } from '@/lib/settings';
import { SIGNS } from '@/src/cities/signs.js';
import { Back, Head } from '../../head';
import { Who } from '../../player';
import { CLOCK, SPANS, along, at, cents, n1, pick, span } from '../../say';
import { tabs } from '../tabs';
import { Bring } from './form';

export const metadata: Metadata = { title: 'Φέρτε φίλους' };
const ROWS = 50, MOST = 200; // codes on a page, and friends under one
const NAMES: Record<Step, string> = { page: 'Άνοιξαν τη σελίδα', link: 'Πήραν σύνδεσμο', sent: 'Τον έστειλαν', open: 'Τον άνοιξαν', 'open:old': 'Από αυτούς έπαιζαν ήδη', began: 'Οδήγησαν', counted: 'Μετράνε', 'no:home': 'Όχι, δίκτυο του αποστολέα', 'no:network': 'Όχι, τρίτος στο δίκτυο', pass: 'Πάσα' };
const HEADS: Record<Order, string> = { opened: 'Άνοιξαν', came: 'Οδήγησαν', counted: 'Μετράνε', hours: 'Ώρες', rides: 'Κούρσες', paid: 'Αγόρασαν', last: 'Τελευταίος ήρθε' };
const PASS = { new: 'Δεν το ξεκίνησε', good: 'Ισχύει', over: 'Έληξε', gone: 'Τον πήρατε πίσω' };
const when = (t: number) => at(t, { day: 'numeric', month: 'short', ...CLOCK }), drove = (s: number) => (s < 5400 ? `${n1(Math.floor(s / 60))}′` : `${n1(s / 3600)} ώρες`);

/** Whether this friend counts, or why not, or what is missing. */
function Counts({ f }: { f: Brought }) {
  if (f.counted) return <b className="good">Μετράει</b>;
  if (f.why) return <span className="bad">Όχι, {f.why === 'home' ? 'παίζει στο δίκτυο του αποστολέα' : 'δύο από το δίκτυό του μετράνε ήδη'}</span>;
  return <span className="soft">{f.seconds <= LONG ? `Όχι ακόμα, θέλει ${Math.max(1, Math.ceil((LONG - f.seconds) / 60))}′` : f.rides ? 'Όχι' : 'Όχι ακόμα, θέλει μία κούρσα'}</span>; // the last: they are kept out of the city
}
/** The friends of one code, a line each. */
const Friends = ({ list, of }: { list: Brought[]; of: number }) => (
  <>
    <table>
      <thead><tr><th>Φίλος</th><th className="n">Οδήγησε</th><th className="n">Κούρσες</th><th>Μετράει</th><th>Ήρθε</th><th>Πόλη</th><th>Συσκευή</th><th>Ξαναήρθε</th><th>Αγόρασε</th></tr></thead>
      <tbody>{list.map((f, i) => <tr key={f.player || i}>
        <td>{f.player ? <Who id={f.player}>{f.player.slice(0, 8)}</Who> : <span className="soft">Έσβησε τα στοιχεία του</span>}</td>
        <td className="n">{f.player ? drove(f.seconds) : '–'}</td><td className="n">{f.player ? n1(f.rides) : '–'}</td><td><Counts f={f} /></td>
        <td>{when(f.at)}{f.how === 'typed' && <span className="soft small">έγραψε τον κωδικό</span>}</td>
        <td>{f.city ? SIGNS[cityOf(f.city)].is : '–'}</td><td>{f.touch === null ? '–' : f.touch ? 'Κινητό' : 'Υπολογιστής'}</td>
        <td>{f.days > 1 ? `Ναι, ${n1(f.days)} μέρες` : <span className="soft">Όχι</span>}</td><td>{f.cents ? <b>{cents(f.cents / 100)}</b> : <span className="soft">Όχι</span>}</td>
      </tr>)}</tbody>
    </table>
    {of > list.length && <p className="under">Οι τελευταίοι {n1(list.length)} από {n1(of)}.</p>}
  </>
);
const Cells = ({ r, lit }: { r: Referral; lit: (o: Order) => string }) => (
  <>
    <td><Who id={r.player}>{r.player.slice(0, 8)}</Who></td>
    <td className={lit('opened')}>{n1(r.opened)}</td><td className={lit('came')}>{n1(r.came)}{r.back > 0 && <span className="soft small">{n1(r.back)} ξαναήρθαν</span>}</td>
    <td className={lit('counted')}>{n1(r.counted)}{r.home + r.network > 0 && <span className="soft small">όχι {n1(r.home + r.network)}</span>}</td>
    <td className={lit('hours')}>{n1(r.seconds / 3600)}</td><td className={lit('rides')}>{n1(r.rides)}</td>
    <td className={lit('paid')}>{r.bought ? <>{n1(r.bought)}<span className="soft small">{cents(r.cents / 100)}</span></> : '–'}</td>
    <td>{r.pass ? <>{PASS[r.pass]}{r.cost >= 0.005 && <span className="soft small">κόστισε {cents(r.cost)}</span>}</> : <span className="soft">–</span>}</td>
    <td className={lit('last')} style={{ whiteSpace: 'nowrap' }}>{when(r.last)}</td>
  </>
);

/** Three friends for a pass: what came of it in these days, every code that has brought somebody with its friends, then day by day from the page to the pass, and its switch. */
export default async function Page({ searchParams }: PageProps<'/admin/players/friends'>) {
  await requireAdmin();
  const p = await searchParams, days = pick(p.days, SPANS, 14), by = ORDERS.find((o) => o === p.by) || 'counted', page = Math.max(0, Math.floor(Number(p.page)) || 0), open = friendly(String(p.open || ''));
  const [list, s, is, codes, friends, more] = await Promise.all([numbers(days), settled(), worth(days), referrals({ by, page, most: ROWS }), open ? broughtBy(open, MOST) : [], tabs()]), sum = (k: Step | 'fresh') => list.reduce((n, d) => n + d[k], 0), fresh = sum('fresh');
  if (open && !codes.list.some((r) => r.code === open)) codes.list.unshift(...(await referrals({ code: open })).list); // from a player's card: it is on another page of the list, and comes first
  const names = along(list).at, to = (o: Record<string, string | number | null>) => `/admin/players/friends?${new URLSearchParams(Object.entries({ days, by, page, open, ...o }).flatMap(([k, v]) => (v ? [[k, String(v)]] : [])))}`, lit = (o: Order) => (o === by ? 'n lit' : 'n');
  return (
    <>
      <Head title="Παίκτες" more={more}>
        <span className="sign all">Όλες οι πόλεις</span>
        <Back days={days} to={(d) => to({ days: d })} />
      </Head>
      <div className="board">
        <div className="tiles t5">
          <div className="tile"><span>Άνοιξαν σύνδεσμο</span><b>{n1(sum('open'))}</b><small>τον πήραν {n1(sum('link'))} παίκτες</small></div>
          <div className="tile"><span>Φίλοι που οδήγησαν</span><b>{n1(sum('began'))}</b><small>{fresh ? `${n1((sum('began') / fresh) * 100)}% των νέων παικτών` : `σε ${span(days)}`}</small></div>
          <div className="tile"><span>Φίλοι που μετράνε</span><b>{n1(sum('counted'))}</b><small>όχι {n1(sum('no:home') + sum('no:network'))}, λόγω δικτύου</small></div>
          <Link className="tile" href="/admin/codes?kind=referral"><span>Πάσα που κερδήθηκαν</span><b>{n1(sum('pass'))}</b><small>κόστισαν {cents(is.cost)} ως τώρα</small></Link>
          <div className="tile"><span>Φίλοι που αγόρασαν πάσο</span><b>{n1(is.bought)}</b><small>πλήρωσαν {cents(is.cents / 100)}</small></div>
        </div>
        <section>
          <header><h2>Κωδικοί που έφεραν κόσμο</h2><span className="soft">{codes.of ? `${n1(codes.of)}, ` : ''}από την πρώτη μέρα</span></header>
          {codes.list.length ? <div className="wide"><table className="ranks brought">
            <thead><tr><th>Κωδικός</th><th>Τον έχει</th>{(['opened', 'came', 'counted', 'hours', 'rides', 'paid'] as const).map((o) => <Sort key={o} o={o} />)}<th>Το πάσο του</th><Sort o="last" /></tr></thead>
            <tbody>{codes.list.map((r) => (
              <Fragment key={r.code}>
                <tr className={r.code === open ? 'open' : undefined}>
                  <td><Link className="key" href={to({ open: r.code === open ? null : r.code })} scroll={false} prefetch={false} aria-expanded={r.code === open}>{r.code}</Link></td><Cells r={r} lit={lit} />
                </tr>
                {r.code === open && <tr className="theirs"><td colSpan={10}><Friends list={friends} of={r.came} /></td></tr>}
              </Fragment>
            ))}</tbody>
          </table></div> : <p className="soft">Κανείς δεν έχει έρθει από φίλο ακόμα.</p>}
          {(page > 0 || codes.of > (page + 1) * ROWS) && <nav className="pick">{page > 0 && <Link href={to({ page: page - 1, open: null })}>Προηγούμενοι</Link>}{codes.of > (page + 1) * ROWS && <Link href={to({ page: page + 1, open: null })}>Επόμενοι</Link>}</nav>}
          <p className="under">Πατήστε έναν κωδικό για να δείτε τους φίλους του έναν έναν, και μια στήλη για να μπουν με τη σειρά της. Ώρες και κούρσες είναι όλων των φίλων μαζί. Ο κωδικός είναι ο ίδιος στον σύνδεσμο, στην απόδειξη και στο «Έχω κωδικό».</p>
        </section>
        <section>
          <header><h2>Ανά {days === 1 ? 'ώρα' : 'ημέρα'}</h2><span className="soft">από τη σελίδα ως το πάσο</span></header>
          {list.length ? <div className="wide"><table>
            <thead><tr><th>{days === 1 ? 'Ώρα' : 'Ημέρα'}</th>{STEPS.map((k) => <th key={k} className="n">{NAMES[k]}</th>)}<th className="n">Όλοι οι νέοι</th></tr></thead>
            <tbody>{list.map((d, i) => <tr key={d.day}><td style={{ whiteSpace: 'nowrap' }}>{names[i]}</td>{[...STEPS, 'fresh' as const].map((k) => <td key={k} className="n">{n1(d[k])}</td>)}</tr>).reverse()}</tbody>
            <tfoot><tr><td>Σύνολο</td>{[...STEPS, 'fresh' as const].map((k) => <td key={k} className="n">{n1(sum(k))}</td>)}</tr></tfoot>
          </table></div> : <p className="soft">Κανείς ακόμα.</p>}
          <p className="under">Σύνδεσμο παίρνει και όποιος στείλει απόδειξη. Μετράει όποιος οδήγησε πάνω από 10 λεπτά και τελείωσε μία κούρσα, όχι από το δίκτυο του αποστολέα, και μέχρι δύο από κάθε άλλο.</p>
        </section>
        <Bring key={`${s.friends} ${s.rewards}`} now={s.friends} rewards={s.rewards} most={DAILY} />
      </div>
    </>
  );

  function Sort({ o }: { o: Order }) {
    return <th className={lit(o)} aria-sort={o === by ? 'descending' : undefined}><Link href={to({ by: o, page: null })} scroll={false} prefetch={false}>{HEADS[o]}{o === by && ' ↓'}</Link></th>;
  }
}
