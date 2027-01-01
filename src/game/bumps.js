// What a crash does to a ride. It takes a part of the tip, by how fast the cab ran into something, and that part does not come back. It also makes the passenger angry, which passes:
// whoever goes on crashing is told once, and then left without paying, and with one star (STAR in kick.js).

export const SLOW = 1.6; // m/s: less than that is only leaning on something
const EACH = 0.03, STEP = 0.05, MOST = 0.4; // of the tip: for every m/s, in what steps, and for one crash
const KEEPS = 0.75; // how much of that the passenger really keeps: a quarter less since 1 Jan 2027 (Christos: crashes a bit cheaper). Only the money: their anger, and the stars for a crash with a colleague, go by the whole of it
const BIG = 0.2; // from here on it is no longer a scratch: some 22 km/h
const JUDGE = 0.4; // seconds: a scrape and the wall behind it are one crash, by the harder of the two
export const SAME = 4; // and what follows so soon is still part of it
const SHOVED = 2; // seconds that whoever was run into by a colleague is not to blame for where that sends them
const CALM = 0.005; // of anger, a second
// What the passenger takes, in tips: 1 is a whole one, gone in crashes, less what has cooled. The same on phones and computers, where people crash as often (measured on 25 Dec 2026).
const ENDS = 1.5; // they leave
const WARNS = 1.1, WARNED = 1.2; // they say so, and how angry they are from then on: one more hard crash is the end, a scratch is not
const FORGETS = 0.45; // below this, the warning is forgotten

export const LAST = [
  ['Άλλο ένα τέτοιο και κατεβαίνω.', "One more like that and I'm getting out."],
  ['Στο επόμενο κατεβαίνω. Σας το λέω από τώρα.', "At the next one I get out. I'm telling you now."],
  ['Αν ξαναγίνει, κατεβαίνω και πάω με τα πόδια.', "If that happens again, I'm getting out and walking."],
  ['Τελευταία φορά. Στην επόμενη ανοίγω την πόρτα και φεύγω.', 'Last time. At the next one I open the door and go.'],
  ['Ακόμα ένα, και σας αφήνω.', 'One more, and I leave you.'],
];
/** While the cab still moves. */
export const STOP = ['Σταματήστε! Κατεβαίνω εδώ, όπου κι αν είμαστε.', "Stop! I'm getting out here, wherever this is."];
/** On the way out. */
export const ENOUGH = [
  ['Φτάνει. Θα πάω με τα πόδια, και δεν πληρώνω τίποτα.', "Enough. I'll walk, and I'm not paying a thing."],
  ['Δεν σας χρωστάω τίποτα. Μάλλον εσείς μου χρωστάτε.', 'I owe you nothing. If anything, you owe me.'],
  ['Να πληρώσω κι από πάνω; Καλή συνέχεια.', 'And you want money for this? Goodbye.'],
  ['Εδώ κατεβαίνω. Τα λεφτά τα κρατάω για τον γιατρό.', "I'm getting out here. I'm keeping the money for the doctor."],
  ['Ως εδώ. Με τα πόδια θα ζήσω περισσότερο, και δεν πληρώνω.', "That's it. I'll live longer on foot, and I'm not paying."],
];
/** A good story, and hardly anything left of the tip. */
export const KEPT = ['Για την ιστορία θα σας έδινα κάτι. Το κρατάω για τον ορθοπεδικό.', "I'd have given you something for the story. I'm keeping it for the orthopaedist."];

/** How bad a crash at so many m/s is, in tips. It costs KEEPS of that. */
export const cost = (v) => Math.min(MOST, Math.max(1, Math.round((v * EACH) / STEP)) * STEP);

/** One moment of a ride R. hits: what the cab has just run into, see drive.js. stays: they do not get out for it, on the very first ride or this close to the destination.
    A crash with another player costs nothing here until the city has said that it was our fault: then it comes once more, with `fault`, and is like any other. What follows from it is not to blame on whoever was hit.
    Null, or what it cost now, how fast it was (v) and how long `ago`, and what they say to it: light, heavy, last (one more, and they leave), enough (they leave), or nothing (cries.js has the words). kind: what it was, as in drive.js. R.hits counts the crashes, R.hurt is what they have cost of the tip. */
export function feel(R, hits, dt, stays) {
  R.anger = Math.max(0, (R.anger || 0) - CALM * dt);
  if (R.anger < FORGETS) R.notice = false;
  for (const h of hits)
    if (h.by || !h.own) R.shoved = R.t + SHOVED;
    else if (h.own > SLOW && (h.fault || !(R.shoved > R.t))) R.blow = { ...(h.own > (R.blow?.v || 0) ? { v: h.own, kind: h.kind } : R.blow), at: R.blow?.at ?? R.t };
  if (hits.some((h) => h.fault)) R.shoved = 0;
  if (!R.blow || R.t - R.blow.at < JUDGE) return null;
  const { v, at, kind } = R.blow, all = cost(v), was = R.ouch > R.t ? R.dent : 0, more = all - was;
  R.blow = null;
  if (more < STEP / 2) return null;
  if (!was) R.hits++, (R.ouch = R.t + SAME);
  R.dent = all;
  R.hurt = (R.hurt || 0) + more * KEEPS;
  R.anger += more;
  let says = all < BIG ? 'light' : 'heavy';
  if (was && was < BIG === all < BIG) says = null;
  if (!stays && R.notice && R.anger >= ENDS) says = 'enough';
  else if (!stays && !R.notice && R.anger >= WARNS) (says = 'last'), (R.notice = true), (R.anger = WARNED);
  return { cost: more * KEEPS, v, ago: R.t - at, says, kind };
}
