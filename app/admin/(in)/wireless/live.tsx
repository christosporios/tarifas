'use client';
// The page of all that was said, as it is being said: who speaks opens a line of their own, which draws their voice until they let go and turns into their words when those are there.
import { useRouter } from 'next/navigation';
import { type ReactNode, createContext, useContext, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { BASE } from '@/src/game/wire.js';
import { hear, speaking, useHears } from '../hears';
import { Who } from '../player';
import { CHANNEL, CLOCK, ago, at, n1 } from '../say';
import { type Turn, airOf, watch } from './air';
import { WHILE, heat, redness } from './heat';
import { Way } from './way';

type Seen = { up: boolean; turns: Turn[]; more: string[]; from: number }; // more: the cities with a second or a third channel now, as «athens 2»
const Now = createContext<Seen>({ up: false, turns: [], more: [], from: 0 });

/** cities: whose wireless is on. from: when the server began to make this page. What was ready before that is among its lines, or had not a word in it. written: whether anybody writes the words down. looks: whether new lines belong on this page. */
export function Live({ cities, from, written, looks, children }: { cities: string[]; from: number; written: boolean; looks: boolean; children: ReactNode }) {
  const router = useRouter(), [, changed] = useReducer((n: number) => n + 1, 0), [here, come] = useState(false), all = cities.join(' ');
  useEffect(() => (come(true), watch(all.split(' ').filter(Boolean), changed)), [all]);
  const airs = here ? cities.flatMap((c) => airOf(c).all) : [], turns = airs.flatMap((a) => a.turns).filter((t) => t.secs === undefined || (written && !(t.said && t.said < from))).sort((a, b) => b.from - a.from), last = Math.max(0, ...airs.flatMap((a) => a.turns.map((t) => t.said || 0)));
  useEffect(() => { if (looks && last > from && !document.hidden && !speaking()) router.refresh(); }, [router, looks, last, from]);
  return <Now value={{ up: !!airs.length && airs.every((a) => a.channel > 1 || a.up), turns, more: airs.flatMap((a) => (a.channel > 1 ? [`${a.city} ${a.channel}`] : [])), from }}>{children}</Now>;
}

/** A voice, a tenth of a second in each stroke. last: only so many of them. */
function Wave({ of, last = 1e4 }: { of: number[]; last?: number }) {
  const skip = Math.max(0, of.length - last);
  return <span className="wave" aria-hidden="true">{of.slice(skip).map((v, i) => <i key={i + skip} style={{ '--v': v.toFixed(2) } as React.CSSProperties} />)}</span>;
}
const long = (t: Turn) => `${Math.max(1, Math.round(t.secs ?? (performance.now() - t.from) / 1000))}″`;
const Plate = ({ of: { who, city } }: { of: Turn }) => (typeof who === 'number' ? <Who licence={who} city={city} /> : <span className="plate base">{BASE}</span>);

/** A channel as the server knows it. on: how many drivers have it on, or null if the city does not answer. hour: lines of the last hour. last: when somebody was last heard, or 0. full: which part of the last five minutes somebody was speaking there, if the city says so. */
export type Side = { on: number | null; hour: number; last: number; full?: number };
/** drive: how many drive there now, and how many of them have paid, or null if the city does not say so. second: since when there is a second channel, or 0. third: whether whoever has driven for long has one. opens: how full the first has to be for that, 0 to 1, if it opens by itself. shut: why there is none, in a few words. */
export type Town = { id: string; name: string; drive: { all: number; payers: number } | null; sides: Side[]; second: number; third: boolean; opens?: number; shut: string };
const percent = (part: number) => `${Math.round(part * 100)}%`;
/** What is on the air: the cities, and in each its channels, also one that is closed now. A press on a channel plays it. struck: when the strikes of the last minutes were (recent in heat.ts). feet: what else belongs to a city, by its id. */
export function Channels({ towns, struck, feet }: { towns: Town[]; struck: Record<string, number[]>; feet?: Record<string, ReactNode> }) {
  const { turns, up, more, from } = useContext(Now), plays = useHears(), now = useClock(from);
  return (
    <div className="airs">
      {towns.map(({ id, name, sides, second, third, opens, shut }) => (
        <section key={id} data-city={id} aria-label={name}>
          <span className="sign">{name}</span>
          {([1, 2, 3] as const).map((n) => {
            const { on, hour, last, full } = sides[n - 1], strikes = struck[`${id} ${n}`] || [], open = n === 1 || (up ? more.includes(`${id} ${n}`) : n === 2 ? !!second : third);
            if (!open) return <div key={n} className="side" data-shut=""><Way n={n} /><b>{CHANNEL[n]}</b><p>Κλειστό τώρα</p><p className="is">{n === 2 ? shut : third ? 'Η πόλη δεν απαντάει' : 'Το έχετε κλείσει'}</p></div>;
            const those = turns.filter((t) => t.city === id && (t.channel === n || t.all)), turn = those.find((t) => t.secs === undefined) ?? those[0], speaks = turn && turn.secs === undefined, mine = plays(id, n), press = () => (mine ? hear('') : hear(id, n)), bad = strikes.filter((at) => now - at < WHILE).length;
            return (
              <div key={n} className="side" data-air={speaks ? '' : undefined} data-on={mine ? '' : undefined} style={{ '--red': percent(redness(heat(strikes, now))) } as React.CSSProperties}>
                <Way n={n} /><b>{CHANNEL[n]}{n === 2 && second > 0 && <i> από τις {at(second, CLOCK)}</i>}</b>
                <p>{on !== null && <>{n1(on)} {on === 1 ? 'ακούει' : 'ακούν'}<i> · </i></>}<i>{n1(hour)} {hour === 1 ? 'γραμμή' : 'γραμμές'} την ώρα</i></p>
                <div className="is">{speaks ? <><Plate of={turn} /><Wave of={turn.voice} last={36} /><span className="long">{long(turn)}</span></> : turn ? <><Plate of={turn} />μόλις μίλησε</> : !last ? 'Κανείς δεν έχει μιλήσει' : now - last < 60e3 ? 'Μόλις μίλησαν' : `Ησυχία εδώ και ${ago(now - last)}`}</div>
                {full !== undefined && <div className="full" onClick={press} title={`Τα τελευταία 5 λεπτά κάποιος μιλούσε το ${percent(full)} του χρόνου.${n === 1 && opens ? ` Στο ${percent(opens)} ανοίγει και το 2.` : ''}${bad ? ` Στο ίδιο διάστημα ${bad === 1 ? 'δόθηκε 1 προειδοποίηση' : `δόθηκαν ${bad} προειδοποιήσεις`}.` : ''}`}><span><i style={{ width: percent(Math.min(1, full)) }} />{n === 1 && opens && <em style={{ left: percent(opens) }} />}</span>{percent(full)}<i> γεμάτο</i></div>}
                <button type="button" className="hear" aria-pressed={mine} title={mine ? 'Σταματήστε τον ήχο' : 'Ακούστε το ζωντανά'} aria-label={`${mine ? 'Σταματήστε' : 'Ακούστε'} το κανάλι ${n}: ${name}`} onClick={press}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />{mine ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}</svg>
                </button>
              </div>
            );
          })}
          {feet?.[id]}
        </section>
      ))}
    </div>
  );
}
/** The time by the server's clock, which nobody sees change by less than a few seconds. */
function useClock(from: number) {
  const [now, set] = useState(from);
  useEffect(() => {
    const ahead = from - Date.now(), t = setInterval(() => set(Date.now() + ahead), 5000);
    set(from);
    return () => clearInterval(t);
  }, [from]);
  return now;
}

/** Whether we hear of it at once. */
export function Up() {
  const { up } = useContext(Now);
  return <span className={up ? 'pill beat' : 'pill off'}><i className={up ? 'dot' : 'dot off'} />{up ? 'Ζωντανά' : 'Συνδεόμαστε…'}</span>;
}

const SLIDE = { duration: 380, easing: 'cubic-bezier(.2, .8, .2, 1)' }, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The lines, those that are being said above the others. day: today, which they stand under; not given where the latest is not what somebody looks at, and then they are left out. town: also says in which city each is. city, channel: only of this one. */
export function Stream({ day, city, channel, town, children }: { day?: string; city?: string; channel?: 1 | 2 | 3; town?: Record<string, string>; children: ReactNode }) {
  const seen = useContext(Now), turns = day ? seen.turns.filter((t) => (!city || t.city === city) && (!channel || t.channel === channel || t.all)) : [], box = useRef<HTMLUListElement>(null), were = useRef(new Map<Element, number>()), [missed, miss] = useState(0), said = turns.map((t) => t.key).join(' ');
  useLayoutEffect(() => { // what is there already moves to its new place, and what is new is written into it
    const ul = box.current!, old = were.current, top = ul.getBoundingClientRect().top, seen = top >= 0, still = calm();
    let shift = 0, fresh = 0;
    were.current = new Map([...ul.children].map((li) => [li, (li as HTMLElement).offsetTop]));
    if (!old.size) return;
    for (const [li, y] of were.current) {
      const was = old.get(li);
      if (was !== undefined) shift ||= y - was;
      else if (li.matches('.line:not(.now)')) fresh++;
      if (still || !seen || top + y > innerHeight * 1.5) continue;
      if (was !== undefined) y !== was && li.animate([{ transform: `translateY(${was - y}px)` }, { transform: 'none' }], { ...SLIDE, composite: 'add' });
      else if (li.matches('.line:not(.now)')) {
        li.animate([{ backgroundColor: '#fdf0c4' }, { backgroundColor: '#fdf0c400' }], { duration: 2600, easing: 'ease-in' });
        li.querySelector('.words')?.animate([{ clipPath: 'inset(-2px 100% -2px 0)' }, { clipPath: 'inset(-2px 0 -2px 0)' }], { duration: 700, easing: 'cubic-bezier(.3, .1, .3, 1)' });
      }
    }
    if (seen) return;
    if (fresh) miss((n) => n + fresh);
    if (shift && !CSS.supports('overflow-anchor: auto')) scrollBy(0, shift); // whoever reads further down goes on reading. The others do that by themselves
  }, [children, said]);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => e.isIntersecting && miss(0));
    o.observe(box.current!.closest('section')!.querySelector('header')!);
    return () => o.disconnect();
  }, []);
  return (
    <>
      <div className="newer" role="status">{day && missed > 0 && <button type="button" onClick={() => document.getElementById('log')?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })}>↑ {missed === 1 ? 'Μία νέα γραμμή' : `${missed} νέες γραμμές`}</button>}</div>
      <ul className="log talk" ref={box} data-towns={town ? '' : undefined}>
        {day && <li className="day">{day}</li>}
        {turns.map((t) => (
          <li key={t.key} className="line now" data-city={t.city} data-wait={t.secs !== undefined ? '' : undefined}>
            <span className="time"><i className="dot" />{t.secs === undefined ? 'τώρα' : 'μόλις'}</span>
            {town && <span className="sign">{town[t.city]}</span>}
            <Way n={t.all ? 0 : t.channel} />
            <Plate of={t} />
            <div className="words"><Wave of={t.voice} />{t.secs !== undefined && <span className="soft">γράφεται…</span>}</div>
            <span className="secs"><span className="long">{long(t)}</span></span>
          </li>
        ))}
        {children}
      </ul>
    </>
  );
}
