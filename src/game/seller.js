// The street seller at a red light: what he has, what he says and when he may come. How he walks up to the cab is in street/seller.js.
import { dark } from './admire.js';
import { bought, PRICES } from './bought.js';
import { quiet, RED } from './carols.js';
import { HIS } from './cast.js';

export const WARES = ['tree', 'magnet', 'cigar', 'dog', 'fringe', 'leopard', 'lights', 'fan', 'doily'];
/** What is written on the button, if there are several. */
export const TAKES = { fringe: 'Τα παίρνω', lights: 'Τα παίρνω', cigar: 'Τα παίρνω' };
export const VOICES = HIS;
/** What he says. her: to a woman at the wheel. */
export const SAY = {
  tree: ['Δεντράκι; Τρία ευρώ. Μυρίζει πεύκο, έτσι γράφει.'],
  magnet: ['Μαγνητάκι; «Μην τρέχεις, μπαμπά». Πέντε ευρώ, κι ας μην έχετε παιδιά.'],
  her: ['Μαγνητάκι; «Μην τρέχεις, μαμά». Πέντε ευρώ, κι ας μην έχετε παιδιά.'],
  cigar: ['Πούρα; Οκτώ ευρώ τα τρία. Το κουτί είναι κουβανέζικο.'], // a kiosk has them as well, see cigars.js
  dog: ['Σκυλάκι; Δέκα ευρώ. Να έχει παρέα αυτό που έχετε πίσω.'], // every cab has one under the rear window, see cab/back.js
  fringe: ['Κρόσσια για το παρμπρίζ; Δώδεκα ευρώ. Από ΚΤΕΛ που βγήκε στη σύνταξη.'],
  leopard: ['Κάλυμμα για το τιμόνι; Δεκαπέντε ευρώ. Λεοπάρ, γνήσιο συνθετικό.'],
  lights: ['Μπλε φωτάκια για μέσα; Είκοσι ευρώ. Λείπει μόνο η ορχήστρα.'],
  fan: ['Ανεμιστηράκι για το παράθυρο; Είκοσι πέντε ευρώ. Σιδερένιο, δεν το παίρνει ο αέρας.'], // the garages have it as well, see ui/bench.js
  doily: ['Σεμεδάκι για το ταμπλό; Τριάντα ευρώ. Στις καινούριες τηλεοράσεις δεν στέκεται.'],
  tree_sold: ['Να το χαίρεστε. Μην το βγάλετε όλο από το σακουλάκι.'],
  magnet_sold: ['Καλούς δρόμους. Και σιγά, όπως λέει.'],
  cigar_sold: ['Με γεια. Μη ρωτήσετε ποιος τα τύλιξε.'],
  dog_sold: ['Δεν μαλώνουν. Συμφωνούν σε όλα.'],
  fringe_sold: ['Με γεια. Εισπράκτορα δεν έχω, τον πήραν χωριστά.'],
  leopard_sold: ['Με γεια. Καμία λεοπάρδαλη δεν πειράχτηκε.'],
  lights_sold: ['Με γεια. Λουλούδια πουλάει ο συνάδελφος, στο επόμενο φανάρι.'],
  fan_sold: ['Με γεια. Μια κοιτάει εσάς, μια τον συνοδηγό. Δεν παίρνει θέση.'],
  doily_sold: ['Με γεια. Πλεκτό στο χέρι, τρεις χειμώνες δουλειά. Καφέ από πάνω του δεν περνάμε.'],
  no: ['Εντάξει. Εδώ θα είμαι, στο κόκκινο.', 'Δεν πειράζει. Το κόκκινο ξανανάβει.'],
  left: ['Καλά. Στο επόμενο κόκκινο.'],
};

const APART = 8 * 60, SOON = 60; // seconds between two times that he asks, and from the start of a shift to the first
const PATIENT = 3; // refusals: he comes less often, but no less than after so many

/** What he offers to a driver with so much money, or undefined: something they do not have, and first what they have refused least. Of those the dearest that takes no more than half of what they have,
 *  because it is also what one sees most of, or else the cheapest. The lights he only has when one sees what they do. */
export function offers({ money, hour }, { has, nos } = bought) {
  const can = WARES.filter((id) => !has.has(id) && PRICES[id] <= money && (id !== 'lights' || dark(hour))), least = Math.min(...can.map((id) => nos[id] || 0));
  const now = can.filter((id) => (nos[id] || 0) === least).sort((a, b) => PRICES[a] - PRICES[b]);
  return now.filter((id) => PRICES[id] <= money / 2).at(-1) ?? now[0];
}

/** Whether he may come now, or why not. ware: what he would offer, since: seconds since he last asked, refused: how often the driver has said no since they last bought something, red: whether the light stays red until he is there. The rest as in carols.js. */
export function may({ ware, since, refused, red, ...now }) {
  if (!ware) return 'nothing to sell';
  if (now.hour < 7.5 || now.hour > 23) return 'asleep';
  if (now.rain > 0.3) return 'rain';
  if (since < APART * (1 + Math.min(refused, PATIENT) / 2) || now.shift < SOON) return 'too soon';
  return quiet(now, RED) || (red ? '' : 'green');
}
