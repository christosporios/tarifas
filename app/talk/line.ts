import type { Voice } from '@/lib/talk/services';
import { RATE } from '@/lib/talk/voices';
import { SLOW, type Told } from '@/lib/late';

const PATIENCE = 700; // milliseconds. By then it is mostly known whether a recorded word will do, and Claude's first word takes about a second
const SECOND = RATE * 2; // bytes
const LEAD = 60; // milliseconds that the page waits before it plays the first piece (stream() in src/game/audio.js)
const STORE = 700, HOLD = 1500; // milliseconds of sound that are gathered once it has run dry, and how long that may take
let busy = 0; // lines to the voice service that are open now, in this copy of the web

/** A live voice that only takes a line at the service when there is something to say: `need` opens it, or the first word, or waiting for long. ElevenLabs lets an account have only so many at once, and lets the others wait.
 *  Until 1 January 2027 every answer held one from its first moment, a second before its first word, and so did those for which a recorded word was enough.
 *  When the sound comes more slowly than it is spoken the page plays each piece as it comes, in shreds. So once it has run dry some of it is gathered first: one pause in place of many. A voice that keeps up is not held back at all.
 *  gather: not for a page that does this itself, as all do since the evening of 1 January 2027: it also knows what was late on the way to it, and it has more in reserve.
 *  count: how many were open when one began, in fives, and how many of those were slow. told: how each one went, for the panel (lib/late.ts). */
export function patient(open: () => Voice, count: (what: string, n: number) => void, { ms = PATIENCE, gather = true, told = () => {} }: { ms?: number; gather?: boolean; told?: (t: Told) => void } = {}): Voice & { need: () => void } {
  let line: Voice | undefined, shut = false, error: string | undefined, hear: Voice['onaudio'] = null, ended = 0, heard = false, known = false, until = 0, stored = 0, store: string[] | null = null, hold: NodeJS.Timeout | undefined, broke = false, dead = false, said = false, many = 0, wait = 0, group = '', free = () => {}, done = () => {};
  const over = new Promise<void>((ok) => (done = ok));
  /** What was gathered goes to the page, which plays it from now on. */
  const pour = () => {
    clearTimeout(hold);
    const all = store || [];
    store = null;
    if (all.length) until = Math.max(until, performance.now()) + stored;
    stored = 0;
    for (const a of all) hear?.(a);
  };
  /** How it went, once. What nobody waited for, because the driver spoke over it, says nothing. */
  const tell = () => {
    if (known || !(dead || (ended && (heard || performance.now() - ended > SLOW)))) return;
    known = true;
    if (dead) count('lines:refused', 1), console.warn('[voices] refused:', line?.error ?? 'no reason');
    if (!heard) count(group + ':silent', 1);
    else if (wait > SLOW) count(group + ':slow', 1);
    told({ wait: heard ? wait : null, broke, open: many, refused: dead });
  };
  const need = () => {
    clearTimeout(timer);
    if (line || shut) return;
    line = open();
    const from = Math.floor(busy / 5) * 5, one = line;
    many = ++busy;
    group = `lines:${from}`;
    free = () => (busy--, (free = () => {}));
    count(group, 1);
    one.onaudio = (a) => {
      const now = performance.now(), long = ((a.length * 3) / 4 / SECOND) * 1000;
      if (!heard) (heard = true), (wait = ended ? now - ended : 0);
      else if (!store && now > until + LEAD) {
        broke = true;
        if (gather) (store = []), (hold = setTimeout(pour, HOLD)).unref();
      }
      if (!store) return (until = Math.max(until, now) + long), hear?.(a);
      store.push(a);
      if ((stored += long) >= STORE) pour();
    };
    void one.over.then(() => (shut || ((dead = !heard && (said || !ended)), pour(), tell()), free(), done()));
  };
  const timer = setTimeout(need, ms);
  timer.unref();
  const begun = () => (need(), line);
  return {
    need, over,
    get onaudio() { return hear; },
    set onaudio(f) { hear = f; },
    get error() { return line?.error ?? error; },
    set error(e) { error = e; },
    get whole() { return !!line?.whole; },
    write: async (text) => { const one = begun(); said ||= !!text; await one?.write(text); },
    now: async () => void (await begun()?.now()),
    end: async () => { const one = begun(); ended = performance.now(); await one?.end(); },
    close: () => {
      if (!shut) tell();
      shut = true;
      clearTimeout(timer), clearTimeout(hold), free(), line?.close(), done();
    },
  };
}
