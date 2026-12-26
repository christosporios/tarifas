'use client';
import Link from 'next/link';
import { type CSSProperties, useEffect, useState } from 'react';
import type { Headcount } from '@/lib/city';
import type { Live } from '@/lib/live';
import { dots } from '@/src/ui/cabs.js';

const EVERY = 15_000;

function say(n: number, there: string): string {
  if (!n) return `Δεν παίζει κανείς τώρα${there}`;
  return n === 1 ? `Παίζει 1 τώρα${there}` : `Παίζουν ${n} τώρα${there}`;
}

/** Of all who have a licence, n do not drive. They are among the numbers above it. */
function away(n: number, all: number): string {
  const drive = all - n, grey = 'Στον χάρτη είναι γκρι.';
  if (!drive) return `Άδεια ${n === 1 ? 'έχει ένας, αλλά λείπει: έχει' : `έχουν ${n}, αλλά λείπουν όλοι: έχουν`} αφήσει το παιχνίδι ανοιχτό. ${grey}`;
  return `Άδεια έχουν ${all}: ${drive === 1 ? 'ο ένας οδηγεί' : `οι ${drive} οδηγούν`}, και ${n === 1 ? 'ο άλλος έχει αφήσει το παιχνίδι ανοιχτό και λείπει' : `οι άλλοι ${n} έχουν αφήσει το παιχνίδι ανοιχτό και λείπουν`}. ${grey}`;
}

/** Who is driving now and where in the game, kept fresh while the page is being looked at. */
export function LiveMap({ first, small, there }: { there: string; first: Live & { city: Headcount | null }; small: { x: number; z: number; size: number; picture: string } }) {
  const [now, setNow] = useState(first);
  useEffect(() => {
    async function look() {
      if (document.hidden) return;
      const res = await fetch('/admin/live').catch(() => null); // no line for a moment: the last picture stays
      if (res?.ok) setNow(await res.json());
    }
    const t = setInterval(look, EVERY);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', look);
    };
  }, []);
  // the city knows where every cab is. When it does not answer we go by what the shifts report
  const { city } = now, left = city?.left || 0, n = city ? city.free + city.paid - left : now.n, cabs = city?.cabs || now.cabs, starting = n - cabs.length;
  return (
    <figure className="where">
      <figcaption>
        <h2 className={n ? 'live' : 'live none'} role="status">{say(n, there)}</h2>
        {city ? (
          <dl className="heads">
            <div><dt>Δωρεάν, από {city.licences}</dt><dd>{city.free}</dd></div>
            <div><dt>Με κωδικό</dt><dd>{city.paid}</dd></div>
            <div><dt>Στην ουρά</dt><dd>{city.waiting}</dd></div>
            <div><dt>Μπαίνουν τώρα</dt><dd>{city.offered}</dd></div>
          </dl>
        ) : <p className="note bad">Ο διακομιστής της πόλης δεν απαντάει, οπότε δεν ξέρουμε πόσοι περιμένουν.</p>}
        {left > 0 && <p>{away(left, n + left)}</p>}
        {starting > 0 && <p className="soft">{starting === 1 ? 'Ένας μόλις ξεκινάει' : `${starting} μόλις ξεκινάνε`} και δεν είναι ακόμα στον χάρτη.</p>}
      </figcaption>
      <div className="athens" style={{ '--small': `url(${small.picture})` } as CSSProperties}>
        {[city?.parked || [], cabs].map((some, k) => dots(some, small).map((d, i) => <i key={`${k} ${i}`} className={k ? undefined : 'parked'} style={{ left: `${d.x}%`, top: `${d.y}%` }}>{d.n > 1 && d.n}</i>))}
        <small><Link href="/admin/city">Μεγάλος χάρτης</Link> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></small>
      </div>
    </figure>
  );
}
