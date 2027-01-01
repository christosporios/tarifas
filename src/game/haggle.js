// «17 ευρώ μου χρωστάς.» When the driver speaks of paying, the passenger knows what the meter says and holds on to it. Until 28 Dec 2026 nobody told them:
// one said «Ορίστε δεκαεφτά» with 4,70 on the meter, and then paid 4,70.
// About one passenger in ten gives in and pays what they are asked for, up to TOP. The game draws who does, once a ride, and not Claude: to ask again and again changes nothing.
// What was agreed stands on the receipt, so that what is said and what is paid are the same.

export const CHANCE = 0.1, TOP = 50; // how many give in, and the most that they pay, fare included, in euros
export const REST = 10; // paid rides after one who did until there may be another. Without it, whoever asks everybody for fifty would earn half as much again
const LEAST = 4; // euros, for any ride
const NEAR = 4; // lines of both: for so long the talk is still about it
const LAST = 'tarifas-haggled';

/** Words of somebody who speaks of paying. It may be a story all the same: the passenger sees for themselves. */
export const MONEY = /ευρ[ωώ]|€|πλ[ηή]ρ[ωώ][νσμ]?|λεφτ|φράγκ|μετρητ|ταξ[ίι]μετρ|ρ[έε]στα|χρωστ|χρέωσ|χρεών|κοστίζ|πόσο (κάνει|είναι|πάει)|(^|[^α-ωά-ώ])τιπ(ς|$|[^α-ωά-ώ])|φιλοδώρ|πουρμπουάρ|(δεκ|εικοσ|πενηντ|πεντ|κατοστ)[άα]ρικ|(^|[^α-ωά-ώ])πεντάρι|δ[ώω]σ(ε|τε|εις|ετε|')? ?μου|\b(give me|euros?|pay|paid|fare|meter|money|cash|change|tips?|owe|charge)\b/i;
/** And of a passenger who asks what it comes to: then a number alone is an answer. */
const ASKS = /χρωστάω|\bowe\b/i;

const cents = (n) => Math.round(n * 100) / 100;
/** What this ride costs now: no less than the least, and nobody pays for a tour of the city. */
export const owes = (R, fare = R.shown || 0) => cents(Math.max(LEAST, Math.min(fare, R.most ?? fare)));

/** How many rides ago somebody gave in, or Infinity. A new game begins to count anew. */
function since(done) {
  let at = null;
  try {
    at = localStorage.getItem(LAST);
  } catch {}
  return at === null || +at > done ? Infinity : done - at;
}

/** What the passenger has to know about paying now, for lib/talk/ask.ts, or undefined if nobody speaks of it. */
export function purse(f, R = f.ride) {
  if (!R.talk?.slice(-NEAR).some((l) => (l.who === 'd' ? MONEY : ASKS).test(l.text)) || (R.p.guest && f.rare.trades(R))) return;
  const due = owes(R), can = !R.p.guest && !R.host && !R.repair && !f.refusal.on; // the rare ones have ways of their own, the first of all is a lesson, and with a GPS or brakes for sale nobody could tell what the money is for
  if (can) R.gives ??= since(f.done) >= REST && Math.random() < CHANCE;
  return { meter: cents(R.shown || 0), owes: due, ...(R.air === 'flat' && { fixed: true }), ...(R.extra && { extra: R.extra }), ...(R.deal ? { deal: R.deal } : can && R.gives && due < TOP && { gives: TOP }) };
}
/** The passenger has given in: they pay so much, fare included. Whether that is so. */
export function deals(f, sum) {
  const R = f.ride;
  if (!R.gives || R.deal || !(sum > owes(R)) || sum > TOP) return false;
  R.deal = cents(sum);
  try {
    localStorage.setItem(LAST, f.done);
  } catch {}
  f.g.record.note('haggle', { sum: R.deal, meter: cents(R.shown || 0) });
  return true;
}
/** What is paid on top of the fare: what was promised for going there at all, or what makes it as much as was agreed. */
export const above = (R, fare) => Math.max(R.extra || 0, R.deal ? cents(R.deal - fare) : 0);
