import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { maybeDb } from '@/lib/db';
import { DAILY, places, standing, type Place } from '@/lib/figures';
import { behind, type Results } from '@/lib/results';
import { Fresh } from './fresh';

// What an advertiser sees of their package, at the address that they were given. What may stand here is said in lib/results.ts.
export const metadata: Metadata = { title: 'Αποτελέσματα διαφήμισης στο Ταρίφας', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const num = (n: number) => n.toLocaleString('el'), athens = { timeZone: 'Europe/Athens' } as const;
const when = (t: number) => new Date(t).toLocaleString('el', { ...athens, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false });
const weekday = (d: string) => new Date(d + 'T12:00Z').toLocaleDateString('el', { weekday: 'long', day: 'numeric', month: 'numeric', timeZone: 'UTC' });

/** The first thing they want to know: does it play, since when and until when. */
function Status({ of: r }: { of: Results }) {
  const { is, left } = standing(r), past = (t: number) => t <= r.at;
  return (
    <div className={`status ${r.state}`}>
      <p><b>{is}</b>{left && <span>{left}</span>}</p>
      {(r.starts || r.ends) && <dl>
        {r.starts && <div><dt>{r.state === 'off' ? 'Αρχή' : past(r.starts) ? 'Άρχισε' : 'Αρχίζει'}</dt><dd>{when(r.starts)}</dd></div>}
        {r.ends && <div><dt>{r.state === 'off' ? 'Τέλος' : past(r.ends) ? 'Τελείωσε' : 'Τελειώνει'}</dt><dd>{when(r.ends)}</dd></div>}
      </dl>}
    </div>
  );
}
/** One place: its numbers in large, and each with what it says. */
const Figures = ({ of: { title, figures, note }, children }: { of: Place; children?: React.ReactNode }) => (
  <section>
    <h2>{title}</h2>
    {figures.length > 0 && <dl className="sums">{figures.map(([n, what]) => <div key={what}><dt>{what.replace(/^% /, '')}</dt><dd>{num(n)}{what.startsWith('%') && '%'}</dd></div>)}</dl>}
    {children}
    {note && <p className="small">{note}</p>}
  </section>
);

export default async function Page({ params }: PageProps<'/apotelesmata/[key]'>) {
  await connection();
  const { key } = await params, r = (await maybeDb()) && (await behind(key));
  if (!r) notFound();
  const { radio, guests, posters, days } = r, [air, rider, stops] = places(r), cols = (['heard', 'met', 'opened'] as const).filter((k) => (k === 'heard' ? radio.spots.length : k === 'met' ? guests.list.length : r.link || days.some((d) => d.opened) || radio.spots.some((s) => s.link)));
  return (
    <main className="results">
      <h1>{r.name}</h1>
      <p>Η διαφήμισή σας στο παιχνίδι Ταρίφας.</p>
      <Status of={r} />
      {radio.spots.length > 0 && <Figures of={air}>
        {radio.spots.length > 1 && <table className="narrow">
          <thead><tr><td>Κάθε σποτ χωριστά</td><td>Παίκτες που το άκουσαν</td><td>Φορές που ακούστηκε</td><td>Φορές που άνοιξε ο σύνδεσμος</td></tr></thead>
          <tbody>{radio.spots.map((s, i) => <tr key={i}><th scope="row">{s.name}</th><td>{num(s.people)}</td><td>{num(s.heard)}</td><td>{s.link || s.opened ? num(s.opened) : '–'}</td></tr>)}</tbody>
        </table>}
      </Figures>}
      {guests.list.length > 0 && <Figures of={guests.list.length > 1 ? { ...rider, title: 'Ειδικοί επιβάτες' } : rider}>
        {guests.list.length > 1 ? <table className="narrow">
          <thead><tr><td>Κάθε επιβάτης χωριστά</td><td>Παίκτες που τον πήραν</td><td>Τον πήγαν ως τον προορισμό</td><td>Φορές που άνοιξε ο σύνδεσμος</td></tr></thead>
          <tbody>{guests.list.map((g) => <tr key={g.name}><th scope="row">{g.name}</th><td>{num(g.people)}</td><td>{num(g.done)}</td><td>{r.link || g.opened ? num(g.opened) : '–'}</td></tr>)}</tbody>
        </table> : <p>Στο παιχνίδι λέγεται {guests.list[0].name}.</p>}
      </Figures>}
      {posters.pictures.length > 0 && <Figures of={stops}>
        <div className="posters">{posters.pictures.map((a) => <img key={a.hash} src={`/posters/${a.hash}`} width={512} height={789} alt={a.name} />)}</div>
      </Figures>}
      {days.length > 0 && cols.length > 0 && <>
        <h2>Κάθε ημέρα</h2>
        <table className="narrow days">
          <thead><tr><td>Πόσες φορές</td>{cols.map((k) => <td key={k}>{DAILY[k]}</td>)}</tr></thead>
          <tbody>{days.map((d) => <tr key={d.day}><th scope="row">{weekday(d.day)}</th>{cols.map((k) => <td key={k}>{num(d[k])}</td>)}</tr>)}</tbody>
        </table>
      </>}
      <p className="small">Τελευταία ενημέρωση {new Date(r.at).toLocaleTimeString('el', { ...athens, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}. Η σελίδα ανανεώνεται μόνη της. Τη βλέπει όποιος έχει τον σύνδεσμό της.</p>
      <Fresh />
    </main>
  );
}
