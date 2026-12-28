import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { stories } from '@/lib/panel';
import { FIRST, SIGNS } from '@/src/cities/signs.js';
import { erase } from '../../actions';
import { Head } from '../head';
import { Who } from '../player';
import { Only } from '../only';
import { TakeDown } from './film';
import { Sure } from './sure';

export const metadata: Metadata = { title: 'Ιστορίες' };
const n1 = (v: number) => v.toLocaleString('el', { maximumFractionDigits: 1 }), euro = (v: number | null) => (v || 0).toLocaleString('el', { style: 'currency', currency: 'EUR' });
const when = (d: Date) => d.toLocaleString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'short', hour12: false, hour: '2-digit', minute: '2-digit' });
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';

export default async function Page({ searchParams }: PageProps<'/admin/stories'>) {
  await requireReader();
  const p = await searchParams, best = one(p.sort) === 'best', q = one(p.q).trim().slice(0, 80), prompt = one(p.prompt), asked = one(p.player), player = /^[\da-f-]{36}$/.test(asked) ? asked : '', page = Math.max(0, Math.floor(+one(p.page)) || 0);
  const { list, about, further } = await stories({ best, q, prompt, player, page });
  const to = (o: Record<string, string>) => '/admin/stories?' + new URLSearchParams(Object.entries({ sort: best ? 'best' : '', q, prompt, player, page: '', ...o }).filter(([, v]) => v));
  return (
    <>
      <Head title="Κουβέντες">
        <nav className="pick" aria-label="Σειρά"><Link href={to({ sort: '' })} aria-current={!best ? 'true' : undefined}>Τελευταίες</Link><Link href={to({ sort: 'best' })} aria-current={best ? 'true' : undefined}>Καλύτερες</Link></nav>
        <Form className="search" action="/admin/stories"><input type="search" name="q" defaultValue={q} placeholder="μουστακαλής" aria-label="Αναζήτηση στις ιστορίες" />{best && <input type="hidden" name="sort" value="best" />}{player && <input type="hidden" name="player" value={player} />}<button className="plain">Βρες</button></Form>
      </Head>
      {about && <p>Μόνο όσες απάντησαν στο «{about}» <Link href={to({ prompt: '' })}>Δείξτε όλες</Link></p>}
      {player && <p>Μόνο <Who id={player}>ενός παίκτη</Who> <Link href={to({ player: '' })}>Δείξτε όλες</Link></p>}
      {!list.length && <p className="soft">{q || prompt || player ? 'Δεν βρέθηκε καμία.' : 'Καμία ακόμα. Κάθε κουβέντα με πελάτη θα εμφανίζεται εδώ, λέξη προς λέξη.'}</p>}
      {list.length > 0 && <section>
        {list.map(({ r, city, top, more, lines, paid }) => (
          <details key={r.id} className="ride">
            <summary>
              <span className="mark">{r.score === null ? '–' : '×' + n1(r.score)}</span>
              <span>
                {top.asked && <span className="asked">{r.passenger || 'Πελάτης'}: «{top.asked}»</span>}
                <h3>{top.text.length > 220 ? top.text.slice(0, 220) + '…' : top.text}</h3>
                <span className="soft small">{when(r.startedAt)}{city !== FIRST && `, ${SIGNS[city].is}`}{r.destination && `, ${r.destination}`}{more > 0 && `, και ${more === 1 ? 'άλλη μία απάντηση' : `άλλες ${more} απαντήσεις`}`} · <Who id={r.playerId}>Ο παίκτης</Who></span>
              </span>
            </summary>
            <div className="inside">
              {r.title && <p><b>{r.title}</b></p>}
              <div className="said">{lines.map((l, i) => <p key={i} className={l.who}>{l.text}</p>)}</div>
              {r.remark && <p>Ο πελάτης σκέφτηκε: «{r.remark}»</p>}
              <p className="facts">
                {r.score !== null && <><span>Παλαβή <b>{r.absurd}</b></span><span>Πειστική <b>{r.real}</b></span><span>Ταρίφας <b>{r.taxi}</b></span><span>Αστεία <b>{r.funny}</b></span></>}
                {r.mean && <span className="danger">Προσβλητική</span>}
                {r.outcome === 'paid' ? <span>Πλήρωσε <b>{euro(paid)}</b>, από αυτά <b>{euro(r.story)}</b> για τις ιστορίες</span> : <span>{r.outcome === 'left' ? 'Ο οδηγός έφυγε πριν φτάσουν' : 'Δεν έχει τελειώσει'}</span>}
                {r.outcome === 'paid' && <span><b>{r.stars && n1(r.stars)}</b> αστέρια</span>}
              </p>
              <Only><form action={erase}><input type="hidden" name="id" value={r.id} /><Sure ask="Να σβηστεί οριστικά όλη η κούρσα με την κουβέντα της;">Σβήστε την</Sure></form></Only>
            </div>
          </details>
        ))}
      </section>}
      {!page && <Only><TakeDown /></Only>}
      {(page > 0 || further) && <nav className="pick">{page > 0 && <Link href={to({ page: page > 1 ? String(page - 1) : '' })}>Προηγούμενες</Link>}{further && <Link href={to({ page: String(page + 1) })}>Επόμενες</Link>}</nav>}
    </>
  );
}
