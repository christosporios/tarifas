import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Listen } from '@/app/listen';
import { maybeDb } from '@/lib/db';
import { calendar, DAILY, phase, places, standing, told, type Place } from '@/lib/figures';
import { behind, type Results } from '@/lib/results';
import { Chart } from './chart';
import { Fresh } from './fresh';

// What an advertiser sees of their package, at the address that they were given. What may stand here is said in lib/results.ts.
export const metadata: Metadata = { title: 'Αποτελέσματα διαφήμισης στο Ταρίφας', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const num = (n: number) => n.toLocaleString('el'), athens = { timeZone: 'Europe/Athens' } as const;
const when = (t: number) => new Date(t).toLocaleString('el', { ...athens, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false });
const weekday = (d: string) => new Date(d + 'T12:00Z').toLocaleDateString('el', { weekday: 'long', day: 'numeric', month: 'numeric', timeZone: 'UTC' });

/** The first thing they want to know: does it play, since when and until when. */
function Status({ of: r }: { of: Results }) {
  const { is, left } = standing(r), now = phase(r), past = (t: number) => t <= r.at;
  return (
    <div className={`status ${now}`}>
      <p><b>{is}</b>{left && <span>{left}</span>}</p>
      {(r.starts || r.ends) && <dl>
        {r.starts && <div><dt>{now === 'off' ? 'Αρχή' : past(r.starts) ? 'Άρχισε' : 'Αρχίζει'}</dt><dd>{when(r.starts)}</dd></div>}
        {r.ends && <div><dt>{now === 'off' ? 'Τέλος' : past(r.ends) ? 'Τελείωσε' : 'Τελειώνει'}</dt><dd>{when(r.ends)}</dd></div>}
      </dl>}
      {now === 'runs' && r.starts && r.ends && <i style={{ '--done': `${((r.at - r.starts) / (r.ends - r.starts)) * 100}%` } as React.CSSProperties} />}
    </div>
  );
}
/** «Φούρνος: κουλούρια» on the page of «Φούρνος» is only «Κουλούρια». */
const short = (name: string, whose: string) => { const [, rest] = name.split(`${whose}: `); return rest && name.startsWith(whose) ? rest[0].toLocaleUpperCase('el') + rest.slice(1) : name; };
const clock = (secs: number) => `${Math.floor(Math.round(secs) / 60)}:${String(Math.round(secs) % 60).padStart(2, '0')}`;
const Hear = ({ of: { hash, gain, name, secs }, whose }: { of: Results['radio']['spots'][number]; whose: string }) => <Listen hash={hash} gain={gain} name={name} round={<>{short(name, whose)} <small>{clock(secs)}</small></>} />;
/** One place: its numbers in large, and each with what it says. */
const Figures = ({ of: { is, title, figures, note }, also, children }: { of: Place; also?: string; children?: React.ReactNode }) => (
  <section className={`at-${is}`}>
    <h2>{title}</h2>
    {figures.length > 0 && <dl className="sums">{figures.map(([n, what]) => <div key={what}><dt>{what.replace(/^% /, '')}</dt><dd>{num(n)}{what.startsWith('%') && '%'}</dd></div>)}</dl>}
    {children}
    {(note || also) && <p className="small">{[note, also].filter(Boolean).join(' ')}</p>}
  </section>
);

export default async function Page({ params }: PageProps<'/apotelesmata/[key]'>) {
  await connection();
  const { key } = await params, r = (await maybeDb()) && (await behind(key));
  if (!r) notFound();
  const { radio, guests, posters, breaks } = r, soon = phase(r) === 'wait', days = calendar(r), [air, rider, stops] = places(r), cols = (['heard', 'met', 'opened'] as const).filter((k) => soon || (k === 'heard' ? radio.spots.length : k === 'met' ? guests.list.length : r.link || days.some((d) => d.opened) || radio.spots.some((s) => s.link)));
  return (
    <main className="results">
      <header><h1>{r.name}</h1><p>Η διαφήμισή σας στο παιχνίδι Ταρίφας</p></header>
      <Status of={r} />
      {/* before it begins they see the whole page, with nothing counted yet */}
      <div className="pair">
        {(soon || radio.spots.length > 0) && <Figures of={air} also={radio.spots.length ? 'Όταν ακούτε ένα σποτ εδώ, δεν μετράει στα νούμερα.' : ''}>
          {!radio.spots.length && <p>Τα σποτ δεν έχουν ανέβει ακόμα.</p>}
          {radio.spots.length === 1 && <p><Hear of={radio.spots[0]} whose={r.name} /></p>}
          {radio.spots.length > 1 && <table className="narrow">
            <thead><tr><td>Κάθε σποτ χωριστά</td><td>Παίκτες που το άκουσαν</td><td>Φορές που ακούστηκε</td><td>Φορές που άνοιξε ο σύνδεσμος</td></tr></thead>
            <tbody>{radio.spots.map((s, i) => <tr key={i}><th scope="row"><Hear of={s} whose={r.name} /></th><td>{num(s.people)}</td><td>{num(s.heard)}</td><td>{s.link || s.opened ? num(s.opened) : '–'}</td></tr>)}</tbody>
          </table>}
          {soon && <p className="small">Μόλις αρχίσει η καμπάνια, εδώ θα βλέπετε και την ώρα του επόμενου διαλείμματος σε κάθε πόλη.</p>}
        </Figures>}
        {breaks && breaks.next.length > 0 && <section className="next">
          <h2>Επόμενο διάλειμμα</h2>
          <table className="narrow breaks">
            <thead><tr><td>Πόλη</td><td /><td>Ώρα</td></tr></thead>
            <tbody>{breaks.next.map((b) => { const [time, more] = told(b, r.at); return <tr key={b.city}><th scope="row">{b.city}</th><td className={b.is === 'at' ? undefined : 'long'}>{more}</td><td><b>{time}</b></td></tr>; })}</tbody>
          </table>
          <p className="small">Σε κάθε διάλειμμα παίζει ένα από τα σποτ σας. Ξεκινά μόνο αν κάποιος οδηγεί στην πόλη με το ραδιόφωνο ανοιχτό, αλλιώς περιμένει. Από το ένα ως το επόμενο περνούν τουλάχιστον {breaks.every} λεπτά.</p>
        </section>}
      </div>
      <div className="pair">
        {(soon || guests.list.length > 0) && <Figures of={guests.list.length > 1 ? { ...rider, title: 'Ειδικοί επιβάτες' } : rider}>
          {guests.list.length > 1 ? <table className="narrow">
            <thead><tr><td>Κάθε επιβάτης χωριστά</td><td>Παίκτες που τον πήραν</td><td>Τον πήγαν ως τον προορισμό</td><td>Φορές που άνοιξε ο σύνδεσμος</td></tr></thead>
            <tbody>{guests.list.map((g) => <tr key={g.name}><th scope="row">{g.name}</th><td>{num(g.people)}</td><td>{num(g.done)}</td><td>{r.link || g.opened ? num(g.opened) : '–'}</td></tr>)}</tbody>
          </table> : <p>{guests.list.length ? `Στο παιχνίδι λέγεται ${guests.list[0].name}.` : 'Δεν έχει μπει ακόμα στο παιχνίδι.'}</p>}
        </Figures>}
        {(soon || posters.pictures.length > 0) && <Figures of={stops}>
          {!posters.pictures.length && <p>Οι αφίσες δεν έχουν ανέβει ακόμα.</p>}
          <div className="posters">{posters.pictures.map((a) => <img key={a.hash} src={`/posters/${a.hash}`} width={512} height={789} alt={a.name} />)}</div>
        </Figures>}
      </div>
      {cols.length > 0 && <Chart of={r} cols={[...cols]} />}
      {days.length > 0 && cols.length > 0 && <section>
        <h2>Κάθε ημέρα</h2>
        <table className="narrow days">
          <thead><tr><td>Πόσες φορές</td>{cols.map((k) => <td key={k}>{DAILY[k]}</td>)}</tr></thead>
          <tbody>{days.map((d) => <tr key={d.day}><th scope="row">{weekday(d.day)}</th>{cols.map((k) => <td key={k}>{num(d[k])}</td>)}</tr>)}</tbody>
        </table>
      </section>}
      <p className="small last">Τελευταία ενημέρωση {new Date(r.at).toLocaleTimeString('el', { ...athens, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}. Η σελίδα ανανεώνεται μόνη της. Τη βλέπει όποιος έχει τον σύνδεσμό της.</p>
      <Fresh />
    </main>
  );
}
