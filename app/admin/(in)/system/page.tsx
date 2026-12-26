import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { ails, copied, elsewhere, full, lately, look, past, weight } from '@/lib/box';
import { built, everywhere } from '@/lib/city';
import { counted, left, short } from '@/lib/credits';
import type { Range } from '@/lib/crowd';
import { sells, testing } from '@/lib/pay';
import { FIRST, SIGNS } from '@/src/cities/signs.js';
import { Columns, Gauge, Rest } from '../charts';
import { Fresh } from '../city/forms';
import { Head } from '../head';
import { CLOCK, DAY, at, n1, pick } from '../say';
import { long } from '../words';

export const metadata: Metadata = { title: 'Υγεία' };
const BACK = [[1, '24 ώρες', 'το τελευταίο 24ωρο', 'τέταρτο'], [7, '7 μέρες', 'οι τελευταίες 7 μέρες', 'δίωρο'], [30, '30 μέρες', 'οι τελευταίες 30 μέρες', 'εξάωρο']] as const, DAYS = 86400e3;
const gb = (mb: number) => `${n1(Math.round(mb / 102.4) / 10)} GB`, thousands = (n: number) => `${n1(Math.round(n / 1000))} χιλ.`, date = (t: number, how: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) => at(t, how), percent = (v: number | null) => (v === null ? '–' : `${Math.round(v * 100)}%`);
/** When, as somebody says it on the same day or the day after. */
const lastly = (t: number, now: number) => { const days = Math.round((Date.parse(date(now, { dateStyle: 'short' }).split('/').reverse().join('-')) - Date.parse(date(t, { dateStyle: 'short' }).split('/').reverse().join('-'))) / DAYS); return `${days === 0 ? 'σήμερα' : days === 1 ? 'χθες' : date(t, { day: 'numeric', month: 'short' })} ${at(t, CLOCK)}`; };

/** How the machine and what the game leans on are doing: the credits behind the passengers' voices and where they lead, processors, memory, disk, the database and its nightly copy, payments, and the server of each city. */
export default async function Page({ searchParams }: PageProps<'/admin/system'>) {
  await requireAdmin();
  const back = pick((await searchParams).back, BACK.map(([b]) => b), 1) as Range, now = Date.now(), ids = built();
  const [b, last, others, list, db, copy, c, used, run] = await Promise.all([look(), lately(), elsewhere(), past(back), weight(), copied(), left(), counted(), everywhere()]);
  const wrong = ails(b, last, copy), dry = short(c).length > 0, down = ids.filter((id) => !run.some((r) => r.city === id)), heed = Object.keys(wrong).length + +dry + down.length + +!sells();
  const all = c.of !== undefined && typeof c.more === 'number' ? c.of + c.more : null, day = (t: number) => (t - (used[0]?.end ?? c.at ?? now)) / DAYS;
  const points = all !== null && c.left !== null && c.at ? [...used.filter((d) => d.end < c.at! && d.n <= c.used!).map((d): [number, number] => [day(d.end), all - d.n]), [day(c.at), c.left] as [number, number]] : [];
  const until = c.until ? day(c.until) : 0, to: [number, number] | null = c.pace && c.left !== null && c.at ? (c.gone && c.gone < c.until! ? [day(c.gone), 0] : [until, c.left - c.pace * (until - day(c.at))]) : null;
  const peak = Math.max(0, ...list.map((s) => s.peak)), name = BACK.find(([d]) => d === back)!;
  const servers = ids.map((id) => { const { city = null, busy = null, late = null } = (id === FIRST ? last : others.find((o) => o.town === id)) || {}; return { id, now: run.find((r) => r.city === id)?.now, city, busy, late }; });
  const when = (t: number) => `${back > 1 ? at(t, DAY) + ', ' : ''}${at(t, CLOCK)}`, ticks = [0, 1, 2, 3, 4].map((i) => (list.length ? at(list[Math.round((i * (list.length - 1)) / 4)].from, back > 1 ? DAY : CLOCK) : ''));
  return (
    <>
      <Head title="Σύστημα" when={<span className={heed ? 'pill warn' : 'pill'}><i className={heed ? 'dot warn' : 'dot'} />{heed === 0 ? 'Όλα καλά' : heed === 1 ? 'Ένα θέλει προσοχή' : `${heed} θέλουν προσοχή`}</span>}>
        <nav className="pick" aria-label="Διάστημα">{BACK.map(([d, says]) => <Link key={d} href={`/admin/system?back=${d}`} scroll={false} aria-current={d === back ? 'true' : undefined}>{says}</Link>)}</nav>
      </Head>
      <div className="board">
        <section className={dry ? 'c7 warn' : 'c7'}>
          <header><h2>Φωνή των πελατών</h2><span className="soft">μονάδες της ElevenLabs</span></header>
          <p className="lead">
            {c.at === undefined || c.left === undefined ? (c.trouble ? `Οι μονάδες δεν διαβάζονται: ${c.trouble}` : 'Οι μονάδες δεν έχουν μετρηθεί ακόμα.')
              : c.left === null ? 'Ο λογαριασμός δεν έχει όριο.'
              : c.left === 0 ? <><b>Οι μονάδες τελείωσαν.</b> Οι καινούργιες έρχονται στις {date(c.until!)}. Ως τότε κανένας πελάτης δεν απαντάει και κανένα πάσο δεν πουλιέται.</>
              : c.gone && c.gone < c.until! ? <><b>Με τον ρυθμό των τελευταίων ημερών τελειώνουν {date(c.gone, { weekday: 'long', day: 'numeric', month: 'long' })}.</b> Οι καινούργιες έρχονται στις {date(c.until!)}. Όταν τελειώσουν, κανένας πελάτης δεν απαντάει και κανένα πάσο δεν πουλιέται.</>
              : c.pace ? <>Με τον ρυθμό των τελευταίων ημερών φτάνουν ως τις καινούργιες, στις {date(c.until!)}.</>
              : <>Μένουν {thousands(c.left)}. Οι καινούργιες έρχονται στις {date(c.until!)}. Ο ρυθμός φαίνεται μόλις κλείσει μια ολόκληρη μέρα.</>}
            {c.trouble && c.at !== undefined && ` Η τελευταία μέτρηση απέτυχε: ${c.trouble}`}
          </p>
          {points.length > 0 && until > points[0][0] && <Rest points={points} to={to} until={until} say={(v) => (v ? thousands(v) : '0')}
            notes={{ now: `τώρα ${thousands(c.left!)}`, dry: to && to[1] <= 0 && until - to[0] >= 1 ? [`${n1(Math.round(until - to[0]))} μέρες χωρίς φωνή`, 'αν δεν αγοραστούν μονάδες'] : undefined, fresh: `έρχονται ${thousands(c.of!)} καινούργιες`,
              days: [[points[0][0], date(c.at! - (day(c.at!) - points[0][0]) * DAYS, { day: 'numeric', month: 'short' })], ...(to && to[1] <= 0 && to[0] < until ? [[to[0], date(c.gone!, { day: 'numeric', month: 'short' })] as [number, string]] : []), [until, date(c.until!, { day: 'numeric', month: 'short' })]] }} />}
          <p className="under">Οι μονάδες αγοράζονται στη σελίδα της ElevenLabs. Μετριούνται κάθε τέταρτο{c.at ? `, τελευταία φορά ${lastly(c.at, now)}` : ''}.</p>
        </section>
        <div className="tiles t2 start c5">
          <div className="tile"><span>Μονάδες φωνής</span><b>{c.left === undefined || c.at === undefined ? '–' : c.left === null ? 'Χωρίς όριο' : thousands(c.left)}</b>{all !== null && c.left != null && <Gauge part={c.left / all} warn={dry} />}<small>{all !== null ? `από ${thousands(all)}` : '\u00a0'}{c.pace ? ` · ${thousands(c.pace)} τη μέρα` : ''}</small></div>
          <div className="tile"><span>Επεξεργαστές</span><b>{percent(last.cpu)}</b><Gauge part={last.cpu || 0} warn={!!wrong.cpu} /><small>{b.processors === 1 ? '1 επεξεργαστής' : `${b.processors} επεξεργαστές`}, το τελευταίο τέταρτο</small></div>
          <div className="tile"><span>Μνήμη</span><b>{gb(b.memory)}</b><Gauge part={b.memory / b.memoryOf} warn={!!wrong.memory || !!wrong.swap} /><small>από {gb(b.memoryOf)}{b.swap > 0 && ` · swap ${full(b.swap, b.swapOf)}%`}</small></div>
          <div className="tile"><span>Δίσκος</span><b>{gb(b.disk)}</b><Gauge part={b.disk / b.diskOf} warn={!!wrong.disk} /><small>από {gb(b.diskOf)}</small></div>
          <div className="tile"><span>Βάση δεδομένων</span><b>{db.mb < 1024 ? `${n1(Math.round(db.mb))} MB` : gb(db.mb)}</b><small className={wrong.copy ? 'bad' : undefined}>{copy.at ? `αντίγραφο ${lastly(copy.at, now)}` : 'δεν υπάρχει αντίγραφο'}</small></div>
          <Link className="tile" href="/admin/money/prices"><span>Πληρωμές</span><b className={sells() ? undefined : 'bad'}>{sells() ? 'Ανοιχτές' : 'Κλειστές'}</b><small>{sells() ? `Stripe, με ${testing() ? 'δοκιμαστικό' : 'αληθινό'} κλειδί` : 'λείπουν τα κλειδιά της Stripe'}</small></Link>
        </div>
        <section className="c7">
          <header><h2>Επεξεργαστές, {name[2]}</h2><span className="soft">μέσος όρος ανά {name[3]}{peak > 0 && `, ως ${percent(peak)} σε ένα λεπτό`}</span></header>
          {list.length ? <Columns kind="thin" tall={200} wide={14} unit={(v) => `${Math.round(v)}%`} lines={2} limit={100} ends={ticks} data={list.map((s) => ({ at: when(s.from), n: Math.round(s.cpu * 100), more: `ως ${percent(s.peak)}${s.driving === null ? '' : `, ${s.driving === 1 ? 'οδηγούσε 1' : `οδηγούσαν ως ${n1(s.driving)}`}`}` }))} /> : <p className="soft">Τίποτα δεν έχει σημειωθεί σε αυτό το διάστημα.</p>}
          <p className="under">Μια νέα έκδοση κρατάει τους επεξεργαστές απασχολημένους για λίγα λεπτά όσο χτίζεται. Αυτό δεν είναι λόγος ανησυχίας.{b.hours > 0 && ` Το μηχάνημα είναι ανοιχτό ${long(Math.round(b.hours) * 3600)}.`}</p>
        </section>
        <section className="c5">
          <header><h2>Οι διακομιστές των πόλεων</h2><span className="soft">το τελευταίο τέταρτο</span></header>
          <div className="wide"><table>
            <thead><tr><th /><th className="n">Οδηγοί</th><th className="n">Μνήμη</th><th className="n">Δουλεύει</th><th className="n">Κόλλημα</th></tr></thead>
            <tbody>{servers.map((s) => (
              <tr key={s.id}>
                <td><Link className="sign" href={`/admin/city/${s.id}`}>{SIGNS[s.id].is}</Link>{!s.now && <><br /><span className="bad small">δεν απαντάει</span></>}</td>
                <td className="n">{s.now ? n1(s.now.drivers.length) : '–'}</td><td className="n">{s.city ? gb(s.city) : '–'}</td>
                <td className={s.busy !== null && s.busy >= 0.85 ? 'n bad' : 'n'}>{percent(s.busy)}</td><td className={s.late !== null && s.late >= 1000 ? 'n bad' : 'n'}>{s.late === null ? '–' : `${n1(Math.round(s.late / 100) / 10)} δευτ.`}</td>
              </tr>
            ))}</tbody>
          </table></div>
          <p className="under">Δουλεύει: το μέρος του χρόνου που ο διακομιστής της πόλης είχε δουλειά. Στο 100% δεν προλαβαίνει πια. Κόλλημα: η πιο μεγάλη στιγμή που τα άλλα αυτοκίνητα στάθηκαν για όλους.</p>
          <header><h2>Η τελευταία νέα έκδοση</h2></header>
          <dl className="rows">{servers.map((s) => { const h = s.now?.handover; return <div key={s.id}><dt>{SIGNS[s.id].is}</dt><dd>{h ? <>{lastly(h.at, now)} <span className="soft">· {h.drove ? `${n1(h.back.filter((t) => t <= 3000).length)} από ${n1(h.drove)} πίσω σε 3 δευτ.` : 'δεν οδηγούσε κανείς'}</span></> : <span className="soft">{s.now ? 'καμία από τότε που άνοιξε' : '–'}</span>}</dd></div>; })}</dl>
        </section>
      </div>
      <Fresh />
    </>
  );
}
