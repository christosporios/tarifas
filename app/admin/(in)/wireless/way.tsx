// The mark of a channel of the wireless: the same wherever one is meant, as a city is its sign and a cab its plate.
import { CHANNEL } from '../say';

/** n: which one. 0 is all, for what an admin said until 29 Dec 2026. */
export const Way = ({ n }: { n: 0 | 1 | 2 | 3 }) => <span className="way" data-n={n} role="img" aria-label={n ? `Κανάλι ${n}` : 'Σε όλα τα κανάλια'} title={n ? CHANNEL[n] : 'Σε όλα'}>{n || 'όλα'}</span>;
