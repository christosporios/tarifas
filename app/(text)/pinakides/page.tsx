import type { Metadata } from 'next';
import { connection } from 'next/server';
import { shared } from '@/app/shared';
import { maybeDb } from '@/lib/db';
import { GUESTS, listed } from '@/lib/feats';
import { mapOf, SIGNS } from '@/src/cities/signs.js';

// Not for search engines: whoever deletes what we have of them is gone from here at once, and would stay there for weeks.
export const metadata: Metadata = { ...shared('Ταρίφας: οι μόνιμες πινακίδες', 'Τα ταξί του παιχνιδιού που ανήκουν στον οδηγό τους: πινακίδα, τι γράφει η πόρτα και τι έχουν κάνει στον δρόμο.', '/pinakides'), robots: { index: false } };
const DAY = new Intl.DateTimeFormat('el-GR', { timeZone: 'Europe/Athens', day: 'numeric', month: 'long', year: 'numeric' });
const euro = (n: number) => `${n.toLocaleString('el-GR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const whole = (n: number) => n.toLocaleString('el-GR');

const MANY = 200; // on one page: of thousands a phone would have a lot to take

export default async function Page({ searchParams }: { searchParams: Promise<{ apo?: string | string[] }> }) {
  await connection(); // at every visit, and not once when the page is built: there is no database then
  const all = (await maybeDb()) ? await listed() : [];
  const from = Math.min(Math.max(0, Math.floor(Number((await searchParams).apo) || 0)), Math.max(0, all.length - 1)), newer = Math.max(0, from - MANY), older = from + MANY;
  return (
    <main>
      <h1>Οι μόνιμες πινακίδες</h1>
      <p>Τα ταξί που ανήκουν στον οδηγό τους, το πιο καινούργιο πρώτο. Το δικό σας το αγοράζετε στα γκαράζ, με τα λεφτά του παιχνιδιού, από τον βαθμό «Ταρίφας».</p>
      <p><a className="go" href="/">Παίξτε</a></p>
      {all.length ? <h2 className="count">{all.length === 1 ? '1 ταξί' : `${whole(all.length)} ταξί`}</h2> : <p>Κανένα ακόμα.</p>}
      <ul className="plates">
        {all.slice(from, older).map(({ plate, text, city, at, feats: f }, i) => (
          <li key={plate}>
            <details open={!i}>
              <summary>
                <b>{plate}</b>
                <span>{text && <strong>{text}</strong>}<time dateTime={at.toISOString()}>{SIGNS[mapOf(city) as keyof typeof SIGNS].is}, <i>{DAY.format(at)}</i></time></span>
              </summary>
              <dl className="sums">
                <div><dt>{f.rides === 1 ? 'κούρσα' : 'κούρσες'}</dt><dd>{whole(f.rides)}</dd></div>
                <div><dt>χιλιόμετρα</dt><dd>{whole(f.km)}</dd></div>
                <div><dt>αστέρια</dt><dd>{f.stars === null ? '–' : f.stars.toFixed(2).replace('.', ',')}</dd></div>
                <div><dt>«ιδιαίτεροι» επιβάτες</dt><dd>{f.met}<small> από {GUESTS}</small></dd></div>
              </dl>
              <ul className="feats">
                {f.did.map(([name, n]) => <li key={name} className={n ? 'on' : undefined}>{name}<em>{n ? `×${whole(n)}` : 'όχι ακόμα'}</em></li>)}
                <li className={f.best ? 'on' : undefined}>Ακριβότερη κούρσα<em>{f.best ? euro(f.best) : 'όχι ακόμα'}</em></li>
              </ul>
            </details>
          </li>
        ))}
      </ul>
      {(from > 0 || older < all.length) && <p className="turn">{from > 0 && <a href={newer ? `/pinakides?apo=${newer}` : '/pinakides'}>Πιο καινούργια</a>}{older < all.length && <a href={`/pinakides?apo=${older}`}>Πιο παλιά</a>}</p>}
    </main>
  );
}
