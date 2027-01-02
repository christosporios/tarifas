'use client';
import { useActionState } from 'react';
import type { Settings } from '@/lib/settings';
import { tellMe, tellOn } from '../../../actions';
import { useEdits } from '../../only';

const TO: Record<Settings['story'], [name: string, means: string]> = {
  off: ['Κλειστή', 'Δεν την έχει κανείς, εκτός από όσους τη δοκιμάζουν μόνοι τους.'],
  trial: ['Δοκιμή', 'Την έχουν οι μισοί από όσους μπαίνουν στη δοκιμή, οι άλλοι μισοί παίζουν όπως πριν.'],
  most: ['Για 9 στους 10', 'Την έχουν οι 9 στους 10 από όσους μιλούν στους πελάτες. Ο ένας παίζει όπως πριν, για να συγκρίνουμε.'],
  all: ['Για όλους', 'Την έχουν όλοι όσοι έχουν πάσο, και η δοκιμή δεν παίρνει άλλους.'],
};
/** For whom it is, and how often it is read in a day. A reader is only told. */
export function Tell({ now, share, readings, most }: { now: Settings['story']; share: number; readings: number; most: number }) {
  const edits = useEdits(), [told, act, busy] = useActionState(tellOn, null), head = <h2>Διακόπτης <span className="soft">{TO[now][0].toLowerCase()}</span></h2>;
  if (!edits) return <section className="c6">{head}<p>{TO[now][1]}</p><p className="soft">Στη δοκιμή μπαίνουν {share} στους 100 από όσους μιλούν στους πελάτες. Αναγνώσεις την ημέρα, για όλους μαζί: {readings.toLocaleString('el')}.</p></section>;
  return (
    <form action={act} className="form c6">
      {head}
      {Object.entries(TO).map(([to, [name, means]]) => <label key={to} className="check"><input type="radio" name="to" value={to} defaultChecked={to === now} /> <span><b>{name}.</b> {means}</span></label>)}
      <div className="row">
        <label>Στη δοκιμή, στους 100 που μιλούν <input type="number" name="share" min={1} max={100} required defaultValue={share} /></label>
        <label>Αναγνώσεις την ημέρα <input type="number" name="readings" min={0} max={most} required defaultValue={readings} /></label>
      </div>
      <p className="soft">Κάθε ανάγνωση κοστίζει περίπου 2 σεντς του δολαρίου. Όταν τελειώσουν, δεν μπαίνει τίποτα καινούριο ως τα μεσάνυχτα.</p>
      <button className="go" disabled={busy}>Αποθήκευση</button>
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || told?.ok}</small>
    </form>
  );
}
/** Tries it as the player of this very browser, while nobody else has it. */
export function Mine({ on, known }: { on: boolean; known: boolean }) {
  const edits = useEdits(), [told, act, busy] = useActionState(tellMe, null);
  if (!edits) return null;
  return (
    <form action={act} className="form c6">
      <h2>Μόνο για εσάς <span className="soft">{on ? 'ανοιχτή' : 'κλειστή'}</span></h2>
      <p>{on ? 'Στο παιχνίδι σε αυτόν τον browser η ιστορία συνεχίζει, ό,τι και αν λέει ο διακόπτης.' : 'Δοκιμάστε την στο παιχνίδι σε αυτόν τον browser, χωρίς να την έχει κανένας άλλος.'}</p>
      <p className="soft">Θέλει πάσο. Μιλήστε στον πελάτη σε δύο κούρσες, τουλάχιστον δύο φορές στην καθεμία. Στην τρίτη το Claude διαβάζει, και από την πέμπτη και μετά κάποιος μπορεί να αναφέρει κάτι.</p>
      {!known && <p className="soft">Ανοίξτε πρώτα το παιχνίδι σε αυτόν τον browser και ξεκινήστε μια βάρδια.</p>}
      <input type="hidden" name="on" value={on ? '0' : '1'} />
      <button className="go" disabled={busy || !known}>{on ? 'Κλείσιμο για εμένα' : 'Άνοιγμα για εμένα'}</button>
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || told?.ok}</small>
    </form>
  );
}
