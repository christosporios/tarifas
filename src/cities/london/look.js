// How London looks, apart from its map. See ../athens/look.js.
import { kinds } from './trees.js';
import life from './life.js';
import march from './march.js';
import divide from './partition.js';
import flag from './flag.js';
import * as setts from './coats.js';
import { folk } from './terrace-look.js';
import worn from './lights.js';
import { posters } from './posters.js';
import talk from './talk.js';
import { cycle, waver } from './cycle.js';

export default {
  lean: [-0.0544, 0.007],
  seen: [],
  life, march, folk, setts, divide, flag, afloat: () => import('./afloat.js'), posters, cycle, waver,
  /** The houses far away: brick, smoke, white stucco and Portland stone, as many as TINTS in tools/geo.mjs. */
  tints: [0x9c7d58, 0x8f7050, 0xa88a63, 0x86694c, 0x937553, 0xd9d3c4, 0x8e4630, 0x9a4f36, 0x97785a, 0x8b6d4e, 0xefe9da, 0x823f2d, 0xf1ece0, 0x8e4630, 0xeae4d6, 0x9a5a44, 0xc9c6bd, 0xf3efe6, 0xdedacd, 0xcfcabd, 0xd6d1c3, 0xb9b6ad, 0x9a8d7c, 0xb7b6b2, 0x8b5a42, 0xa9a59b, 0x8f8e89, 0xa88a63, 0x86503c, 0x93785c],
  /** What the faded adverts on blank walls say here, by what they say at home (pictures.js). */
  adverts: { 'ΨΥΓΕΙΑ': 'LARDERS', 'ΠΑΓΟΒΟΥΝΟ': 'POLAR BEAR', '5 έτη εγγύησις': 'guaranteed for 5 winters', 'ΣΑΠΟΥΝΙ': 'SOAP FLAKES', 'Η ΜΠΟΥΓΑΔΑ': 'WASHING DAY', 'αγνό': 'pure', 'από ελαιόλαδον': 'tuppence the box', 'ΦΡΟΝΤΙΣΤΗΡΙΟΝ': 'EVENING CLASSES', 'ΞΕΝΩΝ ΓΛΩΣΣΩΝ': 'FOREIGN TONGUES', 'ΑΓΓΛΙΚΑ · ΓΑΛΛΙΚΑ': 'FRENCH · GERMAN', 'ΓΕΡΜΑΝΙΚΑ · ΙΤΑΛΙΚΑ': 'ITALIAN · GREEK', '2ος όροφος': 'second floor', 'ΜΑΚΑΡΟΝΙΑ': 'PORRIDGE', '«Το Στάχυ»': '“The Sheaf”' },
  metro: { lines: {}, ring: '#fff', field: '#000', ink: '#fff', M: 'round', sea: [], map: [], ends: [], build: 'iron', iron: 0x17181a, glass: [], stars: [], sign: false }, // its signs: things.js
  heavy: {
    double: true, // red, with an upstairs
    buses: ['3 PICCADILLY - NEVER MIND', '9 HAMMERSMITH', '23 WESTBOURNE PARK', '94 ACTON GREEN', '148 WHITE CITY', '274 LANCASTER GATE', '390 VICTORIA', 'SORRY NOT IN SERVICE'],
    trolleys: [],
    coaches: ['OXFORD', 'BRIGHTON', 'ATHENS VIA DOVER', 'PRIVATE HIRE'],
    boards: ['HERCULES REMOVALS', 'FRESH FISH DAILY', 'SCONES & SONS', 'WINDOWS, REGRETTABLY', 'TEA FOR THE TRADE', 'SKIP HIRE', 'PARCELS, EVENTUALLY', 'WASTE & RECYCLING'],
  },
  /** Posts of lamps and lights, and the lights themselves, are black; and red goes out only after amber has joined it. */
  metal: 0x17191b, shell: 0x0c0e10, amber: 2, worn,
  /** The lines of Transport for London (RED in tools/cities/london-marks.mjs), and asphalt that is laid anew more often than in Greece: darker, bluer, and with fewer patches to be seen. */
  paint: '(k & 128) > 0 ? vec3(.40, .035, .035) : ',
  fresh: ' wear -= .12 + .27 * track;', // and lines painted anew before they are gone: the wheels do not wear holes into them
  tar: ' t.rgb = mix(vec3(dot(t.rgb, vec3(.33))), vec3(.066), .55) * vec3(.94, 1., 1.07);',
  /** Pavements of large slabs of York stone, 75 by 60 cm, each a shade of its own, half a slab further on in every row. */
  flags: `
        #ifdef PHOTO
          if (vLayer == 4 && vTurn > .9 && vTurn < .95) t.rgb = mix(vec3(.33, .20, .10), vec3(.44, .29, .16), texture2D(tNoise, vWP.xz * .11).g) * (.55 + .75 * smoothstep(.02, .45, dot(t.rgb, vec3(.34)))) * (.82 + .36 * b.g); // the rides: sand, dug over by hooves
          if (vLayer == 1 || vLayer == 2) {
            float yc = cos(vTurn), ys = sin(vTurn); vec2 yq = mat2(yc, -ys, ys, yc) * vWP.xz / vec2(.75, .6); yq.x += .5 * mod(floor(yq.y), 2.);
            vec2 yi = floor(yq), ye = (.5 - abs(fract(yq) - .5)) * vec2(.75, .6), yw = fwidth(yq); float near = 1. - smoothstep(.25, .8, max(yw.x, yw.y)), yh = h21(yi + 3.), px = max(yw.x, yw.y) * .6;
            vec3 york = mix(vec3(.262, .250, .228), vec3(.330, .312, .276), mix(.5, yh, near)); york = mix(york, vec3(.245, .25, .252), step(.86, h21(yi + 9.)) * near);
            york *= .80 + .40 * b.g; york *= 1. - .55 * near * (1. - smoothstep(.004, .010 + px, min(ye.x, ye.y)));
            t.rgb = york * mix(1., clamp(dot(t.rgb, vec3(.34)) / .3, .6, 1.4), .35);
          }
        #endif
        `,
  /** The leases say when a house is painted, and every five years it is: hardly any of them peel. */
  kept: '\n          if (style == 1 && vBal.w > 3.5) age *= .3;',
  marble: false,
  /** What is sprayed on walls in the other cities is in Greek, and nobody lets it stand here for long. */
  clean: '            return .03;\n',
  climber: 'vine',
  trees: kinds,
  /** The bark of a London plane: plates of olive and grey come off, and cream is under them. Those trees are told by their colour (PLANE in src/world/props.js). */
  planes: `if (!uOld && vColor.r > .22 && vColor.r < .3) {
          vec2 pq = vec2(vWP.x + vWP.z * .8, vWP.y * .55); float pn = texture2D(tNoise, pq * .31).g * .6 + texture2D(tNoise, pq * .83).r * .4;
          diffuseColor.rgb = mix(mix(vec3(.115, .11, .07), vec3(.20, .19, .145), smoothstep(.40, .46, pn)), vec3(.44, .42, .31), smoothstep(.54, .58, pn));
        }
        `,
  numbers: ['#ece9df', '#15171a', '#ece9df', '700 21px "Times New Roman", Georgia, serif'], // black figures, as if painted on a white house
  /** How thick the air is, a day for each of these. */
  airs: [1.6, 1.2, 2.4, 1.4, 3.4],
  /** Hardly ever a blue sky: this share of what would be clear is clouds as well. */
  clouds: 0.97,
  /** The last step of the picture (GRADED in src/view.js), which elsewhere leans gold as under a Greek sun: here half the colour, flatter, darker and a little colder. */
  film: 'c = mix(vec3(.28), mix(vec3(m), c, .52), .88) * vec3(.78, .815, .835);',
  /** How many times as much film grain as elsewhere. */
  grain: 3.5,
  degrees: [5.5, 6, 8, 10.5, 14, 17, 19.5, 19, 16, 12.5, 8.5, 6],
  says: {},
  town: 'CITY OF WESTMINSTER',
  hills: null,
  slogans: talk.walls,
  /** St James's, St George's, St Martin's, Saint Sophia, Westminster, St Paul's, Southwark, Christ Church in Spitalfields, Greenwich. */
  bells: [[-1550, 160], [-1080, -260], [-2230, 130], [2175, -205], [-2390, 1020], [-4210, -390], [-4790, 425], [-5900, -1060], [-10360, 3260]],
};
