import type { Metadata } from 'next';
import { connection } from 'next/server';
import { maybeDb } from '@/lib/db';
import { shared } from '@/lib/site';
import { html, shown, when } from '@/lib/updates';

export const metadata: Metadata = shared('Ταρίφας: τα νέα του παιχνιδιού', 'Τι άλλαξε στο Ταρίφας, το παιχνίδι με ταξί στην αληθινή Αθήνα και στη Θεσσαλονίκη: νέες περιοχές, διορθώσεις και ό,τι άλλο βγήκε στον δρόμο.', '/nea');

export default async function Page() {
  await connection(); // at every visit
  const all = (await maybeDb()) ? await shown() : [];
  return (
    <main>
      <h1>Τα νέα του παιχνιδιού</h1>
      <p>Τι άλλαξε στην πιάτσα, το πιο πρόσφατο πρώτο.</p>
      <p><a className="go" href="/?via=nea">Παίξτε</a></p>
      {all.map((u) => (
        <article key={u.id} id={u.id} className={u.pinned ? 'pinned' : undefined}>
          {u.pinned && <b>Καρφιτσωμένο</b>}
          <h2>{u.title}</h2>
          <time dateTime={u.at!.toISOString()}>{when(u)}</time>
          <div dangerouslySetInnerHTML={{ __html: html(u.text) }} />
        </article>
      ))}
      {!all.length && <p>Τίποτα ακόμα.</p>}
    </main>
  );
}
