// The mark of a channel of the wireless: the same wherever one is meant, as a city is its sign and a cab its plate.
import { ROOM } from '../../../../server/turns';
import { CHANNEL } from '../say';

/** n: which one. 0 is all, for what an admin says to everybody. */
export const Way = ({ n }: { n: number }) => n >= ROOM ? <span className="way" data-n="room" title={`Κανάλι παρέας ${n}`}>παρέα</span> : <span className="way" data-n={n} role="img" aria-label={n ? `Κανάλι ${n}` : 'Σε όλα τα κανάλια'} title={n ? CHANNEL[n as 1 | 2 | 3] : 'Σε όλα'}>{n || 'όλα'}</span>;
