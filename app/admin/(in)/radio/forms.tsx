'use client';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { EVERY, gainOf, LIMIT, LONGEST } from '@/src/game/onair.js';
import { breaks, broadcastAd, radioAd, switchRadio, type Told } from '../../actions';
import { useEdits } from '../only';
import type { Towns } from '../updates/forms';

const Says = ({ told }: { told: Told }) => <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>;

let A: AudioContext | undefined, playing: { s: AudioBufferSourceNode; over: () => void } | undefined;
const open = (b: ArrayBuffer) => (A ??= new AudioContext()).decodeAudioData(b);
/** One at a time, as loud as the players hear it next to a station. */
function play(clip: AudioBuffer, gain: number, over: () => void) {
  quiet();
  const s = A!.createBufferSource(), g = A!.createGain();
  void A!.resume();
  g.gain.value = Math.min(gain, 4) * 0.7;
  s.buffer = clip;
  s.connect(g).connect(A!.destination);
  s.onended = quiet;
  s.start();
  playing = { s, over };
}
function quiet() {
  const was = playing;
  playing = undefined;
  if (was) (was.s.onended = null), was.s.stop(), was.over();
}
/** Plays it here, for the admin alone. clip: one that is not on the server yet. */
export function Listen({ hash, clip, gain }: { hash?: string; clip?: AudioBuffer; gain: number }) {
  const [on, set] = useState(false), [bad, setBad] = useState(false);
  useEffect(() => () => quiet(), []);
  const press = async () => {
    if (on) return quiet();
    try {
      play(clip ?? (await open(await (await fetch(`/onair/${hash}`)).arrayBuffer())), gain, () => set(false));
      set(true), setBad(false);
    } catch {
      setBad(true);
    }
  };
  return <button type="button" className="plain" onClick={press}>{bad ? 'Δεν παίζει' : on ? 'Σταματήστε' : 'Ακούστε'}</button>;
}

/** On every radio that is on, at once. all: in every city. */
export function Now({ id, all }: { id: string; all: boolean }) {
  const [told, act, busy] = useActionState(broadcastAd, null);
  return (
    <form action={act}>
      <input type="hidden" name="id" value={id} />
      <button className="plain" disabled={busy}>Παίξτε την τώρα{all && ' σε όλους'}</button>
      {told && <Says told={told} />}
    </form>
  );
}
export function Switch({ id, name, on }: { id: string; name: string; on: boolean }) {
  const edits = useEdits(), [, act, busy] = useActionState(switchRadio, null);
  return (
    <form action={act}>
      <input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={on ? 'off' : 'on'} />
      <button className="switch" role="switch" aria-checked={on} aria-label={`Παίζει: ${name}`} disabled={!edits || busy} />
    </form>
  );
}

/** How often there is a break, for all of them together. */
export function Breaks({ now }: { now: number }) {
  const edits = useEdits(), [told, act, busy] = useActionState(breaks, null);
  return (
    <form className="form" action={act}>
      <label>Λεπτά ανάμεσα στα διαλείμματα <span>Ένας αριθμός για όλες, από {EVERY[0]} ως {EVERY[1]}. Μετράει από το τέλος του ενός ως την αρχή του επόμενου.</span><input name="breaks" type="number" min={EVERY[0]} max={EVERY[1]} step={1} inputMode="numeric" required disabled={!edits} defaultValue={now} key={now} style={{ maxWidth: 110 }} /></label>
      {edits && <button className="go" disabled={busy}>Αποθήκευση</button>}
      <Says told={told} />
    </form>
  );
}
/** A new advert, or other settings and another recording for one that is there. pack: where a new one belongs. */
export function Upload({ ad, towns, pack }: { pack?: string; ad?: { id: string; name: string; link: string; city: string | null }; towns: Towns }) {
  const [clip, set] = useState<AudioBuffer | null>(null), [bad, setBad] = useState(''), latest = useRef(0), form = useRef<HTMLFormElement>(null);
  const [told, act, busy] = useActionState(async (was: Told, f: FormData) => {
    const r = await radioAd(was, f).catch((): Told => ({ error: 'Δεν έφτασε στον διακομιστή. Δοκιμάστε ξανά.' }));
    if (r?.ok) set(null), form.current?.reset();
    return r;
  }, null);
  async function pick(f?: File) {
    const n = ++latest.current;
    setBad(''), set(null);
    if (!f) return;
    if (f.size > LIMIT) return setBad(`Το αρχείο είναι πολύ βαρύ: ως ${LIMIT / 1e6} MB.`);
    const b = await f.arrayBuffer().then(open).catch(() => null);
    if (n !== latest.current) return;
    if (!b) setBad('Το αρχείο δεν ανοίγει σαν ήχος.');
    else if (b.duration > LONGEST + 0.5) setBad(`Ως ${LONGEST} δευτερόλεπτα. Αυτή κρατάει ${Math.round(b.duration)}.`);
    else set(b);
  }
  const gain = clip ? gainOf(clip) : 1;
  return (
    <form className="form" ref={form} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => act(f)); }}>
      {!ad && !pack && <h2>Ανεβάστε μία</h2>}
      {pack && <input type="hidden" name="pack" value={pack} />}
      {ad && <input type="hidden" name="id" value={ad.id} />}
      <input type="hidden" name="gain" value={gain} />
      <label>{ad ? 'Άλλη ηχογράφηση' : 'Ηχογράφηση'} <span>MP3, ως {LONGEST} δευτερόλεπτα. Η ένταση διορθώνεται μόνη της, για να ακούγεται όσο ο σταθμός.</span><input name="sound" type="file" accept=".mp3,audio/mpeg" required={!ad} onChange={(e) => pick(e.target.files?.[0])} /></label>
      {clip && <p className="made"><Listen clip={clip} gain={gain} /><span className="soft small">{clip.duration.toLocaleString('el', { maximumFractionDigits: 1 })} δευτερόλεπτα</span></p>}
      <label>Όνομα <span>Με σύνδεσμο, το βλέπουν και οι οδηγοί.</span><input name="name" defaultValue={ad?.name} maxLength={60} required /></label>
      <label>Σύνδεσμος <span>Προαιρετικός. Όσο παίζει η διαφήμιση, μια μικρή γραμμή δείχνει το όνομα και τον σύνδεσμο. Με το πλήκτρο O, ή με ένα άγγιγμα, ανοίγει σε νέα καρτέλα.</span><input name="link" inputMode="url" autoCapitalize="off" spellCheck={false} placeholder="althyna.com" defaultValue={ad?.link} maxLength={300} /></label>
      {towns.length > 1 && <label>Πού παίζει<select name="city" defaultValue={ad?.city || ''} style={{ maxWidth: 320 }}><option value="">Σε όλες τις πόλεις</option>{towns.map((t) => <option key={t.id} value={t.id}>Μόνο {t.is}</option>)}</select></label>}
      <button className="go" disabled={busy || !!bad}>{busy ? 'Ανεβαίνει…' : ad ? 'Αποθηκεύστε' : pack ? 'Προσθέστε το σποτ' : 'Ανεβάστε την'}</button>
      <Says told={bad ? { error: bad } : told} />
    </form>
  );
}
