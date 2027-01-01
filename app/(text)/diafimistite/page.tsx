import type { Metadata } from 'next';
import { connection } from 'next/server';
import { opened } from '@/lib/cities';
import { maybeDb } from '@/lib/db';
import { reach, type Reach } from '@/lib/reach';
import { current } from '@/lib/settings';
import { MAIL } from '@/lib/site';
import { shared } from '@/app/shared';
import { FIRST, where } from '@/src/cities/signs.js';
import { H, W, among } from '@/src/world/posters.js';
import { HOURS, PRICE, SECS, SHARE } from './offer';
import stop from './stop.avif';

const COST = `${PRICE}\u00a0€ + ΦΠΑ`;
export const metadata: Metadata = shared('Διαφήμιση στο Ταρίφας', `Διαφήμιση στο ραδιόφωνο και στις στάσεις του παιχνιδιού. ${COST} για ${HOURS} ώρες. Στατιστικά και οδηγίες.`, '/diafimistite');

/** What an email needs so that nobody has to ask for the rest. */
const LETTER = `mailto:${MAIL}?${Object.entries({
  subject: 'Διαφήμιση στο Ταρίφας',
  body: ['Επωνυμία:', 'ΑΦΜ:', 'ΔΟΥ:', 'Διεύθυνση:', '', 'Σύνδεσμος:', 'Ημερομηνία και ώρα έναρξης:', '', `Επισυνάπτω εικόνα (${W} × ${H}) και ηχητικό (MP3, έως ${SECS} δευτερόλεπτα).`].join('\r\n'),
}).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;

const AND = new Intl.ListFormat('el'); // «στην Αθήνα, στη Θεσσαλονίκη και στην Πάτρα»
const num = (n: number) => Math.round(n).toLocaleString('el'), athens = { timeZone: 'Europe/Athens' } as const;
const weekday = (d: string) => new Date(d + 'T12:00Z').toLocaleDateString('el', { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' });

/** How many play. Every number stands beside its bar, so nobody has to point at one. */
function Players({ r: { at, now, day, days } }: { r: Reach }) {
  const top = Math.max(...days.map((d) => d.players));
  return (
    <>
      <h2>Πόσοι παίζουν</h2>
      <p>Τις τελευταίες 24 ώρες:</p>
      <dl className="sums">
        <div><dt>παίκτες</dt><dd>{num(day.players)}</dd></div>
        <div><dt>ώρες παιχνιδιού</dt><dd>{num(day.hours)}</dd></div>
        {day.most > 0 && <div><dt>στην ώρα αιχμής</dt><dd>{num(day.most)}</dd></div>}
      </dl>
      {days.length > 1 && (
        <table className="bars">
          <caption>Παίκτες ανά ημέρα</caption>
          <tbody>{days.map((d, i) => <tr key={d.day}><th scope="row">{i === days.length - 1 ? 'Σήμερα' : weekday(d.day)}</th><td><i style={{ width: `${(d.players / top) * 100}%` }} /></td><td>{num(d.players)}</td></tr>)}</tbody>
        </table>
      )}
      <p className="small">Ενημερώθηκε στις {new Date(at).toLocaleTimeString('el', { ...athens, hour: '2-digit', minute: '2-digit', hour12: false })}.{now > 1 && ` Τώρα παίζουν ${num(now)}.`}</p>
    </>
  );
}
/** How the adverts on the radio do. */
const Radio = ({ r: { ads, curious } }: { r: Reach }) => (
  <>
    <h2>Αποτελέσματα διαφημίσεων στο ραδιόφωνο</h2>
    <p>Για κάθε διαφήμιση, το τελευταίο 24ωρο που έπαιξε.</p>
    <table>
      <thead><tr><td /><td>Ακροάσεις</td><td>Παίκτες</td><td>Κλικ</td></tr></thead>
      <tbody>{ads.map((a) => <tr key={a.n}><th scope="row">Διαφήμιση {a.n}</th><td>{num(a.heard)}</td><td>{num(a.people)}</td><td>{a.opened === null ? '–' : num(a.opened)}</td></tr>)}</tbody>
    </table>
    <p>Μετράμε μόνο ολόκληρες ακροάσεις.{!!curious && ` Το ${num(curious * 100)}% όσων άκουσαν μια διαφήμιση άνοιξε τον σύνδεσμο.`} Για τις στάσεις δεν έχουμε μετρήσεις.</p>
  </>
);

export default async function Page() {
  await connection(); // the numbers are those of this minute
  const cities = [FIRST, ...(await opened())], all = among(cities), { breaks } = await current(), r = (await maybeDb().catch(() => null)) && (await reach());
  return (
    <main>
      <h1>Διαφημιστείτε στο Ταρίφας</h1>
      <p>Το Ταρίφας είναι online παιχνίδι με ταξί {AND.format(cities.map(where))}. Η διαφήμισή σας παίζει στο ραδιόφωνο των ταξί και εμφανίζεται στις στάσεις των λεωφορείων.</p>
      <img src={stop.src} width={stop.width} height={stop.height} alt="Στάση λεωφορείου στο παιχνίδι, με πινακίδα για διαφήμιση" />
      <section className="deal">
        <h2>{COST} για {HOURS}{'\u00a0'}ώρες</h2>
        <ul>
          <li>Στο ραδιόφωνο κάθε {breaks} λεπτά, με το όνομα και τον σύνδεσμό σας στην οθόνη</li>
          <li>Στο {SHARE}% των στάσεων ({num((all * SHARE) / 100)} από τις {num(all)}{cities.length > 1 && ', σε όλες τις πόλεις'})</li>
        </ul>
        <p><a className="go" href={LETTER}>Στείλτε email</a></p>
      </section>
      {!!r?.day.players && <Players r={r} />}
      {!!r?.ads.length && <Radio r={r} />}
      <h2>Οδηγίες</h2>
      <ol>
        <li>Στείλτε στο <a href={LETTER}>{MAIL}</a>:
          <ul>
            <li>εικόνα {W} × {H} pixel, PNG ή JPEG</li>
            <li>ηχητικό έως {SECS} δευτερόλεπτα, MP3</li>
            <li>τον σύνδεσμό σας</li>
            <li>ημερομηνία και ώρα έναρξης</li>
            <li>στοιχεία τιμολόγησης: επωνυμία, ΑΦΜ, ΔΟΥ, διεύθυνση</li>
          </ul>
        </li>
        <li>Αν η διαφήμιση ταιριάζει στο παιχνίδι, σας στέλνουμε τιμολόγιο με οδηγίες πληρωμής.</li>
        <li>Η διαφήμιση ξεκινάει μετά την πληρωμή. Όταν τελειώσει, σας στέλνουμε τα αποτελέσματα.</li>
      </ol>
    </main>
  );
}
