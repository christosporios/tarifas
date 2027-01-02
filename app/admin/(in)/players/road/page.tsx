import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { cityOf } from '@/lib/city';
import { KINDS, type Kind, type Met } from '@/lib/events';
import { SIGNS } from '@/src/cities/signs.js';
import { Change, Columns } from '../../charts';
import { Back, Head } from '../../head';
import { apart, asOf, rare, small, soon, sums } from '../../kept';
import { CLOCK, SPANS, along, at, n1, pick, prior, span, upTo } from '../../say';
import { tabs } from '../tabs';

export const metadata: Metadata = { title: 'Τι κάνουν στον δρόμο' };

/** What they do once they drive: the rides they bring to their end, how they talk to the passengers, the cities one beside the other, and whom they meet on the way. */
export default async function Page({ searchParams }: PageProps<'/admin/players/road'>) {
  await requireReader();
  const days = pick((await searchParams).days, SPANS, 14), [s, road, towns, { then }, more, guests] = await Promise.all([sums(days), small(days), apart(days), soon(), tabs(), rare()]), { now, before } = s, from = asOf(s, road, towns), was = before.shifts > 0;
  const today = s.daily.at(-1)!, names = along(s.daily), none = (Object.keys(KINDS) as Kind[]).filter((k) => !road.some((m) => m.what === k)), young = Date.now() - days * 86400e3;
  const did = ({ what, how, wait, since }: Met) => [
    ...Object.entries(KINDS[what][2]).flatMap(([h, name]) => { const n = how.find((d) => d.how === h)?.players; return n ? [`${name}: ${n1(n)}`] : []; }),
    ...(wait === null ? [] : [`μεσαία αναμονή: ${n1(wait)}″`]), ...(since - young > 2 * 86400e3 ? [`πρώτη φορά ${at(since, { day: 'numeric', month: 'numeric', ...CLOCK })}`] : []),
  ].join(' · ');
  const part = (n: number) => (guests.drivers ? n1((n / guests.drivers) * 100) : '–');
  const Tile = ({ name, is, then, how = n1 }: { name: string; is: number; then: number; how?: (v: number) => string }) => <div className="tile"><span>{name}</span><b>{how(is)}</b><small>{was ? <><Change now={is} was={then} />{prior(days, how(then), from)}</> : `σε ${span(days)}`}</small></div>;
  return (
    <>
      <Head title="Παίκτες" from={from} more={more}>
        <span className="sign all">Όλες οι πόλεις</span>
        <Back days={days} to={(d) => `/admin/players/road?days=${d}`} />
      </Head>
      <div className="board">
        <div className="tiles t4">
          <Tile name="Ολοκληρωμένες κούρσες" is={now.paid} then={before.paid} />
          <div className="tile"><span>Λεπτά ανά βάρδια</span><b>{n1(now.median)}</b><small>η μεσαία από {n1(now.shifts)} βάρδιες</small></div>
          <Tile name="Απαντήσεις οδηγών σε πελάτες" is={now.answers} then={before.answers} />
          <Link className="tile" href="/admin/stories"><span>Μέση ιστορία</span><b>{now.score === null ? '–' : `×${n1(now.score)}`}</b><small>με άριστα το ×3</small></Link>
        </div>
        <section className={towns.list.length > 1 ? 'c7' : undefined}>
          <header><h2>Ολοκληρωμένες κούρσες {days === 1 ? 'ανά ώρα' : 'την ημέρα'}</h2><span className="soft">ο πελάτης έφτασε και πλήρωσε</span></header>
          <Columns tall={220} tops={[s.daily.length - 1]} unit={['κούρσα', 'κούρσες']} ends={names.ends} data={s.daily.map((d, i) => ({ at: names.at[i], n: d.rides, more: days > 1 && d.rides ? `${n1(d.rides / d.players)} ανά παίκτη` : undefined }))} />
        </section>
        {towns.list.length > 1 && <section className="c5">
          <header><h2>Ανά πόλη</h2><span className="soft">{span(days)}</span></header>
          <div className="wide"><table>
            <thead><tr><th /><th className="n">Παίκτες</th><th className="n">Ώρες</th><th className="n">Κούρσες</th></tr></thead>
            <tbody>{towns.list.map((t) => <tr key={t.city}><td><Link href={`/admin/city/${cityOf(t.city)}`}>{SIGNS[cityOf(t.city)].is}</Link></td><td className="n">{n1(t.players)}</td><td className="n">{n1(Math.round(t.minutes / 60))}</td><td className="n">{n1(t.rides)}</td></tr>)}</tbody>
          </table></div>
          <p className="under">{towns.both ? `${n1(towns.both)} οδήγησαν σε πάνω από μία πόλη: ${Math.max(1, Math.round((towns.both / towns.players) * 100))}% των παικτών.` : 'Κανείς δεν οδήγησε σε πάνω από μία πόλη.'}</p>
        </section>}
        <section>
          <header><h2>Τι συνάντησαν στον δρόμο</h2><span className="soft">παίκτες, ο καθένας μία φορά. Κάτω από κάθε όνομα, τι έκαναν στις {span(days)}</span></header>
          <div className="wide"><table>
            <thead><tr><th />{days > 1 && <><th className="n">Σήμερα</th><th className="n">Χθες {upTo(from)}</th></>}<th className="n">{span(days)}</th></tr></thead>
            <tbody>
              <tr><td>Όσοι οδήγησαν</td>{days > 1 && <><td className="n">{n1(today.players)}</td><td className="n">{n1(then.players)}</td></>}<td className="n">{n1(now.players)}</td></tr>
              {road.map((m) => { const what = did(m); return <tr key={m.what}><td>{KINDS[m.what][0]}{what && <><br /><span className="soft small">{what}</span></>}</td>{days > 1 && <><td className="n">{n1(m.days.find((d) => d.day === today.day)?.players || 0)}</td><td className="n">{n1(m.yesterday)}</td></>}<td className="n">{n1(m.players)}</td></tr>; })}
            </tbody>
          </table></div>
          {none.length > 0 && <p className="under">Κανείς ακόμα: {none.map((k) => KINDS[k][0]).join(', ')}.</p>}
        </section>
        <section>
          <header><h2>Σπάνιοι πελάτες</h2><span className="soft">πόσοι παίκτες έχουν συναντήσει τον καθένα, από την αρχή μέχρι τώρα</span></header>
          <div className="wide"><table>
            <thead><tr><th /><th className="n">Παίκτες</th><th className="n">Στους 100</th></tr></thead>
            <tbody>
              <tr><td>Όσοι έχουν συναντήσει έστω έναν</td><td className="n">{n1(guests.any)}</td><td className="n">{part(guests.any)}</td></tr>
              {guests.list.map((g) => <tr key={g.id}><td>{g.name}{g.cities.length === 1 && <><br /><span className="soft small">μόνο στην πόλη: {SIGNS[cityOf(g.cities[0])].is}</span></>}</td><td className="n">{n1(g.players)}</td><td className="n">{part(g.players)}</td></tr>)}
            </tbody>
          </table></div>
          <p className="under">Από {n1(guests.drivers)} παίκτες των οποίων κρατάμε την πρόοδο. Λείπουν όσοι δεν έχουν ξαναμπεί από τις 27 Δεκεμβρίου 2026.</p>
        </section>
      </div>
    </>
  );
}
