'use client';
import { useActionState, useOptimistic } from 'react';
import type { Mode, SECONDS, THIRDS } from '@/lib/settings';
import { second, speaks, third } from '../../actions';
import { useEdits } from '../only';
import { VETERAN } from '@/src/game/saved.js';
import { n1 } from '../say';
import { Way } from './way';

const WHO: Record<Mode, string> = { open: 'Όλοι', paid: 'Όσοι πλήρωσαν', closed: 'Κανείς' };
/** What it means, in a sentence. of: how many drive there now, and how many of them have paid. Null while the city does not say so. */
const means = (mode: Mode, of: { all: number; payers: number } | null) => ({
  open: `Μιλάει όποιος οδηγεί${of?.all ? `, τώρα ${n1(of.all)}. Έχουν πληρώσει ${n1(of.payers)}` : ''}.`,
  paid: `Μιλάει όποιος έχει πάσο που αγόρασε${of?.all ? `, τώρα ${n1(of.payers)} από τους ${n1(of.all)}` : ''}. Δώρα και δωρεάν κωδικοί δεν μετράνε.`,
  closed: 'Δεν μιλάει κανένας οδηγός. Μιλάτε μόνο εσείς, από το κουμπί κάτω δεξιά.',
})[mode];

/** Who may speak on the wireless of one city. It asks nothing before it changes: whoever presses it is in a hurry, and it goes back the same way. */
export function Speaking({ city, name, mode, of }: { city: string; name: string; mode: Mode; of: { all: number; payers: number } | null }) {
  const edits = useEdits(), [told, act, busy] = useActionState(speaks, null), [now, show] = useOptimistic(mode);
  return (
    <form action={(f) => (show(f.get('to') as Mode), act(f))} data-city={city}>
      <input type="hidden" name="city" value={city} />
      <b>Ποιος μιλάει</b>
      <div className="pick dark" role="group" aria-label={`Ποιος μιλάει, ${name}`}>{(Object.keys(WHO) as Mode[]).map((to) => <button key={to} name="to" value={to} aria-pressed={to === now} disabled={!edits || busy || to === mode}>{WHO[to]}</button>)}</div>
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || means(now, of)}</small>
    </form>
  );
}

type Rule = (typeof SECONDS)[number];
const RULE: Record<Rule, string> = { auto: 'Όταν χρειάζεται', on: 'Πάντα', off: 'Ποτέ' };
/** Whether there is a second channel, in every city. opens: how full the first has to be for that, 0 to 1, if a city has said so. */
export function Second({ rule, opens }: { rule: Rule; opens?: number }) {
  const edits = useEdits(), [now, show] = useOptimistic(rule);
  return (
    <form className="second" action={(f) => (show(f.get('to') as Rule), second(f))}>
      <Way n={2} /><b>Δεύτερο κανάλι</b>
      <div className="pick dark" role="group" aria-label="Δεύτερο κανάλι">{(Object.keys(RULE) as Rule[]).map((to) => <button key={to} name="to" value={to} aria-pressed={to === now} disabled={!edits || to === rule}>{RULE[to]}</button>)}</div>
      <small role="status">{{
        auto: `Ανοίγει μόνο του σε όποια πόλη το 1 γεμίσει${opens ? ` ως το ${Math.round(opens * 100)}%` : ''} ή μια παρέα πιάσει κουβέντα, και κλείνει όταν ησυχάσει.`,
        on: 'Μένει ανοιχτό σε όλες τις πόλεις, και με λίγους οδηγούς.',
        off: 'Μένει κλειστό σε όλες τις πόλεις. Όσοι ήταν στο 2 ακούν το 1.',
      }[now]}</small>
    </form>
  );
}

type Own = (typeof THIRDS)[number];
const OWN: Record<Own, string> = { on: 'Πάντα', off: 'Ποτέ' };
/** Whether those who have driven for long have a channel of their own, in every city. */
export function Third({ rule }: { rule: Own }) {
  const edits = useEdits(), [now, show] = useOptimistic(rule);
  return (
    <form className="second" action={(f) => (show(f.get('to') as Own), third(f))}>
      <Way n={3} /><b>Κανάλι για έμπειρους</b>
      <div className="pick dark" role="group" aria-label="Κανάλι για έμπειρους">{(Object.keys(OWN) as Own[]).map((to) => <button key={to} name="to" value={to} aria-pressed={to === now} disabled={!edits || to === rule}>{OWN[to]}</button>)}</div>
      <small role="status">{{
        on: `Το έχουν όσοι έγιναν «Ταρίφας», με ${VETERAN} καλές κούρσες. Μιλούν εκεί και όταν αλλού μιλούν μόνο όσοι πλήρωσαν.`,
        off: 'Μένει κλειστό σε όλες τις πόλεις. Όσοι ήταν στο 3 ακούν το 1.',
      }[now]}</small>
    </form>
  );
}
