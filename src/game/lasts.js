/** How long a pass lasts, in words: «4 ώρες», «48 ώρες», «7 μέρες». Always more than one, so that «οι» and «για» fit before it. */
export const lasts = (hours) => (hours >= 72 && hours % 24 === 0 ? `${hours / 24} μέρες` : `${hours} ώρες`);
/** The same for a pass with several lengths to choose from: «4 ή 48 ώρες». */
export const either = (passes) => passes.map((p, i) => (i === passes.length - 1 ? lasts(p.hours) : p.hours)).join(' ή ');
