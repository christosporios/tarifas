'use client';
import { useActionState, useState } from 'react';
import { HOURS, NAME } from '@/src/game/fine.js';
import { capPasses, giveCodes, leavePasses } from '../../actions';

// lib/codes.ts has the same lists and checks what comes. It cannot be imported here: it brings the database along
const KINDS = [['friend', 'Φίλος'], ['press', 'Δημοσιογράφος'], ['gift', 'Δώρο'], ['prize', 'Για τον πρώτο που θα τον γράψει'], ['test', 'Δοκιμή']];
const SPANS = [['2', '2 ώρες'], ['4', '4 ώρες'], ['24', '24 ώρες'], ['48', '48 ώρες'], ['72', '3 μέρες'], ['168', '1 εβδομάδα'], ['720', '30 μέρες'], ['8760', '1 χρόνος']];

export function Give() {
  const [told, act, busy] = useActionState(giveCodes, null), codes = told && 'codes' in told ? told.codes : undefined;
  return (
    <form className="form" action={act}>
      <h2>Καινούργιος κωδικός</h2>
      <div className="row">
        <label style={{ flexBasis: 220 }}>Για ποιον είναι<input name="name" maxLength={60} required autoComplete="off" /></label>
        <label>Είδος<select name="kind">{KINDS.map(([k, name]) => <option key={k} value={k}>{name}</option>)}</select></label>
        <label>Τι παίρνει<select name="fine" onChange={(e) => { const { value, form } = e.currentTarget; form!.hours.value = { on: HOURS, skip: 4 }[value] ?? 24; if (value === 'skip') form!.kind.value = 'prize'; }}><option value="">Απλό πάσο</option><option value="skip">Μόνο χωρίς ουρά</option><option value="on">{NAME}</option></select></label>
      </div>
      <div className="row">
        <label>Ισχύει, από την πρώτη χρήση<select name="hours" defaultValue="24">{SPANS.map(([h, name]) => <option key={h} value={h}>{name}</option>)}</select></label>
        <label style={{ flex: '0 1 110px' }}>Πόσοι<input name="n" type="number" min={1} max={50} defaultValue={1} /></label>
        <button className="go" disabled={busy}>{busy ? 'Φτιάχνεται…' : 'Φτιάξτε'}</button>
      </div>
      <div className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}{codes && <p className="made">{codes.map((c) => <b key={c} className="key">{c}</b>)}<Copy text={codes.join('\n')}>{codes.length > 1 ? 'Αντιγραφή όλων' : 'Αντιγραφή'}</Copy></p>}</div>
    </form>
  );
}
export function Copy({ text, children }: { text: string; children: React.ReactNode }) {
  const [done, set] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      set(true);
      setTimeout(() => set(false), 2500);
    } catch {
      prompt('Αντιγράψτε το', text); // the browser keeps the clipboard to itself
    }
  };
  return <button type="button" className="plain" onClick={copy}>{done ? 'Αντιγράφηκε' : children}</button>;
}
/** How many a passenger leaves in a day. */
export function Leave({ gifts, most }: { gifts: number; most: number }) {
  const [told, act, busy] = useActionState(leavePasses, null);
  return (
    <form className="form" action={act}>
      <h2>Πάσα από τον Χρήστο</h2>
      <p className="soft" style={{ maxWidth: '64ch' }}>Ο Χρήστος, ο σπάνιος επιβάτης της Αθήνας, αφήνει στο τέλος της διαδρομής ένα πάσο για 2 ώρες, μία φορά σε κάθε παίκτη και μόνο σε όποιον δεν έχει πάσο εκείνη την ώρα.</p>
      <label>Πάσα την ημέρα, για όλους μαζί <input type="number" name="gifts" min={0} max={most} required defaultValue={gifts} /></label>
      <p className="soft">Με 0 δεν δίνει κανένα.</p>
      <button className="go" disabled={busy}>Αποθήκευση</button>
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || told?.ok}</small>
    </form>
  );
}
/** With how many holders of a pass no more are sold. */
export function Cap({ cap, most, now }: { cap: number; most: number; now: number }) {
  const [told, act, busy] = useActionState(capPasses, null);
  return (
    <form className="form" action={act}>
      <h2>Όριο στα πάσα</h2>
      <p className="soft" style={{ maxWidth: '64ch' }}>Όποιος έχει πάσο μπαίνει αμέσως, και η πόλη χωράει όσους χωράει. Όταν οι παίκτες με πάσο που ισχύει, αγορασμένο ή χαρισμένο, φτάσουν αυτόν τον αριθμό, δεν πουλιέται άλλο ώσπου να γίνουν λιγότεροι: όποιος πάει να αγοράσει διαβάζει ότι εξαντλήθηκαν για την ώρα. Όποιος έχει ήδη πάσο το κρατάει, και μπορεί να πάρει κι άλλες ώρες. Τώρα έχουν πάσο {now.toLocaleString('el')}.</p>
      <label>Το πολύ παίκτες με πάσο <input type="number" name="cap" min={0} max={most} required defaultValue={cap} /></label>
      <p className="soft">Με 0 δεν υπάρχει όριο.</p>
      <button className="go" disabled={busy}>Αποθήκευση</button>
      <small className={told?.error ? 'bad' : undefined} role="status">{told?.error || told?.ok}</small>
    </form>
  );
}
