import { CITIES } from '@/src/cities/all.js';
import { SIGNS } from '@/src/cities/signs.js';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { shown } from '@/lib/cities';
import { built, headcount } from '@/lib/city';
import { history } from '@/lib/crowd';
import type { Talk } from '@/lib/events';
import { live } from '@/lib/live';
import { settled } from '@/lib/settings';
import { type Given, KINDS, given } from '@/lib/strikes';
import { Cash } from './cash';
import { Columns } from './charts';
import { earned, played, spoke } from './kept';
import { LiveMap } from './live';
import { CLOCK, DAY, at, dayName, euro, n1, pick } from './say';

const DAYS = [14, 30, 90];
/** The date of a moment, as in the lists by day. */
const day = (t: number) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Europe/Athens' });

/** One number of today, and the same of yesterday. */
const Tile = ({ name, now, was, how = n1, to }: { name: string; now: number; was: number | null; how?: (v: number) => string; to: string }) => (
  <Link className="tile" href={to}><span>{name}</span><b className={now < 0 ? 'bad' : undefined}>{how(now)}</b><small>{was === null ? '\u00a0' : `χθες ${how(was)}`}</small></Link>
);

const FOR: Record<(typeof KINDS)[number], [string, string]> = { attack: ['επίθεση', 'επιθέσεις'], hate: ['μίσος', 'μίσος'], filth: ['χυδαιότητα', 'χυδαιότητες'], contact: ['στοιχεία', 'στοιχεία'] };
const STRIKES: [string, string] = ['προειδοποίηση', 'προειδοποιήσεις'], drivers = (n: number) => `${n1(n)} ${n === 1 ? 'οδηγός' : 'οδηγοί'}`;
/** What there is to say about the strikes of a day: who got them, and for what. */
const what = (d: Given['days'][number]) => [d.drivers && drivers(d.drivers), ...KINDS.map((k) => d.of[k] && `${n1(d.of[k])} ${FOR[k][d.of[k] === 1 ? 0 : 1]}`), d.void && `${n1(d.void)} δεν ${d.void === 1 ? 'μετράει' : 'μετράνε'}`].filter(Boolean).join(', ') || undefined;

/** Whether the drivers talk to each other: how many do, whether they come back to it, and whether somebody answers. And below, on the same days and hours, how often somebody had to be cut off. */
function Air({ t, g, days, on }: { t: Talk; g: Given; days: number; on: boolean }) {
  const first = t.since && day(t.since), counted = (d: string) => !!first && d >= first;
  const times = (n: number) => (n ? (n === 1 ? 'μίλησαν 1 φορά' : `μίλησαν ${n1(n)} φορές`) : undefined), ends = [dayName(t.days[0].day), dayName(t.days.at(-1)!.day)];
  const hour = (h: number) => `${at(h, CLOCK)}–${at(h + 3600e3, CLOCK)}`, hours = [0, 6, 12, 18, 23].map((i) => at(t.hours[i].at, CLOCK));
  return (
    <section>
      <div className="head"><h2>Ασύρματος</h2>{!on && <p className="live none">Τώρα είναι κλειστός. <Link href="/admin/city">Ανοίξτε τον</Link></p>}</div>
      <dl className="heads">
        <div><dt>μίλησαν σε {days} μέρες</dt><dd>{n1(t.people)}</dd></div>
        <div><dt>ξαναμίλησαν άλλη μέρα</dt><dd>{n1(t.again)}</dd></div>
        <div><dt>άκουσαν άλλους οδηγούς</dt><dd>{n1(t.heard)}</dd></div>
        <div><dt>λεπτά με διάλογο σήμερα*</dt><dd>{n1(t.days.at(-1)!.minutes)}</dd></div>
      </dl>
      <div className="two">
        <Columns title="Οδηγοί που μίλησαν, ανά ημέρα" data={t.days.map((d) => ({ at: dayName(d.day), n: counted(d.day) ? d.people : null, more: d.times ? `${times(d.times)}, ${n1(d.minutes)} λεπτά με διάλογο` : undefined }))} unit={['οδηγός', 'οδηγοί']} ends={ends} last />
        <Columns title="Τις τελευταίες 24 ώρες, ανά ώρα" data={t.hours.map((h) => ({ at: hour(h.at), n: t.since && h.at + 3600e3 > t.since ? h.people : null, more: times(h.times) }))} unit={['οδηγός', 'οδηγοί']} ends={hours} />
        <Columns title="Προειδοποιήσεις, ανά ημέρα" data={g.days.map((d) => ({ at: dayName(d.day), n: g.since && d.day >= g.since ? d.n : null, more: what(d) }))} unit={STRIKES} ends={ends} last />
        <Columns title="Προειδοποιήσεις, τις τελευταίες 24 ώρες" data={g.hours.map((h) => ({ at: hour(h.at), n: g.since && day(h.at) >= g.since ? h.n : null, more: h.n ? drivers(h.drivers) : undefined }))} unit={STRIKES} ends={hours} />
      </div>
      <p className="soft small">* Πεντάλεπτα όπου μίλησαν δύο ή περισσότεροι.{first && first > t.days[0].day && ` Μετράμε από ${at(t.since!, { ...DAY, ...CLOCK })}.`}</p>
    </section>
  );
}

export default async function Page({ searchParams }: PageProps<'/admin'>) {
  await requireAdmin();
  const days = pick((await searchParams).days, DAYS, 14), id = await shown();
  const [list, cash, t, g, playing, city, crowd, { radio }] = await Promise.all([played(days), earned(days), spoke(days), given(days), live(id), headcount(id), history(1, id), settled()]);
  const heard = (d: { day: string }) => !!t.since && d.day >= day(t.since);
  const [before, now] = list.slice(-2), [paidBefore, paid] = cash.list.slice(-2), [saidBefore, said] = t.days.slice(-2), most = crowd.list.reduce((a, b) => (b.online > a.online ? b : a)), ends = [dayName(list[0].day), dayName(now.day)];
  return (
    <>
      <div className="head">
        <h1>Σύνοψη</h1>
        <nav className="pick" aria-label="Διάστημα">{DAYS.map((d) => <Link key={d} href={`/admin?days=${d}`} aria-current={d === days ? 'true' : undefined}>{d} μέρες</Link>)}</nav>
      </div>
      <div className="now">
        <LiveMap key={id} there={built().length > 1 ? ` στην ${SIGNS[id].is}` : ''} small={CITIES[id].small} first={{ ...playing, city }} />
        <div className="tiles">
          <Tile name="Παίκτες σήμερα" now={now.players} was={before.players} to="/admin/players" />
          <Tile name="Ώρες παιχνιδιού" now={now.minutes / 60} was={before.minutes / 60} to="/admin/players" />
          <Tile name="Ολοκληρωμένες κούρσες" now={now.rides} was={before.rides} to="/admin/players" />
          <Tile name="Μίλησαν στον ασύρματο" now={said.people} was={heard(saidBefore) ? saidBefore.people : null} to="/admin/city" />
          <Tile name="Έσοδα σήμερα" now={paid.paid} was={paidBefore.paid} how={euro} to="/admin/money" />
          <Tile name="Κέρδος σήμερα, περίπου" now={paid.profit} was={paidBefore.profit} how={euro} to="/admin/money" />
        </div>
      </div>
      <section>
        <div className="head"><h2>Χρήματα</h2><Link href={`/admin/money?days=${days === 14 ? 30 : days}`}>Αναλυτικά, ανά ημέρα</Link></div>
        <Cash {...cash} />
      </section>
      <Air t={t} g={g} days={days} on={!!radio} />
      <section>
        <div className="head"><h2>Παίκτες</h2><Link href="/admin/players">Όλα τα στατιστικά</Link></div>
        <div className="two">
          <Columns title="Παίκτες την ημέρα" data={list.map((d) => ({ at: dayName(d.day), n: d.players, more: d.minutes ? `${n1(d.minutes / 60)} ώρες παιχνιδιού, ${n1(d.rides)} ${d.rides === 1 ? 'ολοκληρωμένη κούρσα' : 'ολοκληρωμένες κούρσες'}` : undefined }))} unit={['παίκτης', 'παίκτες']} ends={ends} last />
          <Columns title="Πόσοι οδηγούσαν μαζί, τις τελευταίες 24 ώρες" sub={most.online ? `Οι πιο πολλοί: ${most.online}, ${at(most.from, CLOCK)}–${at(most.to, CLOCK)}` : undefined} data={crowd.list.map((m) => ({ at: `${at(m.from, CLOCK)}–${at(m.to, CLOCK)}`, n: m.online }))} unit={['οδηγός', 'οδηγοί']} ends={[0, 1, 2, 3, 4].map((i) => at(crowd.list[Math.round((i * (crowd.list.length - 1)) / 4)].from, CLOCK))} />
        </div>
      </section>
    </>
  );
}
