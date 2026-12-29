'use client';
import { useEffect, useState } from 'react';
import { allow, allowed, onAllow } from '@/src/allow.js';
import { wipe } from '@/src/game/save.js';

/** The switch for the notes on the machine and on how they play (src/allow.js). */
export function Choice() {
  const [on, set] = useState<boolean | null>(null);
  useEffect(() => (set(allowed()), void onAllow(set)), []);
  return (
    <>
      <p role="status"><b>{on === null ? '' : on ? 'Τώρα είναι ανοιχτά.' : 'Τα έχετε κλείσει σε αυτόν τον browser.'}</b></p>
      <p><button onClick={() => allow(!on)} disabled={on === null}>{on === false ? 'Ανοίξτε τα' : 'Κλείστε τα'}</button></p>
    </>
  );
}

const NONE = 'Δεν έχουμε κρατήσει τίποτα από αυτόν τον browser.';
type State = '' | 'busy' | 'done' | 'none' | 'failed';
/** Posts it and says how it went. then: with the answer, also when there was nobody to ask for. */
const ask = async (what: string, set: (s: State) => void, then: (r: Response) => unknown) => {
  set('busy');
  const r = await fetch('/play/' + what, { method: 'POST' }).catch(() => null);
  if (r?.ok || r?.status === 403) await then(r);
  set(r?.ok ? 'done' : r?.status === 403 ? 'none' : 'failed');
};

export function Copy() {
  const [state, set] = useState<State>('');
  const copy = () => ask('copy', set, async (r) => {
    if (!r.ok) return;
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(await r.json(), null, 2)], { type: 'application/json' })), download: 'tarifas.json' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
  });
  return (
    <>
      <p><button onClick={copy} disabled={state === 'busy'}>Κατεβάστε ό,τι έχουμε για εσάς</button></p>
      <p role="status">{{ '': '', busy: '', done: 'Κατέβηκε το αρχείο tarifas.json.', none: NONE, failed: 'Δεν έγινε. Δοκιμάστε ξανά σε λίγο.' }[state]}</p>
    </>
  );
}

const DAY = 86400e3, ZONE = 'Europe/Athens';
/** «ως τις 5 Ιανουαρίου στις 14:30», or for good. */
const till = (t: number) => {
  if (t > Date.now() + 3650 * DAY) return 'οριστικά';
  const day = new Date(t).toLocaleDateString('el-GR', { day: 'numeric', month: 'long', timeZone: ZONE });
  return `ως ${day.startsWith('1 ') ? 'την' : 'τις'} ${day}, ώρα ${new Date(t).toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: ZONE })}`;
};
/** days: how long the address of whoever is off the wireless stays at most. */
export function Forget({ days }: { days: number }) {
  const [state, set] = useState<State>(''), [until, off] = useState(0), busy = state === 'busy' || state === 'done';
  // the browser has a copy of what they have, and what was said in the last ride. And who has sent them, until they drive (src/ui/where.js)
  const forget = () => ask('forget', set, () => (wipe(), localStorage.removeItem('tarifas-friend')));
  /** Whoever is off the wireless is told first that this does not change it. */
  const first = async () => {
    set('busy');
    const r = await fetch('/play/silenced', { method: 'POST' }).catch(() => null), t = r?.ok ? (await r.json().catch(() => ({}))).until : 0;
    if (!r || (!r.ok && r.status !== 403)) return set('failed');
    if (!t) return forget();
    off(t), set('');
  };
  return (
    <>
      {!until ? <p><button className="erase" onClick={first} disabled={busy}>Σβήστε ό,τι έχετε από εμένα</button></p> : state !== 'done' && (
        <div className="muted" role="alert">
          <h3>Η διαγραφή δεν ανοίγει τον ασύρματο</h3>
          <p>Σας έχει κοπεί <b>{till(until)}</b>. Αν σβήσετε τα στοιχεία σας:</p>
          <ul>
            <li>χάνετε την πρόοδό σας,</li>
            <li>πάλι δεν θα μπορείτε να μιλήσετε,</li>
            <li>κρατάμε τη διεύθυνση IP σας ώσπου να ξανανοίξει, το πολύ για {days} μέρες.</li>
          </ul>
          <p><button onClick={() => off(0)} disabled={busy}>Άκυρο</button><button className="erase" onClick={forget} disabled={busy}>Σβήστε τα παρ’ όλα αυτά</button></p>
        </div>
      )}
      <p role="status">{{ '': '', busy: '', done: until ? 'Η διαγραφή έγινε. Ο ασύρματος μένει κλειστός.' : 'Σβήστηκαν όλα.', none: NONE, failed: 'Δεν έγινε η διαγραφή. Δοκιμάστε ξανά σε λίγο.' }[state]}</p>
    </>
  );
}
