'use client';
import { useEffect, useRef, useState } from 'react';
import type { Waiting } from '@/lib/riders';
import type { Pays } from '@/server/riders';
import { FOLK, one } from '@/src/game/folk.js';
import { STARS } from '@/src/game/riders.js';
import { Line, type Ride } from './line';
import { type Deaf, Trial, deaf as reason, microphone } from './mic';
import type { Small } from './map';

const EVERY = 4000, SOON = 1000, MOST = 20_000; // milliseconds between two questions, while they have to answer, and after many that went wrong
const NO: Record<string, string> = {
  off: 'Οι κούρσες με followers είναι κλειστές αυτή τη στιγμή.', closed: 'Η λίστα είναι κλειστή. Ανοίγει όσο ο streamer είναι live.', full: 'Η λίστα γέμισε. Δοκιμάστε σε λίγο.',
  kept: 'Δεν μπορείτε να μπείτε όσο είστε εκτός ασυρμάτου ή εκτός παιχνιδιού.', thrown: 'Ο streamer σάς έχει αποκλείσει από το ταξί του.', login: 'Η σύνδεση με το Twitch δεν ολοκληρώθηκε. Δοκιμάστε ξανά.', follow: 'Μπαίνουν μόνο όσοι ακολουθούν το κανάλι στο Twitch. Ακολουθήστε το και δοκιμάστε ξανά.',
};
const END: Record<string, [string, string]> = {
  paid: ['Φτάσατε!', ''], thrown: ['Σας κατέβασε', 'Ο streamer τερμάτισε την κούρσα. Μπορείτε να ξαναμπείτε στη λίστα.'], left: ['Κατεβήκατε', 'Η κούρσα τελείωσε.'], off: ['Τέλος κούρσας', 'Οι κούρσες με followers έκλεισαν.'],
  rules: ['Τέλος κούρσας', 'Ο αυτόματος έλεγχος σάς έβγαλε για όσα είπατε. Ισχύουν οι κανόνες του ασυρμάτου.'], lost: ['Χάθηκε η σύνδεση', 'Η κούρσα τελείωσε, γιατί ένας από τους δύο αποσυνδέθηκε.'],
};
const AS = 'tarifas-folk'; // who they want to be, kept in their browser
const chosen = () => { try { const v = localStorage.getItem(AS); return v === null ? Math.floor(Math.random() * FOLK.length) : one(+v); } catch { return 0; } };
const euro = (v: number) => `${v.toFixed(2).replace('.', ',')} €`;
const ask = async (what: string, body: object): Promise<Waiting> => {
  const r = await fetch(`/twitch/${what}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`${what} ${r.status}`);
  return r.json();
};

export function Rider({ login, name, no, mine }: { login: string; name: string; no: string; mine: boolean }) {
  const [is, setIs] = useState<Waiting | null>(null), [agreed, setAgreed] = useState(false), [place, setPlace] = useState<number | null>(null), [ride, setRide] = useState<Ride | null>(null), [left, setLeft] = useState(false);
  const line = useRef<Line | null>(null), failed = useRef(0);
  const [heard, setHeard] = useState(false), device = useRef<string>(undefined), [deaf, setDeaf] = useState(false); // heard: this page has tried their microphone. deaf: it was gone when they wanted to get in

  const [as, setAs] = useState(0);
  useEffect(() => setAs(chosen()), []);
  const be = (n: number) => { setAs(n); try { localStorage.setItem(AS, `${n}`); } catch {} };

  // as long as they wait the page asks how it stands. During a ride it is the city that says it
  const riding = !!ride;
  useEffect(() => {
    if (riding || mine) return;
    let t: ReturnType<typeof setTimeout>, on = true;
    const look = async () => {
      const said = await ask('wait', { to: login, heard }).then((v) => ((failed.current = 0), v), () => (failed.current++, null));
      if (!on) return;
      if (said) setIs(said);
      if (said?.is !== 'out') t = setTimeout(look, said?.is === 'called' ? SOON : Math.min(MOST, EVERY * 2 ** Math.max(0, failed.current - 1)));
    };
    void look();
    return () => { on = false; clearTimeout(t); };
  }, [login, riding, mine, left, heard]);
  useEffect(() => () => line.current?.close(), []);
  // they are most likely looking at the stream, in another tab
  const called = is?.is === 'called' && !ride;
  useEffect(() => {
    if (!called) return;
    const was = document.title;
    document.title = '● Σας πήρε! Πατήστε εδώ';
    navigator.vibrate?.([200, 100, 200]);
    return () => { document.title = was; };
  }, [called]);

  const board = (w: Waiting) => { if (w.is === 'comes' && !line.current) setRide((line.current = new Line(w.city, w.pass, setRide, device.current, as)).now); };
  const does = (what: string, more = {}) => ask(what, { to: login, heard, ...more }).then((w) => (setIs(w), setPlace(null), w)).catch(() => null);
  /** Once more, because it may have gone since they were heard: whoever has none does not come. */
  const come = async () => {
    const A = new AudioContext(), mic = await microphone(A, () => {}, device.current).catch(() => null);
    mic?.close(), void A.close();
    setDeaf(!mic);
    if (!mic) return;
    const w = await does('come', { place });
    if (w) board(w);
  };
  const over = (again: boolean) => { line.current?.close(), (line.current = null); void does(again ? 'again' : 'leave').then(() => (setRide(null), setLeft((v) => !v))); };
  const shell = (children: React.ReactNode, top: React.ReactNode = <a className="name" href="/">ΤΑΡΙΦΑΣ</a>) => <main>{top}{children}</main>;

  if (mine) return shell(<><h1>Το κανάλι σας συνδέθηκε</h1><p>Ανοίξτε το παιχνίδι <b>σε αυτόν τον browser</b>. Αν είναι ήδη ανοιχτό, ξαναφορτώστε τη σελίδα του. Στο μενού του, με το Esc ή το κουμπί «Μενού», θα βρείτε τις «Κούρσες με followers».</p><div className="foot"><a className="btn dark" href="/">Στο παιχνίδι</a></div></>);
  if (ride?.end) return shell(<Ended ride={ride} name={name} stars={(n) => line.current?.stars(n)} over={over} />);
  if (ride && is?.is === 'comes') return <InCab ride={ride} name={name} city={is.city} to={is.to} line={line.current!} />;
  if (is?.is === 'comes') return shell(<><h1>Έχετε κούρσα με τον streamer {name}</h1><p>Πάτε: {is.to}. Ο browser θα ζητήσει το μικρόφωνό σας.</p><div className="foot"><button className="dark" onClick={() => board(is)}>Συνέχεια</button></div></>); // the page was loaded again: without a touch there would be no sound
  if (is?.is === 'called') return shell(<>
    <h1>Σας πήρε! Πού πάμε;</h1>
    <div className="places">{is.places.map((p, i) => <button key={p.name} aria-pressed={place === i} onClick={() => setPlace(i)}>{p.name}<span>{p.km.toFixed(1).replace('.', ',')} χλμ.</span></button>)}</div>
    {deaf && <p className="no" role="alert">Δεν βρίσκουμε το μικρόφωνό σας. Χωρίς αυτό δεν μπορείτε να έρθετε.</p>}
    <div className="foot"><button className="dark" disabled={place === null} onClick={() => void come()}>Έρχομαι · {is.secs}</button></div>
  </>);
  if (is?.is === 'mic' || (!heard && (is?.is === 'missed' || is?.is === 'rode'))) return shell(<Try name={name} ok={(id) => { device.current = id, setHeard(true), setDeaf(false); void ask('again', { to: login, heard: true }).then(setIs, () => null); }} leave={() => void does('leave')} />);
  if (is?.is === 'wait') return shell(<>
    <h1>Είστε στη λίστα: {name}</h1>
    <p>{is.waiting === 1 ? 'Περιμένετε μόνο εσείς.' : `Περιμένουν ${is.waiting}.`} Ο streamer βλέπει το όνομά σας στη λίστα. Διαλέγει έναν ή κληρώνει στην τύχη.</p>
    <p><b>Μόλις σας καλέσει, έχετε 15 δευτερόλεπτα να πείτε «Έρχομαι».</b> Κρατήστε τη σελίδα ανοιχτή.</p>
    <fieldset className="folk"><legend>Πώς θα φαίνεστε στο ταξί;</legend>{FOLK.map((f, i) => <label key={f.is}><input type="radio" name="folk" checked={as === i} onChange={() => be(i)} /><img src={`/photo/folk/${i}.webp`} alt={f.is} width={288} height={288} /></label>)}<small>Στο μπλουζάκι γράφει {is.name}.</small></fieldset>
    <p>Σας ακούει όλο το stream και μένει στο βίντεο. Μην πείτε ονόματα, τηλέφωνα ή διευθύνσεις.</p>
    <div className="foot"><button onClick={() => void does('leave')}>Βγείτε από τη λίστα</button></div>
  </>);
  if (is?.is === 'missed' || is?.is === 'rode') return shell(<>
    <h1>{is.is === 'missed' ? 'Σας κάλεσε, αλλά δεν προλάβατε' : 'Η κούρσα τελείωσε'}</h1>
    <p>{is.is === 'missed' ? 'Πέρασαν τα 15 δευτερόλεπτα.' : 'Μπορείτε να ξαναμπείτε στη λίστα. Στην κλήρωση προηγούνται όσοι δεν έχουν μπει ακόμα στο ταξί.'}</p>
    <div className="foot"><button className="dark" onClick={() => void does('again')}>Ξανά στη λίστα</button><button onClick={() => void does('leave').then(() => setLeft((v) => !v))}>Όχι, ευχαριστώ</button></div>
  </>);
  if (!is) return shell(null);
  const why = NO[(is.is === 'out' && is.why) || no];
  return shell(<>
    <h1>Μπείτε στο ταξί: {name}</h1>
    {why && <p className="no" role="alert">{why}</p>}
    <p>Όσο είναι live, παίρνει επιβάτη στο παιχνίδι έναν από όσους περιμένουν εδώ: όποιον διαλέξει ή όποιον κληρώσει. Διαλέγετε πού πάτε και μιλάτε με τη φωνή σας. <b>Χρειάζεστε μικρόφωνο</b>, και το δοκιμάζουμε πριν μπείτε.</p>
    <ul>
      <li><b>Σας ακούει ζωντανά όλο το stream</b> και μένει στο βίντεό του, που εμείς δεν μπορούμε να σβήσουμε.</li>
      <li>Μην πείτε ονόματα, τηλέφωνα ή διευθύνσεις.</li>
      <li>Όσα λέτε ελέγχονται αυτόματα και τα κρατάμε 48 ώρες, όπως στον ασύρματο. Όποιος επιτίθεται σε άλλους χάνει τη φωνή του.</li>
    </ul>
    <div className="foot">
      <label className="agree"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /><span>Είμαι 18 και πάνω, και δέχομαι τους <a href="/oroi" target="_blank">όρους</a></span></label>
      <button className="dark" disabled={!agreed} onClick={() => location.assign(`/twitch/enter?to=${login}&read=1`)}>Σύνδεση με Twitch</button>
      <small>Από το Twitch μαθαίνουμε μόνο ποιοι είστε και αν ακολουθείτε το κανάλι. Το όνομά σας φαίνεται στο stream. <a href="/aporrito" target="_blank">Απόρρητο</a></small>
    </div>
  </>);
}

const MUTE: Record<Deaf, string> = {
  denied: 'Ο browser δεν μας δίνει το μικρόφωνο. Πατήστε το εικονίδιο δίπλα στη διεύθυνση της σελίδας, επιτρέψτε το μικρόφωνο και δοκιμάστε ξανά.', none: 'Δεν βρέθηκε μικρόφωνο. Συνδέστε ένα και δοκιμάστε ξανά.',
  browser: 'Αυτός ο browser δεν δίνει μικρόφωνο. Αντιγράψτε το link και ανοίξτε το στο Chrome ή στο Safari.', busy: 'Το μικρόφωνο το χρησιμοποιεί άλλο πρόγραμμα. Κλείστε το και δοκιμάστε ξανά.',
  other: 'Δεν έχουμε μικρόφωνο. Δώστε άδεια από τις ρυθμίσεις του browser για αυτή τη σελίδα και δοκιμάστε ξανά.',
};
const SOON_HEARD = 6000; // milliseconds after which we say what may be wrong
/** Nobody gets into the list before we have heard them speak. */
function Try({ name, ok, leave }: { name: string; ok: (device?: string) => void; leave: () => void }) {
  const [is, setIs] = useState<'' | 'ask' | 'on' | 'no' | 'late'>(''), [none, setNone] = useState<Deaf>('other'), [copied, setCopied] = useState(''), [far, setFar] = useState(0), [level, setLevel] = useState(0), [all, setAll] = useState<MediaDeviceInfo[]>([]), [own, setOwn] = useState('');
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);
  const start = async (id?: string) => {
    stop.current?.();
    const A = new AudioContext(), trial = new Trial(), tell = (why: string) => void ask('deaf', { why }).catch(() => null);
    let over = false, close = () => {};
    let late: ReturnType<typeof setTimeout> | undefined;
    stop.current = () => { if (over) return; over = true, clearTimeout(late), close(), void A.close(); };
    const mine = stop.current;
    setIs('ask'), setFar(0), setLevel(0);
    void A.resume();
    try {
      const mic = await microphone(A, (_, v) => {
        if (over) return;
        const done = trial.hear(v);
        setLevel(Math.min(1, Math.sqrt(v) * 1.3)), setFar(done);
        if (done === 1) mine(), ok(mic.id);
      }, id);
      if (over) return mic.close();
      close = mic.close;
      setIs('on'), (late = setTimeout(() => !over && (setIs('late'), tell('late')), SOON_HEARD)); // not while the browser still asks whether we may
      setOwn(mic.id || '');
      setAll((await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput' && d.label));
    } catch (e) {
      if (over) return;
      console.warn('[s] microphone:', e);
      const why = reason(e);
      mine(), setIs('no'), setNone(why), tell(why);
    }
  };
  const on = is === 'on' || is === 'late';
  const copy = () => navigator.clipboard.writeText(location.href).then(() => setCopied('✓ Αντιγράφηκε'), () => setCopied(location.href));
  return <>
    <h1>{on ? 'Πείτε κάτι, να σας ακούσουμε' : is === 'ask' ? 'Επιτρέψτε το μικρόφωνο' : 'Δοκιμή μικροφώνου'}</h1>
    <p>{on ? '«Ταξί! Είστε ελεύθερος;»' : is === 'ask' ? 'Ο browser σάς ρωτάει αν επιτρέπετε το μικρόφωνο. Πατήστε «Να επιτρέπεται».' : `Χωρίς μικρόφωνο δεν μπαίνετε στη λίστα: ${name}. Η δοκιμή γίνεται στη συσκευή σας και δεν την ακούει κανείς.`}</p>
    {on && <div className="level" role="progressbar" aria-label="Δοκιμή μικροφώνου" aria-valuenow={Math.round(far * 100)}><i style={{ width: `${far * 100}%` }} /><b style={{ width: `${level * 100}%` }} /></div>}
    {is === 'late' && <p className="no" role="alert">Δεν σας ακούμε ακόμα. Δείτε μήπως είναι σε σίγαση{all.length > 1 ? ' ή διαλέξτε άλλο μικρόφωνο' : ''}, και μιλήστε πιο κοντά.</p>}
    {is === 'no' && <p className="no" role="alert">{MUTE[none]}</p>}
    {on && all.length > 1 && <label className="which">Μικρόφωνο<select value={own} onChange={(e) => void start(e.target.value)}>{all.map((d) => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}</select></label>}
    <div className="foot">{is === 'no' && none === 'browser' && <button className="dark" onClick={() => void copy()}>{copied || 'Αντιγραφή του link'}</button>}{!on && is !== 'ask' && <button className="dark" onClick={() => void start()}>{is === 'no' ? 'Δοκιμάστε ξανά' : 'Δοκιμάστε το μικρόφωνο'}</button>}<button onClick={leave}>Όχι τώρα</button></div>
  </>;
}

function InCab({ ride, name, city, to, line }: { ride: Ride; name: string; city: string; to: string; line: Line }) {
  const canvas = useRef<HTMLCanvasElement>(null), map = useRef<Small | null>(null), last = useRef(ride), [sure, setSure] = useState(false);
  last.current = ride;
  useEffect(() => {
    let on = true;
    const draw = () => { const { at, to } = last.current; if (at) map.current?.show({ x: at[0], z: at[1], h: at[2] }, to && { x: to[0], z: to[1] }); };
    void import('./map').then(({ Small }) => { if (on && canvas.current) (map.current = new Small(canvas.current, city)), draw(); });
    const t = setInterval(draw, 1000);
    return () => { on = false; clearInterval(t); };
  }, [city]);
  // the space bar as well, wherever one has clicked last: it neither scrolls the page nor presses a button
  useEffect(() => {
    const space = (e: KeyboardEvent) => e.code === 'Space' && !e.ctrlKey && !e.altKey && !e.metaKey;
    const down = (e: KeyboardEvent) => { if (!space(e)) return; e.preventDefault(); if (!e.repeat) line.press(); }, up = (e: KeyboardEvent) => { if (space(e)) e.preventDefault(), void line.release(); }, away = () => void line.release();
    addEventListener('keydown', down), addEventListener('keyup', up), addEventListener('blur', away);
    return () => { removeEventListener('keydown', down), removeEventListener('keyup', up), removeEventListener('blur', away); };
  }, [line]);
  const { phase, mic, quiet, mine, theirs, pays } = ride, seated = phase === 'in';
  return <main>
    <div className="map" hidden={!!pays}><canvas ref={canvas} role="img" aria-label="Χάρτης με το ταξί και τον προορισμό" /></div>
    <h1>{pays ? 'Φτάσατε! Πόσο τιπ;' : to}</h1>
    <p role="status"><i className="live" data-on={theirs || undefined} />{phase === 'dial' ? 'Σύνδεση…' : !seated ? `Περιμένετε στο πεζοδρόμιο. Έρχεται το ταξί ${ride.licence || ''}`.trim() : theirs ? `Μιλάει: ${name}` : `Ακούτε: ${name}. Κλείστε τον ήχο του stream.`}</p>
    {ride.swap && !quiet && <p className="no" role="alert">Προσέξτε τι λέτε: με το επόμενο χάνετε τη φωνή σας.</p>}
    {pays && <Tip pays={pays} line={line} />}
    <div className="foot">
      {quiet ? <p className="no" role="alert">Χάσατε τη φωνή σας για όσα είπατε. Το αποφάσισε ο αυτόματος έλεγχος του ασυρμάτου.</p>
        : <button className="talk" data-on={mine || undefined} disabled={!seated} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); line.press(); }} onPointerUp={() => void line.release()} onPointerCancel={() => void line.release()} onContextMenu={(e) => e.preventDefault()}>
            {mic === 'no' ? 'Δώστε άδεια για το μικρόφωνο' : mine ? 'Σας ακούνε' : <>Κρατήστε και μιλήστε<small className="space">ή κρατήστε το Space</small></>}</button>}
      {!pays && <button onClick={() => (sure ? line.bye() : (setSure(true), setTimeout(() => setSure(false), 4000)))}>{sure ? 'Σίγουρα; Πατήστε ξανά' : 'Κατεβαίνω'}</button>}
    </div>
  </main>;
}

/** What they leave on top of the fare. The streamer sees the amount as it moves. */
function Tip({ pays: { fare, most, secs }, line }: { pays: Pays; line: Line }) {
  const [n, setN] = useState(Math.round(most * 5) / 10), [done, setDone] = useState(false), sent = useRef(0), later = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(later.current), []);
  const move = (v: number) => {
    setN(v), clearTimeout(later.current);
    later.current = setTimeout(() => ((sent.current = Date.now()), line.tip(v, false)), Math.max(0, sent.current + 100 - Date.now()));
  };
  return <div className="tip">
    <output>{euro(n)}</output>
    <input type="range" min={0} max={most} step={0.1} value={n} disabled={done} onChange={(e) => move(Number(e.target.value))} aria-label="Τιπ" aria-valuetext={euro(n)} style={{ '--at': `${most ? (n / most) * 100 : 0}%` } as React.CSSProperties} />
    <div className="ends"><span>{euro(0)}</span><span>{euro(most)}</span></div>
    <button className="dark" disabled={done} onClick={() => (clearTimeout(later.current), setDone(true), line.tip(n, true))}>{n ? `Δώστε ${euro(n)}` : 'Χωρίς τιπ'} · {secs}</button>
    <small>Η κούρσα έκανε {euro(fare)}. Είναι χρήματα του παιχνιδιού, και ο streamer βλέπει το ποσό όσο το αλλάζετε.</small>
  </div>;
}

function Ended({ ride, name, stars, over }: { ride: Ride; name: string; stars: (n: number) => void; over: (again: boolean) => void }) {
  const { why, fare } = ride.end!, [head, text] = END[why] || END.lost, [n, setN] = useState(0);
  return <>
    <h1>{head}</h1>
    <p>{text || `Πληρώσατε ${euro(fare ?? 0)} του παιχνιδιού.${n ? ' Ευχαριστούμε!' : ` Πόσα αστέρια βάζετε; Θα τα δει όλο το stream.`}`}</p>
    {why === 'paid' && <div className="stars" role="group" aria-label={`Αστέρια για: ${name}`}>{Array.from({ length: STARS }, (_, i) => <button key={i} className={i < n ? 'lit' : ''} disabled={!!n} aria-label={`${i + 1}`} style={{ opacity: 1 }} onClick={() => (setN(i + 1), stars(i + 1))}>★</button>)}</div>}
    <div className="foot">{why !== 'rules' && why !== 'off' && <button className="dark" onClick={() => over(true)}>Ξανά στη λίστα</button>}<a className="btn" href="/">Παίξτε κι εσείς</a></div>
  </>;
}
