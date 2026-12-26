'use client';
// A player, the same wherever they stand in /admin: <Who> is their number plate or name, which opens <Card>, the panel at the side with all there is to know about them, and <Acts> is what an admin can do to them.
import Link from 'next/link';
import { unstable_isUnrecognizedActionError as gone, useRouter } from 'next/navigation';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import type { Player } from '@/lib/player';
import { FIRST, SIGNS } from '@/src/cities/signs.js';
import { EVER, TERMS, type Term, until } from '@/lib/terms';
import { NAME } from '@/src/game/fine.js';
import { ban, expel, silence } from '../actions';
import { CLOCK, at, euro, n1 } from './say';

type Asked = { id?: string; licence?: number | null; city?: string; sought?: boolean }; // sought: somebody typed it, so there may never have been such a player
const OPEN = 'player', EVERY = 10_000; // milliseconds between two looks at somebody whose card is open
const when = (t: number) => at(t, { day: 'numeric', month: 'short', ...CLOCK }), ends = (t: number) => (t >= EVER ? 'για πάντα' : `ως ${when(t)}`);
const TASKS = ['quiet', 'banned', 'out'] as const;
type Task = (typeof TASKS)[number];
const ASK: Record<Task, string> = { quiet: 'Για πόσο να μη μιλάει στον ασύρματο;', banned: 'Για πόσο να μην μπαίνει στην πόλη;', out: 'Χάνει το ταξί τώρα. Μπορεί να ξαναμπεί από την ουρά.' };

/** The number of a taxi, or with words in it a name: whoever presses it sees the player. id: who. Without it, whoever drives that taxi now in that city: each has a taxi 7. Without a city either, in the first city that has such a taxi. */
export function Who({ id, licence, city, look = 'free', children }: Asked & { look?: string; children?: ReactNode }) {
  return (
    <button type="button" className={children ? 'whom' : `plate ${look}`} title="Δείτε τον παίκτη" aria-haspopup="dialog" onClick={(e) => (e.preventDefault(), dispatchEvent(new CustomEvent(OPEN, { detail: { id, licence, city, from: e.currentTarget } })))}>
      {children ?? licence ?? '–'}
    </button>
  );
}

/** The box that finds somebody: by the number of a taxi that is being driven now, or by the first eight letters of a player's code, as the card and the lists show it. city: in which city the taxi drives. Without it, the first city in which somebody drives that number. */
export function Find({ city }: { city?: string }) {
  return (
    <form className="find" role="search" onSubmit={(e) => {
      e.preventDefault();
      const box = e.currentTarget.elements.namedItem('who') as HTMLInputElement, said = box.value.trim().toLowerCase();
      if (said) dispatchEvent(new CustomEvent(OPEN, { detail: { ...(/^\d{1,3}$/.test(said) ? { licence: +said, city } : { id: said }), sought: true, from: box } }));
    }}>
      <input name="who" placeholder="Βρείτε παίκτη: αριθμός ταξί ή κωδικός" aria-label="Βρείτε παίκτη με τον αριθμό του ταξί ή τον κωδικό του" autoComplete="off" enterKeyHint="search" />
    </form>
  );
}

/** What can be done to a player, in a row or on a card. licence: the taxi that they drive now, if they do. quiet, banned: until when they may not speak or come in, or 0. only: one thing alone, for a list of those to whom it has been done. done: is called afterwards; the page is asked for anew in any case. */
type Done = { id: string; licence?: number | null; quiet?: number; banned?: number; only?: 'quiet' | 'banned'; done?: () => void };
export const Acts = (p: Done) => <Buttons key={p.id} {...p} />;
function Buttons({ id, licence, only, done, ...said }: Done) {
  const router = useRouter(), [asks, ask] = useState<Task | null>(null), [over, set] = useState<{ quiet?: number; banned?: number; out?: boolean }>({}), [wrong, tell] = useState('');
  const server = `${said.quiet || 0} ${said.banned || 0} ${licence}`, [was, see] = useState(server);
  if (was !== server) see(server), set({}); // it knows by now, and better
  const quiet = over.quiet ?? said.quiet ?? 0, banned = over.banned ?? said.banned ?? 0, drives = !!licence && !over.out && !banned;
  /** Shows it at once, and takes it back if it did not work. */
  async function act(task: Task, term: Term | null) {
    const before = over;
    ask(null), tell(''), set({ ...over, ...(task === 'out' ? { out: true } : { [task]: term ? until(term) : 0 }) });
    const r = await (task === 'quiet' ? silence(id, term) : task === 'banned' ? ban(id, term) : expel(id)).catch((e) => ({ error: gone(e) ? 'Δεν έγινε: βγήκε νέα έκδοση. Ανανεώστε τη σελίδα.' : 'Δεν έγινε. Δοκιμάστε ξανά.' }));
    if (r?.error) return set(before), tell(r.error);
    router.refresh();
    done?.();
  }
  return (
    <div className="acts">
      {!only && !!quiet && <p className="mute">Δεν μιλάει στον ασύρματο {ends(quiet)}.</p>}
      {!only && !!banned && <p className="mute">Δεν μπαίνει στην πόλη {ends(banned)}.</p>}
      {asks ? (
        <fieldset className="act">
          <legend>{ASK[asks]}</legend>
          {asks === 'out' ? <button type="button" className="plain danger" onClick={() => act('out', null)}>Πάρτε την άδεια</button>
            : (Object.keys(TERMS) as Term[]).map((t, i) => <button key={t} type="button" className="plain danger" autoFocus={!i} onClick={() => act(asks, t)}>{TERMS[t]}</button>)}
          <button type="button" className="plain" autoFocus={asks === 'out'} onClick={() => ask(null)}>Άκυρο</button>
        </fieldset>
      ) : (
        <div className="act">
          {only !== 'banned' && (quiet ? <button type="button" className="plain" onClick={() => act('quiet', null)}>Να ξαναμιλάει</button> : <button type="button" className="plain" onClick={() => ask('quiet')}>Κόψτε τον ασύρματο</button>)}
          {only !== 'quiet' && (banned ? <button type="button" className="plain" onClick={() => act('banned', null)}>Να ξαναμπαίνει</button> : <button type="button" className="plain danger" onClick={() => ask('banned')}>Αποκλείστε</button>)}
          {!only && drives && <button type="button" className="plain" onClick={() => ask('out')}>Πάρτε την άδεια</button>}
        </div>
      )}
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
    miss(r?.status === 404 ? (sought ? (id ? 'Δεν βρέθηκε παίκτης με αυτόν τον κωδικό.' : 'Κανείς δεν οδηγεί τώρα αυτό το ταξί.') : id ? 'Δεν υπάρχει πια.' : 'Δεν οδηγεί πια.') : r?.status === 401 ? 'Μπείτε ξανά με τον κωδικό σας.' : 'Δεν απαντάει ο διακομιστής.');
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
        <h2>{taxi ? `Ταξί ${taxi}` : 'Παίκτης'}</h2>
        <button type="button" onClick={close} aria-label="Κλείσιμο">×</button>
      </div>
      {!p ? <p className="soft" role="status">{none || 'Φορτώνει…'}</p> : <>
        <p className="soft">{p.here ? [p.here.away ? 'Χάθηκε η σύνδεση' : p.here.ride ? 'Οδηγεί τώρα, με πελάτη' : 'Οδηγεί τώρα', many && SIGNS[p.here.city].is, p.here.street, `από τις ${at(p.here.since, CLOCK)}`].filter(Boolean).join(', ') : `Δεν οδηγεί τώρα${p.last ? `. Τελευταία φορά ${when(p.last)}` : ''}`}.{none && ` ${none}`}</p>
        <Acts id={p.id} licence={p.here && p.taxi} quiet={p.quiet} banned={p.banned} done={() => look(who)} />
        <dl>
          <dt>Κούρσες</dt><dd>{n1(p.rides)}{p.today > 0 && `, σήμερα ${n1(p.today)}`}</dd>
          <dt>Βάρδιες</dt><dd>{n1(p.shifts)}{p.seconds > 0 && `, ${p.seconds < 5400 ? `${Math.round(p.seconds / 60)} λεπτά` : `${n1(p.seconds / 3600)} ώρες`}`}</dd>
          {p.cities.some((c) => c.city !== FIRST) && <><dt>{p.cities.length > 1 ? 'Πόλεις' : 'Πόλη'}</dt><dd>{p.cities.map((c) => `${SIGNS[c.city].is}${p.cities.length > 1 ? ` ${n1(c.shifts)}` : ''}`).join(', ')}</dd></>}
          {p.first && <><dt>Πρώτη φορά</dt><dd>{when(p.first)}</dd></>}
          <dt>Έχει πληρώσει</dt><dd>{p.bought ? euro(p.bought / 100) : 'Τίποτα'}</dd>
          {p.pass && <><dt>Πάσο</dt><dd>{p.pass.fine ? NAME : p.pass.kind === 'paid' ? 'Απλό' : `Δωρεάν${p.pass.name ? `, ${p.pass.name}` : ''}`}, ως {when(p.pass.until)}</dd></>}
          {p.strikes > 0 && <><dt>Προειδοποιήσεις</dt><dd>{p.strikes}</dd></>}
          <dt>Κωδικός παίκτη</dt><dd>{p.id.slice(0, 8)}</dd>
          {p.known.addresses.length > 0 && <><dt>Διεύθυνση IP</dt><dd>{p.known.addresses.map((a) => a.ip).join(', ')}</dd></>}
        </dl>
        {p.said.length > 0 && <section>
          <h3>Τελευταία στον ασύρματο</h3>
          <ul>{p.said.map((l) => <li key={l.id} className={l.strike ? 'bad' : undefined}><span className="soft">{at(l.at, CLOCK)}</span> {l.text || 'Δεν γράφτηκε.'}</li>)}</ul>
        </section>}
        {p.known.near.length > 0 && <section>
          <h3>Από την ίδια διεύθυνση ({n1(p.known.of)})</h3>
          <p className="soft">Μπορεί να είναι ο ίδιος, μπορεί και άγνωστοι: ένα δίκτυο κινητής το μοιράζονται πολλοί.</p>
          <ul>{p.known.near.map((o) => <li key={o.id} className={o.banned ? 'bad' : undefined}><Who id={o.id}>Παίκτης {o.id.slice(0, 8)}</Who>, {o.banned ? 'έχει αποκλειστεί' : when(o.last)}</li>)}</ul>
        </section>}
        <p className="links">
          {p.lines > 0 && <Link href={`/admin/wireless/said?player=${p.id}#log`} onClick={small}>Όλα στον ασύρματο ({n1(p.lines)})</Link>}
          {p.rides > 0 && <Link href={`/admin/stories?player=${p.id}`} onClick={small}>Κουβέντες με πελάτες</Link>}
          {p.here && <Link href={`/admin/city/${p.here.city}#taxi-${p.taxi}`} onClick={small}>Στον χάρτη</Link>}
        </p>
      </>}
    </aside>
  );
}
