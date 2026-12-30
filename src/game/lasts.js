/** How long a pass lasts, in words: «48 ώρες», «7 μέρες», «30 μέρες». Always more than one, so that «οι» and «για» fit before it. */
export const lasts = (hours) => (hours >= 72 && hours % 24 === 0 ? `${hours / 24} μέρες` : `${hours} ώρες`);
/** How long somebody has to wait, from seconds: «10 λεπτά», «1 ώρα», «1 μέρα». */
export const spell = (secs) => {
  const [n, one, more] = secs >= 86400 ? [Math.round(secs / 86400), 'μέρα', 'μέρες'] : secs >= 3600 ? [Math.round(secs / 3600), 'ώρα', 'ώρες'] : [Math.max(1, Math.round(secs / 60)), 'λεπτό', 'λεπτά'];
  return `${n} ${n === 1 ? one : more}`;
};
