import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { built, cityOf } from '@/lib/city';
import { SIGNS } from '@/src/cities/signs.js';
import { Change, Columns, Key, Parts, Steps, shade } from '../charts';
import { Blank, Fill } from '../fill';
import { Back, Head } from '../head';
import { again, arrived, asOf, drove, far, sums, weekly } from '../kept';
import { Find } from '../player';
import { SPANS, along, dayName, n1, pick, prior, span } from '../say';

export const metadata: Metadata = { title: 'Ποιοι έρχονται' };
const WEEK = 7, FEW = 20; // days of first comers under one another, and so many of them on a day say nothing about it
const NAMES = ['Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο', 'Κυριακή'], ON = ['τη Δευτέρα', 'την Τρίτη', 'την Τετάρτη', 'την Πέμπτη', 'την Παρασκευή', 'το Σάββατο', 'την Κυριακή'];
const percent = (v: number) => `${Math.round(v * 100)}%`, short = (iso: string) => dayName(iso).split(' ').slice(0, 2).join(' '), weekday = (iso: string) => (new Date(iso + 'T12:00Z').getUTCDay() + 6) % 7;

/** Who comes and who comes back: these days beside the days before them, new players beside old ones, each day's first comers on the days after it, how far a shift gets, and when they play. */
export default async function Page({ searchParams }: PageProps<'/admin/players'>) {
  await requireReader();
  const q = await searchParams, days = pick(q.days, SPANS, 14), ids = built(), city = ids.length > 1 && typeof q.city === 'string' && ids.includes(cityOf(q.city)) && cityOf(q.city) === q.city ? cityOf(q.city) : undefined;
  const came = arrived(days, city), firsts = again(WEEK, city), week = weekly(days, city), steps = far(days, city), times = sums(days), wheel = drove(days, city); // each part of the page waits only for its own
  const to = (of: { days?: number; city?: string }) => { const at = { days, city, ...of }; return `/admin/players?days=${at.days}${at.city ? `&city=${at.city}` : ''}`; };
  const drivers = (n: number) => (n === 1 ? '1 παίκτης' : `${n1(n)} παίκτες`);
  return (
    <>
      <Head title="Παίκτες" from={Promise.all([came, firsts, week, steps, times, wheel]).then((all) => asOf(...all))}>
        <Find city={city} />
        {ids.length > 1 && <nav className="pick" aria-label="Πόλη"><Link href={to({ city: '' })} aria-current={city ? undefined : 'true'}>Όλες οι πόλεις</Link>{ids.map((id) => <Link key={id} href={to({ city: id })} aria-current={id === city ? 'true' : undefined}>{SIGNS[id].is}</Link>)}</nav>}
        <Back days={days} to={(d) => to({ days: d })} />
      </Head>
      <div className="board">
        <Fill of={came} wait={<Blank names={['Παίκτες', 'Καινούργιοι', 'Ξανάρθαν άλλη μέρα', 'Λεπτά ο καθένας', 'Ώρες παιχνιδιού']} />}>{(c) => { const { now, before } = c, was = before.players > 0, from = asOf(c); return (
        <div className="tiles t5">
          <div className="tile"><span>Παίκτες</span><b>{n1(now.players)}</b><small>{was ? <><Change now={now.players} was={before.players} />{prior(days, n1(before.players), from)}</> : `σε ${span(days)}`}</small></div>
          <div className="tile"><span>Καινούργιοι</span><b>{n1(now.fresh)}</b><small>{now.players ? `${percent(now.fresh / now.players)} όλων` : '\u00a0'}</small></div>
          <div className="tile"><span>Ξανάρθαν άλλη μέρα</span><b>{now.back === null ? '–' : percent(now.back)}</b><small>{was && now.back !== null && before.back !== null ? <><Change now={now.back} was={before.back} />{prior(days, percent(before.back), from)}</> : 'έχουν παίξει πάνω από μία μέρα'}</small></div>
          <div className="tile"><span>Λεπτά ο καθένας</span><b>{n1(now.median)}</b><small>ο μεσαίος · 1 στους 10 πάνω από {n1(Math.round(now.long))}</small></div>
          <div className="tile"><span>Ώρες παιχνιδιού</span><b>{n1(Math.round(now.hours))}</b><small>{was ? <><Change now={now.hours} was={before.hours} />{prior(days, n1(Math.round(before.hours)), from)}</> : 'όσο κάποιος οδηγεί'}</small></div>
        </div>
        ); }}</Fill>
        <section className="c7">
          <header><h2>Καινούργιοι και όσοι ξανάρθαν</h2><span className="soft">{days === 1 ? 'όσοι ξεκίνησαν βάρδια, ανά ώρα' : 'παίκτες την ημέρα'}{city && `, ${SIGNS[city].is}`}</span></header>
          <Key of={[['Πρώτη φορά', 'var(--data)'], ['Είχαν ξαναπαίξει', 'var(--ink)']]} />
          <Fill of={came}>{({ days: list }) => { const { at, ends } = along(list); return <Columns tall={220} colors={['var(--data)', 'var(--ink)']} tops={[list.length - 1]} unit={['παίκτης', 'παίκτες']} ends={ends} data={list.map((d, i) => ({ at: at[i], n: [d.fresh, d.players - d.fresh], more: d.players ? `${n1(d.fresh)} πρώτη φορά, ${n1(d.players - d.fresh)} είχαν ξαναπαίξει` : undefined }))} />; }}</Fill>
        </section>
        <section className="c5">
          <header><h2>Πόσοι ξαναέρχονται</h2><span className="soft">από όσους ήρθαν πρώτη φορά κάθε μέρα</span></header>
          <Fill of={firsts}>{(firsts) => {
            const most = Math.max(0.2, ...firsts.flatMap((c) => c.back)), wide = Math.max(1, ...firsts.map((c) => c.back.length)), next = firsts.filter((c) => c.back.length && c.came >= FEW), best = next.length > 2 ? next.reduce((a, b) => (b.back[0] > a.back[0] ? b : a)) : null;
            return firsts.length ? <>
            <div className="cohort" style={{ gridTemplateColumns: `58px 44px repeat(${wide}, minmax(0, 1fr))` }}>
              <span /><span className="h">ήρθαν</span>{Array.from({ length: wide }, (_, k) => <span key={k} className="h">+{k + 1}</span>)}
              {firsts.flatMap((c) => [<span key={c.day}>{short(c.day)}</span>, <span key={c.day + 'n'} className="n">{n1(c.came)}</span>, ...Array.from({ length: wide }, (_, k) => (c.back[k] === undefined ? <span key={c.day + k} /> : <i key={c.day + k} style={shade(c.back[k] / most)} title={`${dayName(c.day)}: ${n1(Math.round(c.back[k] * c.came))} από ${n1(c.came)} έπαιξαν ${k ? `${k + 1} μέρες μετά` : 'την επόμενη μέρα'}`}>{percent(c.back[k])}</i>))])}
            </div>
            <p className="under">+1: έπαιξαν και την επόμενη μέρα.{best && best.back[0] > 0 && ` Όσοι ήρθαν ${ON[weekday(best.day)]} γύρισαν την επόμενη πιο συχνά από κάθε άλλη μέρα.`}</p>
          </> : <p className="soft">Κανείς δεν ήρθε πρώτη φορά τις τελευταίες {WEEK} μέρες.</p>;
          }}</Fill>
        </section>
        <section className="c6">
          <header><h2>Πόσο μακριά φτάνουν</h2><span className="soft">{city ? 'οι βάρδιες εκεί. Η σελίδα φορτώνει για όλες τις πόλεις μαζί' : 'βάρδιες'}</span></header>
          <Fill of={steps}>{(r) => <>
          <Steps data={[...(r.opened === null ? [] : [['Φόρτωσαν τη σελίδα', r.opened] as [string, number]]), ['Ξεκίνησαν βάρδια', r.started], ['Πήραν πελάτη', r.boarded], ['Πληρώθηκαν για κούρσα', r.paid]]} />
          <h3>Από τους {n1(r.players)} παίκτες που ξεκίνησαν βάρδια</h3>
          <Parts of={r.players} data={[['Μίλησαν στον ασύρματο', r.air], ['Ξανάρθαν άλλη μέρα', r.back], ['Μίλησαν σε πελάτη', r.spoke], ['Αγόρασαν πάσο', r.bought]]} />
          {r.aired !== null && r.others !== null && r.air >= FEW && <p className="lead">Από όσους μίλησαν στον ασύρματο ξανάρθαν <b>οι {percent(r.aired)}</b>. Από τους άλλους, οι {percent(r.others)}.</p>}
          </>}</Fill>
          <header><h2>Ποιος οδηγεί</h2><span className="soft">ώρες παιχνιδιού{city && `, ${SIGNS[city].is}`}</span></header>
          <Fill of={wheel}>{(wheel) => <>
          <Parts of={wheel.her + wheel.him + wheel.unknown} data={[[`Ταξιτζού · ${drivers(wheel.women)}`, wheel.her], [`Ταξιτζής · ${drivers(wheel.men)}`, wheel.him], ...(wheel.unknown > 0 ? [['Δεν ξέρουμε', wheel.unknown] as [string, number]] : [])].map(([name, h]) => [name as string, Math.round(+h * 10) / 10])} />
          {wheel.guessed + wheel.unknown > 0 && <p className="under">Ποιος οδηγεί γράφεται από τις 29 Δεκεμβρίου 2026. Για όσες βάρδιες έγιναν πριν ({n1(Math.round(wheel.guessed + wheel.unknown))} ώρες) μετράει τι έχει διαλέξει τώρα ο παίκτης, όπου το ξέρουμε.</p>}
          </>}</Fill>
        </section>
        <section className="c6">
          {days > 1 && <>
            <header><h2>Πότε παίζουν</h2><span className="soft">βάρδιες ανά ώρα, ώρα Ελλάδας</span></header>
            <Fill of={week}>{(week) => { const top = Math.max(1, ...week.flat()), [full, hour] = week.flatMap((row, d) => row.map((n, h) => [n, d, h])).reduce((a, b) => (b[0] > a[0] ? b : a)).slice(1); return <>
            <div className="heat" role="img" aria-label={`Βάρδιες ανά μέρα της εβδομάδας και ώρα. Πιο γεμάτη ώρα: ${NAMES[full]}, ${hour}:00 με ${hour + 1}:00.`}>
              {week.flatMap((row, d) => [<span key={d}>{NAMES[d].slice(0, 3)}</span>, ...row.map((n, h) => <i key={`${d} ${h}`} style={shade(n / top)} title={`${NAMES[d]} ${h}:00 με ${h + 1}:00: ${n === 1 ? '1 βάρδια' : `${n1(n)} βάρδιες`}`} />)])}
              <span />{['00:00', '06:00', '12:00', '18:00'].map((h) => <span key={h} className="h">{h}</span>)}
            </div>
            {top > 1 && <p className="under">Πιο γεμάτη ώρα: {NAMES[full]}, {hour}:00 με {hour + 1}:00.</p>}
            </>; }}</Fill>
          </>}
          <header><h2>Πόση ώρα παίζει ο καθένας</h2><span className="soft">όλες οι βάρδιές του μαζί{city && ', σε όλες τις πόλεις'}</span></header>
          <Fill of={times}>{(s) => <Columns tall={170} wide={44} unit={['παίκτης', 'παίκτες']} tops={[0, s.time.bins.length - 1]} data={s.time.bins} ends={s.time.bins.map((b) => b.at.replace(/ λεπτ.*/, '΄').replace('Κάτω από ', '<').replace('Πάνω από ', '>'))} />}</Fill>
        </section>
      </div>
    </>
  );
}
