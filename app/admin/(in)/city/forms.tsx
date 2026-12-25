'use client';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect } from 'react';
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
/** A city that not everybody may see yet. */
export function Opening({ id, open }: { id: string; open: boolean }) {
  const [told, act, busy] = useActionState(opens, null);
  return (
    <form className="form" action={act}>
      <h2>Για τους παίκτες <span className="soft">{open ? 'ανοιχτή' : 'κλειστή'}</span></h2>
      <p className="soft">{open ? 'Στην αρχική σελίδα όλων υπάρχει η πινακίδα που οδηγεί εκεί. Αν την κλείσετε, όσοι οδηγούν ήδη εκεί συνεχίζουν ως το τέλος της βάρδιας.' : 'Τη βλέπετε μόνο εσείς, σε αυτόν τον browser. Κανείς άλλος δεν μαθαίνει ότι υπάρχει. Μόλις ανοίξει, στην αρχική σελίδα όλων μπαίνει η πινακίδα που οδηγεί εκεί.'}</p>
      <input type="hidden" name="city" value={id} /><input type="hidden" name="to" value={open ? 'off' : 'on'} />
      <div className="take"><button className={open ? 'plain' : 'go'} disabled={busy}>{open ? 'Κλείστε την' : 'Ανοίξτε την σε όλους'}</button><a className="plain" href={`/admin/in/${id}?drive`} target="_blank">Οδηγήστε εκεί</a></div>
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
