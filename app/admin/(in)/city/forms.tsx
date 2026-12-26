'use client';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect } from 'react';
import type { Doors } from '@/lib/doors';
import { license, opens } from '../../actions';

/** right: how often the waiting time that people in the queue were told came true. */
export function Licences({ now, most, right }: { now: number; most: number; right: { n: number; right: number } }) {
  const [told, act, busy] = useActionState(license, null);
  return (
    <form className="form" action={act}>
      <h2>Δωρεάν άδειες</h2>
      <p className="soft">Πόσοι παίζουν δωρεάν μαζί, από 1 ως {most}. Όσοι έχουν κωδικό δεν μετράνε σε αυτές, και οι υπόλοιποι περιμένουν στην ουρά. Αν τις λιγοστέψετε, όσοι οδηγούν ήδη συνεχίζουν.{right.n > 0 && ` Τις τελευταίες 30 μέρες ο χρόνος που είδαν στην ουρά βγήκε σωστός ${right.right} ${right.right === 1 ? 'φορά' : 'φορές'} στις ${right.n}.`}</p>
      <div className="take"><input type="number" name="licences" aria-label="Δωρεάν άδειες" min={1} max={most} required defaultValue={now} key={now} /><button className="go" disabled={busy}>Αποθήκευση</button></div>
      <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>
    </form>
  );
}
const DOOR: Record<Doors, [is: string, means: string]> = {
  off: ['κλειστή', 'Τη βλέπετε μόνο εσείς, σε αυτόν τον browser. Κανείς άλλος δεν μαθαίνει ότι υπάρχει. Μόλις ανοίξει, στην αρχική σελίδα όλων μπαίνει η πινακίδα που οδηγεί εκεί.'],
  pass: ['μόνο με πάσο', 'Την πινακίδα τη βλέπουν όλοι, αλλά οδηγούν μόνο όσοι έχουν πάσο ή δωρεάν κωδικό: βάλτε έναν κι εσείς. Οι άλλοι διαβάζουν στην είσοδο ότι προς το παρόν θέλει πάσο, με το κουμπί για να το πάρουν. Όποιου το πάσο λήξει στο τιμόνι συνεχίζει ως το τέλος της βάρδιας.'],
  all: ['ανοιχτή', 'Στην αρχική σελίδα όλων υπάρχει η πινακίδα που οδηγεί εκεί. Αν την κλείσετε, όσοι οδηγούν ήδη εκεί συνεχίζουν ως το τέλος της βάρδιας.'],
};
const TO: Record<Doors, string> = { off: 'Κλείστε την', pass: 'Μόνο με πάσο', all: 'Ανοίξτε την σε όλους' };
/** A city that not everybody may see yet, or drive in. The button that goes one step on comes first. members: its city server gives no free licences, which stays so when it closes again. */
export function Opening({ id, doors, members }: { id: string; doors: Doors; members: boolean }) {
  const [told, act, busy] = useActionState(opens, null), next: Doors[] = doors === 'off' ? ['pass', 'all'] : doors === 'pass' ? ['all', 'off'] : ['pass', 'off'];
  return (
    <form className="form" action={act}>
      <h2>Για τους παίκτες <span className="soft">{DOOR[doors][0]}</span></h2>
      <p className="soft">{DOOR[doors][1]}{doors === 'off' && members && ' Από τότε που έκλεισε δεν δίνει δωρεάν άδειες, για να μην μπει όποιος είχε ήδη τη σελίδα ανοιχτή: για να οδηγήσετε εκεί βάλτε κι εσείς έναν κωδικό.'}</p>
      <input type="hidden" name="city" value={id} />
      <div className="take">{next.map((to, i) => <button key={to} name="to" value={to} className={i || doors === 'all' ? 'plain' : 'go'} disabled={busy}>{TO[to]}</button>)}<a className="plain" href={`/admin/in/${id}?drive`} target="_blank">Οδηγήστε εκεί</a></div>
      <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>
    </form>
  );
}
/** How many wait, and what the drivers have paid and driven, changes by itself: the page asks again while it is being looked at. The map asks for the cabs more often, and for the page when there is a new one. */
export function Fresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => document.hidden || document.activeElement?.tagName === 'INPUT' || router.refresh(), 15_000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
