'use client';
import { useEffect, useState } from 'react';
import type { Id } from '@/lib/city';
import type { Doors } from '@/lib/doors';
import type { Towns as All } from '@/lib/towns';
import { n1 } from './say';

const EVERY = 15_000, STATE: Record<Doors, string> = { off: 'Κλειστή', pass: 'Μόνο με πάσο', all: 'Ανοιχτή' };

/** All cities side by side: who drives now, who waits, and how many came today. Kept fresh while it is being looked at. A press on another city takes the panel there. at: the one it is in. */
export function Towns({ first, at }: { first: All; at: Id }) {
  const [now, setNow] = useState(first);
  useEffect(() => {
    const t = setInterval(async () => {
      const res = document.hidden ? null : await fetch('/admin/live?towns').catch(() => null); // no line for a moment: the last numbers stay
      if (res?.ok) setNow(await res.json());
    }, EVERY);
    return () => clearInterval(t);
  }, []);
  const { list, players, both } = now, sum = (of: (t: All['list'][number]) => number) => n1(list.reduce((n, t) => n + of(t), 0)), drive = (t: All['list'][number]) => (t.now ? t.now.free + t.now.paid : 0);
  return (
    <section>
      <h2>Όλες οι πόλεις</h2>
      <p className="soft small">Πόσοι οδηγούν και περιμένουν τώρα, και πόσοι παίκτες και κούρσες έγιναν σήμερα</p>
      <div className="wide table towns"><table>
        <thead><tr><th></th><th className="n">Οδηγούν</th><th className="n">Ουρά</th><th className="n">Παίκτες</th><th className="n">Κούρσες</th></tr></thead>
        <tbody>{list.map((t) => (
          <tr key={t.id}>
            <td>{t.id === at ? <b>{t.is}</b> : <a href={`/admin/in/${t.id}?to=/admin`}>{t.is}</a>}<br /><span className="soft small">{STATE[t.doors]}, {!t.now ? 'χωρίς διακομιστή' : t.now.licences ? `${n1(t.now.free)} από ${n1(t.now.licences)} δωρεάν άδειες` : `${n1(t.now.paid)} με κωδικό`}</span></td>
            <td className="n">{t.now ? n1(drive(t)) : '–'}</td><td className="n">{t.now ? n1(t.now.waiting) : '–'}</td>
            <td className="n">{n1(t.players)}</td><td className="n">{n1(t.rides)}</td>
          </tr>
        ))}</tbody>
        <tfoot><tr><td>Όλες μαζί</td><td className="n">{sum(drive)}</td><td className="n">{sum((t) => t.now?.waiting || 0)}</td><td className="n">{n1(players)}</td><td className="n">{sum((t) => t.rides)}</td></tr></tfoot>
      </table></div>
      {both > 0 && <p className="soft small">{both === 1 ? 'Ένας παίκτης οδήγησε' : `${n1(both)} παίκτες οδήγησαν`} σήμερα σε πάνω από μία πόλη. Στο σύνολο μετράει μία φορά ο καθένας.</p>}
    </section>
  );
}
