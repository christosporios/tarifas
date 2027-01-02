// For how long an admin can take somebody off the drivers' radio, or keep them out of the city. A file of its own because the pages of /admin need it in the browser too.
export const TERMS = { hour: 'Μία ώρα', '3 hours': '3 ώρες', day: 'Μία μέρα', week: 'Μία εβδομάδα', ever: 'Για πάντα' } as const;
export type Term = keyof typeof TERMS;
export const brief = (term: Term) => term === 'hour' || term === '3 hours'; // only off the radio: whoever has to be kept out of the city stays out for a day at least
export const EVER = Date.UTC(2100, 0); // for good. src/ui/door.js and src/game/wireless.js only see that it is years away
export const MINOR = EVER + 1000; // for good as well, because they have said that they are a child (lib/shield.ts): a second later, so that everybody who reads it can tell the two apart
export const EXTREME = EVER + 2000; // and because they have supported Golden Dawn, Kasidiaris or the Nazis there
/** By hand and to protect them, because they may be a child (the owner's project, 29 Dec 2026): no strike, no punishment, and it ends no pass. Half a millisecond, which no clock here gives, says so. It goes along wherever the time goes, to another browser too, and to a city server that does not know it yet it is an ordinary one. */
export const shelter = (until: number) => Math.floor(until) + 0.5;
export const sheltered = (until: number) => until % 1 === 0.5;
/** Whether they are off the air now because they are a child, or may be one. */
export const child = (until: number, now = Date.now()) => until === MINOR || (sheltered(until) && until > now);
export const isTerm = (v: unknown): v is Term => typeof v === 'string' && Object.hasOwn(TERMS, v);
export const until = (term: Term, now = Date.now()) => (term === 'ever' ? EVER : now + { hour: 1, '3 hours': 3, day: 24, week: 168 }[term] * 3600e3);
