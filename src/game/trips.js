// The journey of whoever goes to the airport or has just landed there: from or to which city, why, with what luggage and at what time. They get it as they get in and it stays the same until they pay,
// so whoever asks «Από πού έρχεστε;» hears something that is still true ten minutes later. Claude reads it beside the ride (talk.js). Only for cities with ROADS.air.
import { field } from './air.js';

const HOUR = 150, PACE = 13, ROUND = 1.35; // real seconds that an hour of the city takes; metres a second at which such a ride goes, and by how much it is longer than the crow flies. Without these a plane would leave while they still sit in the cab
const EARLY = [2, 4], AFTER = [0.5, 1.2]; // hours of the city: how long before their plane leaves they are there, and since when those who get in have been on the ground

/** [city, why they went or go there]. Each is true on the way there and on the way back. */
export const YOUNG = [
  ['Berlin', 'to see a friend from school who moved there and now complains about the bread'], ['Brussels', 'for an interview for a job with a very long title'], ['Milan', 'for a concert that was cheaper there, flight included'],
  ['Amsterdam', 'to visit a brother who lives on a boat'], ['Thessaloniki', 'for the wedding of a cousin with four hundred guests'], ['Heraklion', 'for a baptism, as the godparent'], ['London', 'for three days of work and one of museums'],
  ['Larnaca', 'for a seminar that could have been an email'], ['Paris', 'for a weekend with somebody, and it is not settled how that is going'], ['Chania', 'to see an aunt who sends everybody home with cheese'], ['Barcelona', 'for a holiday booked a year ago, by mistake for two weeks'],
];
export const OLD = [
  ['Stuttgart', 'to see the grandchildren, who answer in German'], ['Munich', 'to visit a sister who left in 1971 for two years'], ['London', 'to see a daughter who works there, and to cook for the freezer'], ['Larnaca', 'for the name day of an old friend'],
  ['Chania', 'for the wedding of a godchild'], ['Rhodes', 'to sign for a field with eleven heirs'], ['Thessaloniki', 'to see an old friend from the army or from school, as you like'], ['Brussels', 'for the degree of a grandson, in something nobody can explain'],
  ['Kos', 'for two weeks of thermal baths, on the doctor’s orders'], ['Vienna', 'on a trip with the cultural club of the neighbourhood'],
];
const VILLAGE = ['Chios', 'because the village is there']; // for those who are not from here
const GOING = ['one small bag, packed since yesterday', 'a suitcase that weighs 22.9 kilos, with olive oil in it', 'a suitcase with a broken wheel', 'a cake box on the knees that must stay level', 'a suitcase that was closed by sitting on it', 'a rucksack, and a coat worn so that it need not be packed'];
const LANDED = ['one suitcase, and the other one is still on its way', 'a black suitcase, hopefully their own', 'a small bag and too much chocolate', 'a suitcase with a broken wheel', 'a rucksack and a neck pillow they forgot to take off', 'a suitcase that came out last'];
const TOURIST = { in: ['for a week of holidays', 'for four days, with a list of eleven museums', 'for a friend’s wedding on Saturday'], out: ['after a week of holidays', 'after four days and nine of eleven museums', 'after a friend’s wedding'] };
const HOME = { Leeds: 'Manchester', York: 'Manchester' }; // the airport that is nearest, for those who say where they live

/** Said of these as if they were on their way from somewhere else, so they do not stand at an airport. */
export const BUSY = /going home after|on her way back from|on his way back from/;

const clock = (hour) => { const m = Math.round((((hour % 24) + 24) % 24) * 12) * 5; return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
/**
 * from, to: where the ride begins and ends, { x, z }. hour: that of the city. who: the passenger, as Claude is told about them. null for a ride that has nothing to do with the airport.
 * tourist, old, and own: they are a character with a story of their own, or two, and get no reason from here.
 */
export function trip(from, to, hour, who, { tourist, old, own } = {}, dice = Math.random, air) {
  const landed = field(from, air);
  if (landed === field(to, air)) return null;
  const pick = (a) => a[Math.floor(dice() * a.length)], some = ([a, b]) => a + dice() * (b - a), bag = pick(landed ? LANDED : GOING);
  const at = clock(landed ? hour - some(AFTER) : hour + (Math.hypot(to.x - from.x, to.z - from.z) * ROUND) / PACE / HOUR + some(EARLY));
  let what;
  if (own) what = landed ? `They landed at ${at}, from a place that suits who they are` : `Their plane leaves at ${at}, for a place that suits who they are`;
  else if (tourist) {
    const home = who.about.match(/from ([A-Z]\w+)/)?.[1], city = HOME[home] || home || 'London';
    what = landed ? `They landed at ${at} from ${city} and are here ${pick(TOURIST.in)}` : `They fly home to ${city} at ${at}, ${pick(TOURIST.out)}`;
  } else {
    const [city, why] = /\bvillage\b/.test(who.about) ? VILLAGE : pick(old ? OLD : YOUNG);
    what = landed ? `They landed at ${at} from ${city}. They had gone there ${why}` : `They fly to ${city} at ${at}. They go there ${why}`;
    if (city === VILLAGE[0]) what = landed ? `They landed at ${at} from ${city}, where their village is` : `They fly home to ${city} at ${at}, where their village is`;
  }
  return ` ${what}. Luggage: ${bag}.${landed ? '' : ' They like to be there far too early.'} This is settled: when the driver asks where they come from or go to, why, when or with what, they answer from it, with one detail at a time, and may add small ones that fit. Otherwise it comes up once at the most.`;
}
