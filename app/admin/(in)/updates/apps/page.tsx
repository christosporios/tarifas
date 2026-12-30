import type { Metadata } from 'next';
import { requireReader } from '@/lib/admin';
import { follows } from '@/lib/follows';
import { type App, now, said } from '@/lib/releases';
import { APPS, NAMES } from '@/src/apps.js';
import { Head } from '../../head';
import { Only } from '../../only';
import { CLOCK, at } from '../../say';
import { Name } from './form';

export const metadata: Metadata = { title: 'Εκδόσεις εφαρμογών' };
const when = (t: number) => at(t, { day: 'numeric', month: 'long', ...CLOCK });

/** The newest version of each of our own apps, which an admin names here, and all that was named before. */
export default async function Page() {
  await requireReader();
  const [all, game] = await Promise.all([said(), follows()]), out = now(all);
  return (
    <>
      <Head title="Σύστημα" />
      <p className="soft" style={{ maxWidth: '86ch' }}>Το πρόγραμμα μιας εφαρμογής δεν ανανεώνεται μόνο του όπως η σελίδα. Μόλις γράψετε εδώ νεότερη έκδοση, όποιος έχει παλιότερη το διαβάζει μέσα στην ώρα, στην αρχική ή μετά από κούρσα, το πολύ μία φορά τη μέρα. Από εδώ παίρνει τα αρχεία και η σελίδα <a href="/app" target="_blank">/app</a>.</p>
      <div className="board">{(APPS as App[]).map((app) => { const is = out.find((r) => r.app === app); return (
        <section key={app} className="c6">
          <header><h2>{NAMES[app]}</h2><span className="soft">{is ? `${is.version}, από ${when(is.since)}` : 'δεν έχει βγει'}</span></header>
          {is && <p><a href={is.url} rel="noreferrer">{is.url}</a>{is.news && <><br /><span style={{ whiteSpace: 'pre-line' }}>{is.news}</span></>}{is.lowest && <><br /><b>Δεν παίζουν όσες είναι πριν από την {is.lowest}.</b></>}{is.unchecked && <><br />Δεν την έχει ελέγξει η Apple. Το /app εξηγεί πώς ανοίγει.</>}</p>}
          {app === 'mac' && <p className="soft">{game ? `Το πρόγραμμα το κατεβάζει ο παίκτης. Το παιχνίδι μέσα του έρχεται μόνο του από το site: τώρα το ${game.web}, από ${when(game.at)}.` : 'Το παιχνίδι μέσα στην εφαρμογή δεν ανανεώνεται αυτή τη στιγμή: η τελευταία έκδοση του site βγήκε χωρίς τα αρχεία της. Οι παίκτες συνεχίζουν με ό,τι έχουν.'}</p>}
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
