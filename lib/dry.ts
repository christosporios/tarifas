// An account of ours has nothing left (ranDry in lib/guard.ts), and nobody is answered. The web server finds out by itself whether it has been filled, so that no player has to run into it again and again,
// and as long as it has not, the passes go on getting back the time in which they are good for nothing.
import { maybeDb } from './db';
import { REST, count, emptied, ranDry } from './guard';
import { key } from './keys';
import { late } from './talk/answer';
import { credit } from './spent';
import { DRY, services, type Services } from './talk/services';
import { why } from './why';

const SOON = 2, LOST = 60; // minutes: so long before everybody may ask again, and when we have not looked for so long, players find out by themselves
const LINE = 'Λοιπόν, για να δούμε αν ακούγομαι, γιατί μου είπαν ότι σήμερα έχετε πολλή ησυχία εδώ μέσα.'; // as long as an answer: for a word there may still be enough

/** Says something, and throws what came instead if nothing was heard. */
export async function speaks(S: Pick<Services, 'ear' | 'voice'>, text: string) {
  await S.ear();
  const v = S.voice('anna', false);
  let heard = false;
  v.onaudio = () => (heard = true);
  await v.write(text);
  await v.end();
  await Promise.race([v.over, late(8000)]);
  v.close();
  if (!heard || (v.error && DRY.test(v.error))) throw new Error(v.error || 'silence');
}

type Asked = Pick<Services, 'ear' | 'voice' | 'hello'>;
let good = 0; // the last refusal after which we were answered
/** Once a minute: looks shortly before the pause is over. If it is still empty there is another one, and if not, nobody has to do anything. */
export async function look(S: Asked, now = Date.now()) {
  const last = await emptied(), ago = now / 60e3 - (last?.n || 0);
  if (!last || last.n === good || ago < REST - SOON || ago > LOST) return;
  try {
    await (last.account === 'claude' ? S.hello() : speaks(S, LINE));
    good = last.n;
  } catch (e) {
    if (!DRY.test((e as Error).message)) throw e; // something else is wrong: once more in a minute
    await ranDry(last.account, now);
  }
}
/** For as long as the web server runs. For an hour after an update there are two: the second finds that the first has just looked. */
export function keepUp() {
  const S = services(key, (what, n) => void count({ ['used:' + what]: n }).catch(() => {}), undefined, undefined, credit);
  setInterval(async () => { try { if (await maybeDb()) await look(S); } catch (e) { console.warn('[dry]', why(e)); } }, 60_000).unref();
}
