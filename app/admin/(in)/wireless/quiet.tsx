'use client';
// Who may not speak on the wireless now, a line each: until when, why, and the button that lets them speak again. Those of some hours or days first, the last one first, and those who are off it for good in a fold under them. The box looks in both.
import { useState } from 'react';
import { EVER } from '@/lib/terms';
import { Acts, Who } from '../player';
import { CLOCK, at, n1 } from '../say';

export type Off = { player: string; licence: number | null; until: number; ai: boolean; young: boolean; guard: boolean; extreme: boolean; strikes: number };
const SOME = 6, MANY = 12; // how many show before somebody asks for the rest, and from how many on there is a box to find one
const code = (o: Off) => o.player.slice(0, 8), why = (o: Off): [string, string] => (o.guard ? ['προστασία', 'Από διαχειριστή, για προστασία: ίσως είναι παιδί'] : o.young ? ['παιδί', 'Είπε ότι είναι παιδί'] : o.extreme ? ['εξτρεμισμός', 'Για εξτρεμισμό'] : o.ai ? [`${o.strikes}η φορά`, `Για την ${o.strikes}η προειδοποίηση`] : ['διαχειριστής', 'Από διαχειριστή']); // short enough for one line, and in full

const List = ({ of }: { of: Off[] }) => (
  <ul className="muted">{of.map((o) => (
    <li key={o.player}>
      {o.licence ? <Who id={o.player} licence={o.licence} look="" /> : <span className="plate none" aria-hidden="true" />}
      <Who id={o.player}>{code(o)}</Who>
      <span className="till">{o.until >= EVER ? 'Για πάντα' : `Ως ${at(o.until, { day: 'numeric', month: 'short', ...CLOCK })}`}</span>
      <span className="soft" title={why(o)[1]}>{why(o)[0]}</span>
      <Acts id={o.player} quiet={o.until} only="quiet" />
    </li>
  ))}</ul>
);

/** off: the last one first, as wireless() gives them. all: every one of them is there at once, for a page of their own. */
export function Quiet({ off, all }: { off: Off[]; all?: boolean }) {
  const [q, seek] = useState(''), [more, show] = useState(!!all), said = q.trim().toLowerCase().replace(/^παίκτης\s+/, '');
  const hits = said ? off.filter((o) => (/^\d{1,4}$/.test(said) && o.licence === +said) || o.player.startsWith(said)) : [], some = off.filter((o) => o.until < EVER), ever = off.filter((o) => o.until >= EVER), rest = some.length - SOME;
  return (
    <>
      {off.length >= MANY && <div className="find"><input type="search" value={q} onChange={(e) => seek(e.target.value)} placeholder="Αριθμός ταξί ή κωδικός" aria-label="Βρείτε κάποιον που δεν μιλάει, με τον αριθμό του ταξί ή τον κωδικό του" autoComplete="off" /></div>}
      {said ? (hits.length ? <List of={hits} /> : <p className="soft" role="status">Κανείς από όσους δεν μιλάνε.</p>) : (
        <>
          {some.length > 0 && <List of={more ? some : some.slice(0, SOME)} />}
          {!all && rest > 0 && <button type="button" className="plain rest" aria-expanded={more} onClick={() => show(!more)}>{more ? 'Λιγότεροι' : rest === 1 ? 'Και άλλος ένας' : `Και άλλοι ${n1(rest)}`}</button>}
          {ever.length > 0 && <details className="fold" open={!some.length || undefined}><summary>Για πάντα <span className="soft">{n1(ever.length)}</span></summary><List of={ever} /></details>}
        </>
      )}
    </>
  );
}
