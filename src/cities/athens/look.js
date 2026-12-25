// How Athens looks, apart from its map: for the page alone. Shared code knows it as LOOK from '#look'. What has to be built by hand is in dress.js.
import life from './life.js';
import metro from './metro.js';

export default {
  /** What stands and who is about in its streets (src/street). */
  life,
  /** The signs and entrances of its metro (src/world/metro.js). */
  metro,
  /** The hills round it (src/world/hills.js), made by tools/hills.mjs and tools/fetch-hills.py: their form, what grows there, and how the slopes lean. */
  hills: {
    shape: new URL('./hills/shape.bin', import.meta.url),
    colour: new URL('./hills/colour.avif', import.meta.url), relief: new URL('./hills/relief.avif', import.meta.url),
    colour512: new URL('./hills/colour-512.avif', import.meta.url), relief512: new URL('./hills/relief-512.avif', import.meta.url),
  },
  /** What is written on walls: six with a can, and two with a roller, for high up. Capital letters without accents. */
  slogans: ['ΜΕΤΡΟ ΟΧΙ ΤΑΞΙ ΝΑΙ', 'ΤΟ ΝΟΙΚΙ ΜΑΣ ΤΡΩΕΙ', 'ΚΑΤΩ Η ΔΕΥΤΕΡΑ', 'ΕΔΩ ΗΤΑΝ ΕΝΑ ΣΙΝΕΜΑ', 'ΦΕΡΤΕ ΠΙΣΩ ΤΑ ΔΕΝΤΡΑ', 'ΖΗΤΩ Ο ΥΠΝΟΣ', 'ΔΕΝ ΠΩΛΕΙΤΑΙ', 'ΕΙΜΑΣΤΕ ΟΛΟΙ ΕΔΩ'],
  /** Churches whose bells count the hours: near enough to hear one from anywhere in the centre. x, z in metres. */
  bells: [[-330, -110], [-190, 40], [560, -420], [-900, -330], [-60, -1050], [820, 1180], [1000, -500], [-450, -1900]],
};
