// What is written over the shops of London. The map and the register of kitchens say what kind of place is where (tools/london-data.py); who keeps it is made up here, so that nobody's real name is in the game.
import * as G from '../geo.mjs';

const ONE = ['CROWN', 'WHITE HART', 'RED LION', 'PLOUGH', 'SWAN', 'ROYAL OAK', 'KING’S HEAD', 'QUEEN’S ARMS', 'DAMP BADGER', 'SLUG & SPANNER', 'FOX & GARAGE', 'LOST UMBRELLA', 'THREE KETTLES', 'DOG & RECEIPT', 'NERVOUS GOOSE', 'BISHOP’S ELBOW', 'POLITE QUEUE', 'LAST BISCUIT', 'GRUMPY HERON', 'WET SPANIEL', 'OLD TEAPOT', 'DUKE’S OTHER LEG'];
const WHO = ['Doris', 'Nigel', 'Maureen', 'Trevor', 'Beryl', 'Keith', 'Mavis', 'Gary', 'Sheila', 'Barry', 'Pauline', 'Clive', 'Brenda', 'Derek', 'Yasmin', 'Winston', 'Priya', 'Soula', 'Mehmet', 'Agnes'];
const KINDS = {
  coffee: ['{who}’s COFFEE', 'COFFEE & REGRET', 'GRIND & BEAR IT', 'COFFEE, THEN TALK', 'THE SECOND CUP', 'BEAN THERE'], cafe: ['{who}’s CAFE', '{who}’s RESTAURANT', 'CAFE', 'TEA ROOM', 'THE GREASY FORK', 'FORK & CO', 'THE TILTING TABLE', 'BISTRO {who}'],
  takeaway: ['{who}’s TAKEAWAY', 'SANDWICHES', 'LUNCH BOX', 'HOT FOOD', 'THE QUICK BITE'], fish: ['{who}’s FISH BAR', 'FISH & CHIPS', 'THE CODFATHER’S COUSIN', 'A SALT & BATTERED'], chicken: ['CHICKEN {who}', 'CHICKEN HUT', 'CHICKEN PALACE', 'ABSOLUTELY CHICKEN'],
  pizza: ['PIZZA {who}', 'PIZZERIA', 'A SLICE OF IT'], indian: ['CURRY HOUSE', '{who}’s TANDOORI', 'THE SECOND POPPADOM'], chinese: ['NOODLE BAR', 'GOLDEN WOK', 'LUCKY DUMPLING'], kebab: ['KEBAB', '{who}’s KEBAB', 'KEBAB & COUNSELLING'],
  baker: ['BAKERY', '{who}’s BAKERY', 'PIES & PASTIES', 'LOAF & ORDER'], butcher: ['BUTCHER', '{who}’s BUTCHER'], chemist: ['CHEMIST', 'PHARMACY'], news: ['NEWSAGENT', 'FOOD & WINE', 'OFF LICENCE', 'CORNER SHOP', '{who}’s NEWS'], shop: ['FOOD & WINE', 'GROCER', 'CORNER SHOP', 'DELICATESSEN'],
  market: ['SUPERMARKET', 'SUPERMARKET', 'LOCAL SUPERMARKET'], hotel: ['HOTEL {who}', 'THE DAMPLEY HOTEL', 'THE CREAKING STAIR HOTEL', 'HOTEL', 'GUEST HOUSE'], fruit: ['FRUIT & VEG', 'GREENGROCER'], optician: ['OPTICIAN', 'SPECTACLES'], hair: ['HAIR SALON', '{who}’s HAIR SALON', 'HAIRDRESSER', 'BARBER', '{who}’s BARBER'],
  laundry: ['LAUNDERETTE', 'DRY CLEANERS'], books: ['BOOKSHOP', 'SECOND-HAND BOOKS'], clothes: ['LADIES’ WEAR', 'KNITWEAR', 'RAINCOATS', 'SHOES'], tailor: ['TAILOR', 'SHIRTMAKER'], jeweller: ['JEWELLER', 'WATCHES'], flowers: ['FLORIST', 'FLOWERS'], phone: ['PHONE REPAIRS'], gifts: ['SOUVENIRS', 'LUGGAGE'], estate: ['ESTATE AGENT'], bank: ['BANK'], bets: ['BETTING SHOP'], tools: ['HARDWARE', 'IRONMONGER'], charity: ['CHARITY SHOP'],
};
const named = (kind, r) => { const all = KINDS[kind]; return all && all[Math.floor(r * all.length)].replace('{who}', WHO[Math.floor(((r * 991) % 1) * WHO.length)]).toUpperCase(); };
const TAGS = [
  ['coffee', /coffee/], ['cafe', /^(cafe|restaurant|food_court|ice_cream)$/], ['takeaway', /^fast_food$/], ['chemist', /pharmacy|chemist/], ['baker', /bakery|pastry|confectionery/], ['butcher', /butcher|seafood/], ['news', /convenience|newsagent|alcohol|wine|kiosk|tobacco|e-cigarette/], ['market', /supermarket/], ['fruit', /greengrocer/], ['hotel', /hotel|hostel|guest_house/],
  ['optician', /optician|hearing/], ['hair', /hairdresser|beauty|cosmetics|nail/], ['laundry', /laundry|dry_cleaning/], ['books', /books|stationery|music|charity_book/], ['tailor', /tailor|bag/], ['jeweller', /jewel|watches/], ['flowers', /florist|garden/], ['phone', /mobile_phone|electronics|computer/], ['gifts', /gift|travel|toys|art|souvenir/], ['estate', /estate/], ['bank', /^(bank|bureau_de_change)$/], ['bets', /bookmaker|gambling|casino/], ['tools', /hardware|doityourself|bicycle|furniture|paint|houseware|interior/], ['charity', /charity|second_hand|variety/], ['clothes', /clothes|shoes|fashion|department|boutique|fabric/],
];
const pub = (r) => `THE ${ONE[Math.floor(r * ONE.length)]}`;
/** For a place on the map, by its tags; nothing for what is no shop. */
export function board(name, kind, t, x, z) {
  const r = G.rnd(Math.round(x * 3), Math.round(z * 3), 91), what = t.shop || t.amenity || t.tourism;
  if (t.amenity === 'pub' || t.amenity === 'bar') return pub(r);
  const cuisine = t.amenity && /fish_and|chicken|pizza|italian|indian|chinese|kebab|turkish|coffee/.exec(t.cuisine || '')?.[0];
  return named(cuisine ? { fish_and: 'fish', italian: 'pizza', turkish: 'kebab' }[cuisine] || cuisine : TAGS.find(([, k]) => k.test(what))?.[0] || (t.shop ? 'gifts' : ''), r);
}
/** For a row of the register of kitchens. */
export const food = (what, sort, r) => (what === 'pub' ? pub(r) : named(KINDS[sort] ? sort : what, r));
