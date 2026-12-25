// What a pass is good for, in words, and what is left of it.
/** How long a pass lasts: «4 ώρες», «48 ώρες», «7 μέρες». Always more than one, so that «οι» and «για» fit before it. */
export const lasts = (hours) => (hours >= 72 && hours % 24 === 0 ? `${hours / 24} μέρες` : `${hours} ώρες`);
/** The same for a pass with several lengths to choose from: «7 ή 30 μέρες», «4 ώρες ή 7 μέρες». */
export const either = (passes) => passes.map((p, i) => { const is = lasts(p.hours), next = passes[i + 1]; return next && is.split(' ')[1] === lasts(next.hours).split(' ')[1] ? is.split(' ')[0] : is; }).join(' ή ');

/** How often passengers still answer somebody, in words. From LOW on the game says so while they talk, and sells more. */
export const remain = (n) => (n > 1 ? `Σας μένουν ${n} απαντήσεις` : n ? 'Σας μένει μία απάντηση' : 'Οι απαντήσεις σας τελείωσαν');
export const LOW = 20;
