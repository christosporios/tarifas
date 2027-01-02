// London: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
import quarters from './quarters.js';

export default {
  id: 'london',
  of: 'ΛΟΝΔΙΝΟΥ',
  /** They drive on the left here. The map is laid out as in a mirror, x = metres WEST, everybody on it keeps to the right as in every other city, and whatever a person sees, hears, says or does with their hands is turned round at the edge: src/side.js. */
  left: true,
  /** Everybody's first ride of a shift goes to somewhere famous, no further than so many metres as the crow flies. Until 2 Jan 2027 it was 5 km for whoever had driven for long elsewhere, and most left before its end. */
  tour: 2500,
  /** One in so many who wait is one of its rare passengers (src/game/rare.js), a few more than elsewhere: the owner wants it so. Those of advertisers are as rare as in every city. */
  guests: 1 / 7,
  scrap: false, // no «παλιατζής» with his loudspeaker
  /** Nobody comes to the window at a red light with a tray or a sponge (street/seller.js, street/washer.js). */
  pedlars: false,
  /** Signs and dials are in miles. The game itself counts in km/h everywhere. */
  miles: true,
  /** The names of its streets are written one way only, in English: there is no Greek beside them (tools/planet/raw.mjs). */
  plain: true,
  /** The middle of the world, x = z = 0: Hyde Park Corner end of the park, half way between Moscow Road and Trafalgar Square. */
  lat: 51.51, lon: -0.159,
  /** From Greenwich in the east to Willesden and Hammersmith, and from Finsbury Park down to Brixton: 17 by 12 km, one sheet. East is where x is small. */
  x0: -11250, z0: -6250,
  centre: { sheet: [0, 0, 68, 48], far: [-2750, -250, 3.8] },
  south: null,
  dytika: null,
  yard: () => false,
  sea: false,
  /** The Thames, between its walls, and the docks: tools/river.mjs. */
  river: true,
  land: { half: 30000, net: 512 }, // flat, and nothing drawn on it yet: LOOK.hills
  cab: { shape: 'blackcab', paint: 0x0b0c0f, roof: null, line: [0.02, 0.02, 0.025], bonnet: 0x0b0c0f }, // black, and no line along the doors
  police: 'POLICE', // on white cars with a chequered band of blue and yellow
  poster: { cab: '#1b1d22', ink: '#f6f1e4', red: '#a3162a', warm: '#ffcf4a' },
  plates: { british: true, cars: 'LB LD LF LK LR LX', cabs: 'LV' },
  late: false,
  quarters,
  small: { x: -11250, z: -8750, size: 17000, picture: '/icons/london.svg' },
  heart: { x: -1700, z: 200, round: 2600 },
  air: { city: 'London', meet: 'στη Moscow Road', names: ['Moscow Road', 'Bayswater', 'Hyde Park', 'Marble Arch', 'Oxford Street', 'Piccadilly', 'Trafalgar Square', 'Mayfair', 'Westminster', 'Waterloo', 'King’s Cross', 'Camden', 'the City', 'Tower Bridge', 'Shoreditch', 'Brixton', 'Canary Wharf', 'Greenwich'] },
  heard: ['Moscow Road', 'Bayswater', 'Queensway', 'Hyde Park', 'Marble Arch', 'Park Lane', 'Oxford Street', 'Mayfair', 'Piccadilly', 'Soho', 'Trafalgar Square', 'Paddington', 'Notting Hill', 'Westminster', 'Victoria', 'Chelsea', 'Kensington', 'Hammersmith', 'Waterloo', 'Elephant and Castle', 'Brixton', 'Camden', 'Islington', 'King’s Cross', 'Euston', 'Covent Garden', 'the City', 'Liverpool Street', 'Shoreditch', 'Tower Bridge', 'Canary Wharf', 'Greenwich', 'Battersea', 'Vauxhall'],
  /** Whom its map owes what OpenStreetMap does not know: the ages, the heights, the trees, the places to eat and the listed buildings. Shown under the other credits, as their licences ask. */
  credits: '<br>Colouring London and its contributors (<a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">ODbL</a>), Environment Agency, Greater London Authority, Food Standards Agency (<a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" target="_blank" rel="noopener">OGL v3</a>)<br>© Historic England 2026. Contains Ordnance Survey data © Crown copyright and database right 2026',
  files: 'london/',
};
