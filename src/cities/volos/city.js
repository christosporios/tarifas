// Volos: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
import quarters from './quarters.js';

export default {
  id: 'volos',
  of: 'ΒΟΛΟΥ',
  /** The middle of the world, x = z = 0: the square of Άγιος Νικόλαος, where Ερμού and the shops are. */
  lat: 39.3606, lon: 22.9494,
  /** From Μακρινίτσα and Πορταριά, 600 metres up on Πήλιο, down to the gulf and Νέες Παγασές, and from the industrial area to the harbour of Αγριά. One sheet, with the sea in it. See athens/city.js. */
  x0: -4000, z0: -5000,
  centre: { sheet: [0, 0, 42, 41], far: [1250, 125, 5] },
  south: null,
  dytika: null,
  attica: null,
  yard: () => false,
  sea: true,
  land: { half: 30000, net: 512 },
  cab: { paint: 0x9a9da0, roof: null, line: [0.05, 0.09, 0.22], bonnet: 0x9a9da0, notice: true }, // grey, as in most of Thessaly
  poster: { cab: '#8f959b', ink: '#16150f', red: '#0e5a78', warm: '#ffd34d' }, // the blue of the gulf: red is one of its two clubs, and light blue the other
  plates: { cars: 'BO BX', cabs: 'B' },
  late: false,
  quarters,
  small: { x: -5000, z: -6000, size: 12500, picture: '/icons/volos.svg' },
  heart: { x: -100, z: 100, round: 1300 },
  air: { city: 'Volos', meet: 'στον Άγιο Νικόλαο', names: ['Άγιος Νικόλαος', 'Αργώ', 'Άναυρος', 'Παραλία', 'Νέα Ιωνία', 'Παλαιά', 'Αγριά', 'Πορταριά'] },
  heard: ['Άγιος Νικόλαος', 'Αργώ', 'Άναυρος', 'Νέα Ιωνία', 'Παλαιά', 'Αγριά', 'Πορταριά', 'Μακρινίτσα', 'Παπαστράτος', 'Τσαλαπάτα', 'Πανθεσσαλικό', 'Γορίτσα', 'Αλυκές', 'Δημητριάδος', 'Ιάσονος', 'Ερμού', 'Ιωλκού'],
  files: 'volos/',
};
