'use client';
import { useEffect, useState } from 'react';
import { allow, allowed, onAllow } from '@/src/allow.js';
import { SIGNS } from '@/src/cities/signs.js';
import { kept } from '@/src/game/kept.js';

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

export function Forget() {
  const [state, set] = useState<State>('');
  // what was said is on this device as well: in the last ride in each city and in the best stories. And who has sent them, until they drive (src/ui/where.js)
  const forget = () => ask('forget', set, () => {
    for (const key of [...Object.keys(SIGNS).map((id) => kept('tarifas-last', id)), 'tarifas-tales', 'tarifas-friend']) localStorage.removeItem(key);
  });
  return (
    <>
      <p><button onClick={forget} disabled={state === 'busy' || state === 'done'}>Σβήστε ό,τι έχετε από εμένα</button></p>
      <p role="status">{{ '': '', busy: '', done: 'Σβήστηκαν όλα.', none: NONE, failed: 'Δεν έγινε η διαγραφή. Δοκιμάστε ξανά σε λίγο.' }[state]}</p>
    </>
  );
}
