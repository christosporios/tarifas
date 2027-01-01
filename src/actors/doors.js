// What stands on a cab that is somebody's own (game/deed.js): the text and the plate on its front doors, and its plate on the bumpers. Any text can stand there, so it is painted into one small picture that all cabs share, with room for the ten nearest of them. finery.js puts it on.
// The number of its place travels where the number of an ordinary plate does (plates.js), and there is no attribute for it.
import * as THREE from 'three';
import { FONT } from '../ui/bits.js';
import { MANY } from './plates.js';

const COLS = 2, ROWS = 5, WIDE = 512, HIGH = 192;
export const PLACES = COLS * ROWS, READ = 70; // metres: further away nobody can read it, and the cab looks like any other
export const OWN = 3; // the sort of plate, after those in plates.js
const RESTS = 30; // pictures of the street for which a place is kept: where two take turns at being the nearest it would be painted anew all the time
/** What stands in for the number of a plate, for a place from 0 on. */
export const own = (place) => OWN * MANY + place;

let canvas = null;
export const tDoor = { value: null }; // one for all that wear it, in the street and in the garage
const places = Array.from({ length: PLACES }, () => ({ key: null, deed: null, at: -Infinity }));

/** One text in the red or the green of the picture, as large as fits. x, y: its middle, and the line that it stands on. */
function line(g, text, colour, { weight, high, wide, x, y }) {
  let px = high;
  g.fillStyle = colour;
  do g.font = `${weight} ${px}px ${FONT}`; while (g.measureText(text).width > wide && (px -= 4) > 20);
  g.fillText(text, x, y, wide);
}
function paint(i) {
  const { deed } = places[i], g = canvas.getContext('2d'), x = (i % COLS) * WIDE, y = Math.floor(i / COLS) * HIGH, mid = x + WIDE / 2;
  g.globalCompositeOperation = 'source-over', g.fillStyle = '#000', g.fillRect(x, y, WIDE, HIGH);
  g.globalCompositeOperation = 'lighter', g.textAlign = 'center', g.textBaseline = 'alphabetic';
  if (deed.text) line(g, deed.text, '#f00', { weight: 800, high: 96, wide: WIDE - 30, x: mid, y: y + 104 });
  line(g, deed.plate, '#f00', { weight: 700, high: 52, wide: WIDE - 30, x: mid, y: y + 172 });
  line(g, deed.plate, '#0f0', { weight: 700, high: 150, wide: WIDE - 16, x: mid, y: y + 146 }); // for the bumper: as wide as there is room
  tDoor.value.needsUpdate = true;
}
function begin() {
  canvas = document.createElement('canvas'), (canvas.width = COLS * WIDE), (canvas.height = ROWS * HIGH);
  canvas.getContext('2d').fillRect(0, 0, canvas.width, canvas.height);
  tDoor.value = new THREE.CanvasTexture(canvas), (tDoor.value.anisotropy = 8);
  document.fonts?.load(`800 96px ${FONT}`, 'Αa').then(() => places.forEach((p, i) => p.deed && paint(i)), () => {}); // once more, in the letters of the game
}
/** The place of this one in the picture, or -1 if all are taken by others that are to be seen just now. now: any number that is larger with every picture of the street, Infinity in the garage. */
export function placeOf(deed, now) {
  if (!canvas) begin();
  const key = `${deed.plate} ${deed.text}`;
  let i = places.findIndex((p) => p.key === key);
  if (i < 0) {
    i = now === Infinity ? places.findIndex((p) => p.at === Infinity) : -1; // the garage has one place, however much somebody tries in there
    if (i < 0) i = places.reduce((best, p, k) => (p.at < places[best].at ? k : best), 0);
    if (places[i].at > now - RESTS && now !== Infinity) return -1;
    Object.assign(places[i], { key, deed }), paint(i);
  }
  places[i].at = now;
  return i;
}

/** fitDoor: how much ink there is at u, from 0 to 1 across one place. part: 0 the doors, 1 the bumper. */
export const DOOR_GLSL = /* glsl */ `
  uniform sampler2D tDoor;
  float fitDoor(int place, int part, vec2 u, vec2 dx, vec2 dy){
    if (abs(u.x - .5) > .495 || abs(u.y - .5) > .495) return 0.;
    const vec2 S = vec2(${(1 / COLS).toFixed(5)}, ${(1 / ROWS).toFixed(5)});
    vec2 at = vec2(float(place % ${COLS}), float(${ROWS - 1} - place / ${COLS}));
    vec2 ink = textureGrad(tDoor, (at + u) * S, dx * S, dy * S).rg;
    float is = part == 0 ? ink.r : ink.g, px = max(length(dx * vec2(${WIDE}., ${HIGH}.)), length(dy * vec2(${WIDE}., ${HIGH}.)));
    return mix(smoothstep(.25, .75, is), min(1., is * 1.7), clamp(px - 1., 0., 1.)); // from some way off thin strokes would be gone
  }`;
