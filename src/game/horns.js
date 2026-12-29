// What the horn of the cab sounds like: the one that it came with, and those that the garages sell (ui/bench.js). Which of them is in it says bought.horn. All of it is synthesised, as the engine is.
const PLAIN = { notes: [408, 512], vol: 0.13, cut: 1900, rise: 0.01, fall: 0.02 };
/** notes: in hertz, all at once. vol: of each. cut: above which nothing much is left. rise, fall: seconds, roughly a third of what it takes to come and to go. from: the share of its pitch with which it begins. sags: the share that is left of it after a while. shakes: how often in a second. air: how much one hears of the compressor.
 * tune: instead of `notes`, one after the other: [hertz, beats], and in how many parts. Whoever lets go hears the part to its end. */
export const SOUNDS = {
  wheezy: { notes: [349], vol: 0.2, cut: 1500, rise: 0.05, fall: 0.05, from: 0.7, sags: 0.68, shakes: 11, air: 0.25 },
  limo: { notes: [311, 392], vol: 0.15, cut: 1500, rise: 0.016, fall: 0.03, from: 0.97 },
  truck: { notes: [147, 185, 233], vol: 0.13, cut: 1300, rise: 0.035, fall: 0.07, from: 0.93, air: 0.5 },
  // «La cucaracha», which is older than anybody who could want money for it
  melody: { vol: 0.2, cut: 2600, tune: [[[523, 1], [523, 1], [523, 1], [698, 3], [880, 2]], [[523, 1], [523, 1], [523, 1], [698, 3], [880, 2]], [[698, 3], [698, 1], [659, 1], [659, 1], [587, 1], [587, 1], [523, 4]]] },
};
const BEAT = 0.12, GAP = 0.03; // seconds, and what is silent at the end of every note
const SAG = 2.6; // seconds in which it runs out of breath

/** Sounds from now on. A: the audio context, out: where to, noise: a buffer of it. Returns end(), for whoever lets go, and for a tune also cut(), which does not wait for the end of a part. */
export function sound(A, out, noise, id) {
  const s = SOUNDS[id] ?? PLAIN, t = A.currentTime, g = A.createGain(), b = A.createBiquadFilter(), on = [];
  const start = (o, to = g) => (o.connect(to), o.start(), on.push(o), o), saw = (f) => { const o = A.createOscillator(); return (o.type = 'sawtooth'), (o.frequency.value = f), o; };
  b.type = 'lowpass';
  b.frequency.value = s.cut;
  g.connect(b).connect(out);
  const stop = (at) => on.forEach((o) => o.stop(at));
  if (s.tune) return tune(s, start(saw(s.tune[0][0][0])).frequency, g.gain, t, () => A.currentTime, stop);
  g.gain.value = 0;
  g.gain.setTargetAtTime(s.vol, t, s.rise);
  for (const f of s.notes) {
    const { frequency } = start(saw(f));
    if (s.from) frequency.setValueAtTime(f * s.from, t), frequency.linearRampToValueAtTime(f, t + s.rise * 3);
    if (s.sags) frequency.exponentialRampToValueAtTime(f * s.sags, t + SAG);
  }
  if (s.shakes) {
    const o = A.createOscillator(), deep = A.createGain();
    (o.frequency.value = s.shakes), (deep.gain.value = s.vol * 0.35), deep.connect(g.gain), start(o, deep);
  }
  if (s.air) {
    const o = A.createBufferSource(), thin = A.createGain();
    (o.buffer = noise), (o.loop = true), (thin.gain.value = s.air), thin.connect(g), start(o, thin);
  }
  return { end() { const now = A.currentTime; g.gain.setTargetAtTime(0, now, s.fall), stop(now + s.fall * 7.5); } };
}
function tune({ tune, vol }, pitch, gain, t, now, stop) {
  let at = t;
  gain.value = 0;
  const ends = tune.map((part) => {
    for (const [f, beats] of part) pitch.setValueAtTime(f, at), gain.setTargetAtTime(vol, at, 0.006), (at += beats * BEAT), gain.setTargetAtTime(0, at - GAP, 0.008);
    return at;
  });
  stop(at);
  const until = (when) => (gain.cancelScheduledValues(when), stop(when + 0.05));
  return {
    end: () => { const to = ends.find((e) => e > now()); to < at && until(to); },
    cut: () => { const is = now(); is < at && (until(is), gain.setTargetAtTime(0, is, 0.01)); },
  };
}
