import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { requireReader } from '@/lib/admin';
import { type Crash, FEW, type Version } from '@/lib/apps';
import { NAMES } from '@/src/apps.js';
import { Back, Head } from '../../head';
import { chosen, natives } from '../../kept';
import { CLOCK, SPANS, at, long, n1, pick } from '../../say';
import { tabs } from '../tabs';

export const metadata: Metadata = { title: 'Εφαρμογές' };
const NAME: Record<string, string> = NAMES;
const KIND: Record<string, string> = { signal: 'Σήμα του συστήματος', exception: 'Εξαίρεση', panic: 'Panic', memory: 'Την έκλεισε το σύστημα για τη μνήμη', hang: 'Κόλλησε', gpu: 'Χάθηκε η κάρτα γραφικών', js: 'Σφάλμα στην JavaScript', other: 'Άλλο' };
const ROUTE: Record<string, string> = { speaker: 'Ηχείο', builtin: 'Ακουστικό της συσκευής', wired: 'Με καλώδιο', bluetooth: 'Bluetooth', other: 'Άλλο' };
const LEAST = 1; // hour: with less than that, crashes in 100 hours say nothing
const part = (v: number | null) => (v === null ? '–' : v > 0 && v < 0.005 ? '<1%' : `${Math.round(v * 100)}%`), whole = (v: number | null, unit = '') => (v === null ? '–' : `${n1(Math.round(v))}${unit}`), some = (v: number | null) => (v === null ? '–' : n1(v));
const often = (v: Version) => (v.hours >= LEAST ? (v.crashes / v.hours) * 100 : null);

/** What two versions are compared by. up: more is better. least: a smaller difference is none. */
const BY: { name: string; of: (v: Version) => number | null; say: (v: number | null) => string; up?: true; least: number }[] = [
  { name: 'Καρέ το δευτερόλεπτο', of: (v) => v.fps, say: whole, up: true, least: 1 },
  { name: 'Αργό άκρο, ms', of: (v) => v.end, say: some, least: 1 },
  { name: `Χρόνος κάτω από ${FEW} καρέ`, of: (v) => v.slow, say: part, least: 0.01 },
  { name: 'Κάρτα γραφικών, ms', of: (v) => v.gpu, say: some, least: 0.5 },
  { name: 'Μνήμη, MB', of: (v) => v.memory, say: whole, least: 20 },
  { name: 'Χρόνος με ζεστή συσκευή', of: (v) => v.hot, say: part, least: 0.01 },
  { name: 'Τετράγωνα που άργησαν, την ώρα', of: (v) => v.late, say: some, least: 0.5 },
  { name: 'Τετράγωνα που δεν ήρθαν, την ώρα', of: (v) => v.missed, say: some, least: 0.1 },
  { name: 'Κενά στον ήχο, την ώρα', of: (v) => v.sound, say: some, least: 0.5 },
  { name: 'Ασύρματος ως τον πρώτο ήχο, ms', of: (v) => v.air, say: whole, least: 10 },
  { name: 'Απότομα κλεισίματα σε 100 ώρες', of: often, say: some, least: 0.5 },
];

function Beside({ old, now }: { old: Version; now: Version }) {
  const Of = ({ v }: { v: Version }) => <th className="n">{v.version}<br /><span className="soft small">{n1(v.players)} {v.players === 1 ? 'παίκτης' : 'παίκτες'}, {n1(v.hours)} ώρες</span></th>;
  return (
    <div className="wide"><table className="beside">
      <thead><tr><th /><Of v={old} /><Of v={now} /><th className="n">Διαφορά</th></tr></thead>
      <tbody>{BY.map(({ name, of, say, up, least }) => {
        const a = of(old), b = of(now), by = a === null || b === null ? null : b - a, same = by === null || Math.abs(by) < least, good = !same && by! > 0 === !!up;
        return <tr key={name}><td>{name}</td><td className="n">{say(a)}</td><td className="n">{say(b)}</td><td className={`n ${same ? 'soft' : good ? 'better' : 'worse'}`}>{by === null ? '–' : same ? 'ίδιο' : `${by > 0 ? '+' : '−'}${say(Math.abs(by))} ${good ? 'καλύτερα' : 'χειρότερα'}`}</td></tr>;
      })}</tbody>
    </table></div>
  );
}

const Fell = ({ c }: { c: Crash }) => (
  <tr>
    <td><b>{KIND[c.kind] || c.kind}</b>{c.name && <> <code>{c.name}</code></>}<br /><code>{c.place || 'δεν είπε πού'}</code>
      {(c.frames.length > 0 || c.models.length > 0) && <details><summary>Λεπτομέρειες</summary>{c.frames.length > 0 && <pre>{c.frames.join('\n')}</pre>}<p className="small">{c.builds.length > 0 && <>build {c.builds.join(', ')}. </>}{c.models.join(', ')}</p></details>}</td>
    <td>{NAME[c.app]}<br /><span className="soft small">{c.versions.join(', ')}</span></td><td className="n"><b>{n1(c.times)}</b></td><td className="n">{n1(c.players)}</td><td className="n">{c.ran === null ? '–' : c.ran < 60 ? `${Math.round(c.ran)}″` : long(c.ran)}</td><td className="n">{at(c.last, { day: 'numeric', month: 'short', ...CLOCK })}</td>
  </tr>
);

/** Our own apps by version: how they run, two versions beside each other, and where they crash. */
export default async function Page({ searchParams }: PageProps<'/admin/players/apps'>) {
  await requireReader();
  const q = await searchParams, days = pick(q.days, SPANS, 7), [all, more] = await Promise.all([chosen(days), tabs()]);
  const mine = all.find((c) => c.app === q.app) || (all.length === 1 ? all[0] : undefined), app = mine?.app, models = [...new Map((mine ? [mine] : all).flatMap((c) => c.models).map((m) => [m.model, m])).values()], model = models.find((m) => m.model === q.model)?.model;
  const every = await natives(days, app, undefined, model), known = mine?.versions || [], version = known.find((v) => v === q.version) || every.versions.find((v) => app && v.version === q.version)?.version;
  const now = version ? await natives(days, app, version, model) : every;
  const of = every.versions.filter((v) => v.halves), b = of.find((v) => v.version === (q.b ?? version)) || of[0], a = of.find((v) => v !== b && v.version === q.a) || of[of.indexOf(b) + 1] || of.find((v) => v !== b);
  const to = (change: Record<string, string | number | undefined>, hash = '') => `/admin/players/apps?${new URLSearchParams(Object.entries({ days, app, version, model, ...change }).flatMap(([k, v]) => (v === undefined ? [] : [[k, String(v)]])))}${hash}`;
  const Pick = ({ name, label, any, list, is }: { name: string; label: string; any?: string; list: [string, ReactNode][]; is?: string }) => <label>{label}<select name={name} defaultValue={is ?? ''}>{any && <option value="">{any}</option>}{list.map(([v, says]) => <option key={v} value={v}>{says}</option>)}</select></label>;
  return (
    <>
      <Head title="Παίκτες" more={more}>
        <span className="sign all">Όλες οι πόλεις</span>
        <Back days={days} to={(d) => to({ days: d })} />
      </Head>
      {all.length === 0 && !every.crashes.length ? <section><p className="soft">Καμία εφαρμογή δεν έχει στείλει κάτι αυτές τις μέρες.</p></section> : <>
        <form className="which" action="/admin/players/apps" key={to({})}>
          <nav className="pick" aria-label="Εφαρμογή">{[undefined, ...all.map((c) => c.app)].map((v) => <Link key={v || ''} href={to({ app: v, version: undefined, model: undefined })} aria-current={v === app || (!v && !app) ? 'true' : undefined}>{v ? NAME[v] : 'Όλες'}</Link>)}</nav>
          <input type="hidden" name="days" value={days} />{app && <input type="hidden" name="app" value={app} />}
          {app && <Pick name="version" label="Έκδοση" any="Όλες" is={version} list={known.map((v) => [v, v])} />}
          <Pick name="model" label="Συσκευή" any="Όλες" is={model} list={models.map((m) => [m.model, `${m.model} (${n1(m.visits)})`])} />
          <button>Δείξε</button>
        </form>
        <section>
          <header><h2>Εκδόσεις</h2><span className="soft">από κάθε μισό λεπτό οδήγησης, το μεσαίο. <Link href="/admin/updates/apps">Ποια είναι η νεότερη</Link></span></header>
          <div className="wide"><table className="apps">
            <thead><tr><th>Έκδοση</th><th className="n">Παίκτες</th><th className="n">Ώρες</th><th className="n">Καρέ το δευτ.</th><th className="n">Αργό άκρο</th><th className="n">Κάτω από {FEW}</th><th className="n">Μνήμη</th><th className="n">Ζεστή</th><th className="n">Ασύρματος</th><th className="n">Έκλεισαν απότομα</th></tr></thead>
            <tbody>{now.versions.map((v) => <tr key={`${v.app} ${v.version}`}>
              <td><Link href={to({ app: v.app, version: v.version })}>{NAME[v.app]} <b>{v.version}</b></Link>{v.builds.length > 0 && <><br /><span className="soft small">build {v.builds.slice(-3).join(', ')}</span></>}</td>
              <td className="n">{n1(v.players)}</td><td className="n">{n1(v.hours)}</td><td className="n">{whole(v.fps)}</td><td className="n">{v.end === null ? '–' : `${n1(v.end)} ms`}</td><td className="n">{part(v.slow)}</td><td className="n">{whole(v.memory, ' MB')}{v.most !== null && <><br /><span className="soft small">ως {whole(v.most)}</span></>}</td><td className="n">{part(v.hot)}</td><td className="n">{whole(v.air, ' ms')}{v.air90 !== null && <><br /><span className="soft small">ως {whole(v.air90)}</span></>}</td>
              <td className="n">{v.crashes ? <Link href={to({ app: v.app, version: v.version }, '#crashes')}>{n1(v.crashes)}</Link> : 0}{often(v) !== null && v.crashes > 0 && <><br /><span className="soft small">{some(often(v))} σε 100 ώρες</span></>}</td>
            </tr>)}</tbody>
          </table></div>
          <p className="under">Αργό άκρο: 95 στις 100 εικόνες ήρθαν πιο γρήγορα. Ζεστή: μέρος του χρόνου που το σύστημα έκοβε ταχύτητα από τη ζέστη. Ασύρματος: από το πάτημα ως τον πρώτο ήχο που έφυγε, και από κάτω οι 9 στους 10. Παύλα: η εφαρμογή δεν το λέει. Δεν μετράει όποιος έχει κλείσει τα στοιχεία στο «Τι κρατάμε».</p>
        </section>
        <div className="board">
          <section className="c8">
            <header><h2>Δύο εκδόσεις δίπλα δίπλα</h2>{app && a && b && <span className="soft">{NAME[app]}</span>}</header>
            {app && a && b ? <>
              <form className="which" action="/admin/players/apps" key={`${a.version} ${b.version}`}>
                <input type="hidden" name="days" value={days} /><input type="hidden" name="app" value={app} />{version && <input type="hidden" name="version" value={version} />}{model && <input type="hidden" name="model" value={model} />}
                <Pick name="a" label="Πριν" is={a.version} list={of.map((v) => [v.version, v.version])} /><Pick name="b" label="Μετά" is={b.version} list={of.map((v) => [v.version, v.version])} /><button>Σύγκρινε</button>
              </form>
              <Beside old={a} now={b} />
              <p className="under">Με λίγους παίκτες η διαφορά μπορεί να είναι οι συσκευές τους και όχι η έκδοση. Διαλέξτε την ίδια συσκευή για πιο δίκαιη σύγκριση.</p>
            </> : <p className="soft">{app ? 'Θέλει δύο εκδόσεις που τις έχει οδηγήσει κάποιος αυτές τις μέρες.' : 'Διαλέξτε πρώτα μία εφαρμογή.'}</p>}
          </section>
          <section className="c4">
            <header><h2>Ασύρματος</h2><span className="soft">ανάλογα με το πού ακούνε</span></header>
            {now.routes.length ? <div className="wide"><table>
              <thead><tr><th /><th className="n">Φορές</th><th className="n">ms</th><th className="n">9 στους 10</th><th className="n">Κενά</th></tr></thead>
              <tbody>{now.routes.map((r) => <tr key={r.route}><td>{ROUTE[r.route] || r.route}</td><td className="n">{n1(r.uses)}</td><td className="n">{whole(r.air)}</td><td className="n">{whole(r.air90)}</td><td className="n">{some(r.gaps)}</td></tr>)}</tbody>
            </table></div> : <p className="soft">Κανείς δεν μίλησε στον ασύρματο.</p>}
          </section>
        </div>
        <section id="crashes">
          <header><h2>Πού έκλεισαν απότομα</h2><span className="soft">{[app && NAME[app], version, model].filter(Boolean).join(' ') || 'όλες οι εφαρμογές'}</span></header>
          {now.crashes.length ? <div className="wide"><table className="crashes">
            <thead><tr><th>Τι και πού στον κώδικα</th><th>Έκδοση</th><th className="n">Φορές</th><th className="n">Παίκτες</th><th className="n">Είχε τρέξει</th><th className="n">Τελευταία</th></tr></thead>
            <tbody>{now.crashes.map((c) => <Fell key={`${c.app} ${c.kind} ${c.name} ${c.place}`} c={c} />)}</tbody>
          </table></div> : <p className="soft">Πουθενά.</p>}
          <p className="under">Το λέει η εφαρμογή όταν ξανανοίξει. Όποιος δεν την ξανάνοιξε λείπει.{now.places > now.crashes.length && ` Φαίνονται τα ${n1(now.crashes.length)} πιο συχνά σημεία από τα ${n1(now.places)}.`}</p>
        </section>
      </>}
    </>
  );
}
