// What a pass is good for, in words, and what is left of it.
/** How long a pass lasts: «4 ώρες», «48 ώρες», «7 μέρες». Always more than one, so that «οι» and «για» fit before it. */
export const lasts = (hours) => (hours >= 72 && hours % 24 === 0 ? `${hours / 24} μέρες` : `${hours} ώρες`);
/** The same for a pass with several lengths to choose from: «7 ή 30 μέρες», «4 ώρες ή 7 μέρες». */
export const either = (passes) => passes.map((p, i) => { const is = lasts(p.hours), next = passes[i + 1]; return next && is.split(' ')[1] === lasts(next.hours).split(' ')[1] ? is.split(' ')[0] : is; }).join(' ή ');

/** How often passengers still answer somebody, in words. From LOW on the game says so while they talk, and sells more. */
export const remain = (n) => (n > 1 ? `Σας μένουν ${n} απαντήσεις` : n ? 'Σας μένει μία απάντηση' : 'Οι απαντήσεις σας τελείωσαν');
export const LOW = 20;

/** For about how long so many answers last: «μισή ώρα», «μιάμιση ώρα», and with short, on a button: «½ ώρα», «1½ ώρα», «2½ ώρες». By the first buyers who had played for more than 20 minutes with a pass, in December 2026: the one in the middle got 150 answers in an hour of play, and two of three got fewer than 200, so for most of them it is longer than this. */
export const chat = (answers, short) => {
  const halves = Math.max(1, Math.floor(answers / 100)), whole = halves >> 1;
  if (!short && halves % 2 && halves < 4) return halves === 1 ? 'μισή ώρα' : 'μιάμιση ώρα';
  return `${whole || ''}${halves % 2 ? '½' : ''} ${halves < 4 ? 'ώρα' : 'ώρες'}`;
};
