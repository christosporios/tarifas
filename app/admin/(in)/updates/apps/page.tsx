import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { type Spread, reached } from '@/lib/apps';
import { type App, now, said } from '@/lib/releases';
import { APPS, NAMES } from '@/src/apps.js';
import { Columns } from '../../charts';
import { Head } from '../../head';
import { Only } from '../../only';
import { CLOCK, at, dayName, n1 } from '../../say';
import { Name } from './form';

export const metadata: Metadata = { title: 'Εκδόσεις εφαρμογών' };
const when = (t: number) => at(t, { day: 'numeric', month: 'long', ...CLOCK });

const percent = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : '–');

/** Who has the newest one by now. */
function Far({ f }: { f: Spread }) {
  if (!f.week) return <p className="soft">Κανείς δεν την έχει οδηγήσει τις τελευταίες 7 μέρες.</p>;
  return (
    <>
      <table style={{ margin: '16px 0 20px' }}>
        <thead><tr><th>Έκδοση</th><th className="n">Παίκτες, 24 ώρες</th><th className="n">7 μέρες</th></tr></thead>
        <tbody>
          {f.on.map((v) => <tr key={v.version}><td><Link href={`/admin/players/apps?${new URLSearchParams({ app: f.app, version: v.version })}`}>{v.version}</Link>{v.version === f.version && <span className="soft"> η νεότερη</span>}</td><td className="n">{n1(v.day)}</td><td className="n">{n1(v.week)}</td></tr>)}
          <tr><td>Στη νεότερη</td><td className="n"><b>{percent(f.newDay, f.day)}</b></td><td className="n"><b>{percent(f.newWeek, f.week)}</b></td></tr>
        </tbody>
      </table>
      {f.days.length > 1 && <Columns data={f.days.map((d) => ({ at: dayName(d.day), n: d.players ? (d.new / d.players) * 100 : 0, more: `${n1(d.new)} από ${n1(d.players)}` }))} unit={(n) => `${Math.round(n)}%`} ends={[dayName(f.days[0].day), dayName(f.days.at(-1)!.day)]} lines={4} limit={100} tall={110} />}
      <p className="under">{f.days.length > 1 && 'Πόσοι στους 100 έπαιξαν με τη νεότερη, από τη μέρα που γράφτηκε. '}{f.saw ? `Είδαν ότι βγήκε ${n1(f.saw)}, πάτησαν να την κατεβάσουν ${n1(f.pressed)}.` : 'Κανείς δεν έχει δει ακόμα ότι βγήκε.'}</p>
    </>
  );
}

/** The newest version of each of our own apps, which an admin names here, and all that was named before. */
export default async function Page() {
  await requireReader();
  const all = await said(), out = now(all), far = await reached(out);
  return (
    <>
      <Head title="Περιεχόμενο" />
      <p className="soft" style={{ maxWidth: '86ch' }}>Μια εφαρμογή δεν ανανεώνεται μόνη της όπως η σελίδα. Μόλις γράψετε εδώ νεότερη έκδοση, όποιος έχει παλιότερη το διαβάζει μέσα στην ώρα, στην αρχική ή μετά από κούρσα, το πολύ μία φορά τη μέρα. Από εδώ παίρνει τα αρχεία και η σελίδα <a href="/app" target="_blank">/app</a>. Στους παίκτες δεν μετράει όποιος έχει κλείσει τα στοιχεία στο «Τι κρατάμε».</p>
      <div className="board">{(APPS as App[]).map((app) => { const is = out.find((r) => r.app === app); return (
        <section key={app} className="c6">
          <header><h2>{NAMES[app]}</h2><span className="soft">{is ? `${is.version}, από ${when(is.since)}` : 'δεν έχει βγει'}</span></header>
          {is && <p><a href={is.url} rel="noreferrer">{is.url}</a>{is.news && <><br /><span style={{ whiteSpace: 'pre-line' }}>{is.news}</span></>}{is.lowest && <><br /><b>Δεν παίζουν όσες είναι πριν από την {is.lowest}.</b></>}{is.unchecked && <><br />Δεν την έχει ελέγξει η Apple. Το /app εξηγεί πώς ανοίγει.</>}</p>}
          {is && <Far f={far.find((f) => f.app === app)!} />}
          <Only><details open={!is && app === APPS[0]}><summary>{is ? 'Αλλάξτε τη' : 'Βγάλτε την πρώτη'}</summary><Name key={is?.id || 0} app={app} is={is && { version: is.version, url: is.url, news: is.news, lowest: is.lowest, unchecked: is.unchecked }} /></details></Only>
        </section>
      ); })}</div>
      {all.length > 0 && <section>
        <header><h2>Τι έχει γραφτεί</h2></header>
        <div className="wide"><table>
          <thead><tr><th>Πότε</th><th>Εφαρμογή</th><th>Έκδοση</th><th>Η παλιότερη που παίζει</th><th>Τι νέο έχει</th></tr></thead>
          <tbody>{all.slice(0, 50).map((r) => <tr key={r.id}><td>{when(r.at)}</td><td>{NAMES[r.app]}</td><td><b>{r.version}</b></td><td>{r.lowest || 'όλες'}</td><td>{r.news || '–'}<br /><span className="soft small">{r.url}</span></td></tr>)}</tbody>
        </table></div>
      </section>}
    </>
  );
}
