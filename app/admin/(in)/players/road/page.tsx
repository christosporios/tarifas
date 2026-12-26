import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { cityOf } from '@/lib/city';
import { KINDS, type Kind, type Met } from '@/lib/events';
import { SIGNS } from '@/src/cities/signs.js';
import { Change, Columns } from '../../charts';
import { Head } from '../../head';
import { apart, small, sums } from '../../kept';
import { CLOCK, at, dayName, n1, pick } from '../../say';
import { tabs } from '../tabs';

export const metadata: Metadata = { title: 'Τι κάνουν στον δρόμο' };
const DAYS = [7, 14, 30, 90];

/** What they do once they drive: the rides they bring to their end, how they talk to the passengers, the cities one beside the other, and whom they meet on the way. */
export default async function Page({ searchParams }: PageProps<'/admin/players/road'>) {
  await requireAdmin();
  const days = pick((await searchParams).days, DAYS, 14), [s, road, towns, more] = await Promise.all([sums(days), small(days), apart(days), tabs()]), { now, before } = s, was = before.shifts > 0;
  const [yesterday, today] = s.daily.slice(-2), none = (Object.keys(KINDS) as Kind[]).filter((k) => !road.some((m) => m.what === k)), young = Date.now() - days * 86400e3;
  const did = ({ what, how, wait, since }: Met) => [
    ...Object.entries(KINDS[what][2]).flatMap(([h, name]) => { const n = how.find((d) => d.how === h)?.players; return n ? [`${name}: ${n1(n)}`] : []; }),
    ...(wait === null ? [] : [`μεσαία αναμονή: ${n1(wait)}″`]), ...(since - young > 2 * 86400e3 ? [`πρώτη φορά ${at(since, { day: 'numeric', month: 'numeric', ...CLOCK })}`] : []),
  ].join(' · ');
  const Tile = ({ name, is, then, how = n1 }: { name: string; is: number; then: number; how?: (v: number) => string }) => <div className="tile"><span>{name}</span><b>{how(is)}</b><small>{was ? <><Change now={is} was={then} />πριν {how(then)}</> : `σε ${days} μέρες`}</small></div>;
  return (
    <>
      <Head title="Παίκτες" more={more}>
        <span className="sign all">Όλες οι πόλεις</span>
        <nav className="pick" aria-label="Διάστημα">{DAYS.map((d) => <Link key={d} href={`/admin/players/road?days=${d}`} aria-current={d === days ? 'true' : undefined}>{d} μέρες</Link>)}</nav>
      </Head>
      <div className="board">
        <div className="tiles t4">
          <Tile name="Ολοκληρωμένες κούρσες" is={now.paid} then={before.paid} />
          <div className="tile"><span>Λεπτά ανά βάρδια</span><b>{n1(now.median)}</b><small>η μεσαία από {n1(now.shifts)} βάρδιες</small></div>
          <Tile name="Απαντήσεις οδηγών σε πελάτες" is={now.answers} then={before.answers} />
          <Link className="tile" href="/admin/stories"><span>Μέση ιστορία</span><b>{now.score === null ? '–' : `×${n1(now.score)}`}</b><small>με άριστα το ×3</small></Link>
        </div>
        <section className={towns.list.length > 1 ? 'c7' : undefined}>
          <header><h2>Ολοκληρωμένες κούρσες την ημέρα</h2><span className="soft">ο πελάτης έφτασε και πλήρωσε</span></header>
          <Columns tall={220} tops={[s.daily.length - 1]} unit={['κούρσα', 'κούρσες']} ends={s.daily.map((d) => dayName(d.day).split(' ').slice(0, 2).join(' '))} data={s.daily.map((d) => ({ at: dayName(d.day), n: d.rides, more: d.rides ? `${n1(d.rides / d.players)} ανά παίκτη` : undefined }))} />
        </section>
        {towns.list.length > 1 && <section className="c5">
          <header><h2>Ανά πόλη</h2><span className="soft">{days} μέρες</span></header>
          <div className="wide"><table>
            <thead><tr><th /><th className="n">Παίκτες</th><th className="n">Ώρες</th><th className="n">Κούρσες</th></tr></thead>
            <tbody>{towns.list.map((t) => <tr key={t.city}><td><Link href={`/admin/city/${cityOf(t.city)}`}>{SIGNS[cityOf(t.city)].is}</Link></td><td className="n">{n1(t.players)}</td><td className="n">{n1(Math.round(t.minutes / 60))}</td><td className="n">{n1(t.rides)}</td></tr>)}</tbody>
          </table></div>
          <p className="under">{towns.both ? `${n1(towns.both)} οδήγησαν σε πάνω από μία πόλη: ${Math.max(1, Math.round((towns.both / towns.players) * 100))}% των παικτών.` : 'Κανείς δεν οδήγησε σε πάνω από μία πόλη.'}</p>
        </section>}
        <section>
          <header><h2>Τι συνάντησαν στον δρόμο</h2><span className="soft">παίκτες, ο καθένας μία φορά. Κάτω από κάθε όνομα, τι έκαναν στις {days} μέρες</span></header>
          <div className="wide"><table>
            <thead><tr><th /><th className="n">Σήμερα</th><th className="n">Χθες</th><th className="n">{days} μέρες</th></tr></thead>
            <tbody>
              <tr><td>Όσοι οδήγησαν</td><td className="n">{n1(today.players)}</td><td className="n">{n1(yesterday.players)}</td><td className="n">{n1(now.players)}</td></tr>
              {road.map((m) => { const on = (day: string) => n1(m.days.find((d) => d.day === day)?.players || 0), what = did(m); return <tr key={m.what}><td>{KINDS[m.what][0]}{what && <><br /><span className="soft small">{what}</span></>}</td><td className="n">{on(today.day)}</td><td className="n">{on(yesterday.day)}</td><td className="n">{n1(m.players)}</td></tr>; })}
            </tbody>
          </table></div>
          {none.length > 0 && <p className="under">Κανείς ακόμα: {none.map((k) => KINDS[k][0]).join(', ')}.</p>}
        </section>
      </div>
    </>
  );
}
