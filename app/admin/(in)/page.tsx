import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { full } from '@/lib/box';
import { type Id, built, everywhere } from '@/lib/city';
import { type Left, left } from '@/lib/credits';
import { history } from '@/lib/crowd';
import { type Doors, silent } from '@/lib/doors';
import { machines } from '@/lib/front';
import type { Prices } from '@/lib/passes';
import { sells, testing } from '@/lib/pay';
import { onSale } from '@/lib/prices';
import { settled } from '@/lib/settings';
import { type Heed, type Item, QUEUE, heed, latest } from '@/lib/sofar';
import { kind } from '@/lib/sold';
import { towns } from '@/lib/towns';
import { CITIES } from '@/src/cities/all.js';
import { AT, MEANS, WHERE } from '@/lib/spent';
import { SIGNS } from '@/src/cities/signs.js';
import { dots } from '@/src/ui/cabs.js';
import { Change, Key, Sofar } from './charts';
import { CROWD, Crowd, NAMES } from './crowd';
import { Fresh } from './fresh';
import { Head } from './head';
import { asOf, earned, soon } from './kept';
import { Who } from './player';
import { CLOCK, MODE, at, cents, euro, least, n1 } from './say';
import { KIND, PASSES, ago, long } from './words';

const DAY = 86_400_000, clock = (t: number) => at(t, CLOCK), date = (t: number, how: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) => at(t, how);
const STATE: Record<Doors, [look: string, says: string]> = { off: ['pill off', 'Κλειστή'], pass: ['pill pass', 'Μόνο με πάσο'], all: ['pill', 'Ανοιχτή σε όλους'] };
/** What the last hours brought, by the kind that somebody asks for. */
const CHIPS: [key: string, name: string, of: Item['what'][]][] = [['', 'Όλα', []], ['buy', 'Αγορές', ['buy']], ['air', 'Ασύρματος', ['strike']], ['towns', 'Πόλεις', ['queue']], ['tales', 'Ιστορίες', ['tale']], ['new', 'Εκδόσεις και νέα', ['version', 'news']]];
const SHOWN = 9;

/** The voices of the passengers: how long the credits last, in a word and a line. */
function voice(c: Left, now: number): { is: string; more: string; look?: 'amber' | 'bad' } {
  if (c.at === undefined) return { is: '–', more: c.trouble ? 'οι μονάδες δεν διαβάζονται' : 'δεν έχουν μετρηθεί ακόμα' };
  if (c.left === 0) return { is: 'Τελείωσαν', more: `καινούργιες μονάδες στις ${date(c.until!, { day: 'numeric', month: 'long' })}`, look: 'amber' };
  if (c.gone && c.gone < c.until!) return { is: c.gone - now < DAY ? long((c.gone - now) / 1000) : `${n1(Math.round((c.gone - now) / DAY))} μέρες`, more: 'ως εκεί φτάνουν οι μονάδες', look: 'amber' };
  return { is: c.left === null ? 'Όσες θέλει' : `${n1(Math.round(c.left / 1000))} χιλ.`, more: `μονάδες, καινούργιες στις ${date(c.until!, { day: 'numeric', month: 'long' })}` };
}

/** One thing that wants to be looked at: what it is, and where one sees more of it. */
function Heeded({ h, now }: { h: Heed; now: number }) {
  const line = (dot: string, to: string, name: string, head: ReactNode, rest?: ReactNode) => <li><i className={dot || undefined} /><p><b>{head}</b>{rest && <> {rest}</>}</p><Link className="onward" href={to}>{name} →</Link></li>;
  if (h.what === 'spent') return line('bad', WHERE[h.of], h.of === 'claude' ? 'Χωρίς έλεγχο' : 'Ασύρματος', `Τελείωσαν τα χρήματα στην ${AT[h.of]}, από τις ${clock(h.since)}.`, `${MEANS[h.of]} Τελευταία άρνηση στις ${clock(h.last)}.`);
  if (h.what === 'late') return line('bad', '/admin/system', 'Σύστημα', `Οι φωνές των πελατών αργούν, από τις ${clock(h.since)}.`, `${h.heard ? `Το τελευταίο τέταρτο το ${Math.round((h.behind || 0) * 100)}% από ${n1(h.heard)} απαντήσεις άργησε πάνω από 2 δευτερόλεπτα, και το ${Math.round((h.torn || 0) * 100)}% κόπηκε στη μέση. ` : ''}${h.early ? 'Σε εμάς έρχονται στην ώρα τους, άρα φταίει μάλλον ο δρόμος ως τους παίκτες.' : 'Αργούν ήδη από την ElevenLabs.'}`);
  if (h.what === 'voice') {
    const c = h.credits, fresh = c.until ? `Οι καινούργιες μονάδες έρχονται στις ${date(c.until, { day: 'numeric', month: 'long' })}.` : '';
    return line('', '/admin/system', 'Σύστημα',
      c.left === 0 ? 'Οι μονάδες του προγράμματος για τη φωνή των πελατών τελείωσαν.' : c.gone && c.until && c.gone < c.until ? `Οι μονάδες του προγράμματος για τη φωνή των πελατών τελειώνουν περίπου ${date(c.gone, { weekday: 'long', day: 'numeric', month: 'long' })}.` : c.trouble ? 'Οι μονάδες της φωνής δεν διαβάζονται εδώ και πάνω από μία μέρα.' : `Από τις μονάδες της φωνής μένει το ${full(c.left || 0, c.of || 0)}%.`,
      <>{fresh} Χωρίς αυτές, η φωνή συνεχίζει με όσα χρήματα έχει ο λογαριασμός στην ElevenLabs. Αν δεν έχει, κανένας πελάτης δεν απαντάει και κανένα πάσο δεν πουλιέται.</>);
  }
  if (h.what === 'payments') return line('bad', '/admin/money/prices', 'Τιμές', 'Οι πληρωμές είναι κλειστές.', 'Λείπουν τα κλειδιά του Stripe, οπότε κανένα πάσο δεν πουλιέται.');
  if (h.what === 'city') return line('bad', `/admin/city/${h.city}`, SIGNS[h.city].is, `Ο διακομιστής της πόλης ${SIGNS[h.city].is} δεν απάντησε μέσα σε 3 δευτερόλεπτα.`, 'Ίσως απλώς αργεί, και τότε όσοι οδηγούν εκεί δεν καταλαβαίνουν τίποτα. Αν το γράφει και σε ένα λεπτό, μάλλον έχει πέσει.');
  if (h.what === 'machine') {
    const says = [h.memory && `η μνήμη είναι ${h.memory}% γεμάτη`, h.swap && `το ${h.swap}% του swap είναι σε χρήση`, h.disk && `ο δίσκος είναι ${h.disk}% γεμάτος`, h.cpu && `οι επεξεργαστές δούλευαν στο ${h.cpu}% το τελευταίο τέταρτο`, h.web && `το πιο απασχολημένο αντίγραφο της ιστοσελίδας δούλευε το ${h.web}% του χρόνου`, h.connections && `το ${h.connections}% των συνδέσεων της βάσης είναι πιασμένο`, h.busy && `ο διακομιστής της πόλης δούλευε το ${h.busy}% του χρόνου`, h.stood && `τα άλλα αυτοκίνητα στάθηκαν για ${n1(h.stood / 1000)} δευτ.`, h.copy && (h.copy < 0 ? 'δεν υπάρχει αντίγραφο της βάσης' : `το τελευταίο αντίγραφο της βάσης είναι ${n1(h.copy)} ωρών`)].filter(Boolean) as string[];
    return line('', '/admin/system', 'Σύστημα', h.where === 'front' ? 'Το κεντρικό μηχάνημα θέλει μια ματιά:' : `${SIGNS[h.where].is}: ο διακομιστής θέλει μια ματιά:`, `${says.join(', ')}.`);
  }
  if (h.what === 'jam') {
    const [j, ...more] = h.jams, taxis = [...new Set(h.jams.flatMap((o) => o.taxis))];
    return line('', `/admin/city/${h.city}`, SIGNS[h.city].is, `${SIGNS[h.city].is}: ${j.street || 'ένας δρόμος'}, αυτοκίνητα ακίνητα εδώ και ${long((now - (j.stood ?? j.since)) / 1000)}.`, `Στέκονται ${n1(j.cars)}${more.length ? `, και άλλα σε ${more.length === 1 ? 'ένα σημείο' : `${more.length} σημεία`}: ${more.map((o) => o.street).filter(Boolean).join(', ')}` : ''}.${taxis.length ? ` Κολλημένα ταξί: ${taxis.join(', ')}.` : ''}`);
  }
  if (h.what === 'trams') return line('', `/admin/city/${h.city}`, SIGNS[h.city].is, `${SIGNS[h.city].is}: ${h.n === 1 ? 'ένα τραμ στέκεται' : `${n1(h.n)} τραμ στέκονται, το πρώτο`} εδώ και ${long((now - h.since) / 1000)}.`, `Κάτι είναι μπροστά ${h.n === 1 ? 'του' : 'τους'}.${h.street ? ` ${h.n === 1 ? 'Είναι' : 'Το πρώτο είναι'} εδώ: ${h.street}.` : ''}`);
  return line('info', '/admin/wireless/strikes', 'Ασύρματος', `${n1(h.strikes)} προειδοποιήσεις στον ασύρματο μέσα σε ${long(Math.max(60, (h.to - h.from) / 1000))},`, `σε ${h.drivers === 1 ? 'έναν οδηγό' : `${n1(h.drivers)} οδηγούς`}, ως τις ${clock(h.to)}.`);
}

/** One line of what happened last. */
function Happened({ i, now }: { i: Item; now: Prices }) {
  const town = (id: string) => SIGNS[id as Id]?.is || id, row = (look: string, head: ReactNode, small?: ReactNode) => <li className={look}><time>{clock(i.at)}</time><i /><p>{head}{small && <small>{small}</small>}</p></li>;
  if (i.what === 'buy') { const k = kind(i, now); return row('buy', <><b>Αγορά {cents(i.cents / 100)}</b>, {k ? PASSES[k] : `${n1(i.hours / 24)} μέρες${i.fine ? ', Excellence' : ''}`}</>, i.player && <><Who id={i.player}>Ο παίκτης</Who> {i.played ? `είχε οδηγήσει ${long(i.played)}` : 'δεν είχε οδηγήσει ακόμα'}</>); }
  if (i.what === 'strike') return row('strike', <><b>Προειδοποίηση</b> στο <Who id={i.player}>ταξί {i.licence}</Who>{i.kind in KIND && `, ${KIND[i.kind as keyof typeof KIND].toLocaleLowerCase('el')}`}</>, <>{town(i.city)}{!i.counts && ' · δεν μετράει'}</>);
  if (i.what === 'tale') return row('tale', <><b>Ιστορία με ×3</b>: <Link href={`/admin/stories?player=${i.player}`}>«{i.title}»</Link></>, town(i.city));
  if (i.what === 'queue') return row('queue', <><b>{town(i.city)}:</b> η ουρά πέρασε τους {QUEUE}</>);
  if (i.what === 'version') return row('version', <><b>Νέα έκδοση</b>, {town(i.city)}</>, i.drove ? `${n1(i.back)} από ${n1(i.drove)} οδηγούς πίσω στη γραμμή μέσα σε 3 δευτερόλεπτα` : 'Δεν οδηγούσε κανείς');
  return row('news', <><b>Νέα του παιχνιδιού</b>: <Link href="/admin/updates">{i.title}</Link></>);
}

/** Today and this moment, of the whole game: how things are, what wants to be looked at, the day beside yesterday, what happened last, and the cities side by side. */
export default async function Page({ searchParams }: PageProps<'/admin'>) {
  await requireReader();
  const ids = built(), { feed: asked } = await searchParams, chip = CHIPS.find(([key]) => key === asked) || CHIPS[0], run = await everywhere(), all = await towns(run);
  const [today, cash, feed, things, { b, front, cities: crew }, credits, { now: prices }, sets, ...crowds] = await Promise.all([soon(), earned(14), latest(run, ids, 24), heed(all), machines(), left(), onSale(), Promise.all(ids.map((id) => settled(id))), ...ids.map((id) => history(1, id))]);
  const hot = crew.filter((c) => !c.one && c.last.cpu !== null).sort((a, b) => b.last.cpu! - a.last.cpu!)[0]; // the city whose machine has the most to do
  const { radio } = sets[0], held = sets.flatMap((s, i) => (radio && s.speak !== 'open' ? [`${SIGNS[ids[i]].is}: ${MODE[s.speak].toLowerCase()}`] : [])); // where not everybody may speak on the wireless
  const now = Date.now(), counted = asOf(today), { now: is, then: was, minute: then } = today, [before, day] = cash.list.slice(-2), drive = (t: (typeof all.list)[number]) => (t.now ? t.now.free + t.now.paid : 0), sum = (of: (t: (typeof all.list)[number]) => number) => all.list.reduce((n, t) => n + of(t), 0);
  const limit = (t: (typeof all.list)[number]) => (t.now && t.doors === 'all' ? t.now.licences : 0); // how many may drive there in all, 0 where only a pass counts
  const driving = sum(drive), waiting = sum((t) => t.now?.waiting || 0), queued = all.list.filter((t) => t.now && t.now.waiting > 0).sort((a, b) => b.now!.waiting - a.now!.waiting), v = voice(credits, now), sold = feed.find((i) => i.what === 'buy'), ill = things.some((h) => h.what === 'machine' || h.what === 'city');
  const mute = silent(all.list), some = (n: number) => least(n, mute.length, all.list.length); // while a city is silent the sums are without it, and say so, and nothing is held against yesterday
  const slow = all.list.filter((t) => t.noted), late = slow.length > 0 && <small>{slow.length > 2 ? `${slow.length} πόλεις` : slow.map((t) => t.is).join(' και ')} όπως στις {clock(Math.min(...slow.map((t) => t.noted!)))}</small>; // those count with what they noted last
  const lacks = mute.length > 0 && <small>{mute.length === all.list.length ? 'καμία πόλη δεν απάντησε' : mute.length > 2 ? `χωρίς ${mute.length} από τις ${all.list.length} πόλεις, που δεν απάντησαν` : `χωρίς ${mute.map((t) => t.is).join(' και ')}, που δεν ${mute.length === 1 ? 'απάντησε' : 'απάντησαν'}`}</small>;
  const shown = feed.filter((i) => !chip[2].length || chip[2].includes(i.what)).slice(0, SHOWN);
  const Tile = ({ name, now, was, how = n1, to, then = 'χθες' }: { name: string; now: number; was: number; how?: (v: number) => string; to: string; then?: string }) => <Link className="tile" href={to}><span>{name}</span><b className={now < 0 ? 'bad' : undefined}>{how(now)}</b><small><Change now={now} was={was} />{then} {how(was)}</small></Link>;
  return (
    <>
      <Fresh every={30} from={now} />
      <Head title="Τώρα" when={<span className="when">{date(now)}, {clock(now)}</span>}>{ids.length > 1 && <span className="sign all">Όλες οι πόλεις</span>}</Head>
      <div className="board">
        <section className="state">
          <div><span><i className={lacks || late ? 'dot warn' : driving ? 'dot' : 'dot off'} />Οδηγούν</span><b>{some(driving)} {then && !lacks && <Change now={driving} was={then.driving} />}</b>{lacks}{late}{then && <small>χθες τέτοια ώρα {n1(then.driving)}</small>}</div>
          <Link href="/admin/system"><span><i className={ill ? 'dot warn' : 'dot'} />Διακομιστής</span><b>{front.cpu === null ? '–' : `${Math.round(front.cpu * 100)}%`}</b><small>επεξεργαστές · μνήμη {full(b.memory, b.memoryOf)}%</small>{hot && <small>{SIGNS[hot.town as Id].is} {Math.round(hot.last.cpu! * 100)}%</small>}</Link>
          <Link href="/admin/system" className={v.look === 'amber' ? 'amber' : undefined}><span><i className={v.look ? (v.look === 'bad' ? 'dot bad' : 'dot warn') : 'dot'} />Φωνή των πελατών</span><b>{v.is}</b><small>{v.more}</small></Link>
          <Link href="/admin/money"><span><i className={sells() ? 'dot' : 'dot bad'} />Πληρωμές</span><b>{sells() ? (testing() ? 'Δοκιμαστικές' : 'Ανοιχτές') : 'Κλειστές'}</b><small>{sold ? `αγορά πριν από ${ago(now - sold.at)}` : 'καμία αγορά το τελευταίο 24ωρο'}</small></Link>
          <Link href="/admin/wireless"><span><i className={!radio ? 'dot off' : held.length ? 'dot warn' : 'dot'} />Ασύρματος</span><b>{!radio ? 'Κλειστός' : held.length ? 'Με περιορισμό' : 'Ανοιχτός'}</b><small>{held.length ? held.join(' · ') : is.spoke ? `${n1(is.spoke)} μίλησαν σήμερα` : 'κανείς δεν μίλησε σήμερα'}</small></Link>
          <div className="queues"><div><span>Στην ουρά</span><b>{waiting || lacks ? some(waiting) : 'Κανείς'}</b>{lacks}{late}{then && <small>χθες τέτοια ώρα {n1(then.waiting)}</small>}</div>{queued.length > 0 && <ul>{queued.map((t) => <li key={t.id}><Link href={`/admin/city/${t.id}`} style={{ '--part': `${(t.now!.waiting / queued[0].now!.waiting) * 100}%` } as CSSProperties}><span>{t.is}</span> <b>{n1(t.now!.waiting)}</b></Link></li>)}</ul>}</div>
        </section>
        {things.length ? <section className="heed" aria-label="Τι θέλει προσοχή"><ul>{things.map((h, i) => <Heeded key={i} h={h} now={now} />)}</ul></section> : <section className="heed calm">Τίποτα δεν θέλει προσοχή αυτή τη στιγμή.</section>}
        <div className="c8 stack">
          <section>
            <header><h2>Σήμερα ως τώρα</h2><span className="soft">ως τις {clock(counted)}, δίπλα στο χθες ως την ίδια ώρα</span></header>
            <p className="lead"><b className="big">{n1(is.players)} {is.players === 1 ? 'παίκτης' : 'παίκτες'}</b><Change now={is.players} was={was.players} /><span className="soft small">χθες ως τις {clock(counted)} ήταν {n1(was.players)}</span></p>
            <Key of={[['Σήμερα', 'var(--data)', 'line'], ['Χθες', 'var(--pale)', 'line']]} />
            <Sofar at={today.at} came={today.came} now={is.players} then={was.players} hour={clock(counted)} />
          </section>
          <div className="tiles t3">
            <Tile name="Ώρες παιχνιδιού" now={Math.round(is.hours)} was={Math.round(was.hours)} to="/admin/players" />
            <Tile name="Ολοκληρωμένες κούρσες" now={is.rides} was={was.rides} to="/admin/players/road" />
            <Tile name="Έσοδα" now={is.paid} was={was.paid} how={cents} to="/admin/money" />
            <Link className="tile" href="/admin/money"><span>Κέρδος, περίπου</span><b className={day.profit < 0 ? 'bad' : undefined}>{cents(day.profit)}</b><small>χθες όλη τη μέρα {cents(before.profit)}</small></Link>
            <Link className="tile" href="/admin/players"><span>Καινούργιοι παίκτες</span><b>{n1(is.fresh)}</b><small>{is.players ? `${Math.round((is.fresh / is.players) * 100)}% των σημερινών` : '\u00a0'}</small></Link>
            <Tile name="Μίλησαν στον ασύρματο" now={is.spoke} was={was.spoke} to="/admin/wireless" />
          </div>
        </div>
        <section className="c4 after">
          <header><h2>Τι έγινε τελευταία</h2></header>
          <nav className="chips" aria-label="Τι από αυτά">{CHIPS.map(([key, name]) => <Link key={key} href={key ? `/admin?feed=${key}` : '/admin'} scroll={false} aria-current={key === chip[0] ? 'true' : undefined}>{name}</Link>)}</nav>
          {shown.length ? <ul className="feed">{shown.map((i, k) => <Happened key={k} i={i} now={prices} />)}</ul> : <p className="soft">Τίποτα τέτοιο το τελευταίο 24ωρο.</p>}
        </section>
        <section>
          <header><h2>Πόλεις</h2><span className="soft">τώρα και σήμερα</span><div className="right"><Key of={NAMES.map((name, i) => [name, CROWD[i]])} /></div></header>
          <div className="towns">
            <div className="names"><span /><span /><span>Οδηγούν</span><span>Με πάσο</span><span>Στην ουρά</span><span>Παίκτες σήμερα</span><span>Κούρσες σήμερα</span><span>Το τελευταίο 24ωρο</span></div>
            {all.list.map((t, k) => {
              const cabs = run.find((r) => r.city === t.id)?.now.drivers.filter((d) => d.at) || [], small = CITIES[t.id].small, list = crowds[k].list, [pill, says] = t.noted ? ['pill warn', `Αργεί, όπως στις ${clock(t.noted)}`] : t.now ? STATE[t.doors] : ['pill bad', 'Δεν απαντάει'];
              return (
                <Link key={t.id} href={`/admin/city/${t.id}`}>
                  <div className="mini" style={{ '--small': `url(${small.picture})` } as CSSProperties}>{[false, true].map((ride) => dots(cabs.filter((d) => d.ride === ride).map((d) => d.at!), small, 0).map((d, i) => <i key={`${ride} ${i}`} className={ride ? 'ride' : undefined} style={{ left: `${d.x}%`, top: `${d.y}%` }} />))}</div>
                  <div className="who"><span className="sign">{t.is}</span><span className={pill}><i className={t.noted ? 'dot warn' : t.now ? (t.doors === 'all' ? 'dot' : `dot ${t.doors}`) : 'dot bad'} />{says}</span></div>
                  <b data-l="Οδηγούν">{t.now ? n1(drive(t)) : '–'}{limit(t) > 0 && <small> από {n1(limit(t))}</small>}</b><b data-l="Με πάσο">{t.now ? n1(t.now.paid) : '–'}</b><b data-l="Στην ουρά">{t.now ? n1(t.now.waiting) : '–'}</b><b data-l="Παίκτες σήμερα">{n1(t.players)}</b><b data-l="Κούρσες σήμερα">{n1(t.rides)}</b>
                  <Crowd small={`Πόσοι οδηγούσαν και περίμεναν το τελευταίο 24ωρο: ${t.is}`} list={list} when={(m) => clock(m.from)} ends={[0, 48, 95].map((i) => clock(list[i].from))} />
                </Link>
              );
            })}
            {all.list.length > 1 && (
              <div className="sum">
                <span /><div className="who"><b>Όλες μαζί</b>{all.both > 0 && <small>{all.both === 1 ? 'ένας έπαιξε' : `${n1(all.both)} έπαιξαν`} σήμερα σε πάνω από μία</small>}{lacks}{late}</div>
                <b data-l="Οδηγούν">{some(driving)}{all.list.every(limit) && <small> από {n1(sum(limit))}</small>}</b><b data-l="Με πάσο">{some(sum((t) => t.now?.paid || 0))}</b><b data-l="Στην ουρά">{some(waiting)}</b><b data-l="Παίκτες σήμερα">{n1(all.players)}</b><b data-l="Κούρσες σήμερα">{n1(sum((t) => t.rides))}</b><span />
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
