// Children who sing κάλαντα at the driver's window: what they sing, what they say, and when they may come at all.

/** The melodies as they are sung everywhere, one syllable after the other: `syllable:notes`, as in abc notation (c is an octave over C, _B a B flat, ^F an F sharp,
 *  a number how many quavers it lasts, z silence). Traditional, all three. quaver: in seconds; at: when each line of words begins, in quavers.
 *  One line each: with two they took 14 seconds, and half of the drivers left before the end. */
export const SONGS = {
  birth: {
    quaver: 0.212, up: 0,
    words: [[0, 'Καλήν ημέραν άρχοντες, αν είναι ορισμός σας.']],
    notes: `Κα:G λήν:A η:B μέ:c2 ραν:BA άρ:G2 χο:F2 ντες:E4 αν:AG εί:F ναι:E ο:D3 αν:D εί:E ναι:F ο:G ρι:A σμό:G2 ο:A2 σας:G2`,
  },
  year: {
    quaver: 0.2, up: 0,
    words: [[0, 'Αρχιμηνιά κι αρχιχρονιά, ψηλή μου δεντρολιβανιά.']],
    notes: `Α:A ρχι:A μη:A νιά:AG κια:F ρχι:E χρο:G2 ο:FE νιά:D4 z:z ψη:A λή:A μου:A δε:AG ντρο:FE λι:G2 βα:FE νιά:D4`,
  },
  light: {
    quaver: 0.263, up: 0,
    words: [[0, 'Σήμερα τα φώτα κι ο φωτισμός, κι η χαρά μεγάλη κι ο αγιασμός.']],
    notes: `Σή:D με:E ρα:E τα:E φώ:E^F τα:D κιο:D φω:E τι:^F σμός:G2 κιη:A χα:A ρά:A με:A γά:G^F λη:E κιο:G α:^F για:D σμός:E2`,
  },
};
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11, c: 12, d: 14, e: 16 };
/** Every syllable with its time: [{ s, t, d, f: [[t, hertz], …] }], seconds. */
export function sung({ quaver: q, notes, up }) {
  const out = [];
  let t = 0;
  for (const w of notes.trim().split(/\s+/)) {
    const [s, tune] = w.split(':'), it = { s, t: t * q, d: 0, f: [] };
    for (const [, sign, n, len] of tune.matchAll(/([_^]?)([A-Gcdez])(\d*)/g)) {
      if (n !== 'z') it.f.push([t * q, 261.63 * 2 ** ((STEPS[n] + ({ _: -1, '^': 1 }[sign] || 0) + up) / 12)]);
      t += +len || 1;
    }
    it.d = t * q - it.t;
    if (it.f.length) out.push(it);
  }
  return out;
}
export const lasts = (song) => { const l = sung(song).at(-1); return l.t + l.d; };
/** What has to be in the mouth for a syllable: which vowel, and whether it begins with a hiss or a stop. */
export function mouth(s) {
  const v = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), a = v.match(/ου|αι|ει|οι|[αεηιουω]/g)?.at(-1) || 'α';
  return { vowel: { ου: 'u', αι: 'e', ε: 'e', ει: 'i', οι: 'i', η: 'i', ι: 'i', υ: 'i', ο: 'o', ω: 'o', α: 'a' }[a], hiss: /^[σχφθξψ]|^ρχ/.test(v) ? 1 : /^[τκπ]/.test(v) ? 0.5 : 0 };
}

/** What they say, by occasion. Recorded by the voices of the street where the pack has them, and always on the screen. */
export const SAY = {
  ask: ['Να τα πούμε;'],
  thanks: ['Ευχαριστούμε! Και του χρόνου!', 'Χρόνια πολλά! Και καλούς πελάτες!'],
  free: ['Άδειο το ταμείο; Δεν πειράζει, κερασμένα!'],
  no: ['Καλά. Θα τα πούμε στο τρόλεϊ. Έχει και κόσμο.', 'Ούτε τη μισή στροφή; Κάνουμε και έκπτωση!', 'Δεν πειράζει. Του χρόνου θα έχουμε ακριβύνει.'],
  left: ['Ε! Πού πάτε; Έχει κι άλλη στροφή!', 'Σταθείτε! Σταθείτε! Το φιλοδώρημα!'],
};
export const COIN = 1;
const APART = 7 * 60, SOON = 100; // seconds between two visits, and from the start of a shift to the first
export const ALONE = 2 * 60; // seconds between any two who come to the window by themselves, whoever they are

/** Whether children may come now, or why not. Everything is told to it, so that it can be tried without a city.
 *  carol: what is sung today, hour: in the city, still: seconds without moving, since: seconds since the last ones, shift: since the page started */
export function may({ carol, hour, rain, since, shift, ...now }) {
  if (!carol) return 'no carol';
  if (hour < 8.2 || hour > 18.4) return 'dark';
  if (rain > 0.3) return 'rain';
  if (since < APART || shift < SOON) return 'too soon';
  return quiet(now);
}
const CALM = { ride: 25, left: 260, hailer: 60 }; // seconds since the passenger got in, metres to where they get out, and to somebody who waves at an empty cab
export const RED = { ride: 8, left: 90, hailer: 25 }; // less for those who come to a light that stays red, and who set out before anybody has time for them: with CALM there is hardly such a light
/** Whether anybody at all may come to the window now, or why not. alone: seconds since the last one went. most: RED for those who are content with less than CALM. */
export function quiet({ still, done, learning, busy, alone = Infinity, state, ride, left, hailer }, most = CALM) {
  if (done < 1 || learning) return 'first ride';
  if (still < 2.2) return 'moving';
  if (busy) return 'busy';
  if (alone < ALONE) return 'somebody was just there';
  if (state === 'free') return hailer < most.hailer ? 'somebody waits' : '';
  if (state !== 'ride') return state;
  return ride < most.ride ? 'just got in' : left < most.left ? 'nearly there' : '';
}

/** A child on foot near the cab, u metres ahead of its middle and v to the right. While the cab rolls nobody steps in front of it (wait), and who
 *  is there already runs to the side: push is how far, now. Nobody ever stands inside the cab. */
export function beware(u, v, speed, dt) {
  const fast = Math.abs(speed), on = u * Math.sign(speed), before = fast > 0.4 && on > -2.5 && on < 5 + fast * 1.5, inside = Math.abs(u) < 2.75, o = (v < 0 ? -1.3 : 1.3) - v;
  if (Math.abs(v) >= 1.3) return { wait: before && Math.abs(v) < 2.6, push: 0 };
  return { wait: false, push: inside ? o : before ? Math.sign(o) * Math.min(Math.abs(o), 5 * dt) : 0 };
}
