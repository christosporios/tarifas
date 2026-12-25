// The coffee after the first one. Every shift begins with a freddo in the cab (cab/freddo.js), and it is on the house. Once some of that is gone, a café in front of which the driver stops brings another one out
// to the cab (street/coffee.js), at any hour, and that has a price. It does nothing for the driver but what a coffee does.
import { bought } from './bought.js';
import { quiet } from './carols.js';

export const NEAR = 16; // metres from the middle of the cab to the door: across the pavement and whoever has parked there, and a little further along
const CALLED = 36, AGAIN = 3 * 60, AFTER = 25; // metres from which somebody who hails walks up to a cab that stands; seconds that whoever has just said no is left alone, by all of them; and that nobody else was at the window
const DAY = [6, 20]; // hours: later than that nobody would sleep

/** When a driver drinks the coffee that is on the house. */
export const awake = (hour) => hour >= DAY[0] && hour < DAY[1];

/** What is said at the window. first, second, third and steady: how many it will be, for each costs a euro more than the last until it costs what they all do (Bought.price). */
export const SAY = {
  first: ['Αυτό που πίνετε είναι πάγος. Καινούργιος φρέντο, πέντε ευρώ.'],
  second: ['Άλλος ένας; Έξι. Ανέβηκε όσο πίνατε τον προηγούμενο.'],
  third: ['Επτά. Μη με κοιτάτε, κι εγώ από το σπίτι τον φέρνω.'],
  steady: ['Επτά. Οι τιμές σταθεροποιήθηκαν.', 'Επτά ευρώ. Γίνεται και με δόσεις.'],
  coffee_sold: ['Σκέτος. Με τέτοια τιμή, γλυκός δεν βγαίνει.'],
  no: ['Το νερό είναι δωρεάν. Το ποτήρι, πενήντα λεπτά.'],
  late: ['Σκεφτείτε το. Αύριο θα κάνει παραπάνω.'],
  left: ['Λιώνει ο πάγος!'],
};
export const offer = (cups) => ['first', 'second', 'third'][cups] ?? 'steady';
export const TAKE = 'Σκέτο', REFUSE = 'Έχω νερό'; // on the buttons
export const YES = /(^| )(παιρνω|παρω|βαλ\S*|δωσ\S*|φερ\S*|φτιαξ\S*|σκετο\S*|μετριο\S*|γλυκο\S*)( |$)/; // said there that is a yes. However sweet they want it, it comes without
/** Once the cup is empty, to a driver who has never bought one, and to everybody who still asks for a sip. */
export const HINT = 'Τέλος ο φρέντο. Σταματήστε έξω από κάποιο καφέ';

/** Whether somebody comes out to a cab that has stopped there, or why not. red: there is coffee left, and it only stands there because of a light, since: seconds since the driver last refused one. The rest as in carols.js. */
export function may({ money, red, since, ...now }, has = bought) {
  if (money < has.price('coffee')) return 'no money';
  if (red) return 'red';
  if (since < AGAIN) return 'too soon';
  if (now.alone < AFTER) return 'somebody was just there';
  return quiet({ ...now, alone: Infinity, hailer: now.hailer < CALLED ? now.hailer : 1e9 });
}
