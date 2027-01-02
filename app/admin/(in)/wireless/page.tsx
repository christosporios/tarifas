import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { cityOf } from '@/lib/city';
import type { Given } from '@/lib/strikes';
import { KINDS } from '@/lib/strikes';
import { transcript, wireless } from '@/lib/moderate';
import { settled } from '@/lib/settings';
import { SIGNS } from '@/src/cities/signs.js';
import { Change, Columns, Key } from '../charts';
import { Blank, Fill } from '../fill';
import { Fresh } from '../fresh';
import { Back, Head } from '../head';
import { arrived, asOf, spoke, struck } from '../kept';
import { CLOCK, SPANS, along, at, n1, pick, upTo } from '../say';
import { airing } from './airing';
import { recent } from './heat';
import { Line } from './lines';
import { Channels, Live } from './live';
import { Second, Speaking, Third } from './modes';
import { Quiet } from './quiet';
import { towns as channels } from './towns';

export const metadata: Metadata = { title: 'Ασύρματος' };
const LAST = 6;
const FOR: Record<(typeof KINDS)[number], [string, string]> = { attack: ['επίθεση', 'επιθέσεις'], hate: ['μίσος', 'μίσος'], filth: ['χυδαιότητα', 'χυδαιότητες'], contact: ['στοιχεία', 'στοιχεία'], extreme: ['εξτρεμισμός', 'εξτρεμισμός'], young: ['παιδί', 'παιδιά'] };
const drivers = (n: number) => `${n1(n)} ${n === 1 ? 'οδηγός' : 'οδηγοί'}`, part = (n: number, of: number) => (of ? `${n1(Math.round((n / of) * 100))}%` : '0%');
/** The date of a moment, as in the lists by day. */
const day = (t: number) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Europe/Athens' });
/** What there is to say about the strikes of a day: who got them, and for what. */
export const what = (d: Omit<Given['days'][number], 'day'>) => [d.drivers && drivers(d.drivers), ...KINDS.map((k) => d.of[k] && `${n1(d.of[k])} ${FOR[k][d.of[k] === 1 ? 0 : 1]}`), d.void && `${n1(d.void)} δεν ${d.void === 1 ? 'μετράει' : 'μετράνε'}`].filter(Boolean).join(', ') || undefined;

const hour = (h: number) => `${at(h, CLOCK)}–${at(h + 3600e3, CLOCK)}`;
/** Those of several hours as one. How many drivers they were is left out: the same one may be in more than one hour. */
const together = (list: Given['days']) => list.reduce((a, b) => ({ n: a.n + b.n, drivers: 0, void: a.void + b.void, of: Object.fromEntries(KINDS.map((k) => [k, a.of[k] + b.of[k]])) as typeof a.of }), { n: 0, drivers: 0, void: 0, of: { attack: 0, hate: 0, filth: 0, contact: 0, extreme: 0, young: 0 } });

/** The wireless as a whole: what is on the air in each city and channel, who may speak there, whether the drivers talk to each other and come back to it, and how often somebody had to be cut off. */
export default async function Page({ searchParams }: PageProps<'/admin/wireless'>) {
  await requireReader();
  const p = await searchParams, days = pick(p.days, SPANS, 14), ids = await airing(), city = ids.includes(cityOf(p.city)) ? cityOf(p.city) : ids[0];
  const from = Date.now(), sums = Promise.all([spoke(days), arrived(days)]), old = sums.then((all) => asOf(...all)); // the heavy ones: the page is there before them
  old.catch(() => {});
  const [g, w, log, towns, modes] = await Promise.all([struck(days), wireless(), transcript({ city }), channels(ids), Promise.all(ids.map(async (id) => (await settled(id)).speak))]), free = modes.every((m) => m === 'open');
  const who = Object.fromEntries(towns.map(({ id, name, drive }, i) => [id, <Speaking key={id} city={id} name={name} mode={modes[i]} of={drive} />]));
  const hourly = days === 1, names = along(g.days), struckNow = hourly ? together(g.days) : g.days.at(-1)!;
  const strikes = hourly ? g.days.map((h, i) => ({ ...h, name: names.at[i], known: !!g.since && h.day >= g.since })) : g.hours.map((h) => ({ ...h, name: hour(h.at), known: !!g.since && day(h.at) >= g.since }));
  const to = (o: { days?: number; city?: string }) => `/admin/wireless?${new URLSearchParams({ days: String(o.days || days), ...(ids.length > 1 && { city: o.city || city }) })}`;
  return (
    <Live cities={w.radio ? ids : []} from={from} written={w.on} looks={false}>
      {w.radio && <Fresh every={20} from={from} />}
      <Head title="Ασύρματος" from={old} when={<span className={w.radio ? (w.on && free ? 'pill' : 'pill warn') : 'pill off'}><i className={w.radio ? (w.on && free ? 'dot' : 'dot warn') : 'dot off'} />{!w.radio ? 'Κλειστός' : `${free ? 'Ανοιχτός' : 'Με περιορισμό'}${free && ids.length > 1 ? ' σε όλες τις πόλεις' : ''}${w.on ? '' : ', χωρίς έλεγχο'}`}</span>}>
        {ids.length > 1 && <span className="sign all">Όλες οι πόλεις</span>}
        <Back days={days} to={(d) => to({ days: d })} />
      </Head>
      {!!w.radio && <><Channels towns={towns} struck={recent(w.strikes, from)} feet={who} /><Second rule={w.second} opens={towns.find((t) => t.opens)?.opens} /><Third rule={w.third} /></>}
      <div className="board">
        <Fill of={sums} wait={<Blank names={['Μίλησαν', 'Ξαναμίλησαν άλλη μέρα', 'Άκουσαν άλλους οδηγούς', 'Λεπτά με διάλογο', 'Προειδοποιήσεις']} />}>{([t, came]) => { const today = t.days.at(-1)!, { yesterday } = t, players = came.now.players, minutes = hourly ? t.days.reduce((n, d) => n + d.minutes, 0) : today.minutes, old = asOf(t, came); return (
        <div className="tiles t5">
          <div className="tile"><span>Μίλησαν</span><b>{n1(t.people)}</b><small>{part(t.people, players)} των παικτών</small></div>
          <div className="tile"><span>Ξαναμίλησαν άλλη μέρα</span><b>{n1(t.again)}</b><small>{part(t.again, t.people)} όσων μίλησαν</small></div>
          <div className="tile"><span>Άκουσαν άλλους οδηγούς</span><b>{n1(t.heard)}</b><small>{part(t.heard, players)} των παικτών</small></div>
          <div className="tile"><span>Λεπτά με διάλογο{!hourly && ' σήμερα'}</span><b>{n1(minutes)}</b><small>{yesterday ? <><Change now={today.minutes} was={yesterday.minutes} />χθες {n1(yesterday.minutes)}, {upTo(old)}</> : 'πεντάλεπτα με δύο ή περισσότερους'}</small></div>
          <Link className="tile" href="/admin/wireless/strikes"><span>Προειδοποιήσεις{!hourly && ' σήμερα'}</span><b>{n1(struckNow.n)}</b><small>{struckNow.n ? what(struckNow) : `${n1(w.off.length)} δεν μιλάνε τώρα`}</small></Link>
        </div>
        ); }}</Fill>
        <section className="c7">
          <header><h2>Οδηγοί που μίλησαν, ανά {hourly ? 'ώρα' : 'ημέρα'}</h2></header>
          <Fill of={sums}>{([t, came]) => { const today = t.days.at(-1)!, { week } = t, old = asOf(t, came), first = t.since && day(t.since), counted = (d: string) => !!first && d >= first, names = along(t.days); return <>
          {!hourly && <p className="lead">Σήμερα <b>{n1(today.back)} από τους {n1(today.people)}</b> είχαν ξαναμιλήσει άλλη μέρα.{week && ` Πριν από μία εβδομάδα, ${upTo(old)}, ήταν ${n1(week.back)} από τους ${n1(week.people)}.`}</p>}
          <Key of={[['Πρώτη φορά', 'var(--data)'], ['Είχαν ξαναμιλήσει', 'var(--ink)']]} />
          <Columns tall={250} colors={['var(--data)', 'var(--ink)']} tops={[t.days.length - 1]} unit={['οδηγός', 'οδηγοί']} ends={names.ends}
            data={t.days.map((d, i) => ({ at: names.at[i], n: counted(d.day) ? [d.people - d.back, d.back] : null, more: d.times ? `${n1(d.back)} είχαν ξαναμιλήσει, ${n1(d.times)} φορές, ${n1(d.minutes)} λεπτά με διάλογο` : undefined }))} />
          {first && first > t.days[0].day && <p className="under">Μετράμε από {at(t.since!, { day: 'numeric', month: 'long', ...CLOCK })}.</p>}
          </>; }}</Fill>
        </section>
        <section className="c5">
          <header><h2>Οι τελευταίες γραμμές</h2>{ids.length > 1 && <nav className="pick right" aria-label="Πόλη">{ids.map((id) => <Link key={id} href={to({ city: id })} scroll={false} aria-current={id === city ? 'true' : undefined}>{SIGNS[id].is}</Link>)}</nav>}</header>
          {log.talks.length ? <ul className="log">{log.talks.slice(0, LAST).map((l) => <Line key={l.id} t={l} brief />)}</ul> : <p className="soft">{w.on ? 'Κανείς δεν μίλησε τις τελευταίες 48 ώρες.' : 'Ό,τι λένε γράφεται μόνο όσο ο έλεγχος με AI είναι ενεργός.'}</p>}
          <p className="under"><Link className="onward" href={`/admin/wireless/said${ids.length > 1 ? `?city=${city}` : ''}`}>Όλα όσα ειπώθηκαν →</Link></p>
        </section>
        <section className="c7">
          <header><h2>Προειδοποιήσεις, ανά ώρα</h2><span className="soft">το τελευταίο 24ωρο</span></header>
          <Columns tall={236} wide={14} colors={['var(--bad)']} unit={['προειδοποίηση', 'προειδοποιήσεις']} tops={strikes.at(-1)!.n ? [strikes.length - 1] : []} ends={hourly ? names.ends : [0, 6, 12, 18, 23].map((i) => at(g.hours[i].at, CLOCK))}
            data={strikes.map((h) => ({ at: h.name, n: h.known ? h.n : null, more: h.n ? drivers(h.drivers) : undefined }))} />
        </section>
        <section className="c5">
          <header><h2>Δεν μιλάνε τώρα</h2><span className="soft">{w.off.length > 0 && w.off.length}</span></header>
          {w.off.length ? <Quiet off={w.off} /> : <p className="soft">Όλοι μπορούν να μιλήσουν.</p>}
        </section>
      </div>
    </Live>
  );
}
