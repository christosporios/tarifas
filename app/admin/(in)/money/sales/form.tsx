'use client';
import { useActionState } from 'react';
import { refundMuted } from '../../../actions';

/** From how many days on the money goes back by itself. */
export function Refunds({ days, least, most }: { days: number; least: number; most: number }) {
  const [told, act, busy] = useActionState(refundMuted, null);
  return (
    <form className="form" action={act}>
      <label>Από πόσες μέρες χωρίς ασύρματο ή εκτός πόλης <input type="number" name="days" min={0} max={most} required defaultValue={days} /></label>
      <p className="soft">Τουλάχιστον {least}. Με 0 δεν γίνεται καμία. Μετράνε μόνο όσοι κόβονται από εδώ και πέρα.</p>
      <button className="go" disabled={busy}>Αποθήκευση</button>
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || told?.ok}</small>
    </form>
  );
}
