import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { KINDS, SPANS, bought, everyCode, link, shown, type Code, type Kind } from '@/lib/codes';
import { sells, testing } from '@/lib/pay';
import { NAME } from '@/src/game/fine.js';
import { allowCode, dropCode } from '../../actions';
import { Who } from '../player';
import { Sure } from '../stories/sure';
import { Copy, Give } from './forms';

export const metadata: Metadata = { title: 'Κωδικοί' };

const MANY: Record<Kind, string> = { paid: 'Πληρωμένοι', friend: 'Φίλοι', press: 'Δημοσιογράφοι', gift: 'Δώρα', prize: 'Για τον πρώτο', test: 'Δοκιμές', pack: 'Απαντήσεις' };
const euro = (cents: number) => (cents / 100).toLocaleString('el', { style: 'currency', currency: 'EUR' });
const time = (d: Date) => d.toLocaleString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const span = (hours: number) => SPANS[hours as keyof typeof SPANS] || `${hours} ώρες`;

function state(c: Code) {
  if (c.is === 'gone') return bought(c.kind) ? 'Τα χρήματα γύρισαν πίσω' : 'Τον πήρατε πίσω';
  if (c.is === 'new') return `Δεν έχει χρησιμοποιηθεί. Ισχύει ${span(c.hours)} από την πρώτη φορά`;
  if (c.kind === 'pack') return c.is === 'good' ? 'Ισχύουν ώσπου να τελειώσουν' : 'Τελείωσαν';
  return c.is === 'good' ? `Ισχύει ως ${time(c.until!)}` : `Έληξε ${time(c.until!)}`;
}

function Row({ c }: { c: Code }) {
  const free = !bought(c.kind), name = c.name || (free ? '' : euro(c.cents));
  return (
    <tr className={c.is === 'gone' || c.is === 'over' ? 'off' : undefined}>
      <td><b className="key">{c.code ? shown(c.code) : 'Χωρίς κωδικό'}</b></td>
      <td><span className={`kind ${c.kind}`}>{KINDS[c.kind] || c.kind}</span>{c.fine && <span className="kind fine">{NAME}</span>}</td>
      <td>{name}<span className="soft small">{time(c.at)}</span>{c.player && <span className="small"><Who id={c.player}>Ο παίκτης</Who></span>}</td>
      <td>{state(c)}</td>
      <td className="n">{c.said}{c.answers && ` / ${c.answers}`}</td>
      <td><div className="act">
        {c.code && (c.is === 'new' || c.is === 'good') && <><Copy text={shown(c.code)}>Αντιγραφή</Copy><Copy text={link(c.code)}>Σύνδεσμος</Copy></>}
        {free && c.is !== 'over' && <form action={allowCode}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="to" value={c.is === 'gone' ? 'on' : 'off'} /><button className={c.is === 'gone' ? 'plain' : 'plain danger'}>{c.is === 'gone' ? 'Να ισχύει ξανά' : 'Πάρτε τον πίσω'}</button></form>}
        {free && c.is !== 'new' && (!c.until || +c.until < Date.now()) && <form action={dropCode}><input type="hidden" name="id" value={c.id} /><Sure ask={`Να σβηστεί οριστικά ο κωδικός για «${name}»;`}>Σβήστε τον</Sure></form>}
      </div></td>
    </tr>
  );
}

export default async function Page({ searchParams }: PageProps<'/admin/codes'>) {
  await requireAdmin();
  const [all, { kind }] = await Promise.all([everyCode(), searchParams]), kinds = Object.keys(KINDS) as Kind[];
  const only = kinds.find((k) => k === kind), list = only ? all.filter((c) => c.kind === only) : all;
  return (
    <>
      <div className="head"><h1>Κωδικοί</h1><p className="soft" style={{ maxWidth: '64ch' }}>Όποιος γράψει έναν κωδικό μπαίνει αμέσως στην πόλη, χωρίς ουρά, και μιλάει με τους πελάτες και όταν οι υπόλοιποι δεν μπορούν. Κάθε κωδικός παίζει σε έναν browser τη φορά. Ο κωδικός για {NAME} δουλεύει και όσο δεν πουλιέται.</p></div>
      <Give />
      <section>
        <h2>Όλοι οι κωδικοί</h2>
        <p className="soft small" style={{ maxWidth: '64ch', margin: '4px 0 14px' }}>{sells() ? `Όσοι πληρώνουν στη Stripe παίρνουν τον δικό τους μόνοι τους${testing() ? '. Τώρα με δοκιμαστικό κλειδί, χωρίς αληθινά χρήματα' : ''}.` : 'Οι πληρωμές είναι κλειστές, επειδή λείπουν τα κλειδιά της Stripe. Οι δωρεάν κωδικοί δουλεύουν κανονικά.'}</p>
        {only === 'paid' && <p className="soft small" style={{ marginBottom: 10 }}>Για επιστροφή χρημάτων πηγαίνετε στη σελίδα της Stripe. Όταν επιστρέψετε όλο το ποσό, παύει να ισχύει και ο κωδικός.</p>}
        <nav className="sift">{[undefined, ...kinds].map((k) => {
          const n = k ? all.filter((c) => c.kind === k).length : all.length;
          return (!k || n > 0) && <Link key={k || 'all'} href={k ? `/admin/codes?kind=${k}` : '/admin/codes'} aria-current={k === only ? 'page' : undefined}>{k ? MANY[k] : 'Όλοι'} <span>{n}</span></Link>;
        })}</nav>
        {list.length > 0 ? (
          <div className="wide"><table className="codes">
            <thead><tr><th>Κωδικός</th><th>Είδος</th><th>Για ποιον</th><th>Κατάσταση</th><th className="n">Απαντήσεις</th><th /></tr></thead>
            <tbody>{list.map((c) => <Row key={c.id} c={c} />)}</tbody>
          </table></div>
        ) : <p className="soft">Δεν υπάρχει κανένας ακόμη.</p>}
      </section>
    </>
  );
}
