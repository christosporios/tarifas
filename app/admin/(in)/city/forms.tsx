'use client';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import { DOORS, type Doors } from '@/lib/doors';
import { license, opens } from '../../actions';

/** How many drive for free at the same time in a city: one more or one fewer with a press, and it counts once it is saved. says: what stands under it as long as nothing is being changed. */
export function Licences({ city, now, most, says }: { city: string; now: number; most: number; says: string }) {
  const [told, act, busy] = useActionState(license, null), [n, set] = useState(now), to = (v: number) => set(Math.max(1, Math.min(most, Math.round(v) || 1)));
  useEffect(() => set(now), [now]);
  return (
    <form action={act}>
      <input type="hidden" name="city" value={city} />
      <div className="step">
        <button type="button" aria-label="Μία λιγότερη" onClick={() => to(n - 1)}>−</button>
        <input type="number" name="licences" aria-label="Δωρεάν άδειες" min={1} max={most} required value={n} onChange={(e) => set(+e.target.value)} />
        <button type="button" aria-label="Μία ακόμα" onClick={() => to(n + 1)}>+</button>
        {n !== now && <button className="go" disabled={busy}>Αποθήκευση</button>}
      </div>
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || (n !== now ? `Τώρα είναι ${now}. Από 1 ως ${most}: όσοι οδηγούν ήδη συνεχίζουν.` : says)}</small>
    </form>
  );
}
const TO: Record<Doors, string> = { off: 'Κανείς', pass: 'Μόνο με πάσο', all: 'Όλοι' };
const MEANS: Record<Doors, string> = {
  off: 'Τη βλέπετε μόνο εσείς, σε αυτόν τον browser. Κανείς άλλος δεν μαθαίνει ότι υπάρχει.',
  pass: 'Την πινακίδα της τη βλέπουν όλοι στην αρχική σελίδα, αλλά οδηγούν μόνο όσοι έχουν πάσο ή δωρεάν κωδικό. Οι άλλοι βλέπουν στην είσοδο το κουμπί για να πάρουν ένα.',
  all: 'Στην αρχική σελίδα όλων υπάρχει η πινακίδα που οδηγεί εκεί.',
};
const SURE: Record<Doors, (name: string) => string> = { off: (name) => `Να κλείσει η πόλη ${name}; Όσοι οδηγούν ήδη εκεί συνεχίζουν ως το τέλος της βάρδιας.`, pass: (name) => `Να μπαίνουν στην πόλη ${name} μόνο όσοι έχουν πάσο;`, all: (name) => `Να ανοίξει η πόλη ${name} σε όλους;` };
/** Who gets into a city that is not the first one: nobody, whoever has a pass, everybody. Each step asks once more, because all players see it at once. members: its city server gives no free licences, which stays so when it closes again. */
export function Opening({ id, name, doors, members }: { id: string; name: string; doors: Doors; members: boolean }) {
  const [told, act, busy] = useActionState(opens, null);
  return (
    <form action={act}>
      <input type="hidden" name="city" value={id} />
      <div className="pick dark" role="group" aria-label="Ποιος μπαίνει">{DOORS.map((to) => <button key={to} name="to" value={to} aria-pressed={to === doors} disabled={busy || to === doors} onClick={(e) => confirm(SURE[to](name)) || e.preventDefault()}>{TO[to]}</button>)}</div>
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || `${MEANS[doors]}${doors === 'off' && members ? ' Από τότε που έκλεισε δεν δίνει δωρεάν άδειες: για να οδηγήσετε εκεί βάλτε κι εσείς έναν κωδικό.' : ''}`}</small>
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
