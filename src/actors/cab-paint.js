// What colour a cab has where they are not all alike: in Larissa most are silver and a few a dark grey (`cab.dark` in src/cities/<id>/city.js). Elsewhere every cab has the paint of its city.
import * as THREE from 'three';
import { CITY } from '#here';

/** The silver and the dark grey in which each of them was sold, out of tools/cars/colours. */
export const SOLD = {
  octavia: [0xb4b6b9, 0x565e61], octavia2: [0xb3b8ba, 0x56626b], octavia4: [0xb0b2b5, 0x4d5155], prius3: [0xb9bcc0, 0x46505e],
  e210: [0xc0c3c5, 0x4a4d4c], e211: [0xb9bcbe, 0x565d62], e212: [0xbabdbf, 0x565d62], e213: [0xb7babc, 0x686e70], e214: [0xa9adb0, 0x4c5054],
};
const ONLY = new THREE.Color(CITY.cab.paint), PAIRS = Object.fromEntries(Object.entries(SOLD).map(([id, both]) => [id, both.map((h) => new THREE.Color(h))]));
/** It follows from the licence, so that everybody who meets a cab sees it in the colour that its own driver does. */
export const isDark = (licence, of = CITY.cab.dark) => !!of && !!licence && (Math.imul(licence, 0x9e3779b1) >>> 0) / 2 ** 32 < 1 / of;
/** id: the car, as in makes.js. Whoever drives something that is not in the list has the paint of the city. */
export const cabPaint = (id, licence, of = CITY.cab.dark) => (of && PAIRS[id]?.[+isDark(licence, of)]) || ONLY;
