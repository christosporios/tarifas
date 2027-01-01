import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireReader } from '@/lib/admin';
import { RINGS } from '@/lib/afar';
import { crews } from '@/lib/box';
import { type Id, brief, built, state } from '@/lib/city';
import { KINDS, holders } from '@/lib/codes';
import { type Range, history } from '@/lib/crowd';
import { type Doors, doors } from '@/lib/doors';
import { transcript } from '@/lib/moderate';
import { ranks } from '@/lib/ranks';
import { MOST, WAITING, settled, waits } from '@/lib/settings';
import { done, guesses } from '@/lib/stats';
import { day } from '@/lib/towns';
import { FIRST, SIGNS, isCity, twins } from '@/src/cities/signs.js';
import { Key } from '../../charts';
import { CROWD, Crowd, NAMES, fullest } from '../../crowd';
import { spread } from '../../kept';
import { CLOCK, DAY, at, n1, pick } from '../../say';
import { long } from '../../words';
import { Line } from '../../wireless/lines';
import { Only } from '../../only';
import { Fresh, Licences, Opening, Queues } from '../forms';
import { type Cabbie, City } from '../map';
import { Piatses } from '../ranks';

export async function generateMetadata({ params }: PageProps<'/admin/city/[id]'>): Promise<Metadata> {
  const { id } = await params;
  return { title: isCity(id) ? SIGNS[id as Id].is : 'Πόλη' };
}
const STATE: Record<Doors, [look: string, says: string]> = { off: ['pill off', 'Κλειστή'], pass: ['pill pass', 'Μόνο με πάσο'], all: ['pill', 'Ανοιχτή σε όλους'] };
const WEEK = 7; // days of the taxi ranks
const BACK: [Range, string][] = [[1, '24 ώρες'], [7, '7 μέρες'], [30, '30 μέρες']], LINES = 4;
const km = (v: number) => `${n1(v)} χλμ.`, SPANS = [`ως ${RINGS[0]} χλμ.`, ...RINGS.slice(1).map((r, i) => `${RINGS[i]}–${r} χλμ.`), `πάνω από ${RINGS.at(-1)}`];

/** One city: who gets in and how many are there, the map with everybody who drives, how full it was, its day so far, where they drive, what they say and how its server is doing. The same page for each of them. */
export default async function Page({ params, searchParams }: PageProps<'/admin/city/[id]'>) {
  await requireReader();
  const said = (await params).id, id = said as Id;
  if (!isCity(said) || !built().includes(id)) notFound();
  const back = pick((await searchParams).back, [1, 7, 30], 1) as Range, name = SIGNS[id].is;
  const [{ licences, radio, open, members, queues }, city, today, crowd, away, log, box, eta, stand, next] = await Promise.all([settled(id), state(id), day(id), history(back, id), spread(back, id), transcript({ city: id }), crews([id]).then(([c]) => (c.last.city === null ? null : c)), guesses(id), ranks(id, WEEK), brief(id).then((b) => b?.next)]);
  const ids = city?.drivers.map((d) => d.id) || [], [has, rode] = await Promise.all([holders(ids), done(ids)]), cabs = (city?.drivers || []).map((d): Cabbie => {
    const h = has.get(d.id), now = h?.now;
    return { ...d, rides: rode.get(d.id) || { all: 0, today: 0 }, bought: h?.bought || 0, pass: now ? { paid: now.kind === 'paid', kind: KINDS[now.kind], name: now.name, fine: now.fine, until: now.until } : null };
  });
  const is = doors(id, { open, members }), usual = cabs.filter((d) => !d.paid).length, extra = cabs.length - usual, spare = licences - cabs.length - (city?.offered || 0), [pill, says] = city ? STATE[is] : ['pill bad', 'Ο διακομιστής της δεν απαντάει'];
  const when = (m: { from: number; to: number }) => `${back > 1 ? at(m.from, DAY) + ', ' : ''}${at(m.from, CLOCK)}–${at(m.to, CLOCK)}`, ticks = [0, 1, 2, 3, 4].map((i) => at(crowd.list[Math.round((i * (crowd.list.length - 1)) / 4)].from, back > 1 ? DAY : CLOCK));
  const most = fullest(crowd.list), rings = away.all.rings, top = Math.max(...rings, 0.01), to = (b: Range) => (b === 1 ? `/admin/city/${id}` : `/admin/city/${id}?back=${b}`);
  const rows = (list: [string, React.ReactNode, boolean?][]) => <dl className="rows">{list.filter(([, , show = true]) => show).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
  return (
    <>
      <div className="head">
        <h1 className="sign">{name}</h1><span className={pill}><i className={city ? (is === 'all' ? 'dot' : `dot ${is}`) : 'dot bad'} />{says}</span>
        <Only><div className="right"><a className="plain" href={id === FIRST ? '/' : `/admin/in/${id}?drive`} target="_blank" title="Ανοίγει το παιχνίδι σε άλλη καρτέλα. Χρειάζεστε ελεύθερη άδεια ή κωδικό.">Οδηγήστε εκεί</a></div></Only>
      </div>
      <div className="board">
        <section className="cap">
          <div><span>Οδηγούν</span><b>{city ? n1(cabs.length) : '–'}{city && !members && <small> από {n1(licences)}</small>}</b><div className="split" aria-hidden="true"><i style={{ flex: usual }} /><i style={{ flex: extra }} /><i style={{ flex: members ? 0 : Math.max(0, spare) }} /></div><small>{!city ? 'δεν ξέρουμε, όσο ο διακομιστής δεν απαντάει' : [`${n1(usual)} δωρεάν`, `${n1(extra)} με πάσο`, !members && (spare > 0 ? `${n1(spare)} ${spare === 1 ? 'ελεύθερη' : 'ελεύθερες'}` : 'όλες πιασμένες')].filter(Boolean).join(' · ')}</small></div>
          <div><span>Άδειες συνολικά</span><Licences city={id} now={licences} most={MOST} says={members ? 'δεν μετράει τώρα που μπαίνουν μόνο με πάσο' : 'μαζί με όσους έχουν πάσο, που μπαίνουν πάντα'} /></div>
          <div><span>Στην ουρά</span><b>{city ? n1(city.waiting) : '–'}</b><small>{next && !members && (next.eta ? (next.eta[1] ? `όποιος έρθει τώρα περιμένει ${n1(next.eta[0])}–${n1(next.eta[1])} λεπτά · ` : 'όποιος έρθει τώρα μπαίνει αμέσως · ') : 'δεν ξέρουμε ακόμα πόσο θα περιμένει όποιος έρθει τώρα · ')}{city && city.offered > 0 && `${city.offered === 1 ? '1 παίρνει' : `${n1(city.offered)} παίρνουν`} άδεια τώρα · `}{today.wait !== null ? `σήμερα περίμεναν γύρω στα ${long(today.wait * 60)}` : members ? 'όποιος έχει πάσο μπαίνει αμέσως' : city?.waiting ? 'κανείς δεν έχει μπει από εκεί σήμερα' : 'κανείς δεν περίμενε σήμερα'}</small>{twins(id).length > 1 && <Queues city={id} now={waits({ queues }, id)} most={WAITING} />}</div>
          {id === FIRST
            ? <div><span>Σήμερα</span><b>{n1(today.players)} <small>{today.players === 1 ? 'παίκτης' : 'παίκτες'}</small></b><small>{n1(today.rides)} κούρσες · {n1(Math.round(today.hours))} ώρες παιχνιδιού</small></div>
            : <div><span>Ποιος μπαίνει</span><Opening id={id} name={name} doors={is} members={members} /></div>}
        </section>
        <City city={id} drivers={cabs} radio={!!radio} />
        <section className="c8">
          <header><h2>{back === 1 ? 'Το τελευταίο 24ωρο' : `Οι τελευταίες ${back} μέρες`}</h2><span className="soft">στο πιο γεμάτο λεπτό κάθε {back === 1 ? 'τετάρτου' : back === 7 ? 'δίωρου' : 'εξάωρου'}</span><nav className="pick right" aria-label="Διάστημα">{BACK.map(([b, says]) => <Link key={b} href={to(b)} scroll={false} aria-current={b === back ? 'true' : undefined}>{says}</Link>)}</nav></header>
          <p className="lead">{most ? <>Οι πιο πολλοί μαζί, στον δρόμο και στην ουρά, ήταν <b>{n1(most.all)}, {when(most)}</b>.</> : 'Κανείς σε αυτό το διάστημα.'}</p>
          <Key of={[...NAMES.map((n, i): [string, string] => [n, CROWD[i]]), ...(members ? [] : [['Άδειες συνολικά, τώρα', '', 'dash'] as [string, string, 'dash']])]} />
          <Crowd list={crowd.list} when={when} ends={ticks} licences={members ? undefined : licences} />
          {(crowd.since === null || crowd.since > crowd.list[0].from) && <p className="under">Η πόλη μετράει την ουρά κάθε λεπτό {crowd.since === null ? 'μόλις πάρει αυτή την έκδοση' : `από ${at(crowd.since, { ...DAY, ...CLOCK })}`}. Για πριν φαίνονται μόνο όσοι τελικά μπήκαν, όχι όσοι βαρέθηκαν και έφυγαν.</p>}
        </section>
        <section className="c4">
          <header><h2>Σήμερα {id === FIRST ? 'στην πόλη' : `· ${name}`}</h2></header>
          {rows([
            ['Παίκτες', n1(today.players)], ['Πρώτη φορά στο παιχνίδι', n1(today.fresh)], ['Οδήγησαν και σε άλλη πόλη', n1(today.also), built().length > 1],
            ['Ολοκληρωμένες κούρσες', n1(today.rides)], ['Ώρες παιχνιδιού', n1(Math.round(today.hours))], ['Μεσαία βάρδια', long(today.shift * 60), today.players > 0],
            ['Μπήκαν από την ουρά', n1(today.waited), today.waited > 0], ['Μεσαία αναμονή', long((today.wait || 0) * 60), today.waited > 0], ['Η πιο μεγάλη αναμονή', long((today.longest || 0) * 60), today.waited > 0],
            ['Ο χρόνος που είδαν βγήκε σωστός', `${n1(today.right)} στις ${n1(today.waited)}`, today.waited > 0],
          ])}
          {eta.n > 0 && <p className="under">Τις τελευταίες 30 μέρες ο χρόνος που είδαν στην ουρά βγήκε σωστός {n1(eta.right)} {eta.right === 1 ? 'φορά' : 'φορές'} στις {n1(eta.n)}.</p>}
        </section>
        <Piatses city={id} stand={stand} now={city && (city.ranks || [])} />
        <section className="c4 half">
          <header><h2>Πού οδηγούν</h2><span className="soft">από {id === FIRST ? 'το Σύνταγμα' : 'το κέντρο'}, {back === 1 ? 'το τελευταίο 24ωρο' : `σε ${back} μέρες`}</span></header>
          {rings.length ? <ul className="rings">{SPANS.map((k, i) => <li key={k}><span>{k}</span><i style={{ width: `${((rings[i] || 0) / top) * 100}%` }} /><span>{Math.round((rings[i] || 0) * 100)}%</span></li>)}</ul> : <p className="soft">Κανείς δεν οδήγησε σε αυτό το διάστημα.</p>}
          <p className="under">Μέρος του χρόνου οδήγησης.{away.all.km !== null && ` Οι μισές κούρσες είναι κάτω από ${km(away.all.km)}, από ${n1(away.all.rides)} που πληρώθηκαν.`}</p>
        </section>
        <section className="c4 half">
          <header><h2>Ο ασύρματός της</h2><Link className="onward right" href={`/admin/wireless/said${built().length > 1 ? `?city=${id}` : ''}`}>Όλα όσα ειπώθηκαν →</Link></header>
          {log.talks.length ? <ul className="log">{log.talks.slice(0, LINES).map((l) => <Line key={l.id} t={l} brief />)}</ul> : <p className="soft">{radio ? 'Κανείς δεν μίλησε τις τελευταίες 48 ώρες, ή ο έλεγχος με AI είναι κλειστός και δεν γράφεται τίποτα.' : 'Ο ασύρματος είναι κλειστός.'}</p>}
        </section>
        <section className="c4">
          <header><h2>Ο διακομιστής της</h2><Link className="onward right" href="/admin/system">Σύστημα →</Link></header>
          {box && city ? rows([
            ['Μνήμη', `${n1(Math.round(box.last.city!))} MB`], ['Δουλεύει', box.last.busy === null ? '–' : `${Math.round(box.last.busy * 100)}% του χρόνου`],
            ['Κεντρικό νήμα', `${Math.round((box.last.main ?? 0) * 100)}%, ως ${Math.round((box.last.worst ?? 0) * 100)}%`, box.last.main !== null],
            ['Ένα βήμα της κίνησης', `${n1(Math.round(box.last.step ?? 0))} ms`, box.last.step !== null],
            ['Επεξεργαστές του μηχανήματος', `${Math.round((box.last.cpu ?? 0) * 100)}%`, box.last.cpu !== null],
            ['Άλλα αυτοκίνητα στους δρόμους', city.traffic ? n1(city.traffic.cars) : '–'], ['Το πιο μεγάλο κόλλημα, τελευταίο τέταρτο', box.last.late === null ? '–' : `${n1(box.last.late / 1000)} δευτ.`],
          ]) : <p className="soft">{city ? 'Δεν έχει σημειώσει τίποτα το τελευταίο τέταρτο.' : 'Δεν απαντάει.'}</p>}
        </section>
      </div>
      <Fresh />
    </>
  );
}
