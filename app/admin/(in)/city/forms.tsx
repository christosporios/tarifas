'use client';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import { DOORS, type Doors } from '@/lib/doors';
import { license, opens, overflow } from '../../actions';
import { speaking } from '../hears';
import { useEdits } from '../only';

/** How many drive at the same time in a city, with and without a pass: one more or one fewer with a press, and it counts once it is saved. says: what stands under it as long as nothing is being changed. */
export function Licences({ city, now, most, says }: { city: string; now: number; most: number; says: string }) {
  const edits = useEdits(), [told, act, busy] = useActionState(license, null), [n, set] = useState(now), to = (v: number) => set(Math.max(1, Math.min(most, Math.round(v) || 1)));
  useEffect(() => set(now), [now]);
  if (!edits) return <><b>{now}</b><small>{says}</small></>;
  return (
    <form action={act}>
      <input type="hidden" name="city" value={city} />
      <div className="step">
        <button type="button" aria-label="Μία λιγότερη" onClick={() => to(n - 1)}>−</button>
        <input type="number" name="licences" aria-label="Άδειες συνολικά" min={1} max={most} required value={n} onChange={(e) => set(+e.target.value)} />
        <button type="button" aria-label="Μία ακόμα" onClick={() => to(n + 1)}>+</button>
      </div>
      {n !== now && <button className="go" disabled={busy}>Αποθήκευση</button>}
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || (n !== now ? `Τώρα είναι ${now}, το πολύ ${most}. Όσοι οδηγούν ήδη συνεχίζουν.` : says)}</small>
    </form>
  );
}
const TO: Record<Doors, string> = { off: 'Κανείς', pass: 'Μόνο με πάσο', all: 'Όλοι' };
const MEANS: Record<Doors, string> = {
  off: 'Τη βλέπετε μόνο εσείς, σε αυτόν τον browser. Κανείς άλλος δεν μαθαίνει ότι υπάρχει.',
  pass: 'Τη βλέπουν όλοι στην αρχική σελίδα, αλλά οδηγούν μόνο όσοι έχουν πάσο ή δωρεάν κωδικό.',
  all: 'Τη βλέπουν όλοι στην αρχική σελίδα και μπορούν να μπουν.',
};
const SURE: Record<Doors, (name: string) => string> = { off: (name) => `Να κλείσει η πόλη ${name}; Όσοι οδηγούν ήδη εκεί συνεχίζουν ως το τέλος της βάρδιας.`, pass: (name) => `Να μπαίνουν στην πόλη ${name} μόνο όσοι έχουν πάσο;`, all: (name) => `Να ανοίξει η πόλη ${name} σε όλους;` };
/** Who gets into a city that is not the first one: nobody, whoever has a pass, everybody. Each step asks once more, because all players see it at once. members: its city server gives no licences without a pass, which stays so when it closes again. */
export function Opening({ id, name, doors, members }: { id: string; name: string; doors: Doors; members: boolean }) {
  const edits = useEdits(), [told, act, busy] = useActionState(opens, null);
  return (
    <form action={act}>
      <input type="hidden" name="city" value={id} />
      <div className="pick dark" role="group" aria-label="Ποιος μπαίνει">{DOORS.map((to) => <button key={to} name="to" value={to} aria-pressed={to === doors} disabled={!edits || busy || to === doors} onClick={(e) => confirm(SURE[to](name)) || e.preventDefault()}>{TO[to]}</button>)}</div>
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || `${doors === 'off' && !edits ? 'Τη βλέπουν μόνο οι διαχειριστές. Κανείς άλλος δεν μαθαίνει ότι υπάρχει.' : MEANS[doors]}${doors === 'off' && members && edits ? ' Από τότε που έκλεισε δεν δίνει άδειες χωρίς πάσο: για να οδηγήσετε εκεί βάλτε κι εσείς έναν κωδικό.' : ''}`}</small>
    </form>
  );
}
/** How many wait, and what the drivers have paid and driven, changes by itself: the page asks again while it is being looked at. The map asks for the cabs more often, and for the page when there is a new one. */
export function Fresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => document.hidden || speaking() || document.activeElement?.tagName === 'INPUT' || router.refresh(), 15_000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
/** For a city with two servers: when the smaller one takes people in, and how many of the queue wait on (lib/rooms.ts). Both numbers are for the two together. */
export function Queues({ city, now, most }: { city: string; now: { opens: number; stays: number }; most: number }) {
  const edits = useEdits(), [told, act, busy] = useActionState(overflow, null), [n, set] = useState(now), same = n.opens === now.opens && n.stays === now.stays;
  useEffect(() => set({ opens: now.opens, stays: now.stays }), [now.opens, now.stays]);
  if (!edits) return <small>ο μικρότερος διακομιστής ανοίγει με πάνω από {now.opens} στην ουρά, μένουν {now.stays}</small>;
  const field = (name: 'opens' | 'stays', label: string) => <input type="number" name={name} aria-label={label} min={0} max={name === 'stays' ? Math.min(most, n.opens) : most} required value={n[name]} onChange={(e) => set({ ...n, [name]: +e.target.value })} style={{ width: 58 }} />;
  return (
    <form action={act} style={{ marginTop: 8 }}>
      <input type="hidden" name="city" value={city} />
      <small>Ο μικρότερος διακομιστής ανοίγει με πάνω από {field('opens', 'Πόσοι περιμένουν όταν ανοίγει ο μικρότερος διακομιστής')} στην ουρά, και μένουν {field('stays', 'Πόσοι μένουν στην ουρά')}</small>
      {!same && <button className="go" disabled={busy}>Αποθήκευση</button>}
      {told?.error && <small className="bad" role="status">{told.error}</small>}
    </form>
  );
}
