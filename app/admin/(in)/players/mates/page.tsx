import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { byDay, ORDERS, social, standing, TOLD, type Order, type Told } from '@/lib/circles';
import { settled } from '@/lib/settings';
import { Columns, Key } from '../../charts';
import { Back, Head } from '../../head';
import { Who } from '../../player';
import { SPANS, along, n1, pick, span } from '../../say';
import { tabs } from '../tabs';

export const metadata: Metadata = { title: 'Φίλοι στο παιχνίδι' };
const MOST = 20, HEADS: Record<Order, string> = { friends: 'Φίλοι', asked: 'Ζήτησε', refused: 'Δεν τον δέχονται', blocked: 'Τον απέκλεισαν' };
const NAMES: Record<Told, string> = { asked: 'Αιτήματα', reached: 'Έφτασαν', friends: 'Έγιναν φίλοι', no: 'Όχι', dropped: 'Αφαιρέθηκαν', blocked: 'Αποκλείστηκαν' };

/** Friends in the game: how many ask and what comes of it, day by day, and the players with the most friends, requests, refusals or blocks. */
export default async function Page({ searchParams }: PageProps<'/admin/players/mates'>) {
  await requireReader();
  const p = await searchParams, days = pick(p.days, SPANS, 14), by = ORDERS.find((o) => o === p.by) || 'friends';
  const [list, now, who, s, more] = await Promise.all([byDay(days), standing(days), social(by, MOST), settled(), tabs()]), sum = (k: Told) => list.reduce((n, d) => n + d[k], 0);
  const { at, ends } = along(list), to = (o: { days?: number; by?: Order }) => `/admin/players/mates?days=${o.days ?? days}&by=${o.by ?? by}`, lit = (o: Order) => (o === by ? 'n lit' : 'n');
  return (
    <>
      <Head title="Παίκτες" more={more}>
        <span className="sign all">Όλες οι πόλεις</span>
        <Back days={days} to={(d) => to({ days: d })} />
      </Head>
      <div className="board">
        {s.mates === 'off' && <p className="under">Οι φίλοι είναι κλειστοί τώρα: κανείς δεν τους βλέπει στο παιχνίδι.</p>}
        <div className="tiles t5">
          <div className="tile"><span>Ζευγάρια φίλων</span><b>{n1(now.pairs)}</b><small>τώρα, {now.people === 1 ? '1 παίκτης' : `${n1(now.people)} παίκτες`}</small></div>
          <div className="tile"><span>Νέες φιλίες</span><b>{n1(sum('friends'))}</b><small>σε {span(days)}</small></div>
          <div className="tile"><span>Αιτήματα</span><b>{n1(sum('asked'))}</b><small>από {now.askers === 1 ? '1 παίκτη' : `${n1(now.askers)} παίκτες`}</small></div>
          <div className="tile"><span>Περιμένουν απάντηση</span><b>{n1(now.waiting)}</b><small>{n1(now.shy)} δεν δέχονται αιτήματα</small></div>
          <div className="tile"><span>Αποκλεισμοί</span><b>{n1(now.blocks)}</b><small>τώρα, ανάμεσα σε παίκτες</small></div>
        </div>
        <section>
          <header><h2>Αιτήματα και νέες φιλίες</h2><span className="soft">ανά {days === 1 ? 'ώρα' : 'ημέρα'}</span></header>
          <Key of={[['Αιτήματα', 'var(--data)'], ['Έγιναν φίλοι', 'var(--ink)']]} />
          <Columns side tall={190} colors={['var(--data)', 'var(--ink)']} unit={(n) => n1(n)} ends={ends} data={list.map((d, i) => ({ at: at[i], n: [d.asked, d.friends], more: `Αιτήματα: ${n1(d.asked)}. Νέες φιλίες: ${n1(d.friends)}` }))} />
        </section>
        <section>
          <header><h2>Ποιοι έχουν τα περισσότερα</h2><span className="soft">από την πρώτη μέρα</span></header>
          {who.length ? <div className="wide"><table className="ranks">
            <thead><tr><th className="n">#</th><th>Παίκτης</th>{ORDERS.map((o) => <th key={o} className={lit(o)} aria-sort={o === by ? 'descending' : undefined}><Link href={to({ by: o })} scroll={false} prefetch={false}>{HEADS[o]}{o === by && ' ↓'}</Link></th>)}</tr></thead>
            <tbody>{who.map((r, i) => <tr key={r.id}><td className="n soft">{i + 1}</td><td><Who id={r.id}>{r.id.slice(0, 8)}</Who></td>{ORDERS.map((o) => <td key={o} className={lit(o)}>{n1(r[o])}</td>)}</tr>)}</tbody>
          </table></div> : <p className="soft">Κανείς ακόμα.</p>}
          <p className="under">Πατήστε μια στήλη για να μπουν με τη σειρά της, και έναν παίκτη για να δείτε ποιοι είναι οι φίλοι του. «Δεν τον δέχονται»: του είπαν όχι, τον αφαίρεσαν ή τον είχαν μόλις σε σίγαση. Όποιος έχει πολλά εκεί ή στους αποκλεισμούς ίσως ενοχλεί.</p>
        </section>
        <section>
          <header><h2>Ανά {days === 1 ? 'ώρα' : 'ημέρα'}</h2><span className="soft">τι έγιναν τα αιτήματα</span></header>
          <div className="wide"><table>
            <thead><tr><th>{days === 1 ? 'Ώρα' : 'Ημέρα'}</th>{TOLD.map((k) => <th key={k} className="n">{NAMES[k]}</th>)}</tr></thead>
            <tbody>{list.map((d, i) => <tr key={d.day}><td style={{ whiteSpace: 'nowrap' }}>{at[i]}</td>{TOLD.map((k) => <td key={k} className="n">{n1(d[k])}</td>)}</tr>).reverse()}</tbody>
            <tfoot><tr><td>Σύνολο</td>{TOLD.map((k) => <td key={k} className="n">{n1(sum(k))}</td>)}</tr></tfoot>
          </table></div>
          <p className="under">«Έφτασαν» όσα είδε ο άλλος. Τα υπόλοιπα δεν τα έδειξε το παιχνίδι: τον είχε ήδη ζητήσει, ή ο άλλος δεν δέχεται αιτήματα. Τα ονόματα που δίνουν οι παίκτες στους φίλους τους δεν φαίνονται εδώ: τα βλέπει μόνο όποιος τα έγραψε.</p>
        </section>
      </div>
    </>
  );
}
