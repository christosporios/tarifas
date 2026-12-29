'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Desk } from '@/src/game/desk.js';
import type { BASE } from '@/src/game/wire.js';
import { type N, onAsked, plays, talks } from './hears';
import { useEdits } from './only';
import { Who } from './player';
import { CHANNEL } from './say';

type Now = { on: boolean; up: boolean; silent: boolean; opening: boolean; asking: boolean; theirs: number | typeof BASE | null; channel: N; two: boolean; three: boolean; why?: string; mine: number | false; all: boolean; wide: boolean; far: { name: string; mine: boolean; ears: number; deaf: string }[]; ears: number; note: string; lost: string };
type Town = { id: string; name: string };
const FIRST: Now = { on: false, up: false, silent: false, opening: false, asking: false, theirs: null, channel: 1, two: false, three: false, mine: false, all: false, wide: false, far: [], ears: 0, note: '', lost: '' }; // until its code is here
const FIELD = 'input:not([type=checkbox], [type=radio]), textarea, select'; // where a C is a letter
const READ = 8000; // milliseconds for a note: after that it says again who speaks
const LATELY = 120_000; // milliseconds: a number goes on to another driver, so after a while it may not be who spoke any more
const AT = 'tarifas-air'; // which city's drivers, kept from one visit to the next
const voice = async () => {
  const r = await fetch('/admin/voice', { cache: 'no-store' });
  return r.ok ? r.text() : null;
};

/** What the drivers of one city say to each other, live, and it goes on from one page of /admin to the next, also where the browser loads that one anew. Nothing of it is kept. An admin who holds the button, or C as in the game, speaks to those on the channel that is on in that city. For an announcement they ask for all channels, or for all cities, or for both, each time anew.
    Every city has channels of its own, of which the second is only there while the first is full. Which one this is on does not follow the page: it is chosen here, or on the page of the wireless, and stays. */
export function Listen({ cities }: { cities: Town[] }) {
  const [city, be] = useState<string | null>(null), go = useRef<N | 0>(0); // go: the channel to begin with, because it was on in the city before, or 0
  useEffect(() => be(cities.find((c) => c.id === localStorage.getItem(AT))?.id || cities[0].id), [cities]); // not before the page is there: the server does not know
  const move = (to: string, n: N | 0) => ((go.current = n), localStorage.setItem(AT, to), be(to));
  useEffect(() => onAsked((c, n) => void (c && c !== city && move(c, n)))); // from a button on the page. The one for the city that is on is heard below
  return city && <Air key={city} city={city} cities={cities} go={go}>{(on) => cities.length > 1 && <select aria-label="Ο ασύρματος ποιας πόλης" value={city} onChange={(e) => move(e.target.value, on ? 1 : 0)}>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>}</Air>;
}
function Air({ city, cities, go, children }: { city: string; cities: Town[]; go: { current: N | 0 }; children: (on: boolean) => React.ReactNode }) {
  const edits = useEdits(), router = useRouter(), set = useRef<Desk>(null), towns = useRef(cities), [now, tell] = useState<Now | null>(null), [last, keep] = useState<number | null>(null), [fell, fall] = useState(false), theirs = now?.theirs;
  useEffect(() => {
    let left = false;
    void import('@/src/game/desk.js').then(({ Desk }) => { // not above: it wants the address of the page, and the server has none
      if (left) return;
      const l = (set.current ??= new Desk(voice, city, towns.current.filter((c) => c.id !== city))) as Desk & Now;
      l.show = () => (tell({ on: l.on, up: l.up, silent: l.silent, opening: l.opening, asking: l.asking, theirs: l.theirs, channel: l.channel || 1, two: !!l.two, three: !!l.three, why: l.why, mine: l.mine, all: l.all, wide: l.wide, far: l.far.map(({ name, mine, ears, deaf }) => ({ name, mine, ears, deaf })), ears: l.ears, note: l.note, lost: l.on ? l.lost : '' }), typeof l.theirs === 'number' && keep(l.theirs), plays(l.on ? city : '', l.channel || 1), talks(!!l.mine || l.asking || l.opening));
      l.gone = () => router.refresh(); // somebody has switched it off
      if (go.current) l.to(go.current), (go.current = 0);
      else l.back();
      l.show();
    }).catch((e) => (console.error(e), fall(true)));
    let c = false; // is down
    const let_go = () => ((c = false), void set.current?.release()); // of the button, wherever the finger is by then
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return void (c && let_go()); // ⌘C copies. And as long as ⌘ is down a Mac does not say that another key was let go
      if (!edits || e.code !== 'KeyC' || (e.target as Element).closest?.(FIELD)) return;
      e.preventDefault();
      if (!e.repeat) (c = true), void set.current?.press();
    };
    const up = (e: KeyboardEvent) => e.code === 'KeyC' && c && let_go();
    const wake = () => set.current?.wake(), leave = () => set.current?.leave();
    addEventListener('blur', let_go);
    addEventListener('keydown', key), addEventListener('keyup', up);
    addEventListener('click', wake, true), addEventListener('keydown', wake, true);
    addEventListener('pagehide', leave);
    const deaf = onAsked((c, n) => void (!c ? set.current?.turn(false) : c === city && set.current?.to(n)));
    return () => {
      left = true;
      deaf();
      removeEventListener('blur', let_go);
      removeEventListener('keydown', key), removeEventListener('keyup', up);
      removeEventListener('click', wake, true), removeEventListener('keydown', wake, true);
      removeEventListener('pagehide', leave);
      set.current?.turn(false);
      talks(false);
    };
  }, [router, city, go]);
  useEffect(() => {
    if (theirs || !last) return;
    const t = setTimeout(() => keep(null), LATELY);
    return () => clearTimeout(t);
  }, [theirs, last]);
  const note = now?.note;
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => set.current?.say(''), READ);
    return () => clearTimeout(t);
  }, [note]);
  if (fell) return <div className="listen" data-now="off"><p role="alert">Ο ασύρματος δεν φόρτωσε</p><button type="button" onClick={() => location.reload()}>Φορτώστε ξανά τη σελίδα</button></div>;
  const { on, up, silent, opening, asking, channel, two, three, why, mine, all, wide, far, ears } = now || FIRST, name = cities.find((c) => c.id === city)!.name;
  const many = cities.length > 1, to = all ? 'σε όλα τα κανάλια' : `στο ${channel}`, town = many ? (wide ? 'όλες οι πόλεις' : name) : '', where = town ? `${to}, ${town}` : to;
  const hearing = ears + far.reduce((n, f) => n + f.ears, 0), each = [`${name} ${ears}`, ...far.map((f) => `${f.name} ${f.deaf || (f.mine ? f.ears : '…')}`)].join(', ');
  const speak = asking && up, busy = !now || asking || !!mine, press = () => void set.current?.press(), release = () => void set.current?.release();
  // what the display says: a small line, and under it a large one
  const [small, large]: [React.ReactNode, React.ReactNode] = !now ? ['', 'Φορτώνει…'] : mine ? [wide ? each : `Μιλάτε ${where}`, hearing ? `Σας ${hearing === 1 ? 'ακούει' : 'ακούν'} ${hearing}` : 'Δεν σας ακούει κανείς'] : speak ? [where, 'Μιλήστε'] : opening ? ['', 'Ανοίγει το μικρόφωνο…'] : note ? ['', note]
    : !on ? why ? ['', why] : ['', 'Δεν ακούτε τώρα'] : !up ? ['', 'Συνδεόμαστε…'] : silent ? ['', 'Πατήστε οπουδήποτε για να ακούσετε'] : typeof theirs === 'string' ? ['Μιλάει', 'Το κέντρο'] : last ? [theirs ? 'Μιλάει τώρα' : 'Τελευταίο μίλησε', <Who key="who" licence={last} city={city}>Ταξί {last}</Who>] : ['', 'Δεν μιλάει κανείς'];
  const shut = (n: N) => on && ((n === 2 && !two) || (n === 3 && !three));
  return (
    <div className="listen" data-now={mine || speak ? 'mine' : !on ? 'off' : theirs ? 'theirs' : 'on'}>
      {now?.lost && <p className="lost" role="status">{now.lost}</p>}
      <div className="set">
        <button type="button" className="power" disabled={!now} aria-label={on ? 'Σταματήστε να ακούτε τον ασύρματο' : 'Ακούστε τον ασύρματο'} onClick={() => set.current?.turn(!on)}><svg viewBox="0 0 24 24" aria-hidden="true">{on ? <rect x="6" y="6" width="12" height="12" rx="2" /> : <path d="M8 5.2v13.6L19 12z" />}</svg><span>{on ? 'Στοπ' : 'Ακούστε'}</span></button>
        <div className="says"><span className="waves" aria-hidden="true"><i /><i /><i /><i /></span><p role="status">{small && <small>{small} </small>}<b>{large}</b></p></div>
      </div>
      <div className="hears" role="group" aria-label="Τι ακούτε">
        <div className="top"><h2>{on ? 'Ακούτε' : 'Ακούστε'}</h2>{children(on)}</div>
        <div className="ways" role="group" aria-label="Κανάλι">{([1, 2, 3] as const).map((n) => <button key={n} type="button" aria-pressed={on && n === channel} data-shut={shut(n) ? '' : undefined} aria-label={`Κανάλι ${n}, ${CHANNEL[n]}${shut(n) ? ', κλειστό τώρα' : ''}`} disabled={busy} onClick={() => set.current?.to(n)}><b>{n}</b><span>{shut(n) ? 'Κλειστό' : CHANNEL[n]}</span></button>)}</div>
      </div>
      {edits && <div className="speaks" role="group" aria-label="Σε ποιους μιλάτε">
        <div className="top"><h2>Μιλάτε</h2>
          <Either label="Σε ποια κανάλια" one={`Στο ${channel}`} every="Σε όλα τα κανάλια" is={all} off={busy} pick={(v) => set.current?.every(v)} />
          {many && <Either label="Σε ποιες πόλεις" one={name} every="Όλες οι πόλεις" is={wide} off={busy} pick={(v) => set.current?.widen(v)} />}
        </div>
        <button
          type="button" className="hold" data-far={all || wide ? '' : undefined} disabled={!now} aria-keyshortcuts="C" title={`Σας ακούν όσοι έχουν ανοιχτό τον ασύρματο ${where}. Στο παιχνίδι γράφει «Κέντρο».`}
          onPointerDown={(e) => e.button || (e.currentTarget.setPointerCapture(e.pointerId), press())} onPointerUp={release} onPointerCancel={release} onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), e.repeat || press())} onKeyUp={(e) => (e.key === ' ' || e.key === 'Enter') && release()} onBlur={release}
        ><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></svg><span>{mine || speak ? 'Αφήστε για να κλείσει' : <>Κρατήστε και μιλήστε <b>{where}</b></>}</span><kbd>C</kbd></button>
      </div>}
    </div>
  );
}
/** Whom they speak to next time: the one that they hear, or for an announcement every one. After that it goes back to the one by itself. */
function Either({ label, one, every, is, off, pick }: { label: string; one: string; every: string; is: boolean; off: boolean; pick: (every: boolean) => void }) {
  return <div className="either" role="group" aria-label={label}>{[one, every].map((t, i) => <button key={i} type="button" className={i ? 'every' : undefined} aria-pressed={is === !!i} disabled={off} title={i ? 'Για ανακοινώσεις: ισχύει για μία φορά και μετά γυρίζει μόνο του' : undefined} onClick={() => is === !!i || pick(!!i)}>{t}</button>)}</div>;
}
