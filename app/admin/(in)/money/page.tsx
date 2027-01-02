import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { since } from '@/lib/changes';
import { built } from '@/lib/city';
import { moment } from '@/lib/crowd';
import { RATE, purposes, total, type Day } from '@/lib/money';
import { testing } from '@/lib/pay';
import { onSale } from '@/lib/prices';
import { type Hour, type Kind, kind, played, rate, sorts } from '@/lib/sold';
import { SIGNS } from '@/src/cities/signs.js';
import { Columns, Flow, Key, type Mark, Strip } from '../charts';
import { Back, Head } from '../head';
import { arrived, asOf, byHour, earned, payers, sales, talks, waits } from '../kept';
import { CLOCK, DAY, SPANS, along, at, cents, euro, n1, pick, span } from '../say';
import { PASSES } from '../words';

export const metadata: Metadata = { title: 'Έσοδα και κέρδος' };
const ROWS = 14, WEEK = 7, HOUR = 3600e3; // so many days have a row of their own where every payment is a mark
const COSTS = [['vat', 'ΦΠΑ'], ['stripe', 'Stripe'], ['claude', 'Claude'], ['voice', 'Φωνή'], ['server', 'Διακομιστής'], ['refunds', 'Επιστροφές']] as const, TAKES: Record<(typeof COSTS)[number][0], string> = { vat: 'ο ΦΠΑ', stripe: 'η Stripe', claude: 'η Claude', voice: 'η φωνή', server: 'ο διακομιστής', refunds: 'οι επιστροφές' };
const PURPOSE_NAMES: Record<string, string> = { line: 'απάντηση επιβάτη', dropped: 'γραμμή επιβάτη που δεν χρειάστηκε', verdict: 'βαθμολόγηση κουβέντας με επιβάτη', ruling: 'έλεγχος παράβασης στον ασύρματο', appeal: 'δεύτερος έλεγχος παράβασης στον ασύρματο', list: 'δεύτερη προσβολή στον ασύρματο', age: 'δήλωση ότι είναι παιδί στον ασύρματο', pack: 'πολλοί εναντίον ενός στον ασύρματο', press: 'ανεπιθύμητο φλερτ στον ασύρματο', extreme: 'στήριξη εξτρεμισμού στον ασύρματο', idle: 'τραγούδια ή κουβεντούλα στον πρώτο ασύρματο', company: 'παρέα οδηγών στον ασύρματο', 'first-list': 'πρώτη ματιά: δεύτερη προσβολή', 'first-pack': 'πρώτη ματιά: πολλοί εναντίον ενός', news: 'ερωτήσεις από τα νέα', questions: 'νέες ερωτήσεις επιβατών', answer: 'απάντηση', fixed: 'διορθωμένη φωνή', recorded: 'ηχογραφημένη φωνή', again: 'επανάληψη' };
const purposeName = (what: string) => PURPOSE_NAMES[what] || what;
const COLOR: Record<Kind, string> = { short: 'var(--p7)', long: 'var(--p30)', deal: 'var(--p30)', fine: 'var(--pfine)' }, BEFORE = ['Καθόλου', 'Ως 10 λεπτά', '10 λεπτά ως 2 ώρες', 'Πάνω από 2 ώρες'];
const n2 = (v: number) => v.toLocaleString('el', { maximumFractionDigits: 2 }), percent = (v: number) => `${n1(v * 100)}%`, times = (n: number) => (n === 1 ? '1 αγορά' : `${n1(n)} αγορές`), hours = (h: number) => (h < 1 ? `${n1(Math.round(h * 60))} λεπτά` : `${n1(Math.round(h))} ώρες`);

const Row = ({ d, name }: { d: Day; name: string }) => (
  <tr>
    <td>{name}</td><td className="n">{d.sold || '–'}</td><td className="n">{cents(d.paid)}</td>
    {COSTS.map(([k]) => <td key={k} className="n soft">{cents(-d[k])}</td>)}
    <td className={'n' + (d.profit < 0 ? ' bad' : '')}><b>{cents(d.profit)}</b></td>
  </tr>
);

/** What the players paid and what is left of it: where it goes, what sells, when they buy, and whether a queue makes them. */
export default async function Page({ searchParams }: PageProps<'/admin/money'>) {
  await requireReader();
  const asked = await searchParams, days = pick(asked.days, SPANS, 14), each = asked.per === '100', now = Date.now(), near = Math.min(days, WEEK), [prices, cash, today, list, spans, who, came, by, changed, purpose] = await Promise.all([onSale(), earned(days), talks(), sales(days), waits(days), payers(days), arrived(days), byHour(near), since(near), purposes(days)]);
  const sum = total(cash.list), known = cash.list.filter((d) => cash.since && d.day >= cash.since), of = (d: Day, n: number) => (cash.since && d.day >= cash.since ? Math.round(n * 100) / 100 : null), most = [...COSTS].sort((a, b) => sum[b[0]] - sum[a[0]])[0][0];
  const sold = sorts(list, prices.now), best = Math.max(...sold.map((s) => s.paid), 0.01), hourly = days === 1, names = along(cash.list), starts = [...new Set(cash.list.map((d) => d.day.slice(0, 10)))].map((d) => moment(`${d} 00:00`)!), r = rate(list, spans, hourly ? now - 24 * HOUR : starts[0], now), bins = played(list), top = Math.max(...bins, 1), purposeSince = purpose.since && new Date(`${purpose.since}T12:00:00Z`).toLocaleDateString('el', { day: 'numeric', month: 'short', year: 'numeric' });
  const strip = starts.slice(-ROWS).map((from, i, shown) => {
    const to = Math.min(from + 24 * HOUR, now);
    return {
      name: at(from + 12 * HOUR, { weekday: 'short', day: 'numeric' }), today: i === shown.length - 1,
      bands: spans.flatMap(([a, b]): [number, number][] => (a < to && b > from ? [[(Math.max(a, from) - from) / HOUR, (Math.min(b, to) - from) / HOUR]] : [])),
      marks: list.filter((b) => b.at >= from && b.at < to).map((b): Mark => { const k = kind(b, prices.now); return { t: (b.at - from) / HOUR, kind: k || 'old', say: `${at(b.at, CLOCK)}, ${cents(b.cents / 100)}, ${k ? PASSES[k] : 'παλιότερο πάσο'}` }; }),
    };
  });
  const raised = Map.groupBy(changed.filter((c) => c.what === 'licences' && c.at >= by[0].at).reverse(), (c) => Math.floor((c.at - by[0].at) / HOUR)), marks = new Set(raised.keys());
  const places = (i: number) => raised.get(i)?.map((c) => `${(c.city && SIGNS[c.city]?.is) || 'Πόλη'}: ${c.from === null ? '' : `από ${c.from} σε `}${c.to} άδειες`).join(', '), sold1 = (n: number) => (n === 1 ? '1 πάσο' : `${n1(n)} πάσα`);
  const when = by.map((h, i) => `${at(h.at, { ...DAY, ...CLOCK })}–${i === by.length - 1 ? 'τώρα' : at(h.at + HOUR, CLOCK)}`), foot = by.map((h) => { const clock = at(h.at, CLOCK); return near === 1 ? (+clock.slice(0, 2) % 6 ? '' : clock) : clock === '12:00' ? at(h.at, { weekday: 'short', day: 'numeric' }) : ''; }); // a day has its name under its noon
  const to = (d: number, hundred: boolean) => `/admin/money?days=${d}${hundred ? '&per=100' : ''}`, waited = (h: Hour) => !!h.queue && Math.round(h.queue) > 0;
  // over all hours of a kind and not the average of their shares: at dawn one sale among ten players would weigh as much as a whole evening
  const [full, free] = [true, false].map((queue) => { const of = by.filter((h) => h.queue !== null && waited(h) === queue), n = of.reduce((n, h) => n + h.players, 0); return n ? (of.reduce((n, h) => n + h.sold, 0) / n) * 100 : null; });
  const inQueue = r.queue.n, all = r.queue.n + r.free.n, more = r.queue.each !== null && r.free.each ? r.queue.each / r.free.each : null;
  return (
    <>
      <Head title="Χρήματα" from={asOf(cash, came)}>
        {built().length > 1 && <span className="sign all">Όλες οι πόλεις</span>}
        <Back days={days} to={(d) => to(d, each)} />
      </Head>
      {testing() && <p className="note bad">Η Stripe έχει δοκιμαστικό κλειδί: τα έσοδα δεν είναι αληθινά.</p>}
      <div className="board">
        <div className="tiles t4">
          <Link className="tile" href="/admin/money/sales"><span>Έσοδα</span><b>{cents(sum.paid)}</b><small>{sum.sold === 1 ? '1 πληρωμή' : `${n1(sum.sold)} πληρωμές`}{list.length > 0 && ` · ${cents(list.reduce((n, b) => n + b.cents - b.back, 0) / 100 / list.length)} η καθεμία`}</small></Link>
          <div className="tile"><span>Κέρδος, περίπου</span><b className={sum.profit < 0 ? 'bad' : 'good'}>{cents(sum.profit)}</b><small>{sum.paid > 0 ? `${percent(sum.profit / sum.paid)} των εσόδων` : `σε ${hourly ? span(1) : known.length === 1 ? '1 μέρα' : `${known.length} μέρες`}`}</small></div>
          <div className="tile"><span>Πλήρωσαν</span><b>{came.now.players ? percent(who.players / came.now.players) : '–'}</b><small>{n1(who.players)} από {n1(came.now.players)} παίκτες</small></div>
          <div className="tile"><span>Μια απάντηση πελάτη κοστίζει</span><b>{today.each === null ? '–' : `${n1((today.each * 100) / RATE)} λεπτά`}</b><small>{n1(today.answers)} απαντήσεις σήμερα</small></div>
        </div>
        <section className="c7">
          <header><h2>Πού πάνε τα χρήματα</h2><span className="soft">{span(days)}, σε ευρώ</span></header>
          {sum.paid > 0 ? <>
            <p className="lead">{sum.profit >= 0 ? <>Από κάθε ευρώ που πληρώνουν οι παίκτες μένουν <b>{n1(Math.round((sum.profit / sum.paid) * 100))} λεπτά</b>.</> : <>Για κάθε ευρώ που πληρώνουν οι παίκτες ξοδεύονται <b>{cents(1 - sum.profit / sum.paid)}</b>.</>} Τα πιο πολλά τα παίρνει {TAKES[most]}.</p>
            <Flow steps={[['Έσοδα', sum.paid], ...COSTS.map(([k, name]): [string, number] => [name, sum[k]])]} say={euro} />
          </> : <p className="soft">Καμία πληρωμή σε αυτό το διάστημα. Τα έξοδα ήταν {cents(-sum.profit)}.</p>}
        </section>
        <section className="c5">
          <header><h2>Τι πουλάει</h2><Link className="onward right" href="/admin/money/sales">Όλες οι αγορές →</Link></header>
          {sold.length ? <table className="bars">
            <thead><tr><th>Πάσο</th><th /><th className="n">Αγορές</th><th className="n">Έσοδα</th></tr></thead>
            <tbody>{sold.map((s) => <tr key={s.kind || 'old'}><td>{s.kind ? PASSES[s.kind] : 'Παλιότερα πάσα'}{s.kind && <><br /><span className="soft small">{cents(prices.now[s.kind] / 100)}</span></>}</td><td><i className="meter" style={{ width: `${(s.paid / best) * 100}%`, background: s.kind ? COLOR[s.kind] : 'var(--pale)' }} /></td><td className="n">{n1(s.n)}</td><td className="n"><b>{cents(s.paid)}</b></td></tr>)}</tbody>
          </table> : <p className="soft">Καμία αγορά σε αυτό το διάστημα.</p>}
          <p className="under">{who.ever ? `Από τους ${n1(who.ever)} που έχουν πληρώσει ως τώρα, ${who.again === 1 ? 'ένας πλήρωσε' : `${n1(who.again)} πλήρωσαν`} πάνω από μία φορά.` : 'Κανείς δεν έχει πληρώσει ακόμα.'}</p>
        </section>
        <section>
          <header><h2>Έσοδα και κέρδος {hourly ? 'ανά ώρα' : 'την ημέρα'}</h2><span className="soft">το κέρδος χωρίς ΦΠΑ, Stripe, Claude, φωνή, διακομιστή και επιστροφές</span></header>
          <Key of={[['Έσοδα', 'var(--data)'], ['Κέρδος', 'var(--ok)'], ['Ζημιά', 'var(--bad)']]} />
          <Columns tall={230} wide={20} side colors={['var(--data)', 'var(--ok)']} unit={euro} top={(v) => n1(Math.round(v))} tops={[cash.list.length - 1]} lines={5} ends={names.ends}
            data={cash.list.map((d, i) => ({ at: names.at[i], n: [of(d, d.paid), of(d, d.profit)], more: cash.since && d.day >= cash.since ? `${d.profit < 0 ? 'Ζημιά' : 'Κέρδος'} ${cents(Math.abs(d.profit))}, ${d.sold === 1 ? '1 πληρωμή' : `${d.sold} πληρωμές`}` : undefined }))} />
        </section>
        <section className="c8">
          <header><h2>Πότε αγοράζουν</h2><span className="soft">κάθε σημάδι είναι μία αγορά, στην ώρα της</span></header>
          <p className="lead">{all ? <><b>{n1(inQueue)} από τις {n1(all)} αγορές</b> έγιναν σε ώρες που κάποια πόλη είχε ουρά.</> : 'Καμία αγορά σε αυτό το διάστημα.'}{days > ROWS && ` Εδώ οι τελευταίες ${ROWS} μέρες.`}</p>
          <ul className="kinds"><li><i className="mark short" />{PASSES.short}</li><li><i className="mark long" />{PASSES.long}</li><li><i className="mark deal" />{PASSES.deal}</li><li><i className="mark fine" />Excellence</li><li><i className="band" />Ώρες με ουρά</li></ul>
          <Strip rows={strip} />
        </section>
        <section className="c4">
          <header><h2>Η ουρά πουλάει;</h2></header>
          {more !== null && <p className="lead">{more >= 1.15 ? <>Ναι. Όσο υπάρχει ουρά γίνονται <b>{n1(Math.round(more * 10) / 10)} φορές</b> οι αγορές της ώρας χωρίς ουρά.</> : more <= 0.87 ? 'Όχι: με ουρά γίνονται λιγότερες αγορές την ώρα.' : 'Όχι ιδιαίτερα: με ουρά και χωρίς γίνονται περίπου οι ίδιες αγορές την ώρα.'}</p>}
          <table className="bars"><tbody>
            {([['Ώρες με ουρά', r.queue, 'var(--queue)'], ['Ώρες χωρίς ουρά', r.free, 'var(--data)']] as const).map(([name, q, color]) => (
              <tr key={name}><td>{name}<br /><span className="soft small">{times(q.n)} σε {hours(q.hours)}</span></td><td><i className="meter" style={{ width: `${((q.each || 0) / Math.max(r.queue.each || 0, r.free.each || 0, 1e-9)) * 100}%`, background: color }} /></td><td className="n"><b>{q.each === null ? '–' : n1(Math.round(q.each * 100) / 100)}</b><br /><span className="soft small">την ώρα</span></td></tr>
            ))}
          </tbody></table>
          <p className="under">Ποιος από όσους περίμεναν αγόρασε δεν το ξέρουμε: η ουρά δεν κρατάει ποιος ήταν.</p>
          <header><h2>Πόσο είχαν παίξει πριν αγοράσουν</h2></header>
          <table className="bars"><tbody>{BEFORE.map((name, i) => <tr key={name}><td>{name}</td><td><i className="meter" style={{ width: `${(bins[i] / top) * 100}%` }} /></td><td className="n"><b>{n1(bins[i])}</b></td></tr>)}</tbody></table>
        </section>
        <section>
          <header><h2>Ουρά και αγορές, ώρα με την ώρα</h2><span className="soft">{span(near)}, όλες οι πόλεις μαζί</span><nav className="pick right" aria-label="Πώς μετράνε οι αγορές">{([[false, 'Όλα τα πάσα'], [true, 'Ανά 100 παίκτες']] as const).map(([hundred, says]) => <Link key={says} href={to(days, hundred)} scroll={false} aria-current={hundred === each ? 'true' : undefined}>{says}</Link>)}</nav></header>
          {each && full !== null && free !== null && <p className="lead">Στους 100 παίκτες της ώρας αγοράζουν <b>{n2(full)}</b> όταν υπάρχει ουρά και <b>{n2(free)}</b> όταν δεν υπάρχει.</p>}
          <Key of={[...(each ? [['Πάσα ανά 100 παίκτες, με ουρά', 'var(--queue)'], ['Χωρίς ουρά', 'var(--data)']] : [['Περίμεναν στην ουρά, μέσος όρος', 'var(--queue)'], ['Πάσα που αγοράστηκαν', 'var(--data)', 'line']]) as [string, string, 'line'?][], ...(marks.size ? [['Άλλαξαν οι άδειες', '', 'when'] as [string, string, 'when']] : [])]} />
          {each
            ? <Columns kind="thin hours" tall={230} wide={40} lines={4} marks={marks} colors={['var(--queue)', 'var(--data)']} unit={n2} ends={foot}
                data={by.map((h, i) => ({ at: when[i], n: waited(h) ? [h.each || 0, 0] : [0, h.each || 0], more: [`${sold1(h.sold)} σε ${h.players === 1 ? '1 παίκτη' : `${n1(h.players)} παίκτες`}`, h.queue !== null && `${n1(Math.round(h.queue))} στην ουρά`, places(i)].filter(Boolean).join(' · ') }))} />
            : <Columns kind="thin hours" tall={230} wide={40} lines={4} marks={marks} colors={['var(--queue)']} line={{ n: by.map((h) => h.sold), color: 'var(--data)' }} unit={['στην ουρά', 'στην ουρά']} ends={foot}
                data={by.map((h, i) => ({ at: when[i], n: h.queue && Math.round(h.queue), more: [sold1(h.sold) + (h.each === null ? '' : `, ${n1(h.each)} ανά 100 παίκτες`), places(i)].filter(Boolean).join(' · ') }))} />}
          <p className="under">{each ? 'Το ύψος δείχνει πόσα πάσα αγοράστηκαν για κάθε 100 παίκτες της ώρας, και το χρώμα αν υπήρχε ουρά. Όταν παίζουν λίγοι, μία μόνο αγορά ανεβάζει πολύ τη στήλη.' : <>Τις βραδινές ώρες παίζουν περισσότεροι, άρα και η ουρά και οι αγορές ανεβαίνουν μαζί. Για να φανεί τι κάνει η ίδια η ουρά, δείτε <Link href={to(days, true)} scroll={false}>τα πάσα ανά 100 παίκτες</Link> σε κάθε ώρα.</>}{!marks.size && ' Οι αλλαγές στις άδειες φαίνονται εδώ από όταν άρχισαν να σημειώνονται.'}</p>
        </section>
        <section>
          <header><h2>Ανά {hourly ? 'ώρα' : 'ημέρα'}</h2><Link className="onward right" href="/admin/money/prices">Πώς βγαίνει το κέρδος →</Link></header>
          <div className="wide"><table className="sums">
            <thead><tr><th>{hourly ? 'Ώρα' : 'Ημέρα'}</th><th className="n">Πληρωμές</th><th className="n">Έσοδα</th>{COSTS.map(([k, name]) => <th key={k} className="n">{name}</th>)}<th className="n">Κέρδος</th></tr></thead>
            <tbody>{cash.list.map((d, i) => known.includes(d) && <Row key={d.day} d={d} name={names.at[i]} />).reverse()}</tbody>
            {known.length > 1 && <tfoot><Row d={sum} name="Σύνολο" /></tfoot>}
          </table></div>
          {sum.undone > 0 && <p className="under">{sum.undone === 1 ? 'Από 1 πληρωμή' : `Από ${n1(sum.undone)} πληρωμές`} γύρισαν πίσω {cents(sum.back - sum.less)}, που δεν μετράνε στα έσοδα. Στις επιστροφές είναι τα {cents(sum.refunds)} που κράτησε η Stripe από αυτές και δεν τα δίνει πίσω. Μετράνε την {hourly ? 'ώρα' : 'ημέρα'} της πληρωμής. Όσα κόστισαν οι απαντήσεις αυτών των παικτών είναι ήδη στην Claude και στη φωνή.</p>}
          {sum.less > 0 && <p className="under">Άλλα {cents(sum.less)} γύρισαν σε παίκτες που κράτησαν το πάσο τους, επειδή έπεσε η τιμή του. Ούτε αυτά μετράνε στα έσοδα.</p>}
          <p className="under">{hourly && 'Πόσο κοστίζουν η Claude και η φωνή το ξέρουμε μόνο ανά ημέρα: εδώ μοιράζεται στις ώρες όπως οι απαντήσεις των πελατών. '}Σήμερα οι πελάτες άκουσαν {n1(today.answers)} απαντήσεις.{today.friends > 0 && ` Οι ${n1(today.friends)} ήταν με δωρεάν κωδικό.`}{today.own > 0 && ` Άλλες ${n1(today.own)} άκουσαν με δικά τους κλειδιά, χωρίς κόστος για εμάς.`}</p>
        </section>
        <section>
          <header><h2>Γιατί ξοδεύουμε</h2><span className="soft">Claude και φωνή, {hourly ? 'σήμερα' : span(days)}</span></header>
          {purpose.claude.length ? <div className="wide"><table className="sums">
            <thead><tr><th>Για την Claude</th><th className="n">Κόστος</th><th className="n">Ερωτήσεις</th></tr></thead>
            <tbody>{purpose.claude.map((p) => <tr key={p.what}><td>{purposeName(p.what)}</td><td className="n">{cents(p.cost_euros)}</td><td className="n">{n1(p.asked)}</td></tr>)}</tbody>
          </table></div> : null}
          {purpose.voice.length ? <div className="wide"><table className="sums">
            <thead><tr><th>Φωνή</th><th className="n">Γράμματα</th></tr></thead>
            <tbody>{purpose.voice.map((p) => <tr key={p.what}><td>{purposeName(p.what)}{p.what === 'again' && <span className="soft small"> (δωρεάν)</span>}</td><td className="n">{n1(p.letters)}</td></tr>)}</tbody>
          </table></div> : null}
          {!purpose.claude.length && !purpose.voice.length && <p className="soft">Δεν έχει καταγραφεί χρήση σε αυτό το διάστημα.</p>}
          <p className="under">Το κόστος της Claude είναι σε ευρώ. Οι ερωτήσεις και τα γράμματα είναι μετρήσεις. Η επανάληψη ήχου από την κρυφή μνήμη είναι δωρεάν. {purposeSince ? `Αυτές οι μετρήσεις υπάρχουν από ${purposeSince} και δεν περιλαμβάνουν τη συνδρομή της Claude.` : 'Η συνδρομή της Claude δεν περιλαμβάνεται.'}</p>
        </section>
      </div>
    </>
  );
}
