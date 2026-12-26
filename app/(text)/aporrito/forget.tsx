'use client';
import { useState } from 'react';
import { SIGNS } from '@/src/cities/signs.js';
import { kept } from '@/src/game/kept.js';

export function Forget() {
  const [state, set] = useState<'' | 'busy' | 'done' | 'none' | 'failed'>('');
  const forget = async () => {
    set('busy');
    const r = await fetch('/play/forget', { method: 'POST' }).catch(() => null);
    // what was said is on this device as well: in the last ride in each city and in the best stories
    if (r?.ok || r?.status === 403) for (const key of [...Object.keys(SIGNS).map((id) => kept('tarifas-last', id)), 'tarifas-tales']) localStorage.removeItem(key);
    set(r?.ok ? 'done' : r?.status === 403 ? 'none' : 'failed');
  };
  const says = { '': '', busy: '', done: 'Σβήστηκαν όλα.', none: 'Δεν έχουμε κρατήσει τίποτα από αυτόν τον browser.', failed: 'Δεν έγινε η διαγραφή. Δοκιμάστε ξανά σε λίγο.' }[state];
  return (
    <>
      <button onClick={forget} disabled={state === 'busy' || state === 'done'}>Σβήστε ό,τι έχετε από εμένα</button>
      <p role="status" style={{ marginTop: 12 }}>{says}</p>
    </>
  );
}
