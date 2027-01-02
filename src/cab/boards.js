// The dashboards of the cars in the garage, for our own cab alone. The shell, the seats, the radio, the taximeter and all that stands on the dashboard keep their places in every car, but for a finger's breadth: hands, passengers and presents count on it.
// What tells one car from another at a glance goes: the pad on top with the hood and the dials, the vents, the whole middle down to the lever, the lids before the passenger, the spokes of the wheel, colours. Fetched by inside.js for whoever does not drive the first car.
// Built after photographs of the plain trim that taxis have. All large surfaces wear the materials of the cabin itself (cabin.mat), so that seats and dashboards from the garage (trim.js) colour these too.
import * as THREE from 'three';
import { inSteps } from '../breathe.js';
import { SMALL } from '../level.js';
import { U } from '../world/materials.js';
import { spent } from '../world/photo.js';
import { crease, FACE, RIM, spoke } from './cabin.js';
import { apron, bend, DZ, ends, lids, pad, pen, printed, rails, rim, scale, seams, sheet, shield, standing, taximeter, thick, top, topAt, tuners, well } from './front.js';
import { joined } from './joined.js';
import { canvas, compiled, curve, frame, GRAIN, lerp, mesh, oval, pane, panel, plain, puff, rbox, sheer, skin, sm, stuff, sweep, tube } from './kit.js';
import { again, gone, packing } from './pack.js';
import { mirrored, shines, star } from './star.js';
import { CITY } from '#here';
import { turn } from '../side.js';

const PI = Math.PI;
const HAND = { from: PI * 0.75, span: PI * 1.5 }, CLOCK = { from: -PI / 2, span: PI * 2 };
const MID = 0.512; // how far ahead the vents of the middle are. Nothing there may stand out further than those of the first car: a doily hangs over them, and chestnuts lean on them (dress.js, trinkets.js)
const SCREEN = 0.51; // and a wide screen before the edge of the pad, which is nearer to the driver in the middle than elsewhere
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ---------------------------------------------------------------- the cars
const hours = (v) => String(v || 12); // where it ends it also begins
const UNIT = CITY.miles ? 'mph' : 'km/h';
/** Those of both older Mercedes: the speed in the middle and larger, the clock to its left and the revs to its right. */
const three = (side, y, r, R) => [
  { ...HAND, what: 'speed', x: 0, y: 0.003, r: R, max: 260, step: 20, minor: 10, blade: [0.6, 0.95] },
  { ...HAND, what: 'revs', x: side, y, r, max: 7, step: 1, minor: 0.5, red: 6 },
  { ...CLOCK, what: 'hour', x: -side, y, r, max: 12, step: 3, minor: 1, reads: hours, blade: [-0.15, 0.55], thick: 1.5 },
  { ...CLOCK, what: 'minute', x: -side, y, r, max: 60, hidden: true, blade: [-0.15, 0.85] },
];
/** Beside the dials of the W211 stand two columns of ticks instead of small dials: petrol on the left, warmth on the right. g is drawn on in pixels, px to a metre. */
function columns(g, cx, cy, px, tank) {
  for (const [s, level, red] of [[-1, tank, 0], [1, 0.5, 9]]) for (const k of range(10)) {
    g.fillStyle = k === red ? '#c2281a' : k / 9 <= level ? '#f2f4f5' : '#3d4348';
    g.fillRect(cx + s * 0.149 * px - 0.006 * px, cy + (0.036 - k * 0.0072) * px, 0.012 * px, 0.0028 * px);
  }
}
/** The needle of the warmth is painted: it stands in the middle from the second kilometre on. */
function warmth(g, cx, cy, px) {
  g.strokeStyle = '#f2f4f5', g.lineWidth = 5;
  g.beginPath(), g.moveTo(cx + 0.148 * px, cy + 0.022 * px), g.lineTo(cx + 0.148 * px, cy + 0.0085 * px), g.stroke();
}

/** The clock with hands that stands in the middle of the keys: `clock` paints its face, here are only the hands. */
const clockwork = [{ ...CLOCK, what: 'hour', max: 12, blade: [-0.15, 0.5], thick: 1.6 }, { ...CLOCK, what: 'minute', max: 60, blade: [-0.15, 0.8] }].map((d) => ({ ...d, r: 0.0145, hidden: true, apart: true }));
/** Dials that are only a picture: a ring of light, and a line of it below. */
function glow(g, cx, cy, px) {
  for (const s of [-1, 1]) {
    g.strokeStyle = '#7fc4ff', g.lineWidth = 0.0009 * px, g.beginPath(), g.arc(cx + s * 0.102 * px, cy, 0.0402 * px, 0, 7), g.stroke();
    g.fillStyle = '#eaf4fb', g.font = `600 ${0.006 * px}px Arial`, g.fillText(s < 0 ? UNIT : 'x1000', cx + s * 0.102 * px, cy + 0.016 * px);
  }
}
/** Per car, all lengths in metres. dash and wheel: what is built, in the order of BUILD and WHEEL below; what is not there is that of the first car. tones: of the materials of the cabin. */
export const BOARDS = {
  octavia2: {},
  // Nothing before the wheel but a smooth slope that sweeps up towards the glass, and what there is to read in a long dark slit far ahead. The middle is one bridge from the vents down to the lever, which grows out of it as a short stub.
  // The taximeter would stand in the middle of that slit, so it sits further down in this one
  prius3: {
    tones: { dash: { color: 0x5a5e62 }, lower: { color: 0x5b5f63 }, wood: { color: 0xb2b5b8, roughness: 0.45 }, cloth: { color: 0x55595c }, seat: { color: 0x272b31 }, seatSide: { color: 0x22252a, roughness: 0.9 } },
    radio: { ground: '#93a67c', ink: '#10170c', dim: '#75875f', off: '#56634a' }, stand: [0.4, 0.594, 0.075],
    pad: { well: 0, line: [[1.075, 0.9], [0.95, 0.908], [0.82, 0.9135], [0.7, 0.912], [0.61, 0.902], [0.565, 0.888], [0.546, 0.873], [0.549, 0.866], [0.562, 0.861]], lift: (x, z) => -0.013 * sm(0.3, 0.72, Math.abs(z + 0.05)) * sm(0.6, 0.74, x) },
    places: { meter: [0.588, 0.934, -0.055, 0.84] },
    dash: [
      ['top', { slots: [0.36, 0.625], sensor: 0, creases: [[0.612, 0.2, 0.7]], says: { text: ['SRS AIRBAG'], at: [0.5655, 0.8925, 0.62], lean: 0.95 } }],
      ['lids', { gaps: [[0.465, 0.752, 0.47, 0.06, 0.016], [0.465, 0.655, 0.45, 0.105, 0.02], [DZ, 0.68, 0.34, 0.15, 0.03]], pulls: [[0.465, 0.727, 0.09, 0.014, 'plastic'], [0.465, 0.699, 0.11, 0.013, 'plastic']] }],
      ['slit'],
      ['strip', { from: 0.862, to: 0.832, mat: 'dash' }], ['strip', { from: 0.832, to: 0.814, mat: 'wood', out: 0.0015 }], ['strip', { from: 0.814, to: 0.799, mat: 'lower' }],
      ['vent', { x: 0.502, y: 0.822, z: 0.655, w: 0.088, h: 0.046, turn: 0.34, both: true, upright: true }],
      ['vent', { y: 0.838, z: 0.0725, w: 0.139, h: 0.04, both: true, upright: true, bar: 'satin' }], ['corners', { y: 0.838, z: 0.158, h: 0.044 }],
      ['stack', { outer: [0.186, 0.176, 0.101, -0.04], inner: [0.176, 0.168, 0.094, -0.036], low: -0.105, print: prius, body: 'lower', slopes: true }],
      ['bridge'], ['stub'],
    ],
    wheel: [['hub', { w: 0.058, h: 0.056, mat: 'dash', round: 0.8 }], ['brackets'], ['spoke', { a: 0.08, w: [0.02, 0.013] }], ['pads', { x: 0.094, y: 0.012, r: 0.02 }], ['badge', { r: 0.0185 }]],
  },
  // The pad is flat and ends in a ledge. The vents of the middle run out into points over a line of chrome, and below them there is one sheet of black glass
  octavia: {
    tones: { dash: { color: 0x45484c }, lower: { color: 0x64676b }, wood: { color: 0x8b8e92, roughness: 0.4 }, cloth: { color: 0x494c50 }, seat: { color: 0x12151a }, seatSide: { color: 0x0f1115, roughness: 0.85 } },
    radio: { ground: '#0a0f16', ink: '#f2f6f8', dim: '#46525c', off: '#05070a' },
    pad: { line: [[1.075, 0.9], [0.93, 0.907], [0.8, 0.9135], [0.68, 0.9155], [0.6, 0.915], [0.566, 0.9115], [0.5505, 0.903], [0.548, 0.886], [0.55, 0.87], [0.562, 0.861]] },
    places: { card: -0.01 },
    face: { ...FACE, dials: [{ ...FACE.dials[0], x: -0.092, r: 0.055 }, { ...FACE.dials[1], x: 0.092, r: 0.055, max: 240 }], info: [0, -0.003, 1.22], lamps: [0, 0.052], flash: [0.031, 0.052] },
    dash: [
      ['top', { lids: [[0.85, 0.02, 0.3, 0.1, 0.012], [0.85, 0.02, 0.28, 0.084, 0.01]], creases: [[0.578, -0.15, 0.7]], sensor: 0.945, says: { text: ['AIRBAG'], at: [0.5655, 0.905, 0.62], lean: 0.95 } }],
      ['lids', { gaps: [[0.45, 0.688, 0.46, 0.17, 0.012], [DZ, 0.68, 0.34, 0.15, 0.03]], pulls: [[0.29, 0.752, 0.1, 0.019, 'plastic'], [0.29, 0.7455, 0.09, 0.0025, 'satin']] }],
      ['hood', { round: [0.55, 0.62] }], ['cluster', { rims: 'chrome', lip: 0.0022 }],
      ['strip', { from: 0.862, to: 0.856, mat: 'dash' }], ['strip', { from: 0.856, to: 0.853, mat: 'void', out: -0.002 }], ['strip', { from: 0.853, to: 0.799, mat: 'dash' }], // no band on this one: a groove, and grained plastic
      ['vent', { x: 0.502, y: 0.82, z: 0.655, w: 0.1, h: 0.04, turn: 0.34, both: true, line: true }],
      ['vent', { y: 0.841, z: 0.1, w: 0.152, h: 0.044, both: true, slant: 0.034, line: true }], ['hazard', { y: 0.841, w: 0.044, h: 0.042 }],
      ['stack', { outer: [0.176, 0.128, 0.093, -0.155], inner: [0.158, 0.13, 0.082, -0.045], low: -0.128, print: third, body: 'lower', edge: 'chrome', wide: 0.0045, glass: true }],
      ['knobs', { at: [[-0.07, -0.079], [0, -0.079], [0.07, -0.079]], r: 0.021, ring: 'chrome' }],
      ['rails', { mat: 'lower' }], ['lining'], ['plate', { w: 0.166, long: 0.21, mat: 'wood' }], ['lever', { top: 'chrome' }],
    ],
    wheel: [
      ['hub', { w: 0.064, h: 0.053, mat: 'dash', round: 0.7, down: 0.004 }], ['spoke', { a: 0.03, w: [0.024, 0.014] }], ['wedges'],
      ['spoke', { a: -PI / 2, w: [0.03, 0.022], alone: true }], ['bars', { a: 0.15, w: 0.0035, mat: 'satin' }], ['badge', { r: 0.0205 }],
    ],
  },
  // Round everywhere. The dome of a loudspeaker over the two vents and their dials, all in one piece, out of a pad that falls away to both sides; below it a band of burr walnut goes from door to door, and there is more of it around the lever
  e211: {
    star: true,
    tones: { dash: { color: 0x4a4e53 }, lower: { color: 0x67665f }, wood: { color: 0x2e1b0e, roughness: 0.14, clearcoat: 1, grain: { amount: 0, smudge: 0, figure: 1 } }, cloth: { color: 0x7c7c76 }, seat: { color: 0x16191e, roughness: 0.84, grain: { grain: 'hide', size: 0.034, amount: 0.4 } }, seatSide: { color: 0x121418, roughness: 0.8 } },
    radio: { ground: '#1a2430', ink: '#ffb765', dim: '#5b4a34', off: '#0b0f14' },
    pad: { line: [[1.075, 0.9], [0.93, 0.91], [0.8, 0.9155], [0.69, 0.9145], [0.61, 0.9065], [0.572, 0.893], [0.553, 0.876], [0.552, 0.867], [0.562, 0.861]], lift: (x, z) => (0.007 * Math.exp(-((z / 0.26) ** 2)) - 0.012 * sm(0.3, 0.75, Math.abs(z))) * sm(0.58, 0.72, x) },
    places: { doily: 0.115, nuts: [0.476, 0.858, 0.062] },
    face: { dials: three(0.095, 0, 0.034, 0.053).map((d) => ({ ...d, inks: ['#1b1d1f', '#121416', '#4a4f54'] })), more: columns, info: [0, -0.001, 0.8], lamps: [-0.055, -0.052], flash: [0.059, 0.051] },
    dash: [
      ['top', { sensor: 0.96, says: { text: ['SRS', 'AIRBAG'], at: [0.5525, 0.885, 0.245], lean: 0.62 } }],
      ['lids', { gaps: [[0.5, 0.69, 0.4, 0.17, 0.02], [0.245, 0.744, 0.085, 0.066, 0.008], [DZ, 0.68, 0.34, 0.15, 0.03]], pulls: [[0.245, 0.757, 0.045, 0.0045, 'chrome'], [0.33, 0.752, 0.014, 0.014, 'chrome']] }],
      ['hood', { round: [0.7, 0.82] }], ['cluster', { corner: 0.066, rims: 'satin', lip: 0.0014, white: true }],
      ['strip', { from: 0.862, to: 0.838, mat: 'dash', sinks: [0.862, 0.811] }], ['strip', { from: 0.838, to: 0.8345, mat: 'chrome', out: 0.004, sinks: [0.811, 0.8085] }], ['strip', { from: 0.8345, to: 0.806, mat: 'wood', out: 0.0034, sinks: [0.8085, 0.7905] }], ['strip', { from: 0.806, to: 0.799, mat: 'lower', out: 0.001, sinks: [0.7905, 0.786] }],
      ['vent', { x: 0.502, y: 0.824, z: 0.655, w: 0.074, h: 0.054, turn: 0.34, both: true, soft: 0.016, body: 'dash' }],
      ['dome'], ['band', { y: 0.7995, h: 0.0175, w: 0.36 }],
      ['stack', { outer: [0.18, 0.135, 0.077, -0.155], inner: [0.158, 0.146, 0.071, -0.047], low: -0.1, print: comand, body: 'lower', inlay: [0.166, 0.127, 0.074, -0.152] }], ['hazardKey', { y: -0.0285, w: 0.0252, h: 0.0155 }], ['knobs', { at: [[-0.129, -0.0285], [0.129, -0.0285]], r: 0.0135, ring: 'satin' }],
      ['ramp', { mat: 'wood', w: [0.112, 0.09] }], ['plate', { w: 0.13, mat: 'satin', round: true }], ['lever', { top: 'chrome', auto: true }], ['rails', { mat: 'lower' }],
    ],
    wheel: [
      ['hub', { w: 0.088, h: 0.049, mat: 'dash', round: 0.85 }], ['spoke', { a: -0.05, w: [0.036, 0.021] }], ['spoke', { a: -PI / 2 + 0.6, w: [0.026, 0.017] }],
      ['ovals'], ['badge', { r: 0.0265 }],
    ],
  },
  // All edges: five dials with bright rings, a wide screen in a hood of its own beside theirs, four square vents of silver slats under it, and one broad dark band under a line of chrome. The pad has a step along the glass
  e212: {
    star: true,
    tones: { dash: { color: 0x43464b }, lower: { color: 0x585b60 }, wood: { color: 0x1c1411, roughness: 0.1, clearcoat: 1, grain: { amount: 0, smudge: 0, figure: 1 } }, cloth: { color: 0x46494e }, seat: { color: 0x0f1216, roughness: 0.84, grain: { grain: 'hide', size: 0.034, amount: 0.4 } }, seatSide: { color: 0x0c0e11, roughness: 0.8 } },
    radio: { ground: '#0d1117', ink: '#eef3f6', dim: '#48525c', off: '#06080b' },
    pad: { line: [[1.075, 0.9], [0.93, 0.908], [0.8, 0.9115], [0.68, 0.912], [0.6, 0.9115], [0.567, 0.909], [0.552, 0.901], [0.5495, 0.885], [0.55, 0.87], [0.562, 0.861]], lift: (x, z) => 0.007 * sm(0.795, 0.815, x) * sm(0.99, 0.9, x) * sm(0.7, 0.58, Math.abs(z)) },
    places: { doily: 0.115, card: -0.01, nuts: [0.476, 0.862, 0.045] },
    face: { dials: [...three(0.096, 0.001, 0.034, 0.054), { from: PI * 0.75, span: PI * 1.5, what: 'fuel', x: -0.148, y: -0.022, r: 0.016, max: 1, step: 0.5, minor: 0.5, reads: (v) => ['0', '½', '1'][v * 2], blade: [-0.2, 0.8] }, { ...HAND, what: 'warm', x: 0.148, y: -0.022, r: 0.016, max: 1, step: 1, minor: 0.5, reads: (v) => (v ? 'H' : 'C') }], more: warmth, info: [0, -0.001, 0.8], lamps: [-0.055, -0.053], flash: [0.06, 0.051] },
    dash: [
      ['top', { sensor: 0.955, tweeters: [0.7, 0.64], creases: [[0.796, -0.56, 0.56]] }],
      ['lids', { gaps: [[0.465, 0.69, 0.47, 0.17, 0.01], [DZ, 0.68, 0.34, 0.15, 0.03]], pulls: [[0.32, 0.747, 0.105, 0.022, 'gloss'], [0.36, 0.747, 0.012, 0.012, 'satin']] }],
      ['hood', { round: [0.46, 0.6] }], ['cluster', { rims: 'chrome', lip: 0.0021, white: true }],
      ['strip', { from: 0.862, to: 0.857, mat: 'dash' }], ['strip', { from: 0.857, to: 0.853, mat: 'chrome', out: 0.0025 }], ['strip', { from: 0.853, to: 0.806, mat: 'wood', out: 0.0015 }], ['strip', { from: 0.806, to: 0.799, mat: 'lower' }],
      ['vent', { x: 0.502, y: 0.826, z: 0.655, w: 0.1, h: 0.044, turn: 0.34, both: true, slats: 'silver', rim: 'chrome' }],
      ['screen'], ['vent', { y: 0.834, z: 0.0935, w: 0.136, h: 0.045, both: true, slats: 'silver', rim: 'chrome', halves: true }], ['hazard', { y: 0.834, w: 0.034, h: 0.044 }],
      ['stack', { outer: [0.178, 0.134, 0.093, -0.155], inner: [0.165, 0.132, 0.084, -0.128], print: keypads, body: 'lower', edge: 'satin', wide: 0.006 }], ['knobs', { at: [[0, 0.004]], r: 0.017, ring: 'chrome', top: 'satin' }],
      ['ramp', { mat: 'wood', w: [0.112, 0.09] }], ['plate', { w: 0.14, mat: 'satin' }], ['lever', { top: 'chrome', auto: true }], ['turner'], ['rails', { mat: 'lower' }],
    ],
    wheel: [
      ['hub', { w: 0.082, h: 0.052, mat: 'dash', round: 0.6 }], ['spoke', { a: 0.0, w: [0.032, 0.02] }], ['spoke', { a: -PI / 2 + 0.66, w: [0.024, 0.016] }], ['sleeves', { a: 0.66 }],
      ['pads', { x: 0.095, y: 0.004, r: 0.0185 }], ['badge', { r: 0.026 }],
    ],
  },
  // One sheet of glass from the driver's door to the middle, for both screens, under a brow just as long: the pad itself is higher there, so that whatever stands on it stands on the brow. Below, a broad band of open walnut from door to door with four round vents in it, a clock with hands, and no lever: that is on the column
  e213: {
    star: true,
    tones: { dash: { color: 0x3e4146 }, lower: { color: 0x4a4d52 }, wood: { color: 0x35241a, roughness: 0.3, clearcoat: 0.8, grain: { amount: 0, smudge: 0, figure: 1 } }, cloth: { color: 0x43464b }, seat: { color: 0x0f1216, roughness: 0.84, grain: { grain: 'hide', size: 0.034, amount: 0.4 } }, seatSide: { color: 0x0c0e11, roughness: 0.8 } },
    radio: { ground: '#0a0f16', ink: '#f2f6f8', dim: '#46525c', off: '#05070a' },
    pad: { well: 0, line: [[1.075, 0.9], [0.93, 0.908], [0.8, 0.9115], [0.68, 0.912], [0.6, 0.911], [0.567, 0.906], [0.551, 0.896], [0.5475, 0.88], [0.549, 0.866], [0.562, 0.861]], lift: (x, z) => 0.04 * sm(0.565, 0.6, x) * sm(0.98, 0.78, x) * sm(0.2, 0.18, z) * sm(-0.57, -0.548, z) },
    places: { meter: [0.645, 0.995, -0.055, 0.84], doily: 0.115, card: -0.01, aside: 0.034, nuts: [0.476, 0.862, 0.045] },
    face: { dials: [{ ...HAND, what: 'speed', x: -0.102, y: 0, r: 0.037, max: 260, step: 20, minor: 10 }, { ...HAND, what: 'revs', x: 0.102, y: 0, r: 0.037, max: 7, step: 1, minor: 0.5, red: 6 }].map((d) => ({ ...d, inks: ['#0a1420', '#0a1019', '#1c4a78'], blade: [0.5, 0.95] })).concat(clockwork), more: glow, info: [0, 0.001, 0.98], lamps: [-0.05, -0.036], flash: [0.05, 0.036] },
    dash: [
      ['top', { sensor: 0.965, slots: [0.035, 0.6], says: { text: ['AIRBAG'], at: [0.5458, 0.876, 0.5], lean: 0.08 } }],
      ['lids', { gaps: [[0.465, 0.69, 0.47, 0.17, 0.01], [DZ, 0.68, 0.34, 0.15, 0.03]], pulls: [[0.3, 0.75, 0.075, 0.019, 'gloss'], [0.3, 0.7595, 0.077, 0.0025, 'chrome']] }],
      ['glass', { from: -0.55, to: 0.18, y: 0.9, h: 0.094 }], ['home', { z: 0, y: 0.9, w: 0.34, h: 0.084 }],
      ['strip', { from: 0.862, to: 0.8505, mat: 'dash' }], ['strip', { from: 0.8505, to: 0.8485, mat: 'satin', out: 0.0015 }], ['strip', { from: 0.8485, to: 0.803, mat: 'wood', out: 0.003, sinks: [0.8485, 0.7935] }], ['strip', { from: 0.803, to: 0.799, mat: 'chrome', out: 0.004, sinks: [0.7935, 0.79] }],
      ['turbines', { at: [[MID - 0.002, 0.8215, -0.1275], [MID - 0.002, 0.8215, -0.0425], [MID - 0.002, 0.8215, 0.0425], [MID - 0.002, 0.8215, 0.1275]], r: 0.0245 }], ['turbines', { at: [[0.505, 0.858, -0.655, -0.34], [0.505, 0.858, 0.655, 0.34]], r: 0.031, cross: true }],
      ['stack', { outer: [0.172, 0.146, 0.077, -0.155], inner: [0.122, 0.112, 0.077, -0.05], print: thirteenth, body: 'lower', edge: 'satin', wide: 0.0032, inlay: [0.158, 0.136, 0.076, -0.152], pieces: [[0.122, 0.121, 0.0755, 0.0315], [0.116, 0.1145, 0.022, -0.008], [0.113, 0.111, -0.0165, -0.05], [0.1, 0.094, -0.061, -0.138, true]] }], ['hazardKey', { x: 0.0945, y: 0.007, w: 0.0293, h: 0.023 }], ['clock', { y: 0.007, r: 0.0165 }],
      ['ramp', { mat: 'wood', w: [0.13, 0.102] }], ['ring'], ['touchpad'], ['rails', { mat: 'lower' }], ['seams', { runs: [[-0.72, -0.58], [0.21, 0.72]] }],
    ],
    wheel: [['hub', { w: 0.074, h: 0.056, mat: 'dash', round: 0.62 }], ['spoke', { a: -0.04, w: [0.034, 0.021] }], ['spoke', { a: -PI / 2 + 0.33, w: [0.015, 0.012], mat: 'silver' }], ['keys'], ['badge', { r: 0.0235 }]],
  },
  // A shelf, a slit from door to door under it for the air, a line of silver and a broad band of pale wood, and nothing before the wheel. Whatever there is to read stands on the one screen, on the side of it that is the driver's. The radio is a corner of that screen, so it has no knobs
  modely: {
    touch: true, stand: [0.225, 0.523, 0.043],
    tones: { dash: { color: 0x46494d }, lower: { color: 0x383b3f }, wood: { color: 0xa98560, roughness: 0.5, clearcoat: 0.12, grain: { amount: 0, smudge: 0, figure: 0.4 } }, cloth: { color: 0x3a3d41 }, seat: { color: 0x111418, roughness: 0.8, grain: { grain: 'hide', size: 0.034, amount: 0.3 } }, seatSide: { color: 0x0e1013, roughness: 0.78 } },
    radio: { ground: '#202327', ink: '#f2f6f8', dim: '#565d64', off: '#15171a' },
    pad: { well: 0, line: [[1.075, 0.9], [0.93, 0.908], [0.8, 0.9115], [0.7, 0.912], [0.63, 0.911], [0.598, 0.908], [0.586, 0.902], [0.587, 0.896], [0.6, 0.892]] },
    places: { doily: 0.115, nuts: [0.548, 0.945, 0.27] },
    face: { dials: [], flash: [0.036, 0.0815], flashAt: 0.014 },
    dash: [
      ['top', { sensor: 0, slots: [0.035, 0.6] }], ['lids', { gaps: [[0.465, 0.69, 0.5, 0.17, 0.008]], pulls: [] }],
      ['fold', { line: [[0.6, 0.892, 1], [0.625, 0.89, 1], [0.626, 0.8735, 1]], mat: 'void' }], ['fold', { line: [[0.626, 0.8735, 1], [0.59, 0.8715, 0.8], [0.57, 0.8695, 0.4]], mat: 'dash' }], ['fold', { line: [[0.57, 0.8695, 0.4], [0.558, 0.8665, 0.1], [0.55, 0.8625, 0], [0.5475, 0.857, 0]], mat: 'silver' }],
      ['strip', { from: 0.857, to: 0.8125, mat: 'wood', flat: true }], ['strip', { from: 0.8125, to: 0.808, mat: 'silver', out: 0.003, flat: true }], ['strip', { from: 0.808, to: 0.799, mat: 'lower', flat: true }],
      ['foot', { outer: [0.128, 0.113, 0.03, -0.155], hollow: [0.104, 0.092, 0.01, -0.146], fill: 'plastic', edge: 'silver' }], ['wide'],
      ['ramp', { mat: 'plastic', w: [0.112, 0.1] }], ['phones'], ['ring', { x: 0.225, y: 0.5215, z: 0.043, lean: 0 }], ['ring', { x: 0.225, y: 0.5215, z: -0.043, lean: 0 }], ['rails', { mat: 'lower' }],
    ],
    wheel: [['hub', { w: 0.066, h: 0.058, mat: 'dash', round: 0.7 }], ['spoke', { a: 0.02, w: [0.03, 0.02] }], ['spoke', { a: -PI / 2, w: [0.036, 0.03], alone: true }], ['bars', { a: 0.21, w: 0.0026, mat: 'silver' }], ['rollers'], ['badge', { r: 0.0205 }]],
  },
  // The binnacle with two dials whose rings are open below, a screen that stands free on the pad and looks at the driver, and under it vents, radio and air in one black hexagon, out of which a silver line runs to the passenger's door
  bmw5g30: {
    tones: { dash: { color: 0x43464a }, lower: { color: 0x3d4044 }, wood: { color: 0x0b0c0e, roughness: 0.08, clearcoat: 1, grain: { amount: 0, smudge: 0, figure: 0 } }, cloth: { color: 0x3f4246 }, seat: { color: 0x101318, roughness: 0.82, grain: { grain: 'hide', size: 0.034, amount: 0.4 } }, seatSide: { color: 0x0d0f12, roughness: 0.8 } },
    radio: { ground: '#0c0d0f', ink: '#ffb27a', dim: '#5e4431', off: '#08090a' },
    pad: { line: [[1.075, 0.9], [0.93, 0.908], [0.8, 0.914], [0.69, 0.915], [0.61, 0.911], [0.573, 0.902], [0.5545, 0.888], [0.5505, 0.875], [0.562, 0.861]], lift: (x, z) => 0.006 * sm(0.2, 0.32, z) * sm(0.74, 0.66, z) * sm(0.6, 0.68, x) * sm(0.94, 0.86, x) },
    places: { meter: [0.66, 0.968, -0.055, 1], doily: 0.115, card: -0.01, nuts: [0.476, 0.862, 0.045] },
    face: { dials: [{ from: PI * 0.72, span: PI * 1.3, what: 'speed', x: -0.088, y: 0.001, r: 0.05, max: 260, step: 20, minor: 10 }, { from: PI * 0.98, span: PI * 1.3, what: 'revs', x: 0.088, y: 0.001, r: 0.05, max: 7, step: 1, minor: 0.5, red: 6 }].map((d) => ({ ...d, inks: ['#101418', '#0a0c0f', '#232a31'], blade: [0.35, 0.93] })), info: [0, -0.004, 1], lamps: [0, 0.049], flash: [0.03, 0.049] },
    dash: [
      ['top', { sensor: 0.965, tweeters: [0.72, 0.68], creases: [[0.655, 0.21, 0.7]], says: { text: ['AIRBAG'], at: [0.5515, 0.875, 0.5], lean: 0.4 } }],
      ['lids', { gaps: [[0.465, 0.69, 0.47, 0.17, 0.014], [DZ, 0.68, 0.34, 0.15, 0.03]], pulls: [[0.36, 0.746, 0.075, 0.018, 'gloss'], [0.36, 0.7555, 0.077, 0.0025, 'silver']] }],
      ['hood', { round: [0.5, 0.62] }], ['cluster', { rims: 'chrome', lip: 0.002, open: true, white: true }],
      ['strip', { from: 0.862, to: 0.8575, mat: 'dash', flat: true }], ['strip', { from: 0.8575, to: 0.811, mat: 'wood', out: 0.002, flat: true }], ['strip', { from: 0.811, to: 0.799, mat: 'silver', out: 0.0045, flat: true }],
      ['vent', { x: 0.502, y: 0.833, z: 0.655, w: 0.108, h: 0.038, turn: 0.34, both: true, body: 'gloss', rim: 'silver' }],
      ['hexagon'], ['vent', { y: 0.836, z: 0.087, w: 0.124, h: 0.036, both: true, slant: 0.012, body: 'gloss' }], ['hazard', { y: 0.836, w: 0.034, h: 0.034 }],
      ['stack', { inner: [0.158, 0.146, 0.0755, -0.034], print: idrive, edge: 'silver', wide: 0.0022, pieces: [[0.158, 0.156, 0.0755, 0.0315], [0.155, 0.143, 0.021, -0.034]] }], ['knobs', { at: [[-0.119, -0.0065], [0.119, -0.0065]], r: 0.0155, ring: 'silver', top: 'gloss' }],
      ['foot', { outer: [0.142, 0.126, 0, -0.155], hollow: [0.112, 0.1, -0.058, -0.148], fill: 'void' }], ['floating'],
      ['ramp', { mat: 'gloss', w: [0.12, 0.1] }], ['ring', {}], ['selector'], ['rails', { mat: 'lower' }],
    ],
    wheel: [['hub', { w: 0.066, h: 0.058, mat: 'dash', round: 0.75 }], ['spoke', { a: 0.03, w: [0.035, 0.022] }], ['spoke', { a: -PI / 2 + 0.36, w: [0.013, 0.011], mat: 'silver' }], ['keys'], ['badge', { r: 0.021 }]],
  },
  // A tablet of its own for the driver, and beside it one black glass from there to the passenger's door, which hangs down in the middle over the console. Above both a slit for the air between two lines of silver. No lever, no knobs, hardly a key
  e214: {
    star: true, touch: true,
    tones: { dash: { color: 0x484b4f }, lower: { color: 0x3b3e42 }, wood: { color: 0x4a4744, roughness: 0.34, clearcoat: 0.6, grain: { amount: 0, smudge: 0, figure: 0.8 } }, cloth: { color: 0x3f4246 }, seat: { color: 0x111418, roughness: 0.82, grain: { grain: 'hide', size: 0.034, amount: 0.4 } }, seatSide: { color: 0x0d0f12, roughness: 0.8 } },
    radio: { ground: '#101a2c', ink: '#f2f6f8', dim: '#46566e', off: '#0a101b' },
    pad: { well: 0, line: [[1.075, 0.9], [0.93, 0.908], [0.8, 0.9115], [0.7, 0.912], [0.63, 0.911], [0.598, 0.909], [0.584, 0.904], [0.584, 0.899], [0.6, 0.896]] },
    places: { doily: 0.115, card: -0.02, nuts: [0.548, 0.947, 0.27] },
    face: { dials: [{ ...HAND, what: 'speed', x: -0.104, y: 0, r: 0.036, max: 260, step: 20, minor: 10 }, { ...HAND, what: 'revs', x: 0.104, y: 0, r: 0.036, max: 7, step: 1, minor: 0.5, red: 6 }].map((d) => ({ ...d, inks: ['#101216', '#0a0b0e', '#30343c'], blade: [0.5, 0.95] })), info: [0, 0.001, 0.98], lamps: [-0.05, -0.036], flash: [0.05, 0.036] },
    dash: [
      ['top', { sensor: 0, slots: [0.035, 0.6] }], ['puck'], ['lids', { gaps: [[0.465, 0.68, 0.47, 0.15, 0.012], [DZ, 0.68, 0.34, 0.15, 0.03]], pulls: [] }],
      ['fold', { line: [[0.6, 0.896, 1], [0.588, 0.8955, 1], [0.588, 0.8925, 1]], mat: 'silver' }], ['fold', { line: [[0.588, 0.8925, 1], [0.62, 0.8905, 1], [0.62, 0.878, 0.8]], mat: 'void' }], ['fold', { line: [[0.62, 0.878, 0.8], [0.5655, 0.8745, 0.3]], mat: 'gloss' }], ['fold', { line: [[0.5655, 0.8745, 0.3], [0.559, 0.874, 0.2], [0.558, 0.87, 0.2]], mat: 'silver' }],
      ['fold', { line: [[0.558, 0.87, 0.2], [0.553, 0.866, 0], [0.55, 0.86, 0]], mat: 'dash' }], ['strip', { from: 0.86, to: 0.8035, mat: 'gloss', flat: true }], ['strip', { from: 0.8035, to: 0.799, mat: 'silver', out: 0.003, flat: true }],
      ['superscreen'], ['glass', { from: -0.545, to: -0.2, y: 0.905, h: 0.094, brow: false }],
      ['foot', { outer: [0.138, 0.12, 0, -0.155], keys: true }], ['ramp', { mat: 'wood', w: [0.114, 0.102] }], ['ring', {}], ['lid'], ['rails', { mat: 'lower' }], ['seams', { runs: [[-0.72, 0.72]] }],
    ],
    wheel: [['hub', { w: 0.052, h: 0.052, mat: 'dash', round: 0.9 }], ['spoke', { a: 0.13, w: [0.017, 0.012], mat: 'gloss' }], ['spoke', { a: -0.13, w: [0.017, 0.012], mat: 'gloss' }], ['spoke', { a: -PI / 2 + 0.17, w: [0.012, 0.01], mat: 'silver' }], ['badge', { r: 0.0225 }]],
  },
};
for (const b of Object.values(BOARDS)) if (b.pad) b.pad = pad(b.pad);

// ---------------------------------------------------------------- what is printed on the middle
/** The radio's display with its two knobs is drawn by cabin.js, at 0.054 and ±0.099: nothing may be printed under it. */
function prius({ box, says, key }) {
  box(0, 0.045, 0.262, 0.088, '#0c0d0e', 0.003), box(0, 0.045, 0.2595, 0.0855, '#4d5155', 0.003); // the radio, one large light piece
  box(0, 0.0795, 0.15, 0.0045, '#0b0c0d'), box(0, 0.054, 0.157, 0.046, '#141614', 0.002);
  range(6).forEach((i) => key(-0.0635 + i * 0.0254, 0.0235, 0.0244, 0.013, String(i + 1), 0.0075));
  ['TEXT', 'AM', 'FM', 'DISC·AUX'].forEach((t, i) => key(-0.057 + i * 0.038, 0.0075, 0.0365, 0.0135, t, 0.0068));
  for (const [x, up, down] of [[-0.106, '∧ SEEK', '∨ TRACK'], [0.106, '∧ TUNE', '∨ FOLDER']]) key(x, 0.0235, 0.041, 0.013, up, 0.0062), key(x, 0.0075, 0.041, 0.0135, down, 0.0062);
  for (const s of [-1, 1]) range(3).forEach((i) => key(s * 0.153, 0.069 - i * 0.02, 0.026, 0.0155, (s < 0 ? ['◷', 'H', 'M'] : ['HUD', '∧', '∨'])[i], 0.0075));
  // the air, on the part that slopes
  box(0, -0.0665, 0.105, 0.046, '#0b0c0d', 0.003), box(0, -0.0665, 0.098, 0.039, '#9db093', 0.002), says('AUTO', -0.03, -0.055, 0.0075, '#10170c'), says('22,0°', 0.006, -0.07, 0.021, '#10170c'), says('A/C', 0.036, -0.055, 0.0075, '#10170c');
  for (const s of [-1, 1]) [s < 0 ? '∧ TEMP' : '∧ ✱', s < 0 ? 'OFF' : 'MODE', s < 0 ? 'AUTO' : 'A/C'].forEach((t, i) => key(s * 0.083, -0.051 - i * 0.0155, 0.049, 0.014, t, 0.0068));
  ['EV', 'ECO', 'PWR'].forEach((t, i) => key(-0.034 + i * 0.034, -0.098, 0.031, 0.0125, t, 0.0068));
}
function third(p) {
  const { box, says, key } = p;
  box(0, 0.0185, 0.33, 0.135, '#07090b', 0), box(0, 0.019, 0.176, 0.118, '#0d1218', 0.003);
  for (const [s, all] of [[-1, ['RADIO', 'MEDIA', 'PHONE']], [1, ['NAV', 'CAR', 'MENU']]]) all.forEach((t, i) => (says(t, s * 0.118, 0.0265 - i * 0.0215, 0.0072), box(s * 0.118, 0.0165 - i * 0.0215, 0.038, 0.0007, '#7d868d', 0)));
  [['♪', 'Μουσική', '#2f7d53'], ['☎', 'Τηλ.', '#2f6f9c'], ['⚑', 'Χάρτης', '#8a6a2a'], ['⚙', 'Αμάξι', '#5d666d']].forEach(([sign, t, colour], i) => { const x = -0.0615 + i * 0.041; box(x, 0.001, 0.0355, 0.041, colour, 0.004), says(sign, x, 0.0045, 0.02), says(t, x, -0.0135, 0.0062); });
  // the air
  for (const x of [-0.07, 0, 0.07]) scale(p, x, -0.079, 0.0262, x);
  ['A/C', 'OFF', 'P', 'AUTO', 'SYNC'].forEach((t, i) => key((i - 2) * 0.0425, -0.1175, 0.04, 0.0125, t, 0.0068));
}
/** Columns of keys, as on a telephone, which it also was. */
function keys({ key }, x, y, words, [w, h], n = 3) {
  words.forEach((t, i) => key(x + ((i % n) - (n - 1) / 2) * w, y - Math.floor(i / n) * h, w - 0.0008, h - 0.001, t, t.length > 2 ? 0.0052 : 0.0078));
}
const NUMBERS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
function comand(p) {
  const { box, says, key } = p;
  box(0, 0.012, 0.33, 0.125, '#24272a', 0), box(0, 0.0185, 0.196, 0.106, '#060708', 0.003), box(0, 0.0125, 0.15, 0.036, '#121a24', 0.001);
  ['FM', 'CD', 'TEL', 'NAV'].forEach((t, i) => says(t, -0.054 + i * 0.036, 0.0125, 0.0085, i ? '#8c97a2' : '#ffb765'));
  keys(p, -0.1295, 0.0625, ['RAD', 'CD', 'TEL', 'NAV', 'MAP', 'SRV', '◂', '▸', '−', '+'], [0.0265, 0.0145], 2), keys(p, 0.1295, 0.0625, NUMBERS, [0.018, 0.0165]);
  ['☰', 'ESP', '⌂', '', 'P', '✱', '☰'].forEach((t, i) => key((i - 3) * 0.0275, -0.0285, 0.0262, 0.0165, t, 0.008, i === 3 ? '#a81a14' : '#4a4e52'));
  says('△', 0, -0.0285, 0.012, '#ffffff');
  box(0, -0.077, 0.25, 0.05, '#24272a', 0), ['◂', 'AUX', 'OFF', 'SET', '▸'].forEach((t, i) => key((i - 2) * 0.0425, -0.077, 0.041, 0.024, t, 0.0085));
}
/** Three narrow fields of keys, each in a frame of silver, on the wood. */
function thirteenth(p) {
  const { box, says, key } = p;
  box(0, 0.05, 0.3, 0.06, '#0b0d0f', 0);
  ['NAVI', 'RADIO', 'MEDIA', '', 'TEL', 'CAR', '△'].forEach((t, i) => i !== 3 && key((i - 3) * 0.0315, 0.007, 0.0303, 0.024, t, i === 6 ? 0.013 : 0.0068, i === 6 ? '#8f1a14' : '#1e2124'));
  range(6).forEach((i) => { const x = (i - 2.5) * 0.0362; key(x, -0.0425, 0.035, 0.0115, '', 0, '#b9bdc0'), key(x, -0.0265, 0.035, 0.0155, ['21°', 'AUTO', 'A/C', '✱', 'OFF', '21°'][i], 0.0072, '#1e2124'); });
}
/** Of the BMW: what is around the radio's display, and the air below it. */
function idrive(p) {
  const { box, says, key } = p;
  box(0, 0.05, 0.4, 0.06, '#0b0c0e', 0), box(0, -0.006, 0.4, 0.06, '#0b0c0e', 0);
  for (const s of [-1, 1]) (s < 0 ? ['MODE', 'AM·FM'] : ['MENU', '⏏']).forEach((t, i) => key(s * 0.1335, 0.0635 - i * 0.0185, 0.034, 0.0165, t, t.length > 1 ? 0.0062 : 0.011, '#1d2023'));
  for (const s of [-1, 1]) box(s * 0.071, 0.0085, 0.046, 0.021, '#1a0b05', 0.001), says('21,5°', s * 0.071, 0.008, 0.0145, '#ff8a4a');
  says('✱', -0.024, 0.0085, 0.013, '#ff8a4a'), range(5).forEach((i) => box(-0.008 + i * 0.009, 0.0085, 0.0065, 0.004 + i * 0.002, i < 3 ? '#ff8a4a' : '#4a2a18', 0.0005));
  ['MAX', 'AUTO', 'A/C', 'ALL', 'REAR', 'OFF'].forEach((t, i) => key((i - 2.5) * 0.0305, -0.0185, 0.0293, 0.0165, t, 0.0066, '#1d2023'));
}
function keypads(p) {
  const { box, says, key, line } = p;
  for (const s of [-1, 1]) keys(p, s * 0.1345, 0.067, s < 0 ? ['RADIO', 'DISC', 'NAVI', 'TEL', '◂◂', '▸▸', 'SYS', 'SRV'] : NUMBERS, s < 0 ? [0.0265, 0.0185] : [0.0177, 0.0185], s < 0 ? 2 : 3);
  box(0, 0.0185, 0.196, 0.108, '#0d0f11', 0.003), box(0, 0.0045, 0.142, 0.05, '#202326', 0.004), says('◂', -0.05, 0.004, 0.014), says('▸', 0.05, 0.004, 0.014);
  line(-0.0265, 0.4, '#c9cdd0', 0.0022);
  ['☰', 'ESP', '↑', 'P', '↓', '⌂', '☰'].forEach((t, i) => key((i - 3) * 0.04, -0.041, 0.0385, 0.019, t, 0.0085));
  line(-0.056, 0.4, '#c9cdd0', 0.0022);
  for (const s of [-1, 1]) box(s * 0.112, -0.0755, 0.046, 0.024, '#1a0806', 0.002), says(s < 0 ? '21°' : '22°', s * 0.112, -0.076, 0.0185, '#ff7a52');
  ['AUTO', 'A/C', '✱', 'REST', 'OFF'].forEach((t, i) => key((i - 2) * 0.034, -0.0755, 0.0325, 0.0205, t, 0.0074));
  line(-0.0945, 0.4, '#c9cdd0', 0.0022);
  box(0, -0.111, 0.2, 0.021, '#17191b', 0.003); // the lid of the ashtray
}

// ---------------------------------------------------------------- how they are built
/** Profile of the front of the dashboard under its edge, as in cabin.js: how far ahead it is at each height. */
const FRONT = [[0.862, 0.566], [0.858, 0.556], [0.846, 0.549], [0.826, 0.546], [0.808, 0.547], [0.799, 0.549], [0.786, 0.545]];
const ahead = (y) => { const i = Math.max(1, FRONT.findIndex(([h]) => h <= y)), [a, b] = [FRONT[i - 1], FRONT[i]]; return lerp(a[1], b[1], (a[0] - y) / (a[0] - b[0])); };
/** The back of the bridge of the Prius, from the foot of the radio to the armrest: [ahead, up]. */
const BRIDGE = [[0.53, 0.72], [0.4985, 0.676], [0.476, 0.655], [0.44, 0.636], [0.4, 0.6195], [0.32, 0.598], [0.24, 0.584], [0.14, 0.576], [0.02, 0.574], [-0.08, 0.59], [-0.14, 0.606]];
/** The place so far down a line from its top, and which way is out of it there. */
function down(line, far) {
  for (let i = line.findIndex(([, y]) => y < 0.6805); i < line.length - 1; i++) {
    const [[a, b], [c, d]] = [line[i], line[i + 1]], l = Math.hypot(c - a, d - b);
    if (far <= l) return [lerp(a, c, far / l), lerp(b, d, far / l), (d - b) / l, (a - c) / l];
    far -= l;
  }
}

class Maker {
  constructor(cabin, root, bin) {
    Object.assign(this, { cabin, root, bin, M: cabin.mat, needles: [] });
    this.silver = plain({ color: 0xb0b4b8, metalness: 0.85, roughness: 0.36 }); // for what stays silver when the pass turns `satin` to gold: large pieces would look like a trophy
    this.red = plain({ color: 0xc21a14, roughness: 0.35, clearcoat: 0.6 });
  }
  /** Something of its own that goes with the car. */
  keep(what) { return this.bin.push(what), what; }
  add(geo, mat, x = 0, y = 0, z = 0, parent = this.root) {
    const m = mesh(geo, typeof mat === 'string' ? this.M[mat] ?? this[mat] : mat, parent);
    if (mat === this.M.void) m.castShadow = false;
    if (mat === 'chrome' || mat === 'thread') m.castShadow = false; // too thin for a shadow anyone sees
    m.position.set(x, y, z);
    return m;
  }
  /** As in cabin.js: x to the right, y up, z towards the driver. */
  facing(x, y, z, tilt = 0, turn = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z), g.rotation.set(0, -PI / 2 - turn, 0, 'YXZ'), g.rotateX(-tilt);
    this.root.add(g);
    return g;
  }
  disc(r, h, mat, x, y, z, to, n = 28) { return this.add(new THREE.CylinderGeometry(r, r * 1.04, h, n).rotateX(PI / 2), mat, x, y, z, to); }
  /** A picture that shines: a pen for it, and the picture. dots: how many it is wide. */
  lit(W, H, dots, r, x, y, z, to) {
    const { g, t } = canvas(dots, Math.round((dots * H) / W));
    this.keep(t), this.add(panel(W, H, r), this.keep(stuff({ color: 0x030404, roughness: 0.16, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.8 })), x, y, z, to).castShadow = false;
    return { p: pen(g, dots / W, W, H, 0, '#0a0e14'), t };
  }
  /** Of a dial, on whatever its face is on. */
  needle({ r, blade: [from, to] = [-0.2, 0.91], thick = 1 }, x, y, z, on) {
    const n = new THREE.Group(), w = thick * (r > 0.03 ? 1 : 0.6);
    n.position.set(turn() * x, y, z), on.add(n), this.needles.push(n);
    this.add(skin([[from, 0.0016], [lerp(from, to, 0.4), 0.0013], [to, 0.0005]].map(([l, t]) => [[l * r, -t * w, 0], [l * r, 0, 0.0008], [l * r, t * w, 0]])), this.needleMat, 0, 0, 0, n).castShadow = false;
  }
  /** The button of the hazard lights. Over it is what shines while they are lit (hazardMat in cabin.js). */
  warner(w, h, d, r, x, y, z, to) {
    this.add(rbox(w, h, d, r, 2), this.red, x, y, z, to);
    this.add(panel(w, h, r), this.cabin.hazardMat, x, y, z + d / 2 + 0.0003, to).castShadow = false;
  }
  ring(r, t, mat, x, y, z, to, n = 40) { return this.add(new THREE.TorusGeometry(r, t, 6, n), mat, x, y, z, to); }
}

const BUILD = {
  /** The pad, and all that stands on it as in every car. */
  top(B, given, { pad: p, places = {} }) {
    const add = (...a) => B.add(...a), facing = (...a) => B.facing(...a.slice(0, 5)), says = top(add, B.M, p, given, B.root), [x, y, z, size] = places.meter ?? B.cabin.stock.places.meter, g = B.facing(x, y, z, 0.12, 0.34);
    if (says) B.keep(says), B.keep(says.map);
    standing(add, facing, B.M, B.cabin.prints, p, places, B.root);
    g.scale.setScalar(size), taximeter(add, B.M, B.cabin.meterMat, g);
  },
  lids(B, { gaps, pulls }) { lids((...a) => B.add(...a), B.M, gaps, pulls, B.root); },
  /** Along the edge of the pad, and over the hood. */
  seams(B, { runs }, { pad: p }) {
    const z = range(121).map((i) => lerp(-0.72, 0.72, i / 120)), on = (q) => q.map((z) => [0.578 - bend(z), topAt(0.578 - bend(z), z, p) + 0.0006, z]);
    if (runs) return void B.add(seams(runs.map(([a, b]) => on(range(24).map((i) => lerp(a, b, i / 23))))), 'thread');
    B.add(seams([on(z.filter((z) => z < DZ && well(z) < 0.01)), on(z.filter((z) => z > DZ && well(z) < 0.01 && z < -0.185)), on(z.filter((z) => z > 0.185)), range(40).map((i) => { const a = lerp(0.12, PI - 0.12, i / 39), c = Math.cos(a), s = Math.sin(a); return [0.53, 0.8635 + 0.1135 * s ** 0.46, DZ - 0.2075 * Math.sign(c) * Math.abs(c) ** 0.6]; })].filter((l) => l.length > 3)), 'thread');
  },
  /** Over the instruments: rows of [how far ahead, half of its width, height], the first at the back. None is wider or higher than that of the first car, over which one sees the road. round: how square its shoulders are, 1 is an ellipse. */
  hood(B, { round: [up, out] }) {
    const arch = [[0.84, 0.13, 0.03], [0.76, 0.165, 0.052], [0.68, 0.188, 0.082], [0.6, 0.2, 0.102], [0.54, 0.206, 0.112], [0.512, 0.2075, 0.1145], [0.503, 0.205, 0.1125], [0.5, 0.2005, 0.108], [0.503, 0.1965, 0.104], [0.53, 0.191, 0.098], [0.6, 0.176, 0.082]];
    B.add(skin(curve(arch, 28).map(([x, w, h]) => range(44).map((i) => {
      const a = lerp(-0.06, PI + 0.06, i / 43), c = Math.cos(a), s = Math.sin(a);
      return [x, 0.862 + h * Math.sign(s) * Math.abs(s) ** up, DZ - w * Math.sign(c) * Math.abs(c) ** out];
    }))), 'dash');
  },
  /** The dials, on the very panel and the very picture (cabin.dial) that the first car has. */
  cluster(B, { corner = 0.012, rims, lip, white, open }, { face }) {
    const { cabin } = B, cl = (B.panel = B.facing(0.588, 0.884, DZ, 0.27)), flat = (g) => (g.castShadow = false);
    B.add(panel(0.37, 0.17, Math.max(0.05, corner)), 'void', 0, -0.008, -0.004, cl);
    flat(B.add(panel(0.336, 0.14, corner), cabin.dialMat, 0, 0, 0, cl));
    const [x, y, k] = face.info;
    flat(B.add(panel(0.0376 * k, 0.0586 * k, 0.0026), cabin.infoMat, turn() * x, y, 0.0004, cl));
    B.needleMat = B.keep(sheer(white ? { color: 0xe8e4dc, roughness: 0.4, emissive: 0xffe9d0, emissiveIntensity: 0.5 } : { color: 0xd22a10, roughness: 0.4, emissive: 0xff3a12, emissiveIntensity: 0.5 }));
    for (const { x, y, r, what, hidden, from: begins, span, blade: [from, to] = [-0.2, 0.91], thick = 1 } of face.dials) {
      if (open) B.add(new THREE.TorusGeometry(r * 1.09, lip, 6, 48, span), rims, turn() * x, y, 0.003, cl).rotation.z = turn() < 0 ? PI + begins : -begins - span; // its ends show where the scale does
      else if (!hidden) B.ring(r * 1.09, lip * (r > 0.03 ? 1 : 0.6), rims, turn() * x, y, 0.003, cl, r > 0.03 ? 56 : 28);
      if (what === 'warm') continue; // painted: warmth
      B.needle({ r, blade: [from, to], thick }, x, y, hidden ? 0.0053 : 0.0045, cl);
      if (from < 0 && !hidden) B.disc(r * 0.14, 0.005, 'gloss', turn() * x, y, 0.0025, cl, 20);
    }
    const lens = B.add(panel(0.36, 0.158, Math.max(0.045, corner)), B.keep(pane({ color: 0x000000, opacity: 0.06, roughness: 0.04, specularIntensity: 1 })), 0, -0.004, 0.019, cl);
    lens.castShadow = lens.receiveShadow = false, (lens.rotation.x = 0.16);
  },
  /** The slit ahead with the green figures, as long as the middle of the dashboard is wide, under a hood that runs out to both sides. As in the real one it rises over the edge of the glass: it covers a hand's breadth of bonnet, and none of the road. */
  slit(B) {
    const at = -0.06, rows = [[0.978, 0.29, 0.004], [0.96, 0.315, 0.034], [0.925, 0.312, 0.053], [0.872, 0.292, 0.0615], [0.853, 0.28, 0.0605], [0.855, 0.268, 0.0565], [0.88, 0.262, 0.052], [0.91, 0.258, 0.047]];
    B.add(skin(curve(rows, 16).map(([x, w, h]) => range(56).map((i) => { const a = (i / 55) * PI, c = Math.cos(a), z = -w * Math.sign(c) * Math.abs(c) ** 0.42; return [x, 0.9035 - z * z * 0.03 + h * Math.sin(a) ** 0.34, at + z]; }))), 'dash');
    const g = (B.panel = B.facing(0.879, 0.9335, at, 0.12)), { t, g: ink } = canvas(2048, 176);
    B.keep(t);
    B.add(panel(0.518, 0.052, 0.012), 'void', 0, 0, -0.0012, g);
    B.add(panel(0.49, 0.0421, 0.006), B.keep(stuff({ color: 0x030404, roughness: 0.25, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.05 })), 0, 0.001, 0, g).castShadow = false;
    B.paint = figures(ink, t);
  },
  /** Across the front of the dashboard, but for where the instruments are: at any height the profile says how far ahead. sinks: from where to where it goes in the middle, below the vents, flat: it does not come nearer there, because something stands before it. */
  strip(B, { from, to, mat, out = 0, sinks = [from, to], flat }, { pad: p }) {
    const by = flat ? ends : bend, rows = out ? [[0, 0], [0.02, out], [0.98, out], [1, 0]] : [[0, 0], [0.5, 0], [1, 0]];
    const run = (a, b, n) => B.add(skin(rows.map(([t, o]) => range(n).map((i) => { const z = lerp(a, b, i / (n - 1)), y = lerp(lerp(from, to, t), lerp(...sinks, t), sm(0.225, 0.145, Math.abs(z))); return [ahead(y) - o - by(z), y - z * z * 0.035, z]; }))), mat);
    p.well === 0 ? run(-0.765, 0.765, 70) : (run(-0.765, -0.565, 14), run(-0.178, 0.765, 54));
  },
  /** slant: by how much its outer end is cut off, line: chrome below it, upright: slats stand, body: what holds it, soft: how round it is. */
  vent(B, { x = MID, y, z, w, h, turn = 0, both, slant = 0, line, upright, bar, slats = 'plastic', rim: edge, halves, body = 'plastic', soft = 0.007 }) {
    for (const s of both ? [-1, 1] : [1]) {
      const g = B.facing(x, y, s * z, 0.05, s * turn);
      B.add(rbox(w + 0.012, h + 0.012, 0.03, soft + 0.004, 2), body, 0, 0, -0.0135, g);
      B.add(panel(w, h, soft), 'void', 0, 0, 0.0022, g).castShadow = false;
      if (edge) B.add(frame(w, h, soft, 0.0021), edge, 0, 0, 0.003, g);
      if (halves) B.add(rbox(0.007, h, 0.014, 0.002, 1), 'plastic', 0, 0, 0.005, g), B.add(rbox(0.0022, h, 0.003, 0.001, 1), edge, 0, 0, 0.0125, g); // each is two squares
      const n = upright ? Math.round(w / 0.0125) : Math.round(h / 0.0095), high = h / n;
      for (const i of range(n)) {
        if (upright) { B.add(rbox(0.0016, h - 0.003, 0.011, 0.0006, 1), slats, (i - (n - 1) / 2) * (w / n), 0, 0.0035, g); continue; }
        const v = (i - (n - 1) / 2) * high, cut = slant * (0.5 - v / h); // the lower one is, the shorter
        B.add(rbox(w - 0.005 - cut, slats === 'plastic' ? 0.0024 : 0.0034, 0.0125, 0.001, 1), slats, (-s * cut) / 2, v, 0.004, g).rotation.x = 0.42;
      }
      if (slant) { // a corner of the housing covers what the slats leave
        const c = new THREE.Shape([[0, 0.5], [0, -0.5], [-1, -0.5]].map(([a, b]) => new THREE.Vector2(a * slant * s, b * h)));
        B.add(new THREE.ExtrudeGeometry(c, { depth: 0.009, bevelEnabled: false }), body, (s * w) / 2, 0, 0, g);
      }
      if (line) B.add(tube(slant ? [[-w / 2, -h / 2 - 0.001, 0.0045], [w / 2 - slant, -h / 2 - 0.001, 0.0045], [w / 2 + 0.002, h / 2, 0.0095]].map(([a, b, c]) => [a * s, b, c]) : [[-w / 2, -h / 2 - 0.001, 0.0045], [w / 2, -h / 2 - 0.001, 0.0045]], 0.0021, 16, false, 5), 'chrome', 0, 0, 0, g);
      if (bar) B.add(rbox(w, 0.0032, 0.005, 0.0012, 1), bar, 0, 0, 0.0105, g);
      B.add(rbox(0.016, 0.0058, 0.007, 0.002, 1), bar || slats !== 'plastic' ? 'plastic' : 'satin', halves ? w * 0.25 : w * 0.05, 0, 0.0115, g);
    }
  },
  /** Silver wedges, in which the long vent of the Prius ends. */
  corners(B, { y, z, h }) {
    for (const s of [-1, 1]) B.add(thick(new THREE.Shape([[-0.012, 0.5 * h], [-0.012, -0.5 * h], [0.034, -0.5 * h]].map(([a, b]) => new THREE.Vector2(a * s, b))), 0.02, 0.0015), 'wood', 0, 0, 0.002, B.facing(MID + 0.004, y, s * z, 0.05));
  },
  hazard(B, { y, w, h }) {
    const g = B.facing(MID, y, 0, 0.05), c = [[0, 0.006], [0.0062, -0.0048], [-0.0062, -0.0048]].map(([a, b]) => [a, b, 0]);
    B.add(rbox(w, h + 0.01, 0.026, 0.004, 2), 'plastic', 0, 0, -0.0105, g);
    B.warner(w * 0.6, h * 0.5, 0.006, 0.002, 0, 0, 0.0025, g);
    B.add(tube([...c, c[0]], 0.0006, 18, false, 4), 'thread', 0, 0, 0.0061, g);
  },
  /** The same button among the printed keys of the middle, where the print has it. */
  hazardKey(B, { x = 0, y, w, h }) {
    const g = B.facing(0.509, 0.712, 0, 0.1), c = [[0, 0.0045], [0.0047, -0.0036], [-0.0047, -0.0036]].map(([a, b]) => [x + a, y + b, 0]);
    B.warner(w, h, 0.003, 0.001, x, y, 0.0007, g);
    B.add(tube([...c, c[0]], 0.0005, 12, false, 4), 'thread', 0, 0, 0.0026, g);
  },
  /** The middle below the vents. outer: its body, which goes down to the tunnel, inner: the printed front in that, both [half its width at the top, at the bottom, how far up, how far down] from the middle of the radio's front; low: how far down there is print: on a second piece, or where it slopes (bridge). edge: metal around it, wide: how wide, inlay: a plate of wood behind it. */
  stack(B, { outer, inner, low = inner[3], print, body, edge, wide, inlay, glass, slopes, pieces }) {
    const g = B.facing(0.509, 0.712, 0, 0.1), W = inner[0] * 2, H = inner[2] - low, mid = (inner[2] + low) / 2, both = sheet(print, W, H, mid, 1536), front = shield(...inner, 0.01), up = inlay ? 0.0008 : 0.0004; // the display is only a millimetre before all this
    B.sheet = [W, H, mid], B.keep(both.map), B.keep(both.emissiveMap);
    if (outer) B.add(thick(shield(...outer, 0.014), 0.11), body, 0, 0, 0, g);
    if (inlay) B.add(thick(shield(...inlay, 0.012), 0.012, 0.0015), 'wood', 0, 0, 0.0002, g), B.add(rim(shield(...inlay, 0.012), 0.003, 0.0016), 'satin', 0, 0, 0.0004, g);
    B.stackMat = B.keep(stuff({ ...both, roughness: glass ? 0.2 : 0.42, clearcoat: glass ? 1 : 0.3, clearcoatRoughness: glass ? 0.06 : 0.3, emissive: 0xffffff, emissiveIntensity: 0.05 }));
    // several fields of keys with the wood between them. The last of a piece says that it is only a lid
    if (pieces) for (const [a, b, c, d, bare] of pieces) { const s = shield(a, b, c, d, 0.007); if (!bare) B.add(printed(s, ...B.sheet), B.stackMat, 0, 0, up, g); B.add(rim(s, wide, 0.0012), edge, 0, 0, up, g); }
    if (pieces) return;
    B.add(printed(front, ...B.sheet), B.stackMat, 0, 0, up, g);
    if (low < inner[3] && !slopes) B.add(printed(shield(lerp(outer[0], outer[1], 0.72) - 0.02, lerp(outer[0], outer[1], 0.95) - 0.02, inner[3] - 0.006, low, 0.006), ...B.sheet), B.stackMat, 0, 0, up, g);
    if (edge) B.add(rim(front, wide), edge, 0, 0, 0.0004, g);
  },
  /** Both screens behind one glass: under a brow, from z to z. The dials are the picture that every car has, cut to the height of the screen. */
  glass(B, { from, to, y, h, brow = true }, { face }) {
    const { cabin } = B, wide = to - from, mid = (from + to) / 2, x = SCREEN, lean = 0.12, all = B.facing(x, y, mid, lean), cl = (B.panel = B.facing(x, y, DZ, lean)), flat = (g) => (g.castShadow = false), zs = range(40).map((i) => lerp(from - 0.004, to + 0.004, i / 39));
    B.add(rbox(wide + 0.006, h + 0.006, brow ? 0.09 : 0.022, 0.012, 3), brow ? 'dash' : 'plastic', 0, 0, brow ? -0.0465 : -0.0125, all);
    flat(B.add(panel(wide, h, 0.011), 'gloss', 0, 0, -0.0012, all)), flat(B.add(frame(wide, h, 0.011, 0.0011), 'satin', 0, 0, -0.0008, all));
    if (brow) B.add(skin([[0.114, 0.9515], [0.05, 0.9535], [0, 0.9535], [-0.008, 0.9515], [-0.0095, 0.9485], [-0.006, 0.946], [0.034, 0.9455]].map(([a, b]) => zs.map((z) => [x + a, b + y - 0.9 - z * z * 0.02, z]))), 'dash');
    flat(B.add(printed(shield(0.166, 0.166, h / 2 - 0.004, 0.004 - h / 2, 0.006), 0.336, 0.14, 0), cabin.dialMat, 0, 0, 0, cl));
    const [ix, iy, k] = face.info;
    flat(B.add(panel(0.0376 * k, 0.0586 * k, 0.0026), cabin.infoMat, turn() * ix, iy, 0.0004, cl));
    B.needleMat = B.keep(sheer({ color: 0xe8e4dc, roughness: 0.4, emissive: 0xffe9d0, emissiveIntensity: 0.5 }));
    for (const d of face.dials) if (!d.apart) B.needle(d, d.x, d.y, 0.0012, cl);
  },
  /** What the screen in the middle shows, which never changes: the way is on the GPS, for whoever has bought one. */
  home(B, { z, y, w, h }) {
    const g = B.facing(SCREEN, y, z, 0.12), { g: ink, t } = canvas(1280, Math.round((1280 * h) / w)), p = pen(ink, 1280 / w, w, h, 0, '#0a1420'), high = h / 2;
    p.box(0, 0, w, h, '#0b1b2e', 0), p.box(0, -high * 0.55, w, h * 0.45, '#0a1522', 0), p.box(0, high - 0.006, w, 0.012, '#14304d', 0);
    ['Πλοήγηση', 'Ραδιόφωνο', 'Τηλέφωνο', 'Αμάξι'].forEach((q, i) => {
      const at = (i - 1.5) * w * 0.235, on = i === 1;
      p.box(at, -0.001, w * 0.215, h * 0.62, on ? '#1a5288' : '#101f32', 0.004), p.box(at, h * 0.3 - 0.0015, w * 0.2, 0.001, on ? '#a9dcff' : '#2f5d88', 0);
      p.says(['⚑', '♪', '☎', '⚙'][i], at, 0.006, 0.026, on ? '#ffffff' : '#b9d3e8'), p.says(q, at, -0.0185, 0.0084, on ? '#ffffff' : '#a9c0d4');
    });
    p.says('21,5°', -w * 0.42, high - 0.006, 0.0085), p.says('21,5°', w * 0.42, high - 0.006, 0.0085), p.says('AUTO', 0, high - 0.006, 0.0072, '#a9c0d4');
    range(5).forEach((i) => p.box((i - 2) * 0.012, 0.0045 - high, 0.008, 0.0014, i === 1 ? '#a9dcff' : '#2f5d88', 0.0007));
    B.add(panel(w, h, 0.006), B.keep(stuff({ color: 0x030404, roughness: 0.16, emissive: 0xffffff, emissiveMap: B.keep(spent(t)), emissiveIntensity: 0.8 })), 0, 0, 0, g).castShadow = false;
  },
  /** Round vents like those of an aeroplane, at [ahead, up, to the right, turned]. cross: the slats of the outer ones hang on one that stands. */
  turbines(B, { at, r, cross }) {
    for (const [x, y, z, turn = 0] of at) {
      const g = B.facing(x, y, z, 0.05, turn);
      B.add(new THREE.CylinderGeometry(r * 1.1, r * 1.16, 0.022, 40).rotateX(PI / 2), 'gloss', 0, 0, -0.0105, g), B.disc(r * 0.95, 0.001, 'void', 0, 0, 0.0008, g, 36);
      B.ring(r * 1.02, r * 0.1, 'chrome', 0, 0, 0.0015, g, 48), B.ring(r * 0.86, 0.0011, 'satin', 0, 0, 0.0018, g, 40);
      for (const k of [-1, 0, 1]) { const v = k * r * 0.42, half = Math.sqrt((r * 0.86) ** 2 - v * v); B.add(tube([[-half, v, 0.002], [0, v + (cross ? 0 : r * 0.09), 0.004], [half, v, 0.002]], 0.0013, 12, false, 5), 'silver', 0, 0, 0, g); }
      if (cross) B.add(rbox(0.0028, r * 1.68, 0.003, 0.001, 1), 'silver', 0, 0, 0.003, g);
      B.add(puff(cross ? 0.0062 : 0.0036, cross ? 0.0062 : 0.0036, 0.0055, 1, 1, 14, 8), 'chrome', 0, cross ? 0 : -r * 0.42, 0.006, g);
    }
  },
  clock(B, { y, r }, { face }) {
    const g = B.facing(0.509, 0.712, 0, 0.1);
    B.disc(r, 0.004, 'gloss', 0, y, 0.002, g, 36), B.ring(r, 0.0015, 'chrome', 0, y, 0.0038, g, 44);
    for (const i of range(12)) { const a = (i / 12) * 2 * PI, l = i % 3 ? 0.0018 : 0.0034; B.add(rbox(l, i % 3 ? 0.0005 : 0.0009, 0.0004, 0.0001, 1), 'thread', Math.cos(a) * (r * 0.86 - l / 2), y + Math.sin(a) * (r * 0.86 - l / 2), 0.0042, g).rotation.z = a; }
    for (const d of face.dials) if (d.apart) B.needle(d, 0, y, 0.0046, g);
  },
  /** Around the cup, where the tunnel climbs towards the radio. */
  ring(B, { x = 0.4, y = 0.5325, z = 0.045, lean = 0.165 } = {}) { B.add(new THREE.TorusGeometry(0.041, 0.0022, 8, 40).rotateX(PI / 2), 'satin', x, y, z).rotation.z = lean, B.add(new THREE.CylinderGeometry(0.04, 0.04, 0.0012, 28), 'void', x, y - 0.0003, z).rotation.z = lean; },
  /** Where others have a lever: a rest for the palm like a small bridge, with a pad on top, over a wheel to turn, and keys to both sides. */
  touchpad(B) {
    B.add(rbox(0.19, 0.006, 0.164, 0.0025, 2), 'gloss', 0.215, 0.5185, 0), B.add(frame(0.164, 0.19, 0.016, 0.0014).rotateX(-PI / 2).rotateY(PI), 'satin', 0.215, 0.522, 0);
    B.add(new THREE.CylinderGeometry(0.0265, 0.028, 0.013, 36), 'satin', 0.262, 0.528, 0), B.add(new THREE.CylinderGeometry(0.021, 0.021, 0.002, 30), 'gloss', 0.262, 0.5352, 0);
    const over = [[0.29, 0.538], [0.275, 0.5475], [0.24, 0.5535], [0.2, 0.552], [0.165, 0.5435], [0.142, 0.528], [0.134, 0.519]];
    B.add(sweep(curve(over.map(([x, y]) => [x, y, 0]), 20), (t) => oval(lerp(0.027, 0.033, sm(0, 0.6, t)), 0.005, 18, 0.45), [0, 1, 0]), 'gloss');
    for (const s of [-1, 1]) B.add(tube(over.map(([x, y], i) => [x, y + 0.002, s * lerp(0.0265, 0.0325, sm(0, 0.6, i / 6))]), 0.0014, 30, false, 6), 'chrome');
    for (const s of [-1, 1]) for (const i of range(3)) B.add(rbox(0.026, 0.005, 0.026, 0.002, 2), i ? 'plastic' : 'satin', 0.27 - i * 0.031, 0.5235, s * 0.055), B.add(rbox(0.002, 0.0006, 0.009, 0.0002, 1), 'thread', 0.27 - i * 0.031, 0.5263, s * 0.055);
  },
  /** A surface along the dashboard: its profile, [ahead, up, how much of it comes nearer in the middle as the pad does]. */
  fold(B, { line, mat }) { B.add(skin(line.map(([x, y, k]) => range(60).map((i) => { const z = lerp(-0.765, 0.765, i / 59); return [x - ends(z) - (bend(z) - ends(z)) * k, y - z * z * 0.035, z]; }))), mat); },
  /** What stands under the screen or the radio, down to the tunnel. hollow: a place in it to put things, keys: a narrow row of them on top. */
  foot(B, { outer, hollow, fill, edge, keys }) {
    const g = B.facing(0.509, 0.712, 0, 0.1);
    B.add(thick(shield(...outer, 0.014), 0.1), 'lower', 0, 0, -0.01, g);
    if (hollow) B.add(new THREE.ShapeGeometry(shield(...hollow, 0.01), 4), fill, 0, 0, -0.0094, g).castShadow = false;
    if (edge) for (const s of [-1, 1]) B.add(tube([[s * outer[0], outer[2], -0.009], [s * lerp(outer[0], outer[1], 0.5), (outer[2] + outer[3]) / 2, -0.009], [s * outer[1], outer[3], -0.009]], 0.003, 8, false, 6), edge, 0, 0, 0, g);
    if (!keys) return;
    B.add(rbox(0.2, 0.013, 0.012, 0.004, 2), 'gloss', 0, -0.0375, -0.008, g), B.add(frame(0.2, 0.013, 0.004, 0.0009), 'silver', 0, -0.0375, -0.0018, g);
    for (const x of [-0.08, -0.055, -0.03, 0.03, 0.055, 0.08]) B.add(rbox(0.006, 0.0012, 0.0006, 0.0002, 1), 'thread', x, -0.0375, -0.0018, g);
    B.warner(0.014, 0.0085, 0.002, 0.001, 0, -0.0375, -0.0022, g);
  },
  /** The one screen of the Tesla, just behind the radio's display, which is what it plays. It turns dark with the lamps. */
  wide(B) {
    const g = B.facing(0.509, 0.712, 0, 0.1), x = 0.03, y = 0.094, W = 0.346, H = 0.212, cl = (B.panel = new THREE.Group()); // a little to the right: from the driver's eyes the rim of the wheel is before its left edge
    B.add(rbox(W + 0.014, H + 0.014, 0.013, 0.006, 3), 'plastic', x, y, -0.0068, g), B.add(panel(W + 0.012, H + 0.012, 0.0125), 'gloss', x, y, 0.0001, g).castShadow = false, B.add(frame(W + 0.0125, H + 0.0125, 0.0125, 0.0011), 'silver', x, y, 0.0002, g);
    const map = B.lit(W, H, 1280, 0.007, x, y, 0.0004, g), side = B.lit(0.125, 0.186, 480, 0.005, 0, 0, 0, cl);
    cl.position.set(-0.0805, 0.1065, 0.0008), g.add(cl);
    B.paint = road(side, map);
  },
  /** Two rests for telephones, side by side, and behind the cups the lid that everybody leaves open. */
  phones(B) {
    for (const s of [-1, 1]) { const m = B.add(rbox(0.135, 0.006, 0.082, 0.003, 2), 'leather', 0.405, 0.5365, s * 0.047); m.rotation.z = 0.175; }
    B.add(rbox(0.1, 0.004, 0.006, 0.0015, 1), 'silver', 0.405, 0.539, 0).rotation.z = 0.175, B.add(rbox(0.004, 0.004, 0.19, 0.0015, 1), 'silver', 0.327, 0.5275, 0), B.add(rbox(0.004, 0.003, 0.19, 0.0012, 1), 'silver', 0.165, 0.5195, 0);
  },
  /** Vents, radio and air of the BMW lie in one black plate with six corners. */
  hexagon(B) {
    const g = B.facing(0.509, 0.712, 0, 0.1), c = [[-0.158, 0.1515], [0.158, 0.1515], [0.188, 0.092], [0.156, -0.05], [-0.156, -0.05], [-0.188, 0.092]], s = new THREE.Shape(), n = c.length, near = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * 0.014) / l, a[1] + ((b[1] - a[1]) * 0.014) / l]; };
    for (const i of range(n)) { const q = near(c[i], c[(i + n - 1) % n]), r = near(c[i], c[(i + 1) % n]); i ? s.lineTo(...q) : s.moveTo(...q), s.quadraticCurveTo(...c[i], ...r); }
    s.closePath();
    B.add(thick(s, 0.04), 'gloss', 0, 0, 0, g), B.add(rim(s, 0.0062, 0.0032, 96), 'silver', 0, 0, 0, g);
  },
  /** The screen of the BMW: three tiles, and it stands on the pad by itself. */
  floating(B) {
    const g = B.facing(0.5075, 0.914, 0, 0.09, 0.05), W = 0.236, H = 0.085;
    B.add(rbox(W + 0.018, H + 0.014, 0.016, 0.005, 3), 'plastic', 0, 0, -0.0085, g), B.add(panel(W + 0.016, H + 0.012, 0.006), 'gloss', 0, 0, 0, g).castShadow = false, B.add(frame(W + 0.017, H + 0.013, 0.006, 0.0008), 'silver', 0, 0, 0.0001, g);
    const { p, t } = B.lit(W, H, 1024, 0.002, 0, 0, 0.0006, g);
    p.box(0, 0, W, H, '#0a0e14', 0), p.says('21,5°', W * 0.44, H * 0.42, 0.0075, '#aeb9c4'), p.says('BMW', -W * 0.44, H * 0.42, 0.0066, '#aeb9c4');
    [['ΜΟΥΣΙΚΗ', '♪', '#122536'], ['ΧΑΡΤΗΣ', '⚑', '#3a1210'], ['ΤΗΛΕΦΩΝΟ', '☎', '#122536']].forEach(([q, sign, colour], i) => {
      const x = (i - 1) * W * 0.325;
      p.box(x, -0.005, W * 0.31, H * 0.8, colour, 0.0015), p.box(x, H * 0.4 - 0.0125, W * 0.31, 0.013, i === 1 ? '#a3221a' : '#1d3d59', 0.0015), p.says(q, x, H * 0.4 - 0.0125, 0.0078), p.says(sign, x, -0.009, 0.034, i === 1 ? '#ffc9b8' : '#a9cbe6');
    });
    spent(t);
  },
  /** The selector of the BMW, which always comes back to the middle, a wheel for the screen beside it, and keys. */
  selector(B) {
    const g = new THREE.Group();
    g.position.set(0.225, 0.52, -0.018), (g.rotation.z = 0.1), B.root.add(g);
    B.add(rbox(0.21, 0.005, 0.186, 0.002, 2), 'gloss', 0.215, 0.517, 0), B.add(rbox(0.2, 0.0045, 0.0045, 0.0015, 1), 'silver', 0.215, 0.5205, 0.021), B.add(rbox(0.2, 0.0045, 0.0045, 0.0015, 1), 'silver', 0.215, 0.5205, -0.054);
    B.add(puff(0.036, 0.014, 0.026, 0.8, 0.9, 24, 10), 'leather', 0, 0.002, 0, g);
    B.add(sweep(curve([[0.004, 0, 0], [0.003, 0.03, 0], [-0.003, 0.062, 0], [-0.013, 0.092, 0], [-0.024, 0.108, 0]], 18), (t) => oval(lerp(0.0115, 0.02, sm(0.1, 0.75, t)) * lerp(1, 0.55, sm(0.85, 1, t)), lerp(0.0115, 0.0175, sm(0.1, 0.7, t)) * lerp(1, 0.7, sm(0.85, 1, t)), 20, 0.8), [1, 0, 0]), 'gloss', 0, 0, 0, g), B.add(puff(0.011, 0.005, 0.0122, 1, 1, 16, 8), 'gloss', -0.024, 0.108, 0, g);
    for (const s of [-1, 1]) B.add(tube([[-0.004, 0.02, s * 0.0135], [-0.009, 0.062, s * 0.0168], [-0.02, 0.095, s * 0.0162]], 0.0014, 14, false, 5), 'silver', 0, 0, 0, g);
    B.add(new THREE.CylinderGeometry(0.0265, 0.0275, 0.017, 40), 'silver', 0.205, 0.529, 0.0585), B.add(new THREE.CylinderGeometry(0.0225, 0.0225, 0.002, 36), 'plastic', 0.205, 0.5382, 0.0585), B.add(new THREE.TorusGeometry(0.0245, 0.0018, 6, 40).rotateX(PI / 2), 'chrome', 0.205, 0.5375, 0.0585);
    for (const x of [0.25, 0.158]) for (const z of [0.044, 0.0585, 0.073]) B.add(rbox(0.013, 0.004, 0.0125, 0.0012, 1), 'plastic', x, 0.521, z), B.add(rbox(0.0015, 0.0006, 0.006, 0.0002, 1), 'thread', x, 0.5232, z);
    for (const i of range(5)) B.add(rbox(0.021, 0.004, 0.019, 0.0014, 1), 'plastic', 0.285 - i * 0.0245, 0.521, -0.073), B.add(rbox(0.0016, 0.0006, 0.009, 0.0002, 1), 'thread', 0.285 - i * 0.0245, 0.5232, -0.073);
  },
  /** One glass from the middle to the passenger's door. What it shows is around the radio's display. */
  superscreen(B) {
    const g = B.facing(0.509, 0.712, 0, 0.1), s = new THREE.Shape(), W = 0.312, H = 0.158, y = 0.066;
    s.moveTo(-0.172, 0.15), s.lineTo(0.56, 0.15), s.bezierCurveTo(0.6, 0.15, 0.622, 0.138, 0.632, 0.122), s.bezierCurveTo(0.62, 0.1, 0.58, 0.0875, 0.53, 0.0825), s.lineTo(0.3, 0.066), s.bezierCurveTo(0.24, 0.06, 0.215, 0.03, 0.198, 0), s.quadraticCurveTo(0.186, -0.0235, 0.165, -0.0235), s.lineTo(-0.158, -0.0235), s.quadraticCurveTo(-0.178, -0.0235, -0.178, -0.004), s.lineTo(-0.178, 0.144), s.quadraticCurveTo(-0.178, 0.15, -0.172, 0.15);
    B.add(thick(s, 0.022, 0.002), 'gloss', 0, 0, 0, g), B.add(rim(s, 0.0022, 0.0014, 120), 'silver', 0, 0, 0, g);
    const { p, t } = B.lit(W, H, 1280, 0.006, 0, y, 0.0004, g), Y = (v) => v - y;
    const sky = p.g.createLinearGradient(0, 0, 0, p.g.canvas?.height ?? 1);
    sky.addColorStop(0, '#0a1430'), sky.addColorStop(0.5, '#123a7a'), sky.addColorStop(1, '#0a1226'), (p.g.fillStyle = sky), p.g.fillRect(0, 0, 1280, 700);
    p.says('21,5°', -0.135, Y(0.136), 0.0085), p.says('5G', 0.137, Y(0.136), 0.0075, '#c3d6ee');
    [['⚑', 'Χάρτης', '#c8641e'], ['♪', 'Ήχος', '#1f8f8a'], ['⚙', 'Ρυθμίσεις', '#4d5a72'], ['☎', 'Τηλέφωνο', '#2b7d3c'], ['★', 'Αγαπημένα', '#a82846']].forEach(([sign, q, colour], i) => { const x = (i - 2) * 0.057; p.box(x, Y(0.111), 0.027, 0.027, colour, 0.007), p.says(sign, x, Y(0.111), 0.018), p.says(q, x, Y(0.0895), 0.0068, '#dfe9f6'); });
    p.box(0, Y(0.054), 0.17, 0.0475, '#0a101b', 0.006), p.box(0, Y(0.054), 0.168, 0.0455, '#101a2c', 0.0055);
    for (const s of [-1, 1]) p.box(s * 0.12, Y(0.054), 0.052, 0.0455, '#15264a', 0.0055), p.says(s < 0 ? '◂◂' : '▸▸', s * 0.12, Y(0.054), 0.013, '#c3d6ee');
    p.box(0, Y(0.002), W, 0.03, '#080d18', 0), ['21,5°', '⌂', '◂', '▸', '✱', '21,5°'].forEach((q, i) => p.says(q, [-0.125, -0.06, -0.025, 0.02, 0.06, 0.125][i], Y(0.002), i % 5 ? 0.0125 : 0.0095, '#dfe9f6'));
    spent(t);
  },
  /** On top of the pad, right under the glass: a loudspeaker with a camera on it that looks at the driver. */
  puck(B) { B.add(puff(0.03, 0.011, 0.036, 0.8, 1, 26, 10), 'plastic', 0.86, 0.914, 0), B.add(rbox(0.004, 0.009, 0.02, 0.0018, 1), 'gloss', 0.8305, 0.918, 0); },
  /** The console of the W214 is one large lid. */
  lid(B) {
    B.add(rbox(0.2, 0.005, 0.19, 0.002, 2), 'wood', 0.235, 0.5165, 0), B.add(frame(0.172, 0.19, 0.022, 0.0013).rotateX(-PI / 2).rotateY(PI), 'silver', 0.24, 0.5196, 0), B.add(rbox(0.007, 0.004, 0.06, 0.0018, 1), 'chrome', 0.16, 0.5205, 0);
    B.add(rbox(0.032, 0.006, 0.07, 0.0025, 2), 'gloss', 0.112, 0.523, 0), B.add(rbox(0.02, 0.003, 0.05, 0.001, 1), 'silver', 0.112, 0.5262, 0);
  },
  knobs(B, { at, r, ring, top = 'plastic' }) {
    const g = B.facing(0.509, 0.712, 0, 0.1);
    for (const [x, y] of at) B.disc(r, 0.015, 'plastic', x, y, 0.0075, g), B.disc(r * 0.8, 0.0012, top, x, y, 0.0156, g), B.ring(r * 0.97, 0.0014, ring, x, y, 0.0135, g, 36), B.add(rbox(0.0012, r * 0.5, 0.0008, 0.0003, 1), 'thread', x, y + r * 0.42, 0.0164, g);
  },
  /** One piece on top of the dashboard: below, the dials for the air, above them two vents, and over all of it the grille of a loudspeaker, round as a rising sun. */
  dome(B) {
    const g = B.facing(0.513, 0.812, 0, 0.16), W = 0.158, ground = 0.066, high = 0.121, s = new THREE.Shape(), rows = 11;
    s.moveTo(-W, 0.004), s.lineTo(W, 0.004), s.quadraticCurveTo(W + 0.006, 0.035, W - 0.004, ground), s.bezierCurveTo(W * 0.72, high * 1.02, W * 0.4, high, 0, high), s.bezierCurveTo(-W * 0.4, high, -W * 0.72, high * 1.02, -W + 0.004, ground), s.quadraticCurveTo(-W - 0.006, 0.035, -W, 0.004);
    B.add(thick(s, 0.12, 0.005), 'dash', 0, 0, 0, g);
    // the grille: dark, with a fine rib every few millimetres
    const half = (y) => (W - 0.018) * Math.sqrt(Math.max(0, 1 - ((y - ground) / (high - ground - 0.004)) ** 2)), net = new THREE.Shape(range(25).map((i) => { const a = (i / 24) * PI; return new THREE.Vector2(Math.cos(a) * (W - 0.018), ground + 0.001 + Math.sin(a) * (high - ground - 0.006)); }));
    B.add(new THREE.ShapeGeometry(net), 'void', 0, 0, 0.0006, g).castShadow = false;
    for (const i of range(rows)) { const y = ground + 0.003 + (i * (high - ground - 0.01)) / rows; B.add(rbox(half(y) * 2 - 0.004, 0.0021, 0.002, 0.0008, 1), 'plastic', 0, y, 0.001, g); }
    for (const x of [-1, 1]) {
      const v = [x * 0.0635, 0.0455];
      B.add(panel(0.112, 0.036, 0.009), 'void', ...v, 0.0008, g).castShadow = false, B.add(frame(0.112, 0.036, 0.009, 0.0016), 'satin', ...v, 0.0012, g);
      for (const i of range(4)) B.add(rbox(0.106, 0.003, 0.007, 0.001, 1), 'plastic', v[0], v[1] + (i - 1.5) * 0.0085, 0.0026, g).rotation.x = 0.42;
      B.add(rbox(0.004, 0.034, 0.006, 0.001, 1), 'plastic', ...v, 0.003, g), B.add(rbox(0.014, 0.0055, 0.004, 0.0016, 1), 'satin', ...v, 0.0066, g);
      B.add(puff(0.0055, 0.013, 0.004, 1, 1, 14, 8), 'satin', x * 0.134, 0.047, 0.0015, g);
      B.disc(0.0158, 0.011, 'plastic', x * 0.1335, 0.015, 0.0055, g), B.ring(0.0154, 0.0017, 'satin', x * 0.1335, 0.015, 0.0105, g, 32), B.disc(0.0095, 0.001, 'gloss', x * 0.1335, 0.015, 0.0113, g, 20), B.add(rbox(0.0016, 0.006, 0.0008, 0.0003, 1), 'thread', x * 0.1335, 0.0245, 0.0116, g);
    }
    const both = sheet((p) => { ['AUTO', '✱', '↑', '↓', 'A/C', 'REST'].forEach((q, i) => p.key([-0.094, -0.064, -0.038, 0.038, 0.064, 0.094][i], 0, 0.0255, 0.0185, q, 0.0075)), p.box(0, 0, 0.048, 0.0185, '#160806'), p.says('21,5°', 0, -0.0005, 0.0145, '#ff8a62'); }, 0.232, 0.02175, 0, 1024, '#24272a');
    B.keep(both.map), B.keep(both.emissiveMap);
    B.add(panel(0.232, 0.02175, 0.004), B.keep(stuff({ ...both, roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.4 })), 0, 0.0145, 0.0012, g).castShadow = false;
  },
  band(B, { y, h, w }) {
    const g = B.facing(MID - 0.003, y, 0, 0.05);
    B.add(rbox(w, h, 0.03, 0.003, 2), 'wood', 0, 0, -0.012, g), B.add(rbox(w, 0.0028, 0.007, 0.001, 1), 'chrome', 0, h / 2 + 0.0008, 0.001, g);
  },
  /** The screen of the W212 in its hood, all corners. What it shows never changes: the way is on the GPS, for whoever has bought one. */
  screen(B) {
    const g = B.facing(0.5155, 0.8955, 0, 0.12), outer = shield(0.142, 0.177, 0.034, -0.0345, 0.006), { g: ink, t } = canvas(1024, 224), W = 0.206, p = pen(ink, 1024 / W, W, 0.045, 0, '#0c1622');
    p.box(0, 0.0165, W, 0.012, '#26405c', 0), ['Πλοήγηση', 'Ήχος', 'Τηλ.', 'Αμάξι'].forEach((q, i) => p.says(q, -0.075 + i * 0.05, 0.0165, 0.0078, i === 1 ? '#ffffff' : '#9fb4c8'));
    p.box(-0.025, 0.0105, 0.04, 0.0012, '#ff8a3c', 0), p.box(-0.052, -0.006, 0.09, 0.026, '#16283a', 0.002), p.says('FM', -0.077, -0.006, 0.013), p.says('Σταθμοί', -0.038, -0.006, 0.0085, '#c3d2df');
    for (const i of range(3)) p.box(0.052, 0.002 - i * 0.0085, 0.09, 0.007, i ? '#16283a' : '#8c4a1e', 0.001);
    B.add(thick(outer, 0.095, 0.005), 'dash', 0, 0, 0, g);
    B.add(new THREE.ShapeGeometry(shield(0.126, 0.155, 0.0275, -0.029, 0.004), 4), 'gloss', 0, 0, 0.0004, g), B.add(rim(shield(0.128, 0.157, 0.029, -0.0305, 0.004), 0.0022, 0.0012), 'plastic', 0, 0, 0.0004, g);
    B.add(panel(W, 0.045, 0.0015), B.keep(stuff({ color: 0x030404, roughness: 0.2, emissive: 0xffffff, emissiveMap: B.keep(spent(t)), emissiveIntensity: 0.8 })), 0, -0.0005, 0.0012, g).castShadow = false;
  },
  /** From the foot of the radio down to the lever. The cup stands on the tunnel in the middle of that, so it goes no higher than the tunnel does. */
  ramp(B, { mat, w }) { B.add(skin(apron(w)), mat), B.add(rbox(0.2, 0.0055, w[1] * 1.96, 0.002, 2), mat, 0.225, 0.5155, 0); },
  /** The same of the third Octavia: a black tray with a border of silver. */
  lining(B) { B.add(skin(apron([0.108, 0.082])), 'plastic'), B.add(rbox(0.004, 0.004, 0.19, 0.0015, 1), 'chrome', 0.488, 0.5565, 0); },
  plate(B, { w, mat, long = 0.17, round }) {
    B.add(rbox(long, 0.007, w, round ? 0.0034 : 0.0025, 2), mat, 0.235, 0.5172, 0), B.add(rbox(0.118, 0.002, 0.1, 0.0009, 1), 'gloss', 0.235, 0.521, 0);
  },
  /** auto: a grip on a chrome neck, and beside it where it stands. */
  lever(B, { top, auto }) {
    const g = new THREE.Group();
    g.position.set(0.24, 0.516, 0), (g.rotation.z = 0.12), B.root.add(g);
    B.add(skin(range(14).map((i) => { const t = i / 13, r = lerp(0.052, 0.013, t ** 0.7) + Math.sin(t * 26) * 0.0022 * (1 - t); return range(21).map((k) => [Math.cos((k / 20) * 2 * PI) * r * 1.15, t * 0.095, Math.sin((k / 20) * 2 * PI) * r]); })), 'leather', 0, 0, 0, g);
    B.add(new THREE.CylinderGeometry(0.0125, 0.0135, 0.014, 20), 'chrome', 0, 0.099, 0, g);
    B.add(sweep([[0, 0.1, 0], [0, 0.13, 0], [auto ? -0.004 : 0, 0.165, 0], [auto ? -0.01 : 0, 0.19, 0]], (t) => oval(lerp(0.0125, auto ? 0.021 : 0.019, sm(0, 0.8, t)), lerp(0.0125, 0.019, sm(0, 0.8, t)), 18, 0.85), [1, 0, 0]), 'leather', 0, 0, 0, g);
    B.add(puff(auto ? 0.0195 : 0.0185, 0.009, 0.0185, 1, 0.9, 20, 8), top === 'chrome' && !auto ? 'satin' : 'leather', auto ? -0.01 : 0, 0.19, 0, g);
    B.add(puff(0.011, 0.0045, 0.011, 1, 1, 16, 6), 'chrome', auto ? -0.01 : 0, 0.1965, 0, g);
    if (!auto) return;
    B.add(rbox(0.098, 0.0016, 0.013, 0.0006, 1), 'gloss', 0.235, 0.5212, 0.0585);
    for (const i of range(4)) B.add(rbox(0.007, 0.0012, 0.004, 0.0004, 1), i === 3 ? B.red : 'thread', 0.268 - i * 0.022, 0.5222, 0.0585); // P R N D: it is always in D
  },
  /** The wheel behind the lever that nobody has ever understood. */
  turner(B) { B.add(new THREE.CylinderGeometry(0.0215, 0.023, 0.014, 32), 'satin', 0.095, 0.53, 0), B.add(new THREE.CylinderGeometry(0.0165, 0.0175, 0.003, 28), 'plastic', 0.095, 0.538, 0), B.add(rbox(0.06, 0.01, 0.075, 0.004, 2), 'plastic', 0.097, 0.52, 0); },
  /** The middle of the Prius goes on without a corner from the radio to the armrest, and the keys for the air lie on it. The cup stands in a ring in it. */
  bridge(B, given, { stand }) {
    const line = curve(BRIDGE, 30), side = (x) => lerp(0.13, 0.182, sm(0.12, 0.46, x));
    B.add(skin(line.map(([x, y]) => { const w = side(x); return [[-w - 0.004, y - 0.3], [-w - 0.001, y - 0.05], [-w + 0.004, y - 0.012], [-w + 0.018, y - 0.001], [-w * 0.5, y], [0, y], [w * 0.5, y], [w - 0.018, y - 0.001], [w - 0.004, y - 0.012], [w + 0.001, y - 0.05], [w + 0.004, y - 0.3]].map(([z, h]) => [x, h, z]); })), 'lower');
    // the print goes on where it ended on the upright part, and follows the slope
    const [W, H, mid] = B.sheet, high = -0.043, low = -0.105, on = skin(range(9).map((r) => { const [x, y, nx, ny] = down(line, 0.022 + ((high - low) * r) / 8); return range(9).map((i) => [x + nx * 0.0012, y + ny * 0.0012, lerp(0.112, -0.112, i / 8)]); })), { uv } = on.attributes;
    for (const r of range(9)) for (const i of range(9)) uv.setXY(r * 9 + i, lerp(0.112, -0.112, i / 8) / W + 0.5, (lerp(high, low, r / 8) - mid) / H + 0.5);
    B.add(on, B.stackMat).castShadow = false;
    B.add(new THREE.TorusGeometry(0.0425, 0.003, 8, 36).rotateX(PI / 2), 'satin', stand[0], 0.6215, stand[2]).rotation.z = 0.31, B.add(new THREE.CylinderGeometry(0.0415, 0.0415, 0.002, 28), 'void', stand[0], 0.6215, stand[2]).rotation.z = 0.31;
  },
  /** Of the Prius: a blue knob on a short neck in a ring of silver, high up on the bridge. */
  stub(B) {
    const g = new THREE.Group(), y = 0.5845, lean = 0.09;
    g.position.set(0.24, y, -0.02), (g.rotation.z = 0.2), B.root.add(g);
    B.add(new THREE.TorusGeometry(0.05, 0.0085, 8, 44).rotateX(PI / 2).scale(1.16, 0.6, 1).rotateZ(lean), 'satin', 0.24, y + 0.002, -0.02);
    B.add(new THREE.CylinderGeometry(0.049, 0.049, 0.002, 32).scale(1.16, 1, 1).rotateZ(lean), 'void', 0.24, y + 0.002, -0.02);
    B.add(sweep([[0.004, 0, 0], [0, 0.025, 0], [-0.006, 0.048, 0], [-0.016, 0.066, 0]], (t) => oval(lerp(0.0095, 0.017, sm(0.1, 0.9, t)), lerp(0.0095, 0.015, t), 18), [1, 0, 0]), 'satin', 0, 0, 0, g);
    B.add(puff(0.019, 0.014, 0.017, 1, 1, 22, 12), plain({ color: 0x1a46c8, roughness: 0.12, clearcoat: 1 }), -0.018, 0.071, 0, g);
    const lies = new THREE.Group();
    lies.position.set(0.302, 0.595, 0.063), lies.rotation.set(-PI / 2, 0, 0.2, 'ZXY'), B.root.add(lies), B.warner(0.026, 0.026, 0.006, 0.0025, 0, 0, 0, lies);
    B.add(rbox(0.022, 0.006, 0.026, 0.0025, 2), 'plastic', 0.322, 0.6, -0.085).rotation.z = 0.2;
  },
  rails(B, { mat }) { rails((...a) => B.add(...a), B.M[mat], [[0.5, 0.6, 0.142], [0.42, 0.565, 0.13], [0.3, 0.535, 0.116], [0.16, 0.525, 0.112], [0.02, 0.535, 0.112], [-0.09, 0.52, 0.108]], 0.036, 0.034); },
};

/** x to the right and y up from the middle, z towards the driver, as onRim has it. Everything stays inside the rim. */
const WHEEL = {
  hub(B, { w, h, mat, round, down = 0 }) {
    B.add(puff(w, h, 0.026, 0.55, round, 40, 20), mat, 0, -0.004 - down, -0.004);
    B.add(crease(w * 0.83, h * 0.79, 72), 'void', 0, -down, 0);
  },
  /** One and its mirror image. */
  spoke(B, { a, w, mat = 'plastic', alone }) { for (const b of alone ? [a] : [a, PI - a]) B.add(spoke(b, ...w, 0.05, RIM - 0.008, 16), mat); },
  badge(B, { r }) {
    B.ring(r + 0.001, 0.0014, 'chrome', 0, 0.001, 0.0222), B.disc(r, 0.002, 'gloss', 0, 0.001, 0.0212);
    B.add(new THREE.CircleGeometry(r, 36), B.cabin.badge.material, 0, 0.001, 0.0224).castShadow = false; // better.js paints on it whose car it is
  },
  /** Silver clasps to both sides of the middle, from the upper spokes round to the lower ones. */
  brackets(B) {
    for (const s of [-1, 1]) B.add(sweep(curve([[s * 0.142, 0.026, 0.002], [s * 0.1, 0.024, 0.006], [s * 0.071, 0.004, 0.0085], [s * 0.061, -0.034, 0.0075], [s * 0.066, -0.078, 0.003], [s * 0.081, -0.14, 0]], 22), (t) => oval(0.014 - 0.004 * sm(0.55, 1, t), 0.0052, 14, 0.7), [0, 0, 1]), 'wood');
    for (const s of [-1, 1]) B.add(spoke(-PI / 2 + s * 0.52, 0.02, 0.015, 0.06, RIM - 0.008, 14), 'plastic', 0, 0, -0.004);
  },
  pads(B, { x, y, r }) {
    for (const s of [-1, 1]) {
      B.disc(r, 0.008, 'plastic', s * x, y, 0.0085), B.ring(r, 0.001, 'satin', s * x, y, 0.0122);
      for (const [a, b, w, h] of [[0, 0.6, 1, 0.22], [0, -0.6, 1, 0.22], [-0.6, 0, 0.22, 1], [0.6, 0, 0.22, 1], [0, 0, 0.8, 0.8]]) B.add(rbox(w * 0.005, h * 0.005, 0.0008, 0.0003, 1), 'thread', s * x + a * r, y + b * r, 0.0126);
    }
  },
  /** The keys of the third Octavia, each lot in a frame of chrome that gets narrower towards the rim. */
  wedges(B) {
    for (const s of [-1, 1]) {
      const c = [[0.07, 0.019], [0.128, 0.0125], [0.13, -0.0065], [0.078, -0.015]].map(([x, y]) => [s * x, y, 0.0062]);
      B.add(tube([...c, c[0]].flatMap((p, i, all) => (i < 4 ? [p, p.map((v, k) => lerp(v, all[i + 1][k], 0.96))] : [])), 0.0014, 56, true, 5), 'chrome');
      for (const [x, y] of [[0.088, 0.0085], [0.088, -0.006], [0.108, 0.006], [0.108, -0.0045]]) B.add(rbox(0.017, 0.0105, 0.004, 0.0015, 1), 'gloss', s * x, y, 0.0055), B.add(rbox(0.0045, 0.001, 0.0006, 0.0002, 1), 'thread', s * x, y, 0.0078);
    }
  },
  /** The two lines of the lower spoke, which make a U with the rim. */
  bars(B, { a, w, mat }) {
    for (const s of [-1, 1]) B.add(sweep([0.066, 0.1, 0.14, RIM - 0.018].map((r) => [Math.cos(-PI / 2 + s * a * (1.35 - r * 2.2)) * r, Math.sin(-PI / 2 + s * a * (1.35 - r * 2.2)) * r, 0.0032 - 0.004 * Math.sin((r / RIM) * PI)]), () => oval(w, 0.0024, 10, 0.8), [0, 0, 1]), mat);
    B.add(rbox(0.036, 0.007, 0.004, 0.0018, 1), mat, 0, -RIM + 0.021, 0.0032);
  },
  /** Four egg-shaped keys to each side. */
  ovals(B) {
    for (const s of [-1, 1]) for (const [x, y, w] of [[0.084, 0.0175, 0.0135], [0.09, -0.0065, 0.0125]]) for (const k of [-1, 1]) {
      B.add(puff(w * 0.62, 0.0085, 0.0042, 0.9, 1, 18, 8), 'plastic', s * x + k * w * 0.62, y, 0.0125).rotation.z = s * -0.18;
      B.add(rbox(0.004, 0.0009, 0.0006, 0.0002, 1), 'thread', s * x + k * w * 0.62, y, 0.0168);
      if (k > 0 && y > 0) B.add(rbox(0.0009, 0.004, 0.0006, 0.0002, 1), 'thread', s * x + k * w * 0.62, y, 0.0168);
    }
  },
  /** Silver sleeves over the lower spokes, where they reach the rim. */
  sleeves(B, { a }) { for (const s of [-1, 1]) B.add(spoke(-PI / 2 + s * a, 0.0225, 0.0185, 0.108, RIM - 0.017, 12), 'silver', 0, 0, 0.0022); },
  /** The two little wheels in the spokes with which everything on the screen is done. */
  rollers(B) { for (const s of [-1, 1]) B.disc(0.0125, 0.006, 'plastic', s * 0.097, 0.002, 0.0085), B.add(new THREE.CylinderGeometry(0.0085, 0.0085, 0.0075, 24), 'silver', s * 0.097, 0.002, 0.0085); },
  keys(B) {
    const { g, t } = canvas(256, 256);
    g.fillStyle = '#0a0b0c', g.fillRect(0, 0, 256, 256), (g.fillStyle = '#000'), g.fillRect(0, 126, 256, 5);
    g.fillStyle = '#dfe3e6', g.font = '700 74px Arial', g.textAlign = 'center', g.fillText('+', 128, 90), g.fillText('–', 128, 214);
    const keys = B.keep(stuff({ map: B.keep(spent(t)), emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.15, roughness: 0.3, clearcoat: 0.6 }));
    for (const s of [-1, 1]) {
      const to = new THREE.Group();
      to.position.set(s * 0.108, -0.006, 0.0005), to.rotation.set(0, s * -0.1, s * -0.06), B.root.add(to);
      B.add(rbox(0.044, 0.044, 0.008, 0.01, 2), 'satin', 0, 0, -0.0015, to), B.add(panel(0.038, 0.038, 0.008), keys, 0, 0, 0.0029, to);
    }
  },
};

/** Green figures on black, from the driver's end on: the speed, the gear, how hard the motor works, the petrol and the clock. Drawn only when one of them changes. */
function figures(g, t) {
  const GREEN = '#9dffcf', DIM = '#1d5a43';
  let was;
  return (speed, rpm, { shown, low, finer }, { gear, clock, lights, brake }) => {
    const v = String(Math.round(CITY.miles ? speed / 1.609 : speed)), work = Math.round(Math.min(1, Math.max(0, (rpm - 0.8) / 4)) * 16), key = [v, work, gear, clock, Math.round(shown * 10), low, finer, lights, brake].join();
    if (key === was) return;
    was = key;
    const says = (s, x, y, size, colour = GREEN, align = 'left') => ((g.fillStyle = colour), (g.font = `700 ${size}px "Helvetica Neue", Arial`), (g.textAlign = align), g.fillText(s, x, y)), rect = (x, y, w, h, colour) => ((g.fillStyle = colour), g.fillRect(x, y, w, h));
    g.textBaseline = 'alphabetic', rect(0, 0, 2048, 176, '#020403');
    says('ECO', 120, 66, 46, '#54ff8f'), says('MODE', 120, 104, 34, '#54ff8f');
    says(v, 560, 154, 178, GREEN, 'right'), says(UNIT, 576, 154, 46);
    if (lights) says('≡D', 588, 72, 50, '#4dff8a');
    // where the lever is: the letters stand as on its knob
    for (const [q, i, k] of [['R', 0, 0], ['N', 0, 1], ['D', 0, 2], ['B', 1, 2]]) { const on = q === String(gear)[0]; if (on) rect(752 + i * 62, 14 + k * 52, 50, 48, GREEN); says(q, 777 + i * 62, 54 + k * 52, 44, on ? '#020403' : DIM, 'center'); }
    if (brake) says('P', 838, 58, 54, '#ff4a34', 'center');
    says('HYBRID', 960, 50, 36), says('CHG', 960, 150, 32), says('PWR', 1500, 150, 32, GREEN, 'right');
    for (let i = 0; i < 16; i++) rect(1040 + i * 24, 112 - (i > 11 ? 14 : 0), 19, i > 11 ? 42 : 28, i < work ? (i > 11 ? '#ffd24a' : GREEN) : DIM);
    says('F', 1600, 50, 38), says('E', 1600, 154, 38);
    for (let i = 0; i < 10; i++) rect(1640, 140 - i * 14, 64, 10, i < Math.ceil(shown * 10) ? (low ? '#ffb000' : finer ? '#4fd08a' : GREEN) : DIM);
    says(clock, 1980, 100, 84, GREEN, 'right');
    t.needsUpdate = true;
  };
}

/** The screen of the Tesla. side: the driver's part, drawn again when one of its figures changes; map: the rest, only when the lamps go on or off, for it is eight times as large. */
function road(side, map) {
  let was, dark;
  const streets = ({ p, t }) => {
    const { g, px } = p, W = 0.346, H = 0.212, line = (w, colour, ...q) => { g.strokeStyle = colour, g.lineWidth = w * px, g.lineCap = g.lineJoin = 'round', g.beginPath(), q.forEach(([x, y], i) => (i ? g.lineTo(p.X(x), p.Y(y)) : g.moveTo(p.X(x), p.Y(y)))), g.stroke(); };
    p.box(0, 0, W, H, dark ? '#1b1e22' : '#a4abb1', 0);
    const park = dark ? '#1c2b22' : '#86a585';
    p.box(0.128, 0.066, 0.07, 0.05, park, 0.012), p.box(0.02, 0.082, 0.05, 0.03, park, 0.01), p.box(0.13, -0.045, 0.05, 0.04, park, 0.01);
    const way = dark ? '#33383e' : '#d9dde0', broad = dark ? '#4a4334' : '#d8b765';
    for (const i of range(13)) line(0.0022, way, [-0.1 + i * 0.026, -0.11], [-0.06 + i * 0.026, 0.11]);
    for (const i of range(8)) line(0.0022, way, [-0.18, -0.085 + i * 0.027], [0.18, -0.12 + i * 0.027]);
    line(0.006, broad, [-0.09, 0.105], [0.03, 0.03], [0.18, -0.02]), line(0.005, broad, [0.058, -0.1], [0.0975, 0.11]);
    line(0.0042, '#2f63d8', [0.012, 0.012], [0.02, 0.036], [0.03, 0.03], [0.074, 0.0155], [0.086, 0.078]);
    p.box(0.012, 0.012, 0.012, 0.012, '#ffffff', 0.006), p.box(0.012, 0.012, 0.0085, 0.0085, '#e0342a', 0.0043);
    p.says('Αθήνα', 0.128, 0.066, 0.011, dark ? '#8d969e' : '#30383f');
    p.box(-0.03, -0.0395, 0.166, 0.046, '#202327', 0.005); // the radio's display lies on this
    p.box(0, -0.094, W, 0.025, '#0e1012', 0), ['⚙', '♪', '☎', '21,5°', '✱', '⌂', '◂ ▸'].forEach((q, i) => p.says(q, -0.135 + i * 0.045, -0.0935, i === 3 ? 0.0125 : 0.014, '#dfe3e6'));
    t.needsUpdate = true;
  };
  return (speed, rpm, { shown, low, finer }, { gear, clock, lights, brake }) => {
    const v = String(Math.round(CITY.miles ? speed / 1.609 : speed)), full = Math.round(shown * 100), key = [v, gear, clock, full, low, finer, lights, brake].join();
    if (key === was) return;
    if (!!lights !== dark) (dark = !!lights), streets(map);
    was = key;
    const { p: { box, says, g, X, Y }, t } = side, ink = dark ? '#eef2f5' : '#101214', pale = dark ? '#7b838a' : '#59616a', ground = dark ? '#101214' : '#bcc1c5', c = 0.014; // c: the middle of what one sees of it beside the wheel
    box(0, 0, 0.125, 0.186, ground, 0);
    ['P', 'R', 'N', 'D'].forEach((q, i) => says(q, c + (i - 1.5) * 0.0135, 0.081, 0.0115, q === (brake && v === '0' ? 'P' : String(gear)[0]) ? ink : pale)); // its indicators are to both sides of these
    says(v, c, 0.0505, 0.045, ink, 600), says(UNIT, c, 0.0225, 0.0095, pale);
    if (lights) says('≡D', c - 0.03, 0.0225, 0.0105, '#2fb457');
    if (brake) says('(P)', c + 0.03, 0.0225, 0.0105, '#d02a20');
    // the cab from behind, on its lane
    for (const s of [-1, 1]) g.fillStyle = dark ? '#3a4046' : '#8a9197', g.beginPath(), g.moveTo(X(c + s * 0.014), Y(0.015)), g.lineTo(X(c + s * 0.0148), Y(0.015)), g.lineTo(X(c + s * 0.036), Y(-0.03)), g.lineTo(X(c + s * 0.0335), Y(-0.03)), g.fill();
    box(c, 0.0025, 0.023, 0.012, '#23282d', 0.004), box(c, -0.0075, 0.032, 0.015, '#f2b90f', 0.0035), box(c, 0.0085, 0.009, 0.0032, '#f7e6a8', 0.001);
    for (const s of [-1, 1]) box(c + s * 0.012, -0.0055, 0.0065, 0.0034, '#d0281e', 0.001), box(c + s * 0.011, -0.017, 0.0058, 0.005, '#15181b', 0.001);
    box(0.0805, -0.052, 0.166, 0.046, '#202327', 0.005); // under the radio's display
    // the battery, which here is the tank
    const charge = low ? '#e88a00' : finer ? '#159a6a' : '#2a9d4c';
    box(c - 0.029, -0.0835, 0.026, 0.0105, pale, 0.002), box(c - 0.029, -0.0835, 0.0244, 0.0089, ground, 0.0015), box(c - 0.029 - 0.0113 * (1 - shown), -0.0835, Math.max(0.001, 0.0226 * shown), 0.0071, charge, 0.001);
    says(`${full}%`, c + 0.0005, -0.0836, 0.0098, ink), says(clock, c + 0.0315, -0.0836, 0.0108, ink);
    t.needsUpdate = true;
  };
}

// ---------------------------------------------------------------- what is in the cab now
/** Everything of one car, not in the cab yet: { dash, wheel, needles ... }, each only where it is not that of the first one. */
export function* build(cabin, id) {
  const board = BOARDS[id], made = { id, bin: [] };
  for (const [part, how] of [['dash', BUILD], ['wheel', WHEEL]]) {
    if (!board[part]) continue;
    const root = (made[part] = new THREE.Group()), B = new Maker(cabin, root, made.bin);
    for (const [what, given = {}] of board[part]) how[what](B, given, board), yield;
    if (part === 'dash' && !board.touch) tuners((...a) => B.add(...a), { plastic: 'plastic', chrome: 'chrome', thread: 'thread' }, B.facing(0.509, 0.712, 0, 0.1));
    yield* packing([root, ...B.needles], true);
    if (part === 'dash') Object.assign(made, { needles: B.needles, panel: B.panel, needleMat: B.needleMat, stackMat: B.stackMat, face: { ...(board.face ?? FACE), paint: B.paint, radio: board.radio }, pad: board.pad, places: { ...cabin.stock.places, ...board.places } });
  }
  if (made.face?.paint) made.face.flash = board.face?.flash ?? [0.2315, 0.0125];
  return made;
}

export class Boards {
  constructor(cabin, view) {
    const { flashes, stock } = cabin;
    Object.assign(this, { cabin, view, id: 'octavia2', now: stock, home: flashes.parent, star: null, stand: cabin.stand.toArray() });
    // every colour that a car may have by itself, by which one knows whether somebody has chosen another (trim.js) or the pass has brought leather (fine.js)
    this.own = Object.entries(cabin.tones).map(([name, first]) => {
      const m = cabin.mat[name], all = Object.fromEntries(Object.entries(BOARDS).map(([id, { tones }]) => { const { grain, ...more } = tones?.[name] ?? {}; return [id, { ...first, ...more, color: new THREE.Color(more.color ?? first.color), grain: { ...first.grain, ...grain } }]; }));
      return { m, all, known: Object.values(all).map((t) => t.color) };
    });
  }
  /** Changes the cab into this car. Only in between it costs anything: what is not in the cab is let go of, but for the parts of the first one. */
  async turn(id) {
    if (id === this.id || !BOARDS[id]) return;
    const { cabin, view } = this, next = await inSteps(build(cabin, id));
    if (BOARDS[id].star && !this.star) {
      this.star = star(cabin), mirrored(cabin, true); // at dusk it would be one long picture
      this.star.star.visible = false, cabin.scene.add(this.star.star), shines(cabin, this.star.chrome, 0);
    }
    await compiled(view, cabin, [next.dash, next.wheel, this.star?.star].filter(Boolean));
    this.put(next);
  }
  put(next) {
    const { cabin, view, now } = this, { scene, wheel, flashes, stock } = cabin, apart = SMALL && scene.userData.apart, use = (part) => next[part] ?? stock[part];
    if (apart) apart();
    now.dash?.removeFromParent(), now.wheel?.removeFromParent();
    if (now.dash !== stock.dash) stock.dash.removeFromParent();
    if (now.wheel !== stock.wheel) stock.wheel.removeFromParent();
    const { hideRear } = cabin, at = hideRear.indexOf(now.dash ?? stock.dash);
    scene.add((hideRear[at] = use('dash'))), wheel.add(use('wheel'));
    for (const k of ['needles', 'needleMat', 'stackMat', 'face', 'pad', 'places']) cabin[k] = use(k);
    const { flash } = cabin.face;
    (next.panel ?? this.home).add(flashes), cabin.arrows.forEach((m, i) => m.position.set(turn() * (cabin.face.flashAt ?? 0) + (i ? 1 : -1) * flash[0], flash[1], 0.0008));
    cabin.dialKey = cabin.infoKey = null; // both cars draw on the same pictures
    cabin.drawRadio(...cabin.radioSays);
    const rests = cabin.cup.position.equals(cabin.stand);
    cabin.stand.set(...(BOARDS[next.id].stand ?? this.stand)), rests && cabin.cup.position.copy(cabin.stand);
    if (now !== next) this.free(now);
    Object.assign(this, { id: next.id, now: next });
    if (this.star) this.star.star.visible = !!BOARDS[next.id].star;
    this.settle();
    if (apart) joined(scene, cabin.camera, view.rearCabCam);
  }
  free({ dash, wheel, bin }) {
    const { stock } = this.cabin;
    for (const root of [dash, wheel]) root?.traverse((m) => m.isMesh && (m.geometry.dispose(), root === stock.dash || root === stock.wheel || gone(m.geometry)));
    for (const what of bin ?? []) what.dispose();
  }
  /** The colours of this car, on whatever still has those of another one. What trim.js or fine.js have put on stays, and they find here what to go back to. */
  settle() {
    for (const { m, all, known } of this.own) {
      const to = all[this.id], { stock } = m.userData;
      if (stock && !stock.color.equals(to.color)) stock.color.copy(to.color), (stock.roughness = to.roughness), (stock.grain = { ...to.grain });
      if (m.color.equals(to.color) || !known.some((c) => c.equals(m.color))) continue;
      m.color.copy(to.color), (m.roughness = to.roughness), Object.assign(GRAIN.get(m), to.grain);
      if (to.clearcoat !== undefined) m.clearcoat = to.clearcoat;
      again(m);
    }
  }
  update({ travel }) {
    this.settle();
    if (this.star?.star.visible) shines(this.cabin, this.star.chrome, travel);
  }
}
