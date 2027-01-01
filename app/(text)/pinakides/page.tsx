import type { Metadata } from 'next';
import { connection } from 'next/server';
import { shared } from '@/app/shared';
import { maybeDb } from '@/lib/db';
import { listed } from '@/lib/owners';
import { MAIL } from '@/lib/site';
import { mapOf, SIGNS } from '@/src/cities/signs.js';

// Not for search engines: whoever deletes what we have of them is gone from here at once, and would stay there for weeks.
export const metadata: Metadata = { ...shared('Ταρίφας: οι μόνιμες πινακίδες', 'Τα ταξί του παιχνιδιού που ανήκουν στον οδηγό τους: πινακίδα, τι γράφει η πόρτα και πότε αγοράστηκαν.', '/pinakides'), robots: { index: false } };
const DAY = new Intl.DateTimeFormat('el-GR', { timeZone: 'Europe/Athens', day: 'numeric', month: 'long', year: 'numeric' });

export default async function Page() {
  await connection(); // at every visit, and not once when the page is built: there is no database then
  const all = (await maybeDb()) ? await listed() : [];
  return (
    <main>
      <h1>Οι μόνιμες πινακίδες</h1>
      <p>Τα ταξί που ανήκουν στον οδηγό τους, το πιο καινούργιο πρώτο. Το δικό σας το αγοράζετε στα γκαράζ, με τα λεφτά του παιχνιδιού, από τον βαθμό «Ταρίφας».</p>
      <p><a className="go" href="/">Παίξτε</a></p>
      {!!all.length && <p className="small">{all.length === 1 ? '1 ταξί' : `${all.length.toLocaleString('el-GR')} ταξί`}</p>}
      <ul className="plates">
        {all.map((c) => (
          <li key={c.plate}><b>{c.plate}</b>{c.text && <span>{c.text}</span>}<time dateTime={c.at.toISOString()}>{SIGNS[mapOf(c.city) as keyof typeof SIGNS].is}, <i>{DAY.format(c.at)}</i></time></li>
        ))}
      </ul>
      {!all.length && <p>Κανένα ακόμα.</p>}
      <p className="small">Το κείμενο στην πόρτα το γράφει ο οδηγός, και το ελέγχουμε πριν μπει. Βλέπετε κάτι που δεν έπρεπε; Γράψτε μας στο <a href={`mailto:${MAIL}`}>{MAIL}</a>. Όποιος <a href="/aporrito">σβήσει τα στοιχεία του</a> φεύγει και από εδώ.</p>
    </main>
  );
}
