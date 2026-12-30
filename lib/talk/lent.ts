// The voice of a real person (LENT in voices.ts). A voice of one's own is open to the account that made it, and the server may have another one: then ElevenLabs refuses it, and the passenger says what was recorded.
import { LENT } from './voices';

const REST = 10 * 60e3; // milliseconds until it is tried again. Whoever talks to them meanwhile is not kept waiting for another refusal
let refused = -Infinity;

/** Whether this voice may answer now. */
export const lends = (who: string, now = Date.now()) => !LENT.has(who) || now - refused >= REST;

/** It was not heard. */
export const refuse = (why = 'silent', now = Date.now()) => ((refused = now), console.warn('[talk] lent voice:', why.slice(0, 200)));

type Out = (m: Record<string, unknown>) => void;
/** Passes on an answer (lib/talk/answer.ts), and says «mute» before its end if nobody could hear it: the page drops the words then, for in this voice nothing is shown that was not said. */
export function heeding(who: string, voice: { error?: string; whole: boolean } | null, out: Out, now = () => Date.now()): Out {
  if (!LENT.has(who)) return out;
  let line = false, sounds = false;
  return (m) => {
    if (m.t === 'words') line = !!m.line;
    if (m.t === 'pcm') sounds = true;
    if (m.t === 'end') {
      const broken = !!voice?.error && !voice.whole;
      if (broken || (line && !sounds)) refuse(voice?.error, now());
      if (!sounds && (broken || line)) out({ t: 'mute' });
      if (broken && m.error === voice.error) return out({ ...m, error: undefined }); // it may be another account than everybody else's that has nothing left, and nobody else has to stop talking for that
    }
    out(m);
  };
}
