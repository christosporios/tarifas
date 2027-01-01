import type { Metadata } from 'next';
import Link from 'next/link';
import { GIFTS, HOLDERS, settled } from '@/lib/settings';
import { requireReader } from '@/lib/admin';
import { KINDS, SPANS, codeSums, codesOn, link, shown, type Code, type Kind } from '@/lib/codes';
import { riders } from '@/lib/gift';
import { LATELY, answer } from '@/lib/money';
import { holding, sells, testing } from '@/lib/pay';
import { called } from '@/src/game/bought.js';
import { NAME } from '@/src/game/fine.js';
import { allowCode, codeThings, dropCode } from '../../actions';
import { Head } from '../head';
import { Who } from '../player';
import { Sure } from '../stories/sure';
import { Cap, Copy, Give, Leave, Things } from './forms';

export const metadata: Metadata = { title: 'Πάσα και κωδικοί' };

const MANY: Record<Kind, string> = { paid: 'Πληρωμένοι', friend: 'Φίλοι', press: 'Δημοσιογράφοι', gift: 'Δώρα', rider: 'Από τον Χρήστο', prize: 'Για τον πρώτο', referral: 'Referrals', test: 'Δοκιμές' };
const euro = (cents: number) => (cents / 100).toLocaleString('el', { style: 'currency', currency: 'EUR' });
const time = (d: Date) => d.toLocaleString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const span = (hours: number) => SPANS[hours as keyof typeof SPANS] || `${hours} ώρες`;
/** In place of a code, for a reader: whoever sees one can use it. */
const HIDDEN = '••••-••••';
/** Euros that came or went, with their sign. whole: without cents, where there is little room. */
const signed = (v: number, whole = false) => v.toLocaleString('el', { style: 'currency', currency: 'EUR', signDisplay: 'exceptZero', maximumFractionDigits: whole ? 0 : 2 });
const ROWS = 50; // codes on a page
const NEAR = 0.005; // euros: less than that is nothing

function state(c: Code) {
  if (c.is === 'gone') return c.kind === 'paid' ? 'Τα χρήματα γύρισαν πίσω' : 'Τον πήρατε πίσω';
  if (c.is === 'new') return `Δεν έχει χρησιμοποιηθεί. Ισχύει ${span(c.hours)} από την πρώτη φορά`;
  if (c.waits) return `Αρχίζει με την πρώτη κουβέντα, αλλιώς λήγει ${time(c.until!)}`;
  return c.is === 'good' ? `Ισχύει ως ${time(c.until!)}` : `Έληξε ${time(c.until!)}`;
}

/** edits: an admin looks. For anybody else the code does not leave the server, not even in what a button would copy, and neither does the id of a payment, which opens the pass as well (claim in lib/pay.ts): so it is not the key of the row. */
function Row({ c, edits }: { c: Code; edits: boolean }) {
  const free = c.kind !== 'paid', name = c.name || (free ? '' : euro(c.cents));
  return (
    <tr className={c.is === 'gone' || c.is === 'over' ? 'off' : undefined}>
      <td><b className="key">{!c.code ? 'Χωρίς κωδικό' : edits ? shown(c.code) : HIDDEN}</b></td>
      <td><span className={`kind ${c.kind}`}>{KINDS[c.kind] || c.kind}</span>{c.fine && <span className="kind fine">{NAME}</span>}{c.skip && <span className="kind">Μόνο χωρίς ουρά</span>}{c.things.length > 0 && <span className="soft small">Στο ταξί: {c.things.map(called).join(', ')}</span>}</td>
      <td>{name}<span className="soft small">{time(c.at)}</span>{c.player && <span className="small"><Who id={c.player}>Ο παίκτης</Who></span>}</td>
      <td>{state(c)}{c.moved > 0 && <span className="soft small">Άλλαξε συσκευή {c.moved === 1 ? 'μία φορά' : `${c.moved} φορές${c.most > 1 ? `, ως ${c.most} τη μέρα` : ''}`}</span>}</td>
      <td className="n">{c.said}</td>
      <td className="n">{c.cost < NEAR ? '–' : (c.cost).toLocaleString('el', { style: 'currency', currency: 'EUR' })}</td>
      <td className={c.profit <= -NEAR ? 'n bad' : 'n'}>{Math.abs(c.profit) < NEAR ? '–' : <b>{signed(c.profit)}</b>}</td>
      <td>{edits && <div className="act" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {c.code && (c.is === 'new' || c.is === 'good') && <><Copy text={shown(c.code)}>Αντιγραφή</Copy><Copy text={link(c.code)}>Σύνδεσμος</Copy></>}
        {free && (c.is === 'new' || c.is === 'good') && <details style={{ order: 1, flexBasis: '100%' }}><summary>Στο ταξί</summary><form action={codeThings}><input type="hidden" name="id" value={c.id} /><Things has={c.things} /><button className="plain">Αποθήκευση</button></form></details>}
        {free && c.is !== 'over' && <form action={allowCode}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="to" value={c.is === 'gone' ? 'on' : 'off'} /><button className={c.is === 'gone' ? 'plain' : 'plain danger'}>{c.is === 'gone' ? 'Να ισχύει ξανά' : 'Πάρτε τον πίσω'}</button></form>}
        {free && c.is !== 'new' && (!c.until || +c.until < Date.now()) && <form action={dropCode}><input type="hidden" name="id" value={c.id} /><Sure ask={`Να σβηστεί οριστικά ο κωδικός για «${name}»;`}>Σβήστε τον</Sure></form>}
      </div>}</td>
    </tr>
  );
}

export default async function Page({ searchParams }: PageProps<'/admin/codes'>) {
  const edits = (await requireReader()).role === 'admin';
  const price = answer(), [sums, each, q, gave] = await Promise.all([codeSums(price), price, searchParams, riders()]), kinds = Object.keys(KINDS) as Kind[];
  const only = kinds.find((k) => k === q.kind), every = [...sums.values()], all = { n: every.reduce((n, s) => n + s.n, 0), profit: every.reduce((n, s) => n + s.profit, 0) }, of = only ? sums.get(only)?.n || 0 : all.n;
  const last = Math.max(0, Math.ceil(of / ROWS) - 1), page = Math.min(last, Math.max(0, Math.floor(Number(q.page)) || 0)), list = await codesOn(page, ROWS, only, price); // past the end, as after the only one on the last page was deleted: the last page
  const to = (k: Kind | undefined, p = 0) => { const s = new URLSearchParams({ ...(k && { kind: k }), ...(p > 0 && { page: String(p) }) }).toString(); return `/admin/codes${s && `?${s}`}`; };
  return (
    <>
      <Head title="Χρήματα" />
      <p className="soft" style={{ maxWidth: '86ch' }}>Όποιος γράψει έναν κωδικό μπαίνει αμέσως στην πόλη, χωρίς ουρά, και μιλάει με τους πελάτες και όταν οι υπόλοιποι δεν μπορούν. Με κωδικό «μόνο χωρίς ουρά» μπαίνει αμέσως, αλλά οι πελάτες δεν του απαντούν, οπότε δεν κοστίζει τίποτα σε AI και φωνές. Κάθε κωδικός παίζει σε έναν browser τη φορά. Ο κωδικός για {NAME} δουλεύει και όσο δεν πουλιέται.</p>
      {edits && <Give />}
      {edits && <Leave gifts={(await settled()).gifts} most={GIFTS} />}
      {edits && <Cap cap={(await settled()).cap} most={HOLDERS} now={(await holding()).all} />}
      <p className="soft small">Ο Χρήστος έχει δώσει {gave.all.toLocaleString('el')} πάσα, σήμερα {gave.today.toLocaleString('el')}. Οι απαντήσεις τους κόστισαν ως τώρα περίπου {gave.cost_all.toLocaleString('el', { style: 'currency', currency: 'EUR' })}. {gave.bought === 1 ? 'Ένας από όσους πήραν αγόρασε' : `${gave.bought.toLocaleString('el')} από όσους πήραν αγόρασαν`} πάσο αργότερα{gave.cents > 0 && `, ${euro(gave.cents)} συνολικά`}.</p>
      <section>
        <h2>Πάσα και κωδικοί</h2>
        <p className="soft small" style={{ maxWidth: '64ch', margin: '4px 0 14px' }}>{sells() ? `Όσοι πληρώνουν στη Stripe παίρνουν τον δικό τους μόνοι τους${testing() ? '. Τώρα με δοκιμαστικό κλειδί, χωρίς αληθινά χρήματα' : ''}.` : 'Οι πληρωμές είναι κλειστές, επειδή λείπουν τα κλειδιά της Stripe. Οι δωρεάν κωδικοί δουλεύουν κανονικά.'}</p>
        {only === 'paid' && <p className="soft small" style={{ marginBottom: 10 }}>Για επιστροφή χρημάτων πηγαίνετε στη σελίδα της Stripe. Όταν επιστρέψετε όλο το ποσό, παύει να ισχύει και ο κωδικός.</p>}
        <nav className="sift">{[undefined, ...kinds].map((k) => {
          const { n, profit } = k ? sums.get(k) || { n: 0, profit: 0 } : all;
          return (!k || n > 0) && <Link key={k || 'all'} href={to(k)} aria-current={k === only ? 'page' : undefined}>{k ? MANY[k] : 'Όλοι'} <span>{n.toLocaleString('el')}</span>{Math.abs(profit) >= 0.5 && <i className={profit < 0 ? 'down' : 'up'} title="Κέρδος κατά προσέγγιση">{signed(profit, true)}</i>}</Link>;
        })}</nav>
        <p className="soft small" style={{ maxWidth: '86ch', marginBottom: 12 }}>{each
          ? `Κόστος και κέρδος είναι εκτίμηση. Κάθε απάντηση πελάτη μετράει ${each.toLocaleString('el', { style: 'currency', currency: 'EUR', minimumFractionDigits: 4 })}: τόσο κόστισε κατά μέσο όρο τις τελευταίες ${LATELY} μέρες στο Claude και στην ElevenLabs. Κέρδος είναι ό,τι μένει από την τιμή μετά τον ΦΠΑ και τη Stripe, χωρίς αυτό το κόστος. Ένας δωρεάν κωδικός έχει μόνο κόστος. Ο διακομιστής δεν μετράει εδώ.`
          : `Κανείς δεν πήρε απάντηση τις τελευταίες ${LATELY} μέρες, οπότε δεν ξέρουμε πόσο κοστίζει μία. Το κέρδος είναι ό,τι μένει από την τιμή μετά τον ΦΠΑ και τη Stripe.`}</p>
        {list.length > 0 ? (
          <div className="wide"><table className="codes">
            <thead><tr><th>Κωδικός</th><th>Είδος</th><th>Για ποιον</th><th>Κατάσταση</th><th className="n">Απαντήσεις</th><th className="n">Κόστος</th><th className="n">Κέρδος</th><th /></tr></thead>
            <tbody>{list.map((c, i) => <Row key={edits ? c.id : i} c={c} edits={edits} />)}</tbody>
          </table></div>
        ) : <p className="soft">Δεν υπάρχει κανένας ακόμη.</p>}
        {last > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px', marginTop: 14 }}>
          <nav className="pick" aria-label="Σελίδες">{page > 0 && <Link href={to(only, page - 1)}>Προηγούμενοι</Link>}{page < last && <Link href={to(only, page + 1)}>Επόμενοι</Link>}</nav>
          <span className="soft small">{(page * ROWS + 1).toLocaleString('el')}–{(page * ROWS + list.length).toLocaleString('el')} από {of.toLocaleString('el')}</span>
        </div>}
      </section>
    </>
  );
}
