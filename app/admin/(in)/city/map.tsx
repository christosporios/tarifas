'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { AtRank, Driver, Id } from '@/lib/city';
import type { Done } from '@/lib/stats';
import type { Jam, Traffic, Tram } from '@/server/jam';
import { MAP } from '@/src/cities/load.js';
import { NAME } from '@/src/game/fine.js';
import { FIRST, remember } from '@/src/cities/signs.js';
import { send, stand } from '@/src/game/sent.js';
import type { Overview } from '@/src/ui/overview.js';
import { speaking } from '../hears';
import { Only, useEdits } from '../only';
import { Acts, Who } from '../player';
import { CLOCK, at, euro, n1 } from '../say';

const LATE = 60, OVER = 5; // seconds from which a tram is late, and how many of the jams that are over stand under the map
const EVERY = 2000, UNDER = 76; // milliseconds, and the pixels at the foot of the list that the radio lies on
type Spot = { x: number; z: number; h: number; street: string };
/** What the server knows about somebody who drives. rides: those they have brought to their end. bought: the cents they have paid so far. pass: the one they drive with now, bought or given. */
export type Cabbie = Driver & { rides: Done; bought: number; pass: { paid: boolean; kind: string; name: string | null; fine: boolean; until: number } | null };
/** licence: of a cab, for when it has gone. */
type Picked = { taxi?: string; licence?: number; event?: number; jam?: number; x?: number; z?: number; spot?: Spot | null } | null;
type Event = { id: number; kind: 'market' | 'march'; title: string; where: string; shut: number; open: number; mid: { x: number; z: number } };

const mins = (ms: number) => { const m = Math.max(1, Math.round(ms / 60_000)); return m === 1 ? '1 λεπτό' : `${m} λεπτά`; };
/** The same for what may take hours. */
const long = (ms: number) => { const m = Math.round(ms / 60_000), h = Math.floor(m / 60); return h ? `${h === 1 ? '1 ώρα' : `${h} ώρες`}${m % 60 ? ` ${m % 60}΄` : ''}` : mins(ms); };
/** How many rides, and how many of them today. */
const rode = ({ all, today }: Done) => [!all ? 'Καμία κούρσα ακόμα' : all === 1 ? '1 κούρσα' : `${n1(all)} κούρσες`, !all ? '' : today < all ? `, ${today ? n1(today) : 'καμία'} σήμερα` : all === 1 ? ' σήμερα' : ', όλες σήμερα'];
const clock = (h: number) => `${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
const when = (e: Event, now: number) => (now < e.shut ? `Ο δρόμος κλείνει σε ${mins(e.shut - now)}` : `Τώρα, για ${mins(e.open - now)} ακόμα`);
const does = (t: Driver) => (t.away ? 'Έχασε τη σύνδεση' : t.idle ? 'Λείπει από το τιμόνι' : t.ride ? 'Με πελάτη' : 'Ελεύθερο');

const scrolls = (l: HTMLElement) => getComputedStyle(l).overflowY !== 'visible'; // on a phone the whole page does
const goes = (t: Driver) => (t.idle || t.away ? '' : Math.abs(t.v) < 0.5 ? ', σταματημένο' : `, ${Math.round(Math.abs(t.v) * 3.6)} χλμ./ώρα`);
/** How many cars stand in a jam, and for how long the first of them has. */
const stands = (j: Jam, now: number) => `${j.cars} αυτοκίνητα, το πρώτο εδώ και ${long(now - (j.stood ?? j.since))}`;
const inside = (all: number[]) => (all.length ? `μέσα ${all.length === 1 ? 'το ταξί' : 'τα ταξί'} ${all.join(', ')}` : '');
/** In a line: how the traffic of the whole city is, and its trams. */
function flows({ cars, kmh, stuck, trams }: Traffic) {
  const late = trams.filter((t) => t.late >= LATE), held = trams.filter((t) => t.held >= LATE).sort((a, b) => b.held - a.held), tram = (t: Tram) => `προς ${t.to}${t.street ? `, ${t.street}` : ''}: στέκεται ${long(t.held * 1000)}`;
  return [
    kmh !== null && `Τα άλλα αυτοκίνητα είναι ${n1(cars)} και πάνε με ${n1(kmh)} χλμ./ώρα κατά μέσο όρο. ${stuck ? `${stuck === 1 ? 'Ένα δεν έχει κουνηθεί' : `${n1(stuck)} δεν έχουν κουνηθεί`} εδώ και 2 λεπτά ή παραπάνω.` : 'Κανένα δεν είναι κολλημένο.'}`,
    trams.length > 0 && `Τραμ: ${trams.length} στον δρόμο, ${late.length ? `${late.length} με καθυστέρηση` : 'όλα στην ώρα τους'}.${held.length ? ` ${held.map((t) => tram(t)[0].toUpperCase() + tram(t).slice(1)).join('. ')}.` : ''}`,
  ].filter(Boolean).join(' ');
}
/** Its number, in the colours that it has on the map. */
const Plate = ({ t }: { t: Driver }) => <i className={'plate' + (t.idle || t.away ? '' : t.ride ? ' ride' : ' free')}>{t.licence}</i>;

/** From here an admin drives, in another tab. The place goes along in the browser, not in the address: a link that starts somewhere else would soon be everybody's. */
const Go = ({ city, spot, children, plain }: { city: Id; spot: Spot | null; children: string; plain?: boolean }) =>
  !useEdits() ? null : spot ? <a className={plain ? 'plain' : 'go'} href={city === FIRST ? '/' : `/admin/in/${city}?drive`} target="_blank" title="Ανοίγει το παιχνίδι σε άλλη καρτέλα. Χρειάζεστε ελεύθερη άδεια ή κωδικό, όπως όλοι." onClick={() => (send(spot, city), remember(city))}>{children}</a> : <p className="soft">Εδώ κοντά δεν υπάρχει ανοιχτός δρόμος για να ξεκινήσετε.</p>;

/** Whether they have paid. Who drives for nothing and never has gets no sign. */
const Signs = ({ d: { bought, pass } }: { d: Cabbie }) => (
  <>
    {bought > 0 && <span className={pass?.paid ? 'kind paid' : 'kind'}>{pass?.paid ? 'Πλήρωσε' : 'Είχε πληρώσει'} {euro(bought / 100)}</span>}
    {pass && !pass.paid && <span className="kind">Δωρεάν κωδικός</span>}
    {pass?.fine && <span className="kind fine">{NAME}</span>}
  </>
);
/** The rest about the pass, in small letters. */
const lasts = (pass: Cabbie['pass'], paid: boolean) => (pass ? [!pass.paid && `${pass.kind}${pass.name ? `: ${pass.name}` : ''}`, `πάσο ως ${at(pass.until, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })}`] : [paid && 'με κωδικό']);

const Rest = ({ children }: { children: (string | false | null | undefined)[] }) => { const all = children.filter(Boolean).join(' · '); return all && <p className="soft small">{all[0].toUpperCase() + all.slice(1)}</p>; };
const Said = ({ id }: { id: string }) => <Link href={`/admin/wireless/said?player=${id}#log`}>Τι έχει πει στον ασύρματο</Link>;

/** The city whose map this page has loaded. There is only one for each page (src/here/page.js): with another one on top of it the sea of one city would lie over the streets of the other. */
let mine: Id | null = null;

/** Everything that goes on in the city right now, on the map of the game, and beside it everybody who drives. What is picked, on either of them, is blue on both, and its line in the list opens: there is what one can do about it. drivers: who they are, as the server last said; the map asks more often where they are. */
export function City({ city, drivers, radio }: { city: Id; drivers: Cabbie[]; radio: boolean }) {
  const router = useRouter(), paper = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), card = useRef<HTMLElement>(null), list = useRef<HTMLUListElement>(null), map = useRef<Overview | null>(null), stood = useRef<number | null>(null);
  const [state, setState] = useState<'' | 'ready' | 'broken'>(''), [said, setSaid] = useState<Driver[] | null | undefined>(), [picked, setPicked] = useState<Picked>(null), [mouse, setMouse] = useState<string | null>(null), [held, setHeld] = useState(true), [asked, ask] = useState(''), field = useRef<HTMLInputElement>(null);
  const known = useRef(new Set<string>()), taxis = said === undefined ? drivers : said || [], now = useRef(taxis);
  now.current = taxis;
  for (const d of drivers) known.current.add(d.id);

  useEffect(() => {
    if ((mine ??= city) !== city) return location.reload(); // from one city to the next, also with the browser's own buttons: Next has kept the page
    let gone = false, t: ReturnType<typeof setInterval>;
    async function look() {
      if (document.hidden || !map.current) return;
      const res = await fetch(`/admin/cabs?city=${city}`).catch(() => null); // no line for a moment: the last picture stays
      if (!res?.ok || gone) return;
      const news: { now: number; taxis: Driver[] | null; ranks?: AtRank[]; traffic?: Traffic | null } = await res.json(), first = !map.current.taxis.size;
      if (news.taxis) map.current.hear(news);
      if (first && !map.current.picked) map.current.everybody();
      setSaid(news.taxis);
      const fresh = (!speaking() && news.taxis?.filter((d) => !known.current.has(d.id))) || []; // or the next time
      for (const d of fresh) known.current.add(d.id);
      if (fresh.length) router.refresh(); // what they have paid and driven so far only the server knows
    }
    (async () => {
      const { Overview, streets } = await MAP[city](), nav = await streets();
      if (gone) return;
      map.current = new Overview(box.current!, nav, { pick: choose, point: setMouse, hold: setHeld });
      setState('ready');
      t = setInterval(look, EVERY);
      document.addEventListener('visibilitychange', look);
      look();
    })().catch((e) => (console.warn('[map]', e), gone || setState('broken')));
    return () => {
      gone = true;
      clearInterval(t);
      document.removeEventListener('visibilitychange', look);
      map.current?.stop();
      map.current = null;
      box.current?.replaceChildren();
      setState('');
    };
  }, [router, city]);

  /** Somebody has picked something on the map. */
  function choose(what: Picked) {
    ask('');
    setPicked(what?.taxi ? { ...what, licence: now.current.find((d) => d.id === what.taxi)?.licence } : what);
  }
  /** Or in the list, or by a link: the map has to be in sight for that. */
  const pick = (d: Driver) => (ask(''), setPicked({ taxi: d.id, licence: d.licence }), scrolls(list.current!) && paper.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  const line = (id = picked?.taxi) => list.current?.querySelector<HTMLElement>(`[data-id="${id}"]`);

  useEffect(() => { // a link to a cab, as in what is on every page about the radio. The same page does not hear of it: Next only changes the address
    const to = (hash: string) => {
      const licence = +(/^#taxi-(\d+)$/.exec(hash)?.[1] || 0), d = licence && now.current.find((o) => o.licence === licence);
      if (d) pick(d);
      else if (licence) setPicked({ taxi: '', licence });
    };
    const click = (e: MouseEvent) => { const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#taxi-"]'); if (a) to(a.hash); };
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) setPicked(null);
      if (/^\d$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !(e.target as Element).closest('input, textarea, select')) field.current?.focus({ preventScroll: true }); // who hears a number on the radio only has to type it: it goes into the search
    };
    to(location.hash);
    document.addEventListener('click', click);
    document.addEventListener('keydown', key);
    return () => (document.removeEventListener('click', click), document.removeEventListener('keydown', key));
  }, []);

  const on = picked?.taxi;
  useLayoutEffect(() => { // its line opens. The one that was open closes, and whoever has pressed on one below it still has the mouse on it
    const l = list.current, li = on && line(on);
    if (l && li && scrolls(l)) {
      if (stood.current !== null) l.scrollTop += li.getBoundingClientRect().top - stood.current;
      const top = li.offsetTop, low = top + li.offsetHeight + UNDER - l.clientHeight;
      if (top < l.scrollTop || low > l.scrollTop) l.scrollTo({ top: Math.min(top, Math.max(low, stood.current === null ? top - UNDER : 0)), behavior: 'smooth' });
    }
    stood.current = null;
  }, [on, !asked]);
  useEffect(() => { // on a phone it comes right under the map, which stays at the top
    if (picked && !scrolls(list.current!)) (card.current || line(picked.taxi))?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [picked]);

  const shown = taxis.filter((t) => String(t.licence).startsWith(asked)).sort((a, b) => +(String(b.licence) === asked) - +(String(a.licence) === asked) || a.since - b.since), found = asked && shown[0]?.id; // whoever has been driving the longest first, and before them the one with just this number
  const m = map.current;
  if (m) (m.picked = picked), (m.mouse = mouse || found || null);
  const time = m?.now || 0, events: Event[] = m?.events || [], checks = m?.checks.length || 0, info = new Map(drivers.map((d) => [d.id, d])), driving = taxis.filter((d) => !d.idle && !d.away).length, payers = drivers.filter((d) => d.bought).length;
  const street = (t: Driver) => (!t.at ? 'Μόλις ξεκινάει' : (m && m.street(...t.at)) || 'Στον δρόμο');
  const taxi = on ? taxis.find((d) => d.id === on) : null, event = picked?.event !== undefined ? events.find((e) => e.id === picked.event) : null;
  const traffic = m?.traffic, jams = traffic?.jams || [], jam = picked?.jam !== undefined ? jams.find((j) => j.id === picked.jam) : null;
  const to = (j: Jam) => (ask(''), setPicked({ jam: j.id }), m?.show(j.x, j.z));
  const move = (e: KeyboardEvent) => { // up and down in the list
    const by = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0, next = by && shown[shown.findIndex((d) => d.id === on) + by];
    if (!next) return;
    e.preventDefault();
    pick(next);
    line(next.id)?.querySelector('button')?.focus({ preventScroll: true });
  };
  const search = (e: FormEvent) => {
    e.preventDefault();
    if (!asked || !shown[0]) return;
    flushSync(() => pick(shown[0]));
    line(shown[0].id)?.querySelector('button')?.focus({ preventScroll: true }); // and out of the field: C is for the radio again, and up and down for the list
  };
  const shut = <button className="plain close" aria-label="Κλείσιμο" title="Esc" onClick={() => setPicked(null)}>✕</button>;
  return (
    <section className="big">
      <div className="paper" ref={paper}>
        <div ref={box} />
        {state !== 'ready' && <p className={state ? 'note bad' : 'soft'} role="status">{state ? 'Ο χάρτης δεν φόρτωσε. Ανανεώστε τη σελίδα.' : 'Φορτώνει ο χάρτης…'}</p>}
        {m && (
          <div className="tools">
            <button className="plain" aria-label="Πιο κοντά" onClick={() => m.step(1.7)}>+</button>
            <button className="plain" aria-label="Πιο μακριά" onClick={() => m.step(1 / 1.7)}>−</button>
            <button className="plain" onClick={() => m.everybody()}>Όλα τα ταξί</button>
            {jams.length > 0 && <button className="plain jam" onClick={() => to(jams[(jams.findIndex((j) => j.id === picked?.jam) + 1) % jams.length])}>{jams.length === 1 ? '1 μποτιλιάρισμα' : `${jams.length} μποτιλιαρίσματα`}</button>}
            {taxi && !held && <button className="plain on" onClick={() => m.back()}>Πίσω στο ταξί {taxi.licence}</button>}
          </div>
        )}
      </div>
      <div className="side">
        {picked && !taxi && (on !== undefined || (m && (event || picked.jam !== undefined || picked.x !== undefined))) && (
          <section className="card" aria-live="polite" ref={card}>
            {shut}
            {on !== undefined ? (
              <>
                <h2>Ταξί {picked.licence}</h2>
                <p>Δεν οδηγεί πια.</p>
                {on && <div className="also"><Who id={on}>Δείτε τον παίκτη</Who>{radio && <Said id={on} />}</div>}
              </>
            ) : event ? (
              <>
                <h2>{event.title}</h2>
                <p>{event.where[0].toUpperCase() + event.where.slice(1)}<br />{when(event, time)}</p>
                <Go city={city} spot={stand(m!.nav, event.mid.x, event.mid.z)}>Οδηγήστε εκεί κοντά</Go>
              </>
            ) : picked.jam !== undefined ? (
              <>
                <h2>{jam ? jam.street || 'Μποτιλιάρισμα' : 'Η κίνηση άνοιξε'}</h2>
                {jam ? (
                  <>
                    <p>Στέκονται {stands(jam, time)}. Ουρά υπάρχει από τις {at(jam.since, CLOCK)}.{jam.big > 0 && ` Τα ${jam.big === 1 ? 'ένα είναι λεωφορείο' : `${jam.big} είναι λεωφορεία`}.`}</p>
                    {jam.taxis.length > 0 && <p>Κολλημένα εκεί: {jam.taxis.map((n) => <button key={n} className="plain" onClick={() => { const d = taxis.find((t) => t.licence === n); if (d) pick(d); }}>Ταξί {n}</button>)}</p>}
                    <Go city={city} spot={stand(m!.nav, jam.x, jam.z)}>Οδηγήστε εκεί κοντά</Go>
                  </>
                ) : <p>Τα αυτοκίνητα προχώρησαν, ή δεν οδηγεί πια κανείς εκεί κοντά.</p>}
              </>
            ) : (
              <>
                <h2>{picked.spot?.street || 'Εδώ'}</h2>
                <Go city={city} spot={picked.spot || null}>Οδηγήστε από εδώ</Go>
              </>
            )}
          </section>
        )}
        <div className="top">
          <h2 className={driving ? 'live' : 'live none'} role="status">{said === null ? 'Ο διακομιστής της πόλης δεν απαντάει' : driving === 1 ? 'Οδηγεί 1' : `Οδηγούν ${driving}`}{payers > 0 && <span className="soft">{payers === 1 ? 'έχει πληρώσει 1' : `έχουν πληρώσει ${payers}`}</span>}</h2>
          <form role="search" onSubmit={search}>
            <input ref={field} type="search" inputMode="numeric" enterKeyHint="search" autoComplete="off" placeholder="Αριθμός ταξί" aria-label="Αριθμός ταξί" title="Πληκτρολογήστε τον αριθμό και Enter" value={asked} onChange={(e) => ask(e.target.value.replace(/\D/g, '').slice(0, 4))} onKeyDown={(e) => e.key === 'Escape' && asked && (e.preventDefault(), ask(''))} />
          </form>
        </div>
        {asked && !shown.length && <p className="soft" role="status">Δεν οδηγεί ταξί με αυτόν τον αριθμό.</p>}
        <ul className="cabs" ref={list} onKeyDown={move} onPointerLeave={() => setMouse(null)}>
          {shown.map((t) => {
            const d = info.get(t.id), open = t.id === on;
            return (
              <li key={t.id} data-id={t.id} className={open ? 'on' : t.id === (mouse || found) ? 'at' : undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setMouse(t.id)}>
                <button className="who" aria-expanded={open} onClick={(e) => (open ? setPicked(null) : ((stood.current = e.currentTarget.getBoundingClientRect().top), pick(t)))}>
                  <Plate t={t} />
                  <span><b>{street(t)}</b>{d && <Signs d={d} />}<small suppressHydrationWarning>{[long(Date.now() - t.since), does(t) + (open ? goes(t) : ''), d && (open ? rode(d.rides).join('') : d.rides.all > 0 && rode(d.rides)[0]), radio && t.quiet && 'εκτός ασυρμάτου'].filter(Boolean).join(' · ')}</small></span>
                </button>
                {open && (
                  <div className="about">
                    {shut}
                    {t.trip && m && (
                      <dl>
                        <dt>Από</dt><dd>{t.trip.street || m.street(...t.trip.from)}</dd>
                        <dt>Προς</dt><dd>{t.trip.name || m.street(...t.trip.to)}</dd>
                      </dl>
                    )}
                    <Rest>{[...lasts(d?.pass || null, t.paid), radio && !t.quiet && (t.radio ? 'ακούει τον ασύρματο' : 'έχει κλειστό τον ασύρματο')]}</Rest>
                    <Acts id={t.id} licence={t.licence} quiet={t.quiet} />
                    <div className="also">{radio && <Said id={t.id} />}{t.at && m && <Go city={city} plain spot={stand(m.nav, ...t.at)}>Οδηγήστε δίπλα του</Go>}</div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <footer>
        {jams.length > 0 && (
          <ul className="events jams">{jams.map((j) => (
            <li key={j.id}><button className="plain" aria-pressed={picked?.jam === j.id} onClick={() => (picked?.jam === j.id ? setPicked(null) : to(j))}><b>Μποτιλιάρισμα</b> {j.street}<small>{[stands(j, time), inside(j.taxis)].filter(Boolean).join(' · ')}</small></button></li>
          ))}</ul>
        )}
        {traffic && <p className="soft small">{flows(traffic)}{traffic.past.length > 0 && <> Πέρασαν: {traffic.past.slice(0, OVER).map((o) => `${o.street || 'χωρίς όνομα'} ${at(o.since, CLOCK)}–${at(o.until, CLOCK)}, ως ${o.most} αυτοκίνητα`).join(' · ')}.</>}</p>}
        {events.length > 0 && (
          <ul className="events">{events.map((e) => (
            <li key={e.id}><button className="plain" aria-pressed={picked?.event === e.id} onClick={() => (picked?.event === e.id ? setPicked(null) : (setPicked({ event: e.id }), m?.show(e.mid.x, e.mid.z)))}><b>{e.title}</b> {e.where}<small>{when(e, time)}</small></button></li>
          ))}</ul>
        )}
        <ul className="signs">
          <li><i className="free">7</i>Ελεύθερο</li>
          <li><i className="ride">7</i>Με πελάτη</li>
          <li><i>7</i>Λείπει ο οδηγός</li>
          <li><i className="shut" />Κλειστός δρόμος</li>
          <li><i className="crowd" />Πορεία</li>
          <li><i className="tram" />Τραμ</li>
          {traffic && <><li><i className="tough" />Αργή κίνηση</li><li><i className="stuck" />Σταματημένη κίνηση</li></>}
          {checks > 0 && <li><i className="check" />Αλκοτέστ, {checks} τώρα</li>}
          {m && <li className="soft">Στην πόλη είναι {clock(m.hour)}{m.rains && ' και βρέχει'}.<Only> Πατήστε όπου θέλετε στον χάρτη για να οδηγήσετε από εκεί.</Only></li>}
        </ul>
      </footer>
    </section>
  );
}
