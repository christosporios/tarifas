'use client';
import { useActionState } from 'react';
import { dropFilm } from '../../actions';

/** Somebody has written that a film should not be there, and sent its link. */
export function TakeDown() {
  const [told, act, busy] = useActionState(dropFilm, null);
  return (
    <form className="form" action={act}>
      <h2>Κατεβάστε το βίντεο μιας κούρσας</h2>
      <label>Ο σύνδεσμός του <span>Η απόδειξη μένει, και το βίντεο δεν ξανανεβαίνει.</span><input name="link" required maxLength={200} placeholder="tarifas.cab/r/abcd23456" /></label>
      <button className="go" disabled={busy}>Κατεβάστε το</button>
      <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>
    </form>
  );
}
