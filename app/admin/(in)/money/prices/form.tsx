'use client';
import { useActionState } from 'react';
import { changePrices } from '../../../actions';
import { cents, n1 } from '../../say';

const ORDER = ['short', 'long', 'deal', 'fine'] as const;
type Of<T> = Record<(typeof ORDER)[number], T>;
const typed = (c: number) => (c / 100).toFixed(2).replace('.', ',');
const passes = (n: number) => (n === 1 ? '1 πάσο' : `${n1(n)} πάσα`), people = (n: number) => (n === 1 ? '1 παίκτης παίρνει' : `${n1(n)} παίκτες παίρνουν`);

/** Other prices: first what they would do, and then the button that does it. */
export function SetPrices({ now, names }: { now: Of<number>; names: Of<string> }) {
  const [told, act, busy] = useActionState(changePrices, null), plan = told?.plan, to = told?.to, all = plan?.all;
  return (
    <section>
      <header><h2>Αλλαγή τιμών</h2></header>
      <form className="form" action={act} key={ORDER.map((k) => to?.[k] ?? now[k]).join()}>
        {ORDER.map((k) => <label key={k}>{names[k]}<input name={k} inputMode="decimal" required defaultValue={typed(to?.[k] ?? now[k])} /></label>)}
        <label className="check"><input type="checkbox" name="refund" defaultChecked={plan?.refund ?? true} /> Αν πέσει μια τιμή, όσοι την είχαν πληρώσει ακριβότερα παίρνουν πίσω τη διαφορά</label>
        <p className="soft">Μόνο όσοι έχουν ακόμα το πάσο σε ισχύ, και το κρατάνε. Για προσφορά λίγων ημερών βγάλτε το.</p>
        <button className={plan ? 'plain' : 'go'} disabled={busy}>Δείτε πρώτα τι κοστίζει</button>
        <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || told?.ok}</small>
      </form>
      {plan && to && all && <form action={act} className="form">
        <div className="wide"><table className="codes">
          <thead><tr><th>Πάσο</th><th className="n">Από</th><th className="n">Σε</th><th className="n">Μένουν από το καθένα</th><th className="n">Για τα ίδια χρήματα</th><th className="n">Επιστροφές</th><th className="n">Κράτησε η Stripe</th></tr></thead>
          <tbody>{plan.changes.map((c) => (
            <tr key={c.sort}>
              <td>{names[c.sort]}</td><td className="n">{cents(c.was / 100)}</td><td className="n"><b>{cents(c.to / 100)}</b></td>
              <td className="n">{cents(c.left[1])}<span className="soft small">τώρα {cents(c.left[0])}</span></td>
              <td className="n">{c.more === null ? '–' : `${n1(Math.abs(Math.round(c.more * 100)))}% ${c.more >= 0 ? 'περισσότερες' : 'λιγότερες'} πωλήσεις`}</td>
              <td className="n">{c.passes ? <><b>{cents(c.cents / 100)}</b><span className="soft small">{passes(c.passes)}</span></> : '–'}</td>
              <td className="n">{c.passes ? cents(c.fees / 100) : '–'}</td>
            </tr>
          ))}</tbody>
        </table></div>
        <p>{all.passes ? <><b>{people(all.people)} πίσω {cents(all.cents / 100)}</b>, για {passes(all.passes)}. Από αυτά τα {cents(all.vat / 100)} είναι ΦΠΑ που δεν χρωστάμε πια. Η Stripe έχει κρατήσει {cents(all.fees / 100)} από αυτές τις πληρωμές και δεν τα δίνει πίσω: τα {cents(all.lost / 100)} είναι για τα χρήματα που επιστρέφονται.</> : 'Κανείς δεν παίρνει χρήματα πίσω.'}</p>
        {all.passes > 0 && <p className="soft">Τα χρήματα φεύγουν δέκα λεπτά μετά την αλλαγή, και μετά παίρνουν email. Αν αλλάξετε ξανά την ίδια τιμή μέσα στα δέκα λεπτά, δεν φεύγει τίποτα από την πρώτη αλλαγή.</p>}
        {ORDER.map((k) => <input key={k} type="hidden" name={k} value={typed(to[k])} />)}
        {plan.refund && <input type="hidden" name="refund" value="on" />}
        <input type="hidden" name="seen" value={plan.seal} />
        <button className="go" disabled={busy}>{all.passes ? `Αλλάξτε τις τιμές και επιστρέψτε ${cents(all.cents / 100)}` : 'Αλλάξτε τις τιμές'}</button>
      </form>}
    </section>
  );
}
