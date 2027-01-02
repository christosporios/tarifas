// What is painted on petrol stations, garages and nail salons: in Greek, or in English where the city is abroad. Not in game/stations.js: the web reads that one too, and is in no city.
import { CITY } from '#here';
import { BRAND, SALON, WORKSHOP } from '../game/stations.js';

export const word = (el, en) => (CITY.plain ? en : el);
export const NAMES = {
  get petrol() { return word(BRAND.name, 'GASP'); },
  get promise() { return word(BRAND.says, 'NOW WITH LESS WATER'); },
  get garage() { return word(WORKSHOP.name, 'GARAGE'); },
  get salon() { return word(SALON.name, 'NAILS'); },
};
