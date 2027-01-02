/** How long a pass lasts, in words: «48 ώρες», «7 μέρες», «30 μέρες». Always more than one, so that «οι» and «για» fit before it. */
export const lasts = (hours) => (hours >= 72 && hours % 24 === 0 ? `${hours / 24} μέρες` : `${hours} ώρες`);
/** How long somebody has to wait, from seconds: «10 λεπτά», «1 ώρα», «1 μέρα». */
export const spell = (secs) => {
  const [n, one, more] = secs >= 86400 ? [Math.round(secs / 86400), 'μέρα', 'μέρες'] : secs >= 3600 ? [Math.round(secs / 3600), 'ώρα', 'ώρες'] : [Math.max(1, Math.round(secs / 60)), 'λεπτό', 'λεπτά'];
  return `${n} ${n === 1 ? one : more}`;
};
/** How many answers of passengers a pass is good for that was paid for: one of 30 days for more of them, since 31 December 2026 (the owner's choice), and also those that were sold before. lib/guard.ts counts by it. Whatever sells one says it, before anybody pays: until that day only the terms had it, and whoever had used them up took it for a fault. */
export const answers = (hours) => (hours >= 720 ? 5000 : 3000);
/** The same in words: «3.000 απαντήσεις». */
export const says = (hours) => `${answers(hours).toLocaleString('el')} απαντήσεις`;
/** For passes that are sold side by side, on one quiet line, the shortest first: «Ως 3.000 απαντήσεις στις 7 μέρες, 5.000 στις 30 μέρες». Without the days if they are all good for as many. */
export function upTo(passes) {
  const all = [...new Map(passes.map((p) => [answers(p.hours), p.hours]).sort((a, b) => b[1] - a[1])).values()].reverse();
  return all[1] ? `Ως ${says(all[0])} στις ${lasts(all[0])}, ${all.slice(1).map((h) => `${answers(h).toLocaleString('el')} στις ${lasts(h)}`).join(', ')}` : `Ως ${says(all[0])}`;
}
