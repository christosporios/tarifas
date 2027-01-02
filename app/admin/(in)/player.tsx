'use client';
// A player, the same wherever they stand in /admin: <Who> is their number plate or name, which opens <Card>, the panel at the side with all there is to know about them, and <Acts> is what an admin can do to them. A reader only sees what was done.
import Link from 'next/link';
import { unstable_isUnrecognizedActionError as gone, useRouter } from 'next/navigation';
import { Fragment, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import type { Claim, Claimed } from '@/lib/claims';
import { KINDS, SPANS } from '@/lib/kinds';
import type { Pass, Player } from '@/lib/player';
import { FIRST, SIGNS } from '@/src/cities/signs.js';
import { EVER, EXTREME, MINOR, TERMS, type Term, brief, shelter, sheltered, until } from '@/lib/terms';
import { NAME } from '@/src/game/fine.js';
import { GIVES, called } from '@/src/game/bought.js';
import { ban, bringBack, expel, givePass, claimProgress, giveThings, shutDoor, silence } from '../actions';
import { Columns, Gauge } from './charts';
import { useEdits } from './only';
import { CLOCK, at, cents, dayName, n1 } from './say';
import { around } from './wireless/to';
import { Way } from './wireless/way';

type Asked = { id?: string; licence?: number | null; city?: string; sought?: boolean }; // sought: somebody typed it, so there may never have been such a player
const OPEN = 'player', EVERY = 10_000; // milliseconds between two looks at somebody whose card is open
const when = (t: number) => at(t, { day: 'numeric', month: 'short', ...CLOCK }), ends = (t: number): string => (sheltered(t) ? `${ends(Math.floor(t))}, για προστασία` : t === MINOR ? 'για πάντα, επειδή είπε ότι είναι παιδί' : t === EXTREME ? 'για πάντα, για εξτρεμισμό' : t >= EVER ? 'για πάντα' : `ως ${when(t)}`), date = (t: number) => at(t, { day: 'numeric', month: 'short' });
/** Euros that came or went, with their sign. */
const signed = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toLocaleString('el', { style: 'currency', currency: 'EUR', signDisplay: 'exceptZero' });
/** So long, in the largest of minutes, hours and days that says it. */
const lasts = (ms: number) => { const m = Math.max(1, Math.round(ms / 60_000)), h = Math.round(m / 60), d = Math.round(h / 24); return m < 90 ? (m === 1 ? '1 λεπτό' : `${m} λεπτά`) : h < 36 ? `${h} ώρες` : `${d} μέρες`; };
const many = (n: number, one: string, more: string) => `${n1(n)} ${n === 1 ? one : more}`;
const SHOWN = 4, LONG = 7200; // passes that the card lists, and seconds in a day from which its chart counts in hours
const TASKS = ['quiet', 'banned', 'out'] as const;
type Task = (typeof TASKS)[number];
const ASK: Record<Task, string> = { quiet: 'Για πόσο να μη μιλάει στον ασύρματο;', banned: 'Για πόσο να μην μπαίνει στην πόλη;', out: 'Χάνει το ταξί τώρα. Μπορεί να ξαναμπεί από την ουρά.' };

/** The number of a taxi, or with words in it a name: whoever presses it sees the player. id: who. Without it, whoever drives that taxi now in that city: each has a taxi 7. Without a city either, in the first city that has such a taxi. */
export function Who({ id, licence, city, look = 'free', children }: Asked & { look?: string; children?: ReactNode }) {
  return (
    <button type="button" className={children ? 'whom' : `plate ${look}`} title="Δείτε τον παίκτη" aria-haspopup="dialog" onClick={(e) => (e.preventDefault(), dispatchEvent(new CustomEvent(OPEN, { detail: { id, licence, city, from: e.currentTarget } })))}>
      {children ?? (licence === 0 ? 'επιβάτης' : licence) ?? '–'}
    </button>
  );
}

/** The box that finds somebody: by the number of a taxi that is being driven now, or by the first eight letters of a player's code, as the card and the lists show it. city: in which city the taxi drives. Without it, the first city in which somebody drives that number. */
export function Find({ city }: { city?: string }) {
  return (
    <form className="find" role="search" onSubmit={(e) => {
      e.preventDefault();
      const box = e.currentTarget.elements.namedItem('who') as HTMLInputElement, said = box.value.trim().toLowerCase();
      if (said) dispatchEvent(new CustomEvent(OPEN, { detail: { ...(/^\d{1,4}$/.test(said) ? { licence: +said, city } : { id: said }), sought: true, from: box } }));
    }}>
      <input name="who" placeholder="Βρείτε παίκτη: αριθμός ταξί ή κωδικός" aria-label="Βρείτε παίκτη με τον αριθμό του ταξί ή τον κωδικό του" autoComplete="off" enterKeyHint="search" />
    </form>
  );
}

const failed = (e: unknown) => (gone(e) ? 'Δεν έγινε: βγήκε νέα έκδοση. Ανανεώστε τη σελίδα.' : 'Δεν έγινε. Δοκιμάστε ξανά.');
/** What can be done to a player, in a row or on a card. licence: the taxi that they drive now, if they do. quiet, banned: until when they may not speak or come in, or 0. cab: what is in it for good, for a card that can also give them the rest; null: we do not know. pass: whether they have one that is good, for a card that can also give them one. only: one thing alone, for a list of those to whom it has been done. done: is called afterwards; the page is asked for anew in any case. */
type Done = { id: string; licence?: number | null; quiet?: number; banned?: number; cab?: string[] | null; pass?: boolean; only?: 'quiet' | 'banned'; done?: () => void };
export const Acts = (p: Done) => <Buttons key={p.id} {...p} />;
function Buttons({ id, licence, cab, pass, only, done, ...said }: Done) {
  const edits = useEdits(), router = useRouter(), [asks, ask] = useState<Task | null>(null), [over, set] = useState<{ quiet?: number; banned?: number; out?: boolean }>({}), [kid, guard] = useState(false), [wrong, tell] = useState(''), [gives, pick] = useState<string[] | null>(null), [gave, thank] = useState(false), [spans, choose] = useState(false), [ok, say] = useState('');
  const server = `${said.quiet || 0} ${said.banned || 0} ${licence}`, [was, see] = useState(server);
  if (was !== server) see(server), set({}); // it knows by now, and better
  const quiet = over.quiet ?? said.quiet ?? 0, banned = over.banned ?? said.banned ?? 0, drives = !!licence && !over.out && !banned;
  /** Shows it at once, and takes it back if it did not work. */
  async function act(task: Task, term: Term | null) {
    const before = over;
    ask(null), tell(''), set({ ...over, ...(task === 'out' ? { out: true } : { [task]: term ? (task === 'quiet' && kid ? shelter(until(term)) : until(term)) : 0 }) });
    const r = await (task === 'quiet' ? silence(id, term, kid) : task === 'banned' ? ban(id, term) : expel(id)).catch((e) => ({ error: failed(e) }));
    if (r?.error) return set(before), tell(r.error);
    router.refresh();
    done?.();
  }
  async function give(things: string[]) {
    pick(null), tell(''), thank(true);
    const r = await giveThings(id, things).catch((e) => ({ error: failed(e) }));
    if (r?.error) return thank(false), tell(r.error);
    done?.();
  }
  async function hand(hours: number) {
    choose(false), tell(''), say('Μια στιγμή…');
    const r = await givePass(id, hours).catch((e) => ({ ok: '', error: failed(e) }));
    if (r?.error) return say(''), tell(r.error);
    say(`${r?.ok} Θα το διαβάσει στο παιχνίδι.`);
    router.refresh();
    done?.();
  }
  return (
    <div className="acts">
      {!only && !!quiet && <p className="mute">Δεν μιλάει στον ασύρματο {ends(quiet)}.</p>}
      {!only && !!banned && <p className="mute">Δεν μπαίνει στην πόλη {ends(banned)}.</p>}
      {edits && (asks ? (
        <fieldset className="act">
          <legend>{ASK[asks]}</legend>
          {asks === 'out' ? <button type="button" className="plain danger" onClick={() => act('out', null)}>Πάρτε την άδεια</button>
            : (Object.keys(TERMS) as Term[]).filter((t) => asks === 'quiet' || !brief(t)).map((t, i) => <button key={t} type="button" className="plain danger" autoFocus={!i} onClick={() => act(asks, t)}>{TERMS[t]}</button>)}
          {asks === 'quiet' && <label title="Διαβάζει ότι δεν είναι τιμωρία. Δεν μετράει για προειδοποίηση, και το πάσο μένει"><input type="checkbox" checked={kid} onChange={(e) => guard(e.target.checked)} /> Για προστασία, ίσως είναι παιδί</label>}
          <button type="button" className="plain" autoFocus={asks === 'out'} onClick={() => ask(null)}>Άκυρο</button>
        </fieldset>
      ) : spans ? (
        <fieldset className="act">
          <legend>Απλό πάσο δώρο, από τώρα και για πόσο;</legend>
          {Object.entries(SPANS).map(([h, name], i) => <button key={h} type="button" className="plain" autoFocus={!i} onClick={() => hand(+h)}>{name}</button>)}
          <button type="button" className="plain" onClick={() => choose(false)}>Άκυρο</button>
        </fieldset>
      ) : gives ? (
        <fieldset className="act gives" aria-label="Τι να μπει στο ταξί">
          {GIVES.map((t) => { const has = !!cab?.includes(t); return <label key={t}><input type="checkbox" checked={has || gives.includes(t)} disabled={has} onChange={() => pick(gives.includes(t) ? gives.filter((g) => g !== t) : [...gives, t])} /> {called(t)}</label>; })}
          <div className="act"><button type="button" className="plain" disabled={!gives.length} onClick={() => give(gives)}>Δώστε</button><button type="button" className="plain" onClick={() => pick(null)}>Άκυρο</button></div>
        </fieldset>
      ) : (
        <div className="act">
          {only !== 'banned' && (quiet ? <button type="button" className="plain" onClick={() => act('quiet', null)}>Να ξαναμιλάει</button> : <button type="button" className="plain" onClick={() => (guard(false), ask('quiet'))}>Κόψτε τον ασύρματο</button>)}
          {only !== 'quiet' && (banned ? <button type="button" className="plain" onClick={() => act('banned', null)}>Να ξαναμπαίνει</button> : <button type="button" className="plain danger" onClick={() => ask('banned')}>Αποκλείστε</button>)}
          {!only && drives && <button type="button" className="plain" onClick={() => ask('out')}>Πάρτε την άδεια</button>}
          {!only && pass === false && !banned && <button type="button" className="plain" onClick={() => (say(''), choose(true))}>Χαρίστε πάσο</button>}
          {!only && cab !== undefined && <button type="button" className="plain" onClick={() => (thank(false), pick([]))}>{gave ? 'Δόθηκαν ✓' : 'Δώστε…'}</button>}
        </div>
      ))}
      {ok && <p className="soft small" role="status">{ok}</p>}
      <p className="note bad" role="status">{wrong}</p>
    </div>
  );
}

/** In the layout, once: it stays open from one page to the next, and what is behind it can still be used. many: there is more than one city, so it says in which one they drive. */
export function Card({ many }: { many: boolean }) {
  const [who, set] = useState<Asked | null>(null), [p, tell] = useState<Player | null>(null), [none, miss] = useState(''), box = useRef<HTMLElement>(null), from = useRef<HTMLElement | null>(null), now = useRef(0);
  const close = useCallback(() => (set(null), from.current?.focus({ preventScroll: true })), []);
  /** The number goes on to somebody else when its driver leaves, so it is only asked for once. */
  const look = useCallback(async ({ id, licence, city, sought }: Asked) => {
    const turn = ++now.current, r = await fetch(`/admin/player?${id ? `id=${id}` : `taxi=${licence}${city ? `&city=${city}` : ''}`}`, { cache: 'no-store' }).catch(() => null), found = r?.ok ? ((await r.json()) as Player) : null;
    if (turn !== now.current) return; // another one has been opened meanwhile
    if (found) return tell(found), miss(''), id || set({ id: found.id, licence: found.taxi });
    miss(r?.status === 404 ? (sought ? (id ? 'Δεν βρέθηκε παίκτης με αυτόν τον κωδικό.' : 'Κανείς δεν οδηγεί τώρα αυτό το ταξί.') : id ? 'Δεν υπάρχει πια.' : 'Δεν οδηγεί πια.') : r?.status === 401 ? 'Μπείτε ξανά στη διαχείριση.' : 'Δεν απαντάει ο διακομιστής.');
  }, []);
  useEffect(() => {
    const open = (e: Event) => {
      const { from: button, ...asked } = (e as CustomEvent<Asked & { from: HTMLElement }>).detail;
      (from.current = button), tell(null), miss(''), set(asked);
      requestAnimationFrame(() => box.current?.focus({ preventScroll: true }));
    };
    addEventListener(OPEN, open);
    return () => removeEventListener(OPEN, open);
  }, []);
  useEffect(() => {
    if (!who) return;
    const again = () => void look(who), key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    again();
    const t = setInterval(() => document.hidden || again(), EVERY);
    addEventListener('keydown', key);
    return () => (clearInterval(t), removeEventListener('keydown', key));
  }, [who, look, close]);
  if (!who) return null;
  const taxi = p?.taxi ?? who.licence, small = () => matchMedia('(max-width: 620px)').matches && close(); // there it covers the page that the link leads to
  return (
    <aside className="player" role="dialog" aria-label="Παίκτης" tabIndex={-1} ref={box}>
      <div className="top">
        {taxi && <span className={`plate ${p && !p.here ? '' : p?.here?.ride ? 'ride' : 'free'}`}>{taxi}</span>}
        <h2>{taxi ? `Ταξί ${taxi}` : 'Παίκτης'}{p && <small>{p.id.slice(0, 8)}{p.touch !== null && (p.touch ? ' · κινητό' : ' · υπολογιστής')}</small>}</h2>
        <button type="button" onClick={close} aria-label="Κλείσιμο">×</button>
      </div>
      {!p ? <p className="soft" role="status">{none || 'Φορτώνει…'}</p> : <About p={p} many={many} none={none} small={small} again={() => look(who)} />}
    </aside>
  );
}

/** What the card says once it knows who it is: where they are now, in a few words whether they pay, how long they have been coming and whether there was trouble, their numbers, their passes with what each cost and left, the last two weeks day by day, and the rest below. */
function About({ p, many: towns, none, small, again }: { p: Player; many: boolean; none: string; small: () => void; again: () => void }) {
  const now = Date.now(), today = p.byDay.at(-1), played = p.byDay.filter((d) => d.seconds > 0).length, fresh = p.first !== null && date(p.first) === date(now), brief = p.seconds < 5400;
  const state = p.here ? [p.here.away ? 'Χάθηκε η σύνδεση' : p.here.ride ? 'Οδηγεί τώρα, με πελάτη' : 'Οδηγεί τώρα', towns && SIGNS[p.here.city].is, p.here.street, `από τις ${at(p.here.since, CLOCK)}`].filter(Boolean).join(', ') : `Δεν οδηγεί τώρα${p.last ? `. Τελευταία φορά ${when(p.last)}` : ''}`;
  const comes = !p.shifts ? 'Δεν έχει οδηγήσει' : p.days >= 3 ? `Τακτικός, ${p.days} μέρες` : p.days === 2 ? 'Ξαναήρθε, 2 μέρες' : fresh ? 'Νέος, από σήμερα' : 'Ήρθε μία μέρα';
  const hours = Math.max(...p.byDay.map((d) => d.seconds)) >= LONG, about = (d: Player['byDay'][number]) => [d.shifts > 0 && many(d.shifts, 'βάρδια', 'βάρδιες'), d.rides > 0 && many(d.rides, 'κούρσα', 'κούρσες')].filter(Boolean).join(', ') || undefined;
  const days = p.byDay.map((d, i) => (i === p.byDay.length - 1 ? `${dayName(d.day)}, σήμερα` : dayName(d.day))), foot = [0, Math.floor((p.byDay.length - 1) / 2), p.byDay.length - 1].map((i) => (i === p.byDay.length - 1 ? 'σήμερα' : dayName(p.byDay[i].day).replace(/^\S+ /, '')));
  return (
    <>
      <p className="doing"><i className={p.here ? (p.here.away ? 'dot bad' : 'dot') : 'dot off'} />{state}.{none && ` ${none}`}</p>
      <ul className="tags">
        {p.bought > 0 ? <li className="pill">Πλήρωσε {cents(p.bought / 100)}</li> : !p.free.length && <li className="pill off">Δεν έχει πληρώσει</li>}
        {p.free.length > 0 && <li className="pill pass">Δωρεάν κωδικός: {p.free.map((k) => KINDS[k]).join(', ')}</li>}
        <li className={fresh && p.days < 2 ? 'pill warn' : 'pill off'}>{comes}</li>
        {p.strikes > 0 && <li className="pill bad">{many(p.strikes, 'προειδοποίηση', 'προειδοποιήσεις')}</li>}
        {p.banned > 0 && <li className="pill bad">Αποκλεισμένος</li>}
        {p.parked > 0 && <li className="pill warn">Χωρίς ταξί, έπεφτε πάνω σε άλλους</li>}
        {p.quiet > 0 && <li className="pill warn">Χωρίς ασύρματο</li>}
      </ul>
      <dl className="nums">
        <div><dt>{brief ? 'Λεπτά' : 'Ώρες'}</dt><dd>{brief ? n1(Math.round(p.seconds / 60)) : n1(p.seconds / 3600)}</dd>{p.days > 1 && today && today.seconds > 0 && <small>σήμερα {brief ? n1(Math.round(today.seconds / 60)) : n1(today.seconds / 3600)}</small>}</div>
        <div><dt>Κούρσες</dt><dd>{n1(p.rides)}</dd>{p.days > 1 && p.today > 0 && <small>σήμερα {n1(p.today)}</small>}</div>
        <div><dt>Μέρες</dt><dd>{n1(p.days)}</dd>{p.first && <small>από {date(p.first)}</small>}</div>
        <div><dt>Αστέρια</dt><dd>{p.stars === null ? '–' : n1(p.stars)}</dd>{p.stars !== null && <small>μέσος όρος</small>}</div>
      </dl>
      {p.passes.length > 0 && <section className="pay">
        <h3>Πάσα{Math.abs(p.profit) >= 0.005 && <i className={p.profit < 0 ? 'down' : 'up'} title="Ό,τι μένει από όσα πλήρωσε μετά τον ΦΠΑ και τη Stripe, χωρίς το κόστος των απαντήσεων. Εκτίμηση.">{p.profit < 0 ? 'ζημιά' : 'κέρδος'} {signed(p.profit)}</i>}</h3>
        <ul>{p.passes.slice(0, SHOWN).map((c, i) => <Owned key={i} c={c} all={p.passes} now={now} />)}</ul>
        {p.passes.length > SHOWN && <p className="soft small">Και {many(p.passes.length - SHOWN, 'παλιότερο', 'παλιότερα')}.</p>}
      </section>}
      {played > 1 && <section className="lately">
        <h3>Οι τελευταίες {p.byDay.length} μέρες</h3>
        <h4>{hours ? 'Ώρες' : 'Λεπτά'} στο τιμόνι</h4>
        <Columns data={p.byDay.map((d, i) => ({ at: days[i], n: hours ? Math.round(d.seconds / 360) / 10 : Math.round(d.seconds / 60), more: about(d) }))} unit={hours ? ['ώρα', 'ώρες'] : ['λεπτό', 'λεπτά']} ends={[]} tall={76} wide={14} lines={2} />
        <h4>Κούρσες</h4>
        <Columns data={p.byDay.map((d, i) => ({ at: days[i], n: d.rides }))} unit={['κούρσα', 'κούρσες']} ends={foot} tall={46} wide={14} lines={2} />
      </section>}
      {p.said.length > 0 && <section className="said">
        <h3>Τελευταία στον ασύρματο</h3>
        <ul>{p.said.map((l) => <li key={l.id} className={l.strike ? 'bad' : undefined}><Link href={around(l)} onClick={small} title="Τι ειπώθηκε πριν και μετά"><span className="soft">{at(l.at, CLOCK)}</span> {l.channel > 1 && <><Way n={l.channel} /> </>}{l.text || (l.trouble ? 'Δεν γράφτηκε.' : 'Χωρίς λόγια.')}</Link></li>)}</ul>
      </section>}
      {p.known.near.length > 0 && <section>
        <h3>Από την ίδια διεύθυνση ({n1(p.known.of)})</h3>
        <p className="soft">Μπορεί να είναι ο ίδιος, μπορεί και άγνωστοι: ένα δίκτυο κινητής το μοιράζονται πολλοί.</p>
        <ul>{p.known.near.map((o) => <li key={o.id} className={o.banned ? 'bad' : undefined}><Who id={o.id}>Παίκτης {o.id.slice(0, 8)}</Who>, {o.banned ? 'έχει αποκλειστεί' : when(o.last)}</li>)}</ul>
      </section>}
      <dl className="sheet">
        {p.first && <><dt>Πρώτη φορά</dt><dd>{when(p.first)}</dd></>}
        <dt>Βάρδιες</dt><dd>{n1(p.shifts)}{p.km >= 1 && `, ${n1(Math.round(p.km))} χλμ`}</dd>
        {p.cities.some((c) => c.city !== FIRST) && <><dt>{p.cities.length > 1 ? 'Πόλεις' : 'Πόλη'}</dt><dd>{p.cities.map((c) => `${SIGNS[c.city].is}${p.cities.length > 1 ? ` ${n1(c.shifts)}` : ''}`).join(', ')}</dd></>}
        {p.answers > 0 && <><dt>Κουβέντες</dt><dd>{many(p.answers, 'απάντηση', 'απαντήσεις')} σε πελάτες</dd></>}
        {p.friends.brought && <><dt>Έφερε</dt><dd><Link href={`/admin/players/friends?open=${p.friends.brought.code}`} onClick={small}>{many(p.friends.brought.came, 'φίλο', 'φίλους')}</Link>, {p.friends.brought.counted === 1 ? 'μετράει ο ένας' : `μετράνε ${n1(p.friends.brought.counted)}`}</dd></>}
        {p.friends.by && <><dt>Τον έφερε</dt><dd><Who id={p.friends.by.player}>{p.friends.by.player.slice(0, 8)}</Who></dd></>}
        {p.ties && <>
          {p.ties.friends.length > 0 && <><dt>Φίλοι στο παιχνίδι</dt><dd>{p.ties.friends.map((f, i) => <Fragment key={f.id}>{i > 0 && ', '}<Who id={f.id}>{f.id.slice(0, 8)}</Who> από {date(f.since)}</Fragment>)}</dd></>}
          {p.ties.asked > 0 && <><dt>Ζήτησε φίλους</dt><dd>{many(p.ties.asked, 'φορά', 'φορές')}{p.ties.refused > 0 && `, δεν τον δέχονται ${n1(p.ties.refused)}`}</dd></>}
          {p.ties.by.length > 0 && <><dt>Τον απέκλεισαν</dt><dd>{p.ties.by.map((id, i) => <Fragment key={id}>{i > 0 && ', '}<Who id={id}>{id.slice(0, 8)}</Who></Fragment>)}</dd></>}
          {p.ties.blocks.length > 0 && <><dt>Απέκλεισε</dt><dd>{p.ties.blocks.map((id, i) => <Fragment key={id}>{i > 0 && ', '}<Who id={id}>{id.slice(0, 8)}</Who></Fragment>)}</dd></>}
          {p.ties.shy && <><dt>Αιτήματα φίλων</dt><dd>δεν δέχεται</dd></>}
        </>}
        {p.moves.map((m) => <Fragment key={m.at}><dt>{m.from ? 'Ήρθε από' : m.gone ? 'Σβήστηκε' : 'Πήγε σε'}</dt><dd>{m.gone ? 'για όσα έφερε ο ' : 'άλλη συσκευή, '}<Who id={(m.from || m.to)!}>{(m.from || m.to)!.slice(0, 8)}</Who>, {when(m.at)}</dd></Fragment>)}
        {p.progress && <><dt>Πρόοδος</dt><dd><span className="coins">{cents(p.progress.money)}</span>, {many(p.progress.done, 'κούρσα', 'κούρσες')} {!p.here && !p.banned && <Move key={p.id} id={p.id} done={again} />}</dd></>}
        {p.handed.map((h) => <Fragment key={h.from + h.to}><dt>{h.to === p.id ? 'Πάσο από' : 'Πάσο σε'}</dt><dd><Who id={h.to === p.id ? h.from : h.to}>{(h.to === p.id ? h.from : h.to).slice(0, 8)}</Who>, {when(h.at)}, χωρίς την πρόοδο</dd></Fragment>)}
        {p.claims.map((c) => <Fragment key={c.at}><dt>{c.ok ? 'Κωδικός προόδου' : 'Δεν ταίριαξε'}</dt><dd>{when(c.at)}, {c.old === p.id ? 'για τον' : 'για όσα είχε ο'} <Who id={c.old === p.id ? c.mine : c.old}>{(c.old === p.id ? c.mine : c.old).slice(0, 8)}</Who>, {c.ok && (c.used ? 'χρησιμοποιήθηκε, ' : 'δεν έχει χρησιμοποιηθεί, ')}από {c.by}</dd></Fragment>)}
        {p.before && <><dt>Πριν από νέο παιχνίδι ή μεταφορά</dt><dd><span className="coins">{cents(p.before.money)}</span>, {many(p.before.done, 'κούρσα', 'κούρσες')}, ως {when(p.before.at)} <Before id={p.id} done={again} /></dd></>}
        {p.deed && <><dt>Δικό του ταξί</dt><dd>{p.deed.plate}{p.deed.text && `, «${p.deed.text}»`} <Door id={p.id} deed={p.deed} done={again} /></dd></>}
        <dt>Κωδικός παίκτη</dt><dd>{p.id.slice(0, 8)}</dd>
        {p.known.addresses.length > 0 && <><dt>Διεύθυνση IP</dt><dd>{p.known.addresses.map((a) => a.ip).join(', ')}</dd></>}
      </dl>
      <p className="links">
        {p.lines > 0 && <Link href={`/admin/wireless/said?player=${p.id}#log`} onClick={small}>Όλα στον ασύρματο ({n1(p.lines)})</Link>}
        {p.rides > 0 && <Link href={`/admin/stories?player=${p.id}`} onClick={small}>Κουβέντες με πελάτες</Link>}
        {p.here && <Link href={`/admin/city/${p.here.city}#taxi-${p.taxi}`} onClick={small}>Στον χάρτη</Link>}
      </p>
      <Acts id={p.id} licence={p.here && p.taxi} quiet={p.quiet} banned={p.banned} cab={p.cab} pass={!!p.pass} done={again} />
    </>
  );
}
/** Gives them back what they had before a new game. What they have now goes there instead, so it can be undone. */
function Before({ id, done }: { id: string; done: () => void }) {
  const edits = useEdits(), [is, set] = useState('');
  if (!edits) return null;
  const go = async () => {
    set('Μια στιγμή…');
    const r = await bringBack(id).catch(() => ({ error: 'Δεν έγινε. Δοκιμάστε ξανά.' }));
    set(r?.error || 'Τα έχει μόλις ανοίξει ξανά τη σελίδα.');
    done();
  };
  return is ? <span role="status">{is}</span> : <button type="button" className="plain" onClick={go}>Δώστε τα πίσω</button>;
}
/** For somebody whose browser is gone, and who has no pass whose code could bring it all: what they say goes in here, and if it fits there is a code for the browser that they have now (lib/claims.ts). */
function Move({ id, done }: { id: string; done: () => void }) {
  const edits = useEdits(), [open, show] = useState(false), [is, set] = useState<Claimed | null>(null);
  if (!edits) return null;
  const go = async (f: FormData) => {
    const said = (n: string) => String(f.get(n) || '').trim(), number = (n: string) => (said(n) ? +said(n).replace(',', '.') : undefined);
    set({ ok: 'Μια στιγμή…' });
    const r = await claimProgress({ old: id, mine: said('mine'), city: said('city') as Claim['city'], last: said('last'), first: said('first') || undefined, rides: number('rides'), euros: number('euros'), things: f.getAll('things').map(String) }).catch((e) => ({ error: failed(e) }) as Claimed);
    set(r);
    if (r.code) show(false);
    done();
  };
  return (
    <>
      {is && <span role="status">{is.code && <><br /><b>{is.code}</b><br /></>}{is.error ? <span className="bad">{is.error}</span> : is.ok}</span>}
      {open ? (
        <form className="claim" onSubmit={(e) => (e.preventDefault(), void go(new FormData(e.currentTarget)))}>
          <p>Γράψτε μόνο όσα σας είπε ο ίδιος, χωρίς να του πείτε τι βλέπετε εδώ. Ό,τι δεν θυμάται μένει κενό.</p>
          <label>Ο κωδικός του τώρα<input name="mine" required minLength={8} maxLength={36} autoFocus autoComplete="off" placeholder="8 γράμματα" /></label>
          <label>Πόλη<select name="city">{Object.entries(SIGNS).map(([c, s]) => <option key={c} value={c}>{s.is}</option>)}</select></label>
          <label>Τελευταία βάρδια<input name="last" type="date" required /></label>
          <label>Πρώτη μέρα<input name="first" type="date" /></label>
          <label>Κούρσες<input name="rides" inputMode="numeric" pattern="\d+" autoComplete="off" /></label>
          <label>Λεφτά<input name="euros" inputMode="decimal" pattern="\d+([.,]\d+)?" autoComplete="off" /></label>
          <details><summary>Τι είχε στο ταξί</summary>{GIVES.map((t) => <label key={t}><input type="checkbox" name="things" value={t} /> {called(t)}</label>)}</details>
          <div className="act"><button className="plain">Ελέγξτε και βγάλτε κωδικό</button><button type="button" className="plain" onClick={() => (show(false), set(null))}>Άκυρο</button></div>
        </form>
      ) : !is?.code && <button type="button" className="plain" onClick={() => (set(null), show(true))}>Χάθηκε ο browser του…</button>}
    </>
  );
}
/** Takes what stands on the doors of their own cab off, for everybody at once, or lets them write there again. */
function Door({ id, deed: { text, shut }, done }: { id: string; deed: NonNullable<Player['deed']>; done: () => void }) {
  const edits = useEdits(), [is, set] = useState('');
  if (!edits || (!text && !shut)) return null;
  const go = async () => {
    set('Μια στιγμή…');
    const r = await shutDoor(id, !shut).catch((e) => ({ error: failed(e) }));
    set(r?.error || '');
    done();
  };
  return is ? <span role="status">{is}</span> : <>{shut && 'δεν γράφει στην πόρτα '}<button type="button" className="plain" onClick={go}>{shut ? 'Να ξαναγράφει' : 'Σβήστε το'}</button></>;
}
/** One of their passes: what it is, what it left, since when and until when, and how much of its time is still to come. Its own hours begin when those before it are over (lib/hours.ts), so what is left of a month can be two. */
function Owned({ c, all, now }: { c: Pass; all: Pass[]; now: number }) {
  const good = c.is === 'good' && c.until !== null, first = good ? all.filter((o) => o.is === 'good' && o.until! < c.until!) : [], what = [c.kind === 'paid' ? cents(c.cents / 100) + (c.is !== 'gone' && c.back > 0 ? `, πήρε πίσω ${cents(c.back / 100)}` : '') : KINDS[c.kind], c.fine ? NAME : c.skip ? 'Μόνο χωρίς ουρά' : c.kind === 'paid' && 'Απλό', SPANS[c.hours as keyof typeof SPANS] || `${c.hours} ώρες`].filter(Boolean).join(' · ');
  const is = c.is === 'gone' ? (c.kind === 'paid' ? 'τα χρήματα γύρισαν πίσω' : 'τον πήρατε πίσω') : c.is === 'new' ? 'δεν έχει χρησιμοποιηθεί' : c.waits ? `αρχίζει με την πρώτη κουβέντα, αλλιώς λήγει ${when(c.until!)}` : good ? `ως ${when(c.until!)}` : `έληξε ${when(c.until!)}`;
  return (
    <li className={good ? undefined : 'off'}>
      <b>{what}</b>{Math.abs(c.profit) >= 0.005 && <i className={c.profit < 0 ? 'minus' : undefined}>{signed(c.profit)}</i>}
      <small>{c.kind === 'paid' ? 'αγορά ' : c.name ? `${c.name}, ` : ''}{when(c.at)} · {is}{c.untold && c.is === 'good' && ' · δεν το έχει διαβάσει ακόμα'}{c.said > 0 && ` · ${many(c.said, 'απάντηση', 'απαντήσεις')}, κόστος ${cents(c.cost)}`}</small>
      {good && !c.waits && <><Gauge part={(c.until! - now) / (c.hours * 3600e3)} /><small>Μένουν {lasts(c.until! - now)}{first.length > 0 && `, μαζί με ${lasts(Math.max(...first.map((o) => o.until!)) - now)} από ${first.length > 1 ? 'τα προηγούμενα πάσα' : 'το προηγούμενο πάσο'}`}.</small></>}
    </li>
  );
}
