import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { LONG_RIDE, afar } from '@/lib/afar';
import { shown } from '@/lib/cities';
import { type Moment, RANGES, type Range, history } from '@/lib/crowd';
import { KINDS, type Kind, type Met } from '@/lib/events';
import { cityOf } from '@/lib/city';
import type { Level } from '@/lib/levels';
import type { ByCity } from '@/lib/stats';
import { FIRST, SIGNS } from '@/src/cities/signs.js';
import { Columns, Steps } from '../charts';
import { Crowd } from '../crowd';
import { apart, small, spread, sums } from '../kept';
import { CLOCK, DAY, at, dayName, n1, pick } from '../say';

export const metadata: Metadata = { title: 'Παίκτες' };

/** How far back the two sections go that say how it was hour by hour. */
const Back = ({ back, days, to }: { back: Range; days: number; to: string }) => <nav className="pick" aria-label="Διάστημα">{([[1, '24 ώρες'], [7, '7 μέρες'], [30, '30 μέρες']] as const).map(([d, name]) => <Link key={d} href={`/admin/players?days=${days}&crowd=${d}#${to}`} scroll={false} aria-current={d === back ? 'true' : undefined}>{name}</Link>)}</nav>;

/** How many were driving and how many were waiting. */
function City({ list, since, back, days }: { list: Moment[]; since: number | null; back: Range; days: number }) {
  const when = (m: Moment) => `${back > 1 ? at(m.from, DAY) + ', ' : ''}${at(m.from, CLOCK)}–${at(m.to, CLOCK)}`;
  const ticks = [0, 1, 2, 3, 4].map((i) => at(list[Math.round((i * (list.length - 1)) / 4)].from, back > 1 ? DAY : CLOCK));
  return (
    <section id="crowd">
      <div className="head">
        <h2>Πόσοι μαζί, και πόσοι στην ουρά</h2>
        <Back back={back} days={days} to="crowd" />
      </div>
      <Crowd list={list} when={when} ends={ticks} />
      {(since === null || since > list[0].from) && <p className="soft small">Η πόλη μετράει την ουρά κάθε λεπτό {since === null ? 'μόλις πάρει αυτή την έκδοση' : `από ${at(since, { ...DAY, ...CLOCK })}`}. Για πριν φαίνονται μόνο όσοι τελικά μπήκαν, όχι όσοι βαρέθηκαν και έφυγαν.</p>}
    </section>
  );
}

/** How far from the centre they drive, and how far the rides go. */
function Afar({ list, all, back, days, of }: Awaited<ReturnType<typeof afar>> & { back: Range; days: number; of: string }) {
  const when = (m: { from: number; to: number }) => (back > 7 ? at(m.from, DAY) : `${back > 1 ? at(m.from, DAY) + ', ' : ''}${at(m.from, CLOCK)}–${at(m.to, CLOCK)}`);
  const ticks = [0, 1, 2, 3, 4].map((i) => at(list[Math.round((i * (list.length - 1)) / 4)].from, back > 1 ? DAY : CLOCK)), km = (v: number) => `${n1(v)} χλμ.`, per = (v: number) => `${n1(v)}%`;
  const out = (rings: number[]) => (rings.length ? Math.round(100 - (rings[0] + rings[1]) * 100) : 0), rides = (n: number) => (n === 1 ? 'από 1 κούρσα' : `από ${n1(n)} κούρσες`), drove = (h: number) => (h ? `${n1(h)} ώρες οδήγησης` : 'κανείς δεν οδηγούσε');
  return (
    <section id="afar">
      <div className="head">
        <h2>Πόσο μακριά από το κέντρο</h2>
        <Back back={back} days={days} to="afar" />
      </div>
      <div className="two">
        <Columns title={`Απόσταση από ${of}`} sub={all.far === null ? 'Κανείς σε αυτό το διάστημα' : `Στο σύνολο, ο μισός χρόνος κάτω από ${km(all.far)}`} data={list.map((m) => ({ at: when(m), n: m.far ?? 0, more: drove(m.hours) }))} unit={km} ends={ticks} />
        <Columns title="Έξω από τα 2 χλμ." sub={`Μέρος του χρόνου οδήγησης. Στο σύνολο ${per(out(all.rings))}`} data={list.map((m) => ({ at: when(m), n: out(m.rings), more: drove(m.hours) }))} unit={per} ends={ticks} />
        <Columns title="Μήκος κούρσας" sub={all.km === null ? 'Καμία κούρσα σε αυτό το διάστημα' : `Όσες πληρώθηκαν. Στο σύνολο, οι μισές κάτω από ${km(all.km)}`} data={list.map((m) => ({ at: when(m), n: m.km ?? 0, more: rides(m.rides) }))} unit={km} ends={ticks} />
        <Columns title={`Κούρσες πάνω από ${LONG_RIDE} χλμ.`} sub={`Μέρος όσων πληρώθηκαν. Στο σύνολο ${per(Math.round((all.long || 0) * 100))}`} data={list.map((m) => ({ at: when(m), n: Math.round((m.long || 0) * 100), more: rides(m.rides) }))} unit={per} ends={ticks} />
      </div>
    </section>
  );
}

/** Children with carols, alcohol tests and the like: how many met them today, yesterday and in all these days, and what they made of them. */
function Road({ list, daily, all, days }: { list: Met[]; daily: { day: string; players: number }[]; all: number; days: number }) {
  const [before, now] = daily.slice(-2), none = (Object.keys(KINDS) as Kind[]).filter((k) => !list.some((m) => m.what === k)), young = Date.now() - days * 86400e3;
  const did = ({ what, how, wait, since }: Met) => [
    ...Object.entries(KINDS[what][2]).flatMap(([h, name]) => { const n = how.find((d) => d.how === h)?.players; return n ? [`${name}: ${n1(n)}`] : []; }),
    ...(wait === null ? [] : [`μεσαία αναμονή: ${n1(wait)}″`]), ...(since - young > 2 * 86400e3 ? [`πρώτη φορά ${at(since, { day: 'numeric', month: 'numeric', ...CLOCK })}`] : []),
  ].join(' · ');
  return (
    <section>
      <h2>Τι συνάντησαν στον δρόμο</h2>
      <p className="soft small">Παίκτες, ο καθένας μία φορά. Κάτω από κάθε όνομα, τι έκαναν στις {days} μέρες.</p>
      <div className="wide table"><table>
        <thead><tr><th></th><th className="n">Σήμερα</th><th className="n">Χθες</th><th className="n">{days} μέρες</th></tr></thead>
        <tbody>
          <tr><td>Όσοι οδήγησαν</td><td className="n">{n1(now.players)}</td><td className="n">{n1(before.players)}</td><td className="n">{n1(all)}</td></tr>
          {list.map((m) => { const on = (day: string) => n1(m.days.find((d) => d.day === day)?.players || 0), more = did(m); return <tr key={m.what}><td>{KINDS[m.what][0]}{more && <><br /><span className="soft small">{more}</span></>}</td><td className="n">{on(now.day)}</td><td className="n">{on(before.day)}</td><td className="n">{n1(m.players)}</td></tr>; })}
        </tbody>
      </table></div>
      {none.length > 0 && <p className="soft small" style={{ marginTop: 10 }}>Κανείς ακόμα: {none.map((k) => KINDS[k][0]).join(', ')}.</p>}
    </section>
  );
}

/** City by city, once somebody has driven in a second one. All the rest on this page is about all of them, but for the two sections that have a city in the panel's sign. */
function Apart({ list, players, both, days }: ByCity & { days: number }) {
  if (list.length < 2) return null;
  return (
    <section>
      <h2>Ανά πόλη</h2>
      <div className="wide table"><table>
        <thead><tr><th></th><th className="n">Παίκτες</th><th className="n">Ώρες παιχνιδιού</th><th className="n">Ολοκληρωμένες κούρσες</th></tr></thead>
        <tbody>{list.map((t) => <tr key={t.city}><td>{SIGNS[cityOf(t.city)].is}</td><td className="n">{n1(t.players)}</td><td className="n">{n1(t.minutes / 60)}</td><td className="n">{n1(t.rides)}</td></tr>)}</tbody>
        <tfoot><tr><td>Σε πάνω από μία, στις {days} μέρες</td><td className="n">{n1(both)}</td><td className="n soft" colSpan={2}>{both > 0 && `${Math.max(1, Math.round((both / players) * 100))}% των παικτών`}</td></tr></tfoot>
      </table></div>
    </section>
  );
}

/** The levels of detail of src/level.js, and who gets them. */
const LEVEL: Record<Level, [string, string]> = {
  high: ['Υψηλή', 'Mac και ξεχωριστές κάρτες γραφικών'], medium: ['Μεσαία', 'καινούργια γραφικά Intel'], low: ['Χαμηλή', 'παλιά ή ενσωματωμένα γραφικά'],
  phone: ['Κινητού', 'κινητά και τάμπλετ'], light: ['Ελαφριά', 'αδύναμα κινητά, και όσα κόλλησαν πιο πάνω'], least: ['Ελάχιστη', 'όσα κόλλησαν και στην ελαφριά'],
};
const part = (v: number | null) => (v ? (v < 0.005 ? '<1%' : Math.round(v * 100) + '%') : '–');

/** How much of the time was played on each level of detail. */
function Quality({ levels, fell, hours }: Awaited<ReturnType<typeof sums>>['quality']) {
  const most = Math.max(...levels.map((l) => l.of[0] || 0), 0.01);
  return (
    <section id="quality">
      <h2>Ποιότητα εικόνας</h2>
      <p className="soft small">Μέρος του χρόνου που παίχτηκε σε κάθε επίπεδο.</p>
      <div className="wide table"><table className="levels">
        <thead><tr><th></th><th></th><th className="n">Όλοι</th><th className="n">Υπολογιστές</th><th className="n">Κινητά</th></tr></thead>
        <tbody>{levels.map(({ level, of }) => <tr key={level}><td>{LEVEL[level][0]} <span className="soft small">{level}<br />{LEVEL[level][1]}</span></td><td>{!!of[0] && <i style={{ width: `${(of[0] / most) * 100}%` }} />}</td>{of.map((v, i) => <td key={i} className="n">{part(v)}</td>)}</tr>)}</tbody>
        <tfoot>
          <tr><td>Αφού κόλλησε και κατέβηκε επίπεδο στη μέση της βάρδιας</td><td></td>{fell.map((v, i) => <td key={i} className="n">{part(v)}</td>)}</tr>
          <tr><td>Ώρες παιχνιδιού</td><td></td>{hours.map((h, i) => <td key={i} className="n">{n1(h)}</td>)}</tr>
        </tfoot>
      </table></div>
    </section>
  );
}

export default async function Page({ searchParams }: PageProps<'/admin/players'>) {
  await requireAdmin();
  const query = await searchParams, days = pick(query.days, [7, 30, 90], 30), back = pick(query.crowd, Object.keys(RANGES).map(Number), 1) as Range, id = await shown();
  const [s, crowd, away, road, towns] = await Promise.all([sums(days), history(back, id), spread(back, id), small(days), apart(days)]), { now, before } = s;
  const ends = [dayName(s.daily[0].day), dayName(s.daily.at(-1)!.day)];
  const was = (v: number, f = n1) => <small>{before.shifts ? `πριν: ${f(v)}` : '\u00a0'}</small>;
  return (
    <>
      <div className="head">
        <h1>Παίκτες</h1>
        <nav className="pick" aria-label="Διάστημα">{[7, 30, 90].map((d) => <Link key={d} href={`/admin/players?days=${d}&crowd=${back}`} aria-current={d === days ? 'true' : undefined}>{d} μέρες</Link>)}</nav>
      </div>
      <section>
        <dl className="figures">
          <div><dt>Παίκτες</dt><dd>{n1(now.players)}</dd>{was(before.players)}</div>
          <div><dt>Καινούργιοι</dt><dd>{n1(now.fresh)}</dd>{was(before.fresh)}</div>
          <div><dt>Ώρες παιχνιδιού</dt><dd>{n1(now.hours)}</dd>{was(before.hours)}</div>
          <div><dt>Ολοκληρωμένες κούρσες</dt><dd>{n1(now.paid)}</dd>{was(before.paid)}</div>
          <div><dt>Λεπτά ανά βάρδια</dt><dd>{n1(now.median)}</dd><small>η μεσαία από {n1(now.shifts)}</small></div>
          <div><dt>Ξανάρθαν άλλη μέρα</dt><dd>{now.back === null ? '–' : Math.round(now.back * 100) + '%'}</dd><small>των παικτών</small></div>
          <div><dt>Απαντήσεις οδηγών</dt><dd>{n1(now.answers)}</dd>{was(before.answers)}</div>
          <div><dt>Μέση ιστορία</dt><dd>{now.score === null ? '–' : '×' + n1(now.score)}</dd><small>με άριστα το ×3</small></div>
        </dl>
      </section>
      <Apart {...towns} days={days} />
      <div className="two">
        <Columns title="Παίκτες την ημέρα" data={s.daily.map((d) => ({ at: dayName(d.day), n: d.players }))} unit={['παίκτης', 'παίκτες']} ends={ends} />
        <Columns title="Λεπτά παιχνιδιού την ημέρα" sub="Μετράει μόνο όσο κάποιος οδηγεί" data={s.daily.map((d) => ({ at: dayName(d.day), n: d.minutes }))} unit={['λεπτό', 'λεπτά']} ends={ends} />
      </div>
      <Columns title="Ολοκληρωμένες κούρσες την ημέρα" sub="Ο πελάτης έφτασε και πλήρωσε" data={s.daily.map((d) => ({ at: dayName(d.day), n: d.rides, more: d.rides ? `${n1(d.rides / d.players)} ανά παίκτη` : undefined }))} unit={['κούρσα', 'κούρσες']} ends={ends} last />
      <div className="two">
        <section>
          <h3 style={{ marginBottom: 14 }}>Πόσο μακριά φτάνουν</h3>
          <Steps data={[['Άνοιξαν τη σελίδα', s.steps.opened], ['Ξεκίνησαν βάρδια', s.steps.started], ['Πήραν πελάτη', s.steps.boarded], ['Του μίλησαν', s.steps.spoke], ['Πληρώθηκαν', s.steps.paid]]} />
        </section>
        <Columns title="Τι ώρα παίζουν" sub="Βάρδιες ανά ώρα, ώρα Αθήνας" data={s.hours.map((h) => ({ at: `${h.hour}:00–${h.hour + 1}:00`, n: h.shifts }))} unit={['βάρδια', 'βάρδιες']} ends={['0:00', '6:00', '12:00', '18:00', '24:00']} />
      </div>
      <City {...crowd} back={back} days={days} />
      <Afar {...away} back={back} days={days} of={id === FIRST ? 'το Σύνταγμα' : 'το κέντρο'} />
      <Road list={road} daily={s.daily} all={now.players} days={days} />
      <div className="two">
        <Columns title="Πόση ώρα παίζει ο καθένας" sub={`Όλες οι βάρδιές του μαζί. Οι μισοί πάνω από ${n1(s.time.median)} λεπτά, ένας στους δέκα πάνω από ${n1(s.time.long)}`} data={s.time.bins} unit={['παίκτης', 'παίκτες']} ends={s.time.bins.map((b) => b.at.replace(/ λεπτ.*/, '').replace('Κάτω από ', '<').replace('Πάνω από ', '>'))} />
        <section>
          <h3>Συσκευές</h3>
          <div className="table wide"><table>
            <thead><tr><th></th><th className="n">Βάρδιες</th><th className="n">Λεπτά</th><th className="n">Φόρτωση</th><th className="n">Καρέ/δευτ.</th></tr></thead>
            <tbody>{s.machines.map((m) => <tr key={String(m.touch)}><td>{m.touch ? 'Κινητό ή τάμπλετ' : 'Υπολογιστής'}</td><td className="n">{m.shifts.toLocaleString('el')}</td><td className="n">{n1(m.minutes)}</td><td className="n">{m.load ? n1(m.load) + '″' : '–'}</td><td className="n">{m.ms ? Math.round(1000 / m.ms) : '–'}</td></tr>)}</tbody>
          </table></div>
        </section>
      </div>
      <Quality {...s.quality} />
    </>
  );
}
