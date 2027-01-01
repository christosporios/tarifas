import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { type Id, built, cityOf, maps } from '@/lib/city';
import { EDGES, type Loss, SHELVES, type Shelf, type Ware } from '@/lib/economy';
import { SIGNS, mapOf } from '@/src/cities/signs.js';
import { NAMES, PRICES } from '@/src/game/bought.js';
import { AVERAGE, HIGHEST, LOWEST, price } from '@/src/game/petrol.js';
import { Change, Columns, Key, type Stream, Streams, Swing } from '../../charts';
import { Back, Head } from '../../head';
import { asOf, purses } from '../../kept';
import { CLOCK, SPANS, along, at as moment, cents, euro, long, n1, pick, prior, span } from '../../say';
import { tabs } from '../tabs';

export const metadata: Metadata = { title: 'Οικονομία του παιχνιδιού' };
const KEPT = 'var(--data)', SPENT = 'var(--queue)', LOST = 'var(--bad)'; // everywhere on this page
const SHELF: Record<Shelf, string> = { gps: 'GPS και χάρτης', garage: 'Γκαράζ και συνεργείο', petrol: 'Βενζίνη', cab: 'Στολίδια', food: 'Φαγητό, καφές, πούρα', street: 'Κάλαντα, τζαμάς, πρόστιμα' };
const LOSS: Record<Loss, string> = { crash: 'Τρακαρίσματα', dents: 'Χτυπημένο ταξί', arrow: 'Το βελάκι', asked: 'Ρωτούσαν τον δρόμο', swap: 'Πληρωμή σε είδος', nocard: 'Ήθελαν κάρτα, δεν έγινε', fee: 'Προμήθεια POS' };
const LASTS: readonly Ware[] = [...SHELVES.gps, ...SHELVES.garage, ...SHELVES.cab].filter((w) => w in NAMES); // what stays in the cab: each is bought once
const OTHER = { car: 'Άλλο ταξί', looks: 'Εμφάνιση του ταξί', panel: 'Φανοποιός', salon: 'Νυχάδικο', kalanta: 'Κάλαντα', washer: 'Τζαμάς', check: 'Πρόστιμα σε αλκοτέστ', patrol: 'Πρόστιμα για τρακάρισμα', petrol: 'Βενζίνη, απλή', premium: 'Βενζίνη, premium', can: 'Βενζίνη στον δρόμο' };
const nameOf = (w: Ware) => (w in OTHER ? OTHER[w as keyof typeof OTHER] : NAMES[w as keyof typeof NAMES]), whole = (v: number) => euro(Math.round(v)), percent = (v: number) => `${n1(v < 0.0995 ? Math.round(v * 1000) / 10 : Math.round(v * 100))}%`;

const TEN = 600_000, litre = (v: number) => v.toLocaleString('el', { style: 'currency', currency: 'EUR', minimumFractionDigits: 3 }), clock = (t: number) => moment(t, CLOCK);
/** What a litre of the plain petrol cost in each city in the last 24 hours. Nobody writes it down: it is worked out from the time, as the pumps in the game do. Cities with the same streets have the same price. */
function Pumps({ ids, now }: { ids: Id[]; now: number }) {
  const times = Array.from({ length: 145 }, (_, i) => (Math.floor(now / TEN) - 144 + i) * TEN), ends = [0, 36, 72, 108].map((i) => clock(times[i])).concat('τώρα');
  return (
    <section>
      <header><h2>Τιμή της βενζίνης</h2><span className="soft">απλή, ευρώ το λίτρο, τελευταίες 24 ώρες</span><div className="right"><Key of={[[`Μέση τιμή ${litre(AVERAGE)}`, 'var(--soft)', 'dash']]} /></div></header>
      <p className="lead">Είναι του παιχνιδιού, όχι η πραγματική: αλλάζει κάθε 10 λεπτά, από {cents(LOWEST)} ως {cents(HIGHEST)}.</p>
      <div className="pumps">{ids.map((id) => {
        const points = times.map((t) => ({ at: clock(t), n: price(t, id) })), all = points.map((p) => p.n), is = all.at(-1)!, from = litre(Math.min(...all)), to = litre(Math.max(...all));
        return <div key={id}><h3>{SIGNS[id].is} <b>{litre(is)}</b><small>από {from} ως {to}</small></h3><Swing points={points} ticks={[LOWEST, 1.7, 2, HIGHEST]} usual={AVERAGE} say={(v) => (Number.isInteger(Math.round(v * 1000) / 10) ? cents(v) : litre(v))} ends={ends} label={`${SIGNS[id].is}: τώρα ${litre(is)}, τις τελευταίες 24 ώρες από ${from} ως ${to}`} /></div>;
      })}</div>
    </section>
  );
}

/** The money of the game, none of it real: what the rides bring, where it goes, what the drivers have in their pockets, what they buy and what an hour at the wheel is worth. */
export default async function Page({ searchParams }: PageProps<'/admin/players/economy'>) {
  await requireReader();
  const q = await searchParams, days = pick(q.days, SPANS, 14), ids = built(), city = ids.length > 1 && typeof q.city === 'string' && ids.includes(cityOf(q.city)) && cityOf(q.city) === q.city ? cityOf(q.city) : undefined;
  const [e, more] = await Promise.all([purses(days, city), tabs()]), { now, before, days: list, sales, losses, round, pockets, ranks } = e, counted = asOf(e), was = before.rides > 0;
  const to = (of: { days?: number; city?: string }) => { const at = { days, city, ...of }; return `/admin/players/economy?days=${at.days}${at.city ? `&city=${at.city}` : ''}`; };
  const { at, ends } = along(list), left = now.brought - now.lost - now.spent, some = (of: Stream[]) => of.filter((s) => s.n >= 0.5), shelf = (Object.keys(SHELVES) as Shelf[]).map((k): Stream => ({ name: SHELF[k], n: sales.reduce((n, s) => n + ((SHELVES[k] as readonly Ware[]).includes(s.ware) ? s.euros : 0), 0), color: SPENT }));
  const from = some([{ name: 'Κούρσες', n: now.fare, color: KEPT }, { name: 'Φιλοδωρήματα', n: now.tip, color: KEPT }, { name: 'Ιστορίες', n: now.story, color: KEPT }, { name: 'Από πριν', n: -left, color: 'var(--cost)' }]);
  const goes = some([{ name: 'Μένουν στην τσέπη', n: left, color: KEPT }, ...shelf.sort((a, b) => b.n - a.n), ...(losses.length ? losses.map(({ why, euros }) => ({ name: LOSS[why], n: euros, color: LOST })).sort((a, b) => b.n - a.n) : [{ name: 'Κρατήσεις πελατών', n: now.lost, color: LOST }])]);
  const best = Math.max(...sales.map((s) => s.euros), 1), fast = Math.max(...ranks.map((r) => r.each || 0), 1), has = (euros: number) => pockets.bins.slice(EDGES.indexOf(euros) + 1).reduce((a, b) => a + b, 0) / pockets.drivers, all = LASTS.reduce((n, w) => n + PRICES[w as keyof typeof PRICES], 0);
  const wheel = round.reduce((n, r) => n + r.drivers, 0), purse = round.reduce((n, r) => n + r.euros, 0), full = Math.max(...round.map((r) => r.euros), 1);
  const names = EDGES.map((e, i) => (i ? `${EDGES[i - 1]}–${e}` : `<${e}`)).concat(`${EDGES.at(-1)}+`), Was = ({ is, then, say }: { is: number; then: number; say: (v: number) => string }) => <><Change now={is} was={then} />{prior(days, say(then), counted)}</>;
  return (
    <>
      <Head title="Παίκτες" from={counted} more={more}>
        {ids.length > 1 && <nav className="pick" aria-label="Πόλη"><Link href={to({ city: '' })} aria-current={city ? undefined : 'true'}>Όλες οι πόλεις</Link>{ids.map((id) => <Link key={id} href={to({ city: id })} aria-current={id === city ? 'true' : undefined}>{SIGNS[id].is}</Link>)}</nav>}
        <Back days={days} to={(d) => to({ days: d })} />
      </Head>
      <div className="board coins">
        <section className="afloat">
          <div className="tile"><span>Κυκλοφορούν τώρα</span><b>{whole(purse)}</b><small>{wheel ? `στις τσέπες ${wheel === 1 ? 'ενός οδηγού' : `${n1(wheel)} οδηγών`}, περίπου ${whole(purse / wheel)} ο καθένας` : 'κανείς στο τιμόνι'}</small></div>
          {round.length > 1 && <table className="bars"><tbody>{round.map((r) => <tr key={r.city}><td>{SIGNS[cityOf(r.city)].is}<br /><span className="soft small">{n1(r.drivers)} {r.drivers === 1 ? 'οδηγός' : 'οδηγοί'}</span></td><td><i className="meter" style={{ width: `${(r.euros / full) * 100}%` }} /></td><td className="n"><b>{whole(r.euros)}</b></td></tr>)}</tbody></table>}
        </section>
        <div className="tiles t5">
          <div className="tile"><span>Έβγαλαν</span><b>{whole(now.brought)}</b><small>{was ? <Was is={now.brought} then={before.brought} say={whole} /> : now.rides ? `${cents(now.brought / now.rides)} η κούρσα` : '\u00a0'}</small></div>
          <div className="tile"><span>Ξόδεψαν</span><b>{whole(now.spent)}</b><small>{was ? <Was is={now.spent} then={before.spent} say={whole} /> : now.brought ? `${percent(now.spent / now.brought)} όσων έβγαλαν` : '\u00a0'}</small></div>
          <div className="tile"><span>Έχασαν</span><b>{whole(now.lost)}</b><small>{was ? <Was is={now.lost} then={before.lost} say={whole} /> : now.brought ? `${percent(now.lost / now.brought)} όσων έβγαλαν` : '\u00a0'}</small></div>
          <div className="tile"><span>Μια ώρα στο τιμόνι</span><b>{now.each === null ? '–' : cents(now.each)}</b><small>{was && now.each !== null && before.each !== null ? <Was is={now.each} then={before.each} say={cents} /> : 'καθαρά'}</small></div>
          <div className="tile"><span>Στην τσέπη, ο μεσαίος</span><b>{pockets.drivers ? whole(pockets.median) : '–'}</b><small>1 στους 10 πάνω από {whole(pockets.long)}</small></div>
        </div>
        <Pumps ids={city ? [cityOf(mapOf(city))] : maps()} now={Date.now()} />
        {now.brought > 0 ? <>
          <section>
            <header><h2>Από πού έρχονται, πού πάνε</h2><span className="soft">ευρώ του παιχνιδιού, {span(days)}{city && `, ${SIGNS[city].is}`}</span><div className="right"><Key of={[['Μένουν', KEPT], ['Τα ξοδεύουν', SPENT], ['Τα χάνουν στην κούρσα', LOST]]} /></div></header>
            <Streams from={from} to={goes} name="Έβγαλαν" say={whole} />
          </section>
          <section className="c7">
            <header><h2>{days === 1 ? 'Ανά ώρα' : 'Κάθε μέρα'}</h2><span className="soft">όσα έβγαλαν, και τι έγιναν</span></header>
            <Key of={[['Έμειναν', KEPT], ['Ξόδεψαν', SPENT], ['Έχασαν', LOST]]} />
            <Columns tall={230} colors={[KEPT, SPENT, LOST]} unit={whole} top={(v) => n1(Math.round(v))} tops={[list.length - 1]} ends={ends} data={list.map((d, i) => ({ at: at[i], n: [Math.max(0, d.brought - d.lost - d.spent), d.spent, d.lost], more: d.brought ? `ξόδεψαν ${whole(d.spent)}, έχασαν ${whole(d.lost)}` : undefined }))} />
          </section>
          <section className="c5">
            <header><h2>Τι έχουν στην τσέπη</h2><span className="soft">οδηγοί ανά ευρώ, περίπου</span></header>
            <p className="lead"><b>{percent(has(PRICES.gps))}</b> έχουν {PRICES.gps} € για GPS. <b>{percent(has(PRICES.brakes))}</b> έχουν {PRICES.brakes} € για φρένα.</p>
            <Columns tall={226} wide={44} unit={['οδηγός', 'οδηγοί']} tops={names.map((_, i) => i)} ends={names} data={pockets.bins.map((n, i) => ({ at: `${names[i]} €`, n, more: `${percent(n / pockets.drivers)} όλων` }))} />
          </section>
          <section className="c7">
            <header><h2>Τι πληρώνουν</h2><span className="soft">από {n1(now.drivers)} οδηγούς</span></header>
            {sales.length ? <div className="wide"><table className="bars">
              <thead><tr><th /><th /><th className="n">Ευρώ</th><th className="n">Φορές</th><th className="n">Οδηγοί</th></tr></thead>
              <tbody>{sales.map((s) => <tr key={s.ware}><td>{nameOf(s.ware)} <span className="soft small">{euro(Math.round((s.euros / s.times) * 10) / 10)}</span></td><td><i className="meter" style={{ width: `${(s.euros / best) * 100}%`, background: SPENT }} /></td><td className="n"><b>{whole(s.euros)}</b></td><td className="n">{n1(s.times)}</td><td className="n">{percent(s.drivers / now.drivers)}</td></tr>)}</tbody>
            </table></div> : <p className="soft">Τίποτα ακόμα.</p>}
          </section>
          <section className="c5">
            <header><h2>Πόσα βγάζει μια ώρα</h2><span className="soft">καθαρά, ανά βαθμό</span></header>
            <table className="bars"><tbody>{ranks.map((r) => <tr key={r.name}><td>{r.name}<br /><span className="soft small">{n1(r.drivers)} {r.drivers === 1 ? 'οδηγός' : 'οδηγοί'}</span></td><td><i className="meter" style={{ width: `${((r.each || 0) / fast) * 100}%` }} /></td><td className="n"><b>{r.each === null ? '–' : cents(r.each)}</b></td></tr>)}</tbody></table>
            {now.each !== null && now.each > 0 && <>
              <header><h2>Πόση δουλειά θέλουν</h2><span className="soft">στο τιμόνι, με {cents(now.each)} την ώρα</span></header>
              <dl className="rows">{([['Φρένα', PRICES.brakes], ['Λάστιχα', PRICES.tyres], ['GPS', PRICES.gps], ['Όλα όσα μένουν στο ταξί', all]] as const).map(([name, euros]) => <div key={name}><dt>{name} <span className="small">{euros} €</span></dt><dd>{long((euros / now.each!) * 3600)}</dd></div>)}</dl>
            </>}
          </section>
        </> : <section><p className="soft">Καμία πληρωμένη κούρσα σε αυτό το διάστημα.</p></section>}
      </div>
    </>
  );
}
