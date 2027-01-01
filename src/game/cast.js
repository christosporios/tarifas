// Which recording belongs to which words, and who may say them. The page needs it, and so does whoever makes the recordings: lib/spoken.ts and tools/talk-voices.mjs.
/** The words of a line as they are looked up: how it is written does not matter where it sounds the same. */
export const key = (text) => text.toLowerCase().replace(/[.,]+$/, '').trim();

export const YOUNG = ['stavros', 'anna'], OLD = ['miltiadis', 'chrysa'];
/** The voices of those who say a line differently, him and her. */
export const HIS = ['stavros', 'miltiadis'], HER = ['anna', 'chrysa'];
/** Every voice that something a passenger brings up may be said in. See castFor in audio.js: tourists have one of their own. by: only these.
 * @param {{ tourist: boolean, old: boolean, by?: string[] }} line */
export const voices = ({ tourist, old, by }) => by ?? (tourist ? ['sloane'] : old ? OLD : [...YOUNG, ...OLD]);

/** A recording as it comes from the voice service, made like all the others: silence off both ends, and minus 17 decibels where somebody speaks (as in tools/voice-pack.py). null: nothing can be heard. */
export function even(d, rate) {
  const level = (a, n) => Array.from({ length: Math.floor(a.length / n) }, (_, i) => Math.sqrt(a.subarray(i * n, i * n + n).reduce((s, v) => s + v * v, 0) / n));
  const step = Math.round(rate / 100), e = level(d, step), top = Math.max(...e), on = (v) => v > Math.max(top * 0.02, 1e-4), first = e.findIndex(on);
  if (first < 0) return null;
  const a = d.slice(Math.max(0, first - 4) * step, (e.findLastIndex(on) + 9) * step), l = level(a, step * 5), most = Math.max(...l), loud = l.filter((v) => v > most * 0.2);
  const gain = 10 ** (-17 / 20) / (Math.sqrt(loud.reduce((s, v) => s + v * v, 0) / loud.length) || 1), f = Math.min(a.length >> 2, step);
  for (let i = 0; i < a.length; i++) {
    const v = a[i] * gain * Math.min(1, i / f, (a.length - 1 - i) / f), m = Math.abs(v);
    a[i] = m > 0.7 ? Math.sign(v) * (0.7 + 0.25 * Math.tanh((m - 0.7) / 0.25)) : v;
  }
  return a;
}
/** The same for one that the browser has opened. */
export function levelled(A, b) {
  const d = even(b.getChannelData(0), b.sampleRate), r = d && A.createBuffer(1, d.length, b.sampleRate);
  r?.getChannelData(0).set(d);
  return r || b;
}
