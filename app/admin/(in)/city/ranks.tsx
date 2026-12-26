// The taxi ranks on the page of a city: how today went there, beside the days before, and the busiest of them with who waits there now.
import type { AtRank, Id } from '@/lib/city';
import { type RankDay, type Ranks, named } from '@/lib/ranks';
import { CLOCK, DAY, at, n1 } from '../say';

const TOP = 8, MOST = 6; // ranks, and marks beside one of them
/** The place alone, without the street: «Θεόδωρου Δηληγιάννη, στον Σταθμό Λαρίσης» is «Σταθμός Λαρίσης». A lone «στο μετρό» says too little for that. */
export function short(name: string) {
  const [, to, place] = /, στ(\S*) (.+)$/.exec(name) || [];
  if (!place || /^[α-ωά-ώ]+$/.test(place)) return name;
  const said = to === 'ον' ? place.replace(/[οόα](?= |$)/g, '$&ς') : place;
  return said[0].toUpperCase() + said.slice(1);
}
const secs = (v: number | null) => (v === null ? '–' : `${n1(Math.round(v))}″`), part = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : '–');
const people = (n: number) => (n === 1 ? '1 πελάτης' : `${n1(n)} πελάτες`), all = (d: RankDay) => Math.max(d.all, d.got);
/** What a day comes to: as its number, how high its column stands, and what is said under it. from: on the day of the first rank the hour it began; the rides are of the whole day, so there is no share of them yet. */
type Say<T> = (d: RankDay, from: string | null) => T;
const FIGURES: [name: string, is: Say<string>, high: Say<number>, more: Say<string>, share?: boolean][] = [
  ['Πελάτες από πιάτσα', (d, from) => (from ? n1(d.got) : part(d.got, all(d))), (d, from) => (from ? 0 : d.got / (all(d) || 1)), (d, from) => (from ? `από τις ${from}` : `${n1(d.got)} στους ${n1(all(d))}`), true],
  ['Μεσαία αναμονή', (d) => secs(d.wait), (d) => d.wait || 0, (d) => `σε ${n1(d.got)} ${d.got === 1 ? 'κούρσα' : 'κούρσες'}`],
  ['Περίμενε ήδη πελάτης', (d) => part(d.found, d.came), (d) => d.found / (d.came || 1), (d) => `${n1(d.found)} στις ${n1(d.came)} φορές`, true],
  ['Έφυγαν χωρίς πελάτη', (d) => part(d.left, d.came), (d) => d.left / (d.came || 1), (d) => `${n1(d.left)} στις ${n1(d.came)} φορές`, true],
];

/** now: null while the server of the city does not answer. */
export function Piatses({ city, stand, now }: { city: Id; stand: Ranks; now: AtRank[] | null }) {
  const today = stand.days.at(-1), top = stand.places.slice(0, TOP), most = top[0]?.got || 1, brief = top.map((q) => short(q.name));
  const from = (d: RankDay) => (stand.since !== null && d.day === new Date(stand.since).toLocaleDateString('sv', { timeZone: 'Europe/Athens' }) ? at(stand.since, CLOCK) : null), date = (d: RankDay) => at(Date.parse(`${d.day}T12:00Z`), DAY);
  const cabs = (now || []).reduce((n, q) => n + q.cabs.length, 0), folk = (now || []).reduce((n, q) => n + q.folk, 0);
  const here = (name: string) => { const mine = (now || []).filter((q) => named(city, q.key) === name); return [...mine.flatMap((q) => q.cabs.map(() => 'cab')), ...mine.flatMap((q) => Array<string>(q.folk).fill('folk'))]; };
  return (
    <section className="piatses">
      <header>
        <h2>Πιάτσες</h2><span className="soft">σήμερα</span>
        <span className="right" title="Όπου δεν υπάρχει οδηγός κοντά, δεν περιμένει κανείς.">{now ? <>Περιμένουν τώρα <i className="cab" /><b>{n1(cabs)}</b> ταξί <i className="folk" /><b>{n1(folk)}</b> {folk === 1 ? 'πελάτης' : 'πελάτες'}</> : <span className="soft">Ο διακομιστής της δεν απαντάει</span>}</span>
      </header>
      {stand.since === null || !today ? <p className="soft">Κανείς δεν έχει σταματήσει ακόμα σε πιάτσα εδώ.</p> : <div>
        <ul className="four">
          {FIGURES.map(([name, is, high, more, share]) => {
            const peak = Math.max(...stand.days.map((d) => high(d, from(d))), 1e-9), tall = high(today, from(today));
            return (
              <li key={name}>
                <span>{name}</span><b>{is(today, from(today))}</b>
                {stand.days.length > 1
                  ? <div className="days" role="img" aria-label={stand.days.map((d) => `${date(d)}: ${is(d, from(d))}`).join(', ')}>{stand.days.map((d) => <i key={d.day} title={`${date(d)}: ${is(d, from(d))}, ${more(d, from(d))}`}><u style={{ height: `${(high(d, from(d)) / peak) * 100}%` }} /></i>)}</div>
                  : share && tall > 0 && <div className="gauge" aria-hidden="true"><i style={{ width: `${tall * 100}%` }} /></div>}
                <small>{more(today, from(today))}</small>
              </li>
            );
          })}
        </ul>
        <table>
          <thead><tr><th>Οι πιο πολυσύχναστες</th><th>{stand.days.length > 1 ? `Πελάτες σε ${stand.days.length} μέρες` : 'Πελάτες'}</th><th /><th className="n">Αναμονή</th><th>Τώρα</th></tr></thead>
          <tbody>{top.map((q, i) => {
            const marks = here(q.name), count = (what: string) => marks.filter((m) => m === what).length;
            return (
              <tr key={i}>
                <td title={q.name}>{brief.indexOf(brief[i]) === brief.lastIndexOf(brief[i]) ? brief[i] : q.name}</td>
                <td><i style={{ width: `${(q.got / most) * 100}%` }} /></td><td className="n"><b>{n1(q.got)}</b></td><td className="n soft">{secs(q.wait)}</td>
                <td title={marks.length ? `${n1(count('cab'))} ταξί, ${people(count('folk'))}` : undefined}>{marks.slice(0, MOST).map((m, k) => <i key={k} className={m} />)}{marks.length > MOST && <small>+{marks.length - MOST}</small>}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>}
    </section>
  );
}
