// What the calendar has on in Athens: Christmas, its songs, and the turn of the year. All of it follows from the city's clock alone, so it is
// the same for everybody, wherever they sit, and nobody has to be told. (?date=2026-12-31T23:59:40 in a debug build sets that clock.)

const ATHENS = 2 * 3600e3; // the winter hour, and everything here is in winter
const DAY = 24 * 3600e3;

/** The date in Athens. m from 1 to 12. */
export function dayAt(ms) {
  const t = new Date(ms + ATHENS);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
/** When it is hot at noon: from May to September. */
export const hot = (ms) => dayAt(ms).m > 4 && dayAt(ms).m < 10;
/** When the mulberries are bare and the planes brown: from the end of November until the middle of March. */
export const bare = (ms) => {
  const { m, d } = dayAt(ms);
  return m === 12 || m < 3 || (m === 11 && d >= 20) || (m === 3 && d <= 15);
};
/** The boat and the garlands of Syntagma: all of December, and until the 7th of January. */
export const decked = (ms) => {
  const { m, d } = dayAt(ms);
  return m === 12 || (m === 1 && d < 8);
};
/** The tree and the lights over the streets: from Christmas Eve to Epiphany. The children come on three days of it: carol. */
export const christmas = (ms) => {
  const { m, d } = dayAt(ms);
  return (m === 12 && d >= 24) || (m === 1 && d < 7);
};
const EVES = { '12-24': 'birth', '12-31': 'year', '1-5': 'light' };
/** Which carol the children sing today, or null: they come on the three eves, each with its own song, and on no other day. */
export function carol(ms) {
  const { m, d } = dayAt(ms);
  return EVES[`${m}-${d}`] ?? null;
}

/** The midnight between two years that is nearest. */
export function midnight(ms) {
  const y = dayAt(ms + 182 * DAY).y;
  return Date.UTC(y, 0, 1) - ATHENS;
}
/** Seconds until the year turns, negative after it. */
export const until = (ms) => (midnight(ms) - ms) / 1000;
const PARKED = 600e3;
/** Ten minutes before the year turns people park and look up, until ten minutes after it, and nobody has to touch anything meanwhile to be at the wheel. The last moment of that: now, or its end once it is over. Before it begins there is none. */
export const watched = (ms) => (ms < midnight(ms) - PARKED ? -Infinity : Math.min(ms, midnight(ms) + PARKED));

// ---- fireworks: a first salvo when the year turns, which is at midnight in the city too (clock.js), and the great show a little later in the same night
/** When there is something in the sky, in seconds after midnight: [from, to] twice. */
export const SHOW = [[0, 40], [162.5, 350]];

function random(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const KINDS = ['ball', 'willow', 'ring', 'palm', 'crackle'];
const HUES = [[1, 0.24, 0.16], [1, 0.72, 0.28], [0.3, 1, 0.42], [0.32, 0.55, 1], [0.86, 0.36, 1], [1, 0.42, 0.68], [0.3, 0.95, 1]];
/** Every shell of the night: when it leaves (seconds after midnight), how long it climbs, where it bursts, and what it becomes. Always the same list. hills: the two places they are shot from, as x, z and how high that is. */
export const shells = (hills) => {
  if (!hills.length) return [];
  const r = random(2412), out = [], add = (at, k, big = 1) => {
    const [x, z, top] = hills[k], up = 1.7 + r() * 0.9, kind = KINDS[Math.floor(r() * KINDS.length)], hue = HUES[Math.floor(r() * HUES.length)];
    const from = [x + (r() - 0.5) * 60, top, z + (r() - 0.5) * 60];
    out.push({ at, up, hill: k, from, to: [from[0] + (r() - 0.5) * 220, top + 130 + r() * 210, from[2] + (r() - 0.5) * 220], kind, hue, hue2: HUES[Math.floor(r() * HUES.length)], size: (82 + r() * 58) * big, seed: r() });
  };
  const [[, a1], [b0, b1]] = SHOW;
  // both hills at once, on the stroke: the first shells have climbed already
  for (const k of [0, 1]) for (let i = 0; i < 3; i++) add(-1.7, k, 1.25), (out.at(-1).up = 1.7);
  for (let t = 1.5; t < a1 - 5; t += 1.1 + r() * 1.3) add(t, Math.floor(r() * 2));
  // the show: it comes in waves, and at the end everything they have left
  for (let t = b0; t < b1 - 22; t += (Math.sin((t - b0) / 9) > 0.2 ? 0.25 : 0.9) + r() * 0.8) add(t, Math.floor(r() * 2), 1 + (r() < 0.15 ? 0.4 : 0));
  for (let t = b1 - 21; t < b1 - 5; t += 0.24 + r() * 0.2) add(t, Math.floor(r() * 2), 1.2);
  return out.sort((a, b) => a.at - b.at).map((s, n) => ({ ...s, n }));
};
export const LIFE = 4.6; // seconds from the burst until the last spark is out
/** Which of them are in the air or about to be, `now` in seconds after midnight. */
export function aloft(list, now, ahead = 0) {
  const last = list.at(-1);
  if (now < list[0].at - ahead || now > last.at + last.up + LIFE) return [];
  return list.filter((s) => now > s.at - ahead && now < s.at + s.up + LIFE);
}

// ---- snow on New Year's Day, in every city: from the moment the last spark is out, when people still look up, until shortly before the next midnight
const ramp = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const MIN = 60, OVER = 24 * 60 * MIN, DARK = SHOW.at(-1)[1] + 2.5; // the last shells still burn a little longer than the show is said to last
/** How it snows, or null on every other day. sky: how far the winter sky has drawn over the usual one. fall: how hard it snows, with a short break now and then, but none in the first ten minutes. lie: how much of it lies. All from 0 to 1. */
export function snowAt(ms) {
  const { m, d } = dayAt(ms), t = ((ms + ATHENS) % DAY) / 1000;
  if (m !== 1 || d !== 1) return null;
  const sky = ramp(t, DARK, DARK + 40) * (1 - ramp(t, OVER - 12 * MIN, OVER - 2 * MIN));
  const wave = 0.5 + 0.36 * Math.sin((t - DARK) / 290 + 0.2) + 0.3 * Math.sin((t - DARK) / 97 + 0.3);
  const fall = ramp(t, DARK + 4, DARK + 70) * (1 - ramp(t, OVER - 35 * MIN, OVER - 20 * MIN)) * Math.min(1, Math.max(0, wave));
  return { sky, fall, lie: ramp(t, DARK + 20, 32 * MIN) * (1 - ramp(t, OVER - 40 * MIN, OVER - 6 * MIN)) };
}
/** Whether a page that opens now may see it: whatever it needs for that has to be made at the start. */
export const snowy = (ms) => !!(snowAt(ms) || snowAt(ms + DAY));
