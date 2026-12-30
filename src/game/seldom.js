// How seldom the odd scenes of the street are: all of them share one budget, so that a driver meets one or two in an hour, whichever they are, and each stays a surprise.
// The city server reads this as well.

/** How often a driver meets each of them in a real hour at the wheel. Together 1.45: whoever adds one takes it from the others. */
export const SELDOM = {
  witnesses: 0.2, laterna: 0.2, chair: 0.2,
  minute: 0.2, lift: 0.2, tourists: 0.15, wedding: 0.15,
  hearse: 0.15,
};

const asked = () => {
  // only on one's own: in the city everybody sees the same street
  if (typeof location !== 'undefined') { const q = new URLSearchParams(location.search); return q.has('alone') ? q.get('scene') : null; }
  return globalThis.process?.env.SCENE;
};
let now = asked() || '';
/** For pictures and tests: from now on this scene comes at once and wherever it can. ?alone&scene=laterna on a page, SCENE=wedding for a city server. '' for none. */
export const call = (name) => void (now = name || '');
export const called = (name) => now === name;
