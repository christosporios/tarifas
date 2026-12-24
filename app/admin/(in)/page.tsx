import Link from 'next/link';
import { inArray } from 'drizzle-orm';
import { prompts } from '@/db/schema';
import { requireAdmin } from '@/lib/admin';
import { headcount } from '@/lib/city';
import { type Moment, RANGES, type Range, history } from '@/lib/crowd';
import { db } from '@/lib/db';
import { KINDS, type Kind, type Met, met } from '@/lib/events';
import { live } from '@/lib/live';
import { stats } from '@/lib/stats';
import { Columns, Steps } from './charts';
import { LiveMap } from './live';

const n1 = (v: number) => v.toLocaleString('el', { maximumFractionDigits: 1 });
const dayName = (iso: string) => new Date(iso + 'T12:00Z').toLocaleDateString('el', { weekday: 'short', day: 'numeric', month: 'short' });
const country = new Intl.DisplayNames('el', { type: 'region' });

const at = (t: number, how: Intl.DateTimeFormatOptions) => new Date(t).toLocaleString('el', { timeZone: 'Europe/Athens', ...how }), CLOCK = { hour: '2-digit', minute: '2-digit', hour12: false } as const, DAY = { weekday: 'short', day: 'numeric', month: 'numeric' } as const;
/** How many were driving and how many were waiting. */
function Crowd({ list, since, back, days }: { list: Moment[]; since: number | null; back: Range; days: number }) {
  const when = (m: Moment) => `${back > 1 ? at(m.from, DAY) + ', ' : ''}${at(m.from, CLOCK)}–${at(m.to, CLOCK)}`;
  const ticks = [0, 1, 2, 3, 4].map((i) => at(list[Math.round((i * (list.length - 1)) / 4)].from, back > 1 ? DAY : CLOCK));
  const top = (what: 'online' | 'waiting') => {
    const m = list.reduce((a, b) => (b[what] > a[what] ? b : a));
    return m[what] ? `Οι πιο πολλοί μαζί: ${n1(m[what])}, ${when(m)}` : 'Κανείς σε αυτό το διάστημα';
  };
  return (
    <section id="crowd">
      <div className="head">
        <h2>Πόσοι μαζί, και πόσοι στην ουρά</h2>
        <nav className="pick" aria-label="Διάστημα">{([[1, '24 ώρες'], [7, '7 μέρες'], [30, '30 μέρες']] as const).map(([d, name]) => <Link key={d} href={`/admin?days=${days}&crowd=${d}#crowd`} scroll={false} aria-current={d === back ? 'true' : undefined}>{name}</Link>)}</nav>
      </div>
      <div className="two">
        <Columns title="Οδηγούσαν" sub={top('online')} data={list.map((m) => ({ at: when(m), n: m.online }))} unit={['οδηγός', 'οδηγοί']} ends={ticks} />
        <Columns title="Περίμεναν" sub={top('waiting')} data={list.map((m) => ({ at: when(m), n: m.waiting }))} unit={['στην ουρά', 'στην ουρά']} ends={ticks} />
      </div>
      {(since === null || since > list[0].from) && <p className="soft small">Η πόλη μετράει την ουρά κάθε λεπτό {since === null ? 'μόλις πάρει αυτή την έκδοση' : `από ${at(since, { ...DAY, ...CLOCK })}`}. Για πριν φαίνονται μόνο όσοι τελικά μπήκαν, όχι όσοι βαρέθηκαν και έφυγαν.</p>}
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

export default async function Page({ searchParams }: PageProps<'/admin'>) {
  await requireAdmin();
  const query = await searchParams, asked = +(query.days || 30), days = [7, 30, 90].includes(asked) ? asked : 30, back = (+(query.crowd || 1) in RANGES ? +(query.crowd || 1) : 1) as Range;
  const [s, playing, city, crowd, road] = await Promise.all([stats(days), live(), headcount(), history(back), met(days)]), { now, before } = s;
  const names = new Map(s.asked.length ? (await (await db()).select({ id: prompts.id, el: prompts.el }).from(prompts).where(inArray(prompts.id, s.asked.map((q) => q.id)))).map((p) => [p.id, p.el]) : []);
  const ends = [dayName(s.daily[0].day), dayName(s.daily.at(-1)!.day)];
  const was = (v: number, f = n1) => <small>{before.shifts ? `πριν: ${f(v)}` : '\u00a0'}</small>;
  return (
    <>
      <div className="head">
        <h1>Στατιστικά</h1>
        <nav className="pick" aria-label="Διάστημα">{[7, 30, 90].map((d) => <Link key={d} href={`/admin?days=${d}&crowd=${back}`} aria-current={d === days ? 'true' : undefined}>{d} μέρες</Link>)}</nav>
      </div>
      <div className="now">
        <LiveMap first={{ ...playing, city }} />
        <dl className="figures">
          <div><dt>Παίκτες</dt><dd>{n1(now.players)}</dd>{was(before.players)}</div>
          <div><dt>Καινούργιοι</dt><dd>{n1(now.fresh)}</dd>{was(before.fresh)}</div>
          <div><dt>Ώρες παιχνιδιού</dt><dd>{n1(now.hours)}</dd>{was(before.hours)}</div>
          <div><dt>Λεπτά ανά βάρδια</dt><dd>{n1(now.median)}</dd><small>η μεσαία από {n1(now.shifts)}</small></div>
          <div><dt>Ξανάρθαν άλλη μέρα</dt><dd>{now.back === null ? '–' : Math.round(now.back * 100) + '%'}</dd><small>των παικτών</small></div>
          <div><dt>Πληρωμένες κούρσες</dt><dd>{n1(now.paid)}</dd>{was(before.paid)}</div>
          <div><dt>Απαντήσεις οδηγών</dt><dd>{n1(now.answers)}</dd>{was(before.answers)}</div>
          <div><dt>Μέση ιστορία</dt><dd>{now.score === null ? '–' : '×' + n1(now.score)}</dd><small>με άριστα το ×3</small></div>
        </dl>
      </div>
      <Crowd {...crowd} back={back} days={days} />
      <Road list={road} daily={s.daily} all={now.players} days={days} />
      <section>
        <h2>Κατεβάστε τα πάντα</h2>
        <p className="soft">Ένα αρχείο με όλες τις βάρδιες: τι είπαν, πού οδήγησαν, πού κόλλησαν, τι χάλασε. Δώστε το στο Claude για να βελτιώσει το παιχνίδι. Έχει μέσα όσα είπαν οι παίκτες, γι’ αυτό μην το δημοσιεύσετε.</p>
        <p className="take">{([[1, 'Σήμερα'], [7, '7 μέρες'], [30, '30 μέρες'], [0, 'Όλα']] as const).map(([d, name]) => <a key={d} href={`/admin/export?days=${d}`}>{name}</a>)}</p>
      </section>
      <div className="two">
        <Columns title="Παίκτες την ημέρα" data={s.daily.map((d) => ({ at: dayName(d.day), n: d.players }))} unit={['παίκτης', 'παίκτες']} ends={ends} />
        <Columns title="Λεπτά παιχνιδιού την ημέρα" sub="Μετράει μόνο όσο κάποιος οδηγεί" data={s.daily.map((d) => ({ at: dayName(d.day), n: d.minutes }))} unit={['λεπτό', 'λεπτά']} ends={ends} />
      </div>
      <div className="two">
        <section>
          <h2 style={{ marginBottom: 14 }}>Πόσο μακριά φτάνουν</h2>
          <Steps data={[['Άνοιξαν τη σελίδα', s.steps.opened], ['Ξεκίνησαν βάρδια', s.steps.started], ['Πήραν πελάτη', s.steps.boarded], ['Του μίλησαν', s.steps.spoke], ['Πληρώθηκαν', s.steps.paid]]} />
        </section>
        <Columns title="Τι ώρα παίζουν" sub="Βάρδιες ανά ώρα, ώρα Αθήνας" data={s.hours.map((h) => ({ at: `${h.hour}:00–${h.hour + 1}:00`, n: h.shifts }))} unit={['βάρδια', 'βάρδιες']} ends={['0:00', '6:00', '12:00', '18:00', '24:00']} />
      </div>
      <Columns title="Πόση ώρα παίζει ο καθένας" sub={`Όλες οι βάρδιές του μαζί. Οι μισοί πάνω από ${n1(s.time.median)} λεπτά, ένας στους δέκα πάνω από ${n1(s.time.long)}`} data={s.time.bins} unit={['παίκτης', 'παίκτες']} ends={s.time.bins.map((b) => b.at.replace(/ λεπτ.*/, '').replace('Κάτω από ', '<').replace('Πάνω από ', '>'))} />
      <section>
        <h2>Τι ρωτάνε οι πελάτες</h2>
        {s.asked.length ? (
          <div className="wide table asked"><table>
            <thead><tr><th>Ερώτηση</th><th className="n">Ειπώθηκε</th><th className="n">Απαντήθηκε</th><th className="n">Μέση ιστορία</th></tr></thead>
            <tbody>{s.asked.slice(0, 15).map((q) => (
              <tr key={q.id}><td>{names.has(q.id) ? <Link href={`/admin/stories?prompt=${encodeURIComponent(q.id)}`}>{names.get(q.id)}</Link> : 'Σβησμένη ερώτηση'}</td><td className="n">{q.asked}</td><td className="n">{q.asked ? Math.round((q.answered / q.asked) * 100) + '%' : '–'}</td><td className="n">{q.score === null ? '–' : '×' + n1(q.score)}</td></tr>
            ))}</tbody>
          </table></div>
        ) : <p className="soft">Μόλις μιλήσει κάποιος με πελάτη, θα φανεί εδώ ποιες ερωτήσεις βγάζουν τις καλύτερες ιστορίες.</p>}
      </section>
      <div className="two">
        <section>
          <h2>Συσκευές</h2>
          <div className="table"><table>
            <thead><tr><th></th><th className="n">Βάρδιες</th><th className="n">Λεπτά</th><th className="n">Φόρτωση</th><th className="n">Καρέ/δευτ.</th></tr></thead>
            <tbody>{s.machines.map((m) => <tr key={String(m.touch)}><td>{m.touch ? 'Κινητό ή τάμπλετ' : 'Υπολογιστής'}</td><td className="n">{m.shifts}</td><td className="n">{n1(m.minutes)}</td><td className="n">{m.load ? n1(m.load) + '″' : '–'}</td><td className="n">{m.ms ? Math.round(1000 / m.ms) : '–'}</td></tr>)}</tbody>
          </table></div>
        </section>
        <section>
          <h2>Χώρες</h2>
          <div className="table"><table><tbody>{s.countries.map((c) => <tr key={c.country || '-'}><td>{c.country ? country.of(c.country) : 'Άγνωστη'}</td><td className="n">{c.players}</td></tr>)}</tbody></table></div>
        </section>
        <section>
          <h2>Σήμερα ξοδέψαμε</h2>
          <div className="table"><table><tbody>
            <tr><td>Απαντήσεις οδηγών, συνολικά</td><td className="n">{n1(s.today.answers)}</td></tr>
            <tr><td>Απαντήσεις φίλων</td><td className="n">{n1(s.today.friends)}</td></tr>
            <tr><td>Απαντήσεις με δικά τους κλειδιά</td><td className="n">{n1(s.today.own)}</td></tr>
            <tr><td>Claude, περίπου</td><td className="n">${s.today.claude.toFixed(2)}</td></tr>
            <tr><td>Φωνή, περίπου ({n1(s.today.letters)} γράμματα)</td><td className="n">${s.today.voice.toFixed(2)}</td></tr>
            <tr><td>Κάθε απάντηση, περίπου</td><td className="n">{s.today.each === null ? '–' : `${(s.today.each * 100).toFixed(2)} σεντς δολαρίου`}</td></tr>
          </tbody></table></div>
        </section>
      </div>
    </>
  );
}
