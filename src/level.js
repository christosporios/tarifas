// How much detail this machine gets. Decided once, before anything loads.
import { TOUCH } from './ui/touch.js';

export const LEVELS = {
  // pixels: a small window is drawn finer than pixelRatio, up to this many. traffic: cars in the menu, where they are our own, and cars: how many are drawn at once, of those that can be seen. tile: photographed surfaces, and sheet: any other picture, in pixels across
  // fine: the street is drawn at this share of the picture's width and put together from many pictures (picture/rebuild.js). blur: of movement
  // squares: a block's awnings, bins and shop windows are drawn in so many by so many parts. More of them: less is drawn for nothing, but more has to be said
  // mirror: size of the picture in the one inside
  // sharp: a machine that has time to spare climbs up to this many pixels, which is every one of a 4K screen (picture/pace.js)
  // most: pixels of the street, and screen: of the whole page, no more than this. A tablet has three times a phone's, and no more memory for them
  // walls: houses faced with brick, mosaic and the like, which are six photographs more (world/photo.js)
  // contact: steps of the finest shadows. round: polished things mirror the houses round them. beams: steps of sunlight through the air
  high: { squares: 2, walls: 1, fine: 0.8, blur: 1, contact: 8, round: 1, beams: 12, pixelRatio: 1.5, pixels: 3.3e6, sharp: 8.3e6, msaa: 4, shadow: 2048, radius: 900, detail: 330, traffic: 90, cars: 170, people: 60 },
  medium: { squares: 3, fine: 0.82, blur: 1, contact: 6, round: 1, beams: 8, pixelRatio: 1.0, msaa: 4, shadow: 2048, radius: 700, detail: 250, traffic: 70, cars: 130, people: 44 },
  low: { squares: 5, mirror: [512, 155], pixelRatio: 0.8, msaa: 2, shadow: 1024, radius: 520, detail: 180, traffic: 46, cars: 84, people: 26, near: 32, close: 46, skyline: 1500, tile: 512 },
  phone: { squares: 5, mirror: [448, 135], pixelRatio: 1.25, most: 0.95e6, screen: 2.2e6, msaa: 2, shadow: 1024, radius: 440, detail: 150, traffic: 34, cars: 48, people: 18, near: 24, close: 36, skyline: 900, slow: 34, tile: 512, sheet: 1024 },
  // for a phone that has already lost the picture once
  light: { squares: 5, mirror: [448, 135], pixelRatio: 1, most: 0.6e6, screen: 1.4e6, msaa: 0, shadow: 512, radius: 340, detail: 115, traffic: 24, cars: 36, people: 10, near: 20, close: 28, skyline: 700, slow: 34, tile: 256, sheet: 512 },
  // and twice: whatever it takes to drive at all
  least: { squares: 5, mirror: [256, 77], pixelRatio: 0.75, most: 0.35e6, screen: 0.7e6, msaa: 0, shadow: 512, radius: 240, detail: 80, traffic: 16, cars: 24, people: 6, near: 16, close: 20, skyline: 500, slow: 40, tile: 256, sheet: 512 },
};
const BELOW = { high: 'medium', medium: 'low', low: 'light', phone: 'light', light: 'least' };
const STORE = 'tarifas-level', KEEP = 14 * 86400e3;

/** What this machine could take the last time, for two weeks. */
function known() {
  try {
    const { level, at } = JSON.parse(localStorage.getItem(STORE));
    return Date.now() - at < KEEP && LEVELS[level] ? level : null;
  } catch {
    return null;
  }
}
/** Graphics built into the processor, or ten years old. On the full picture they gave 3 to 10 pictures a second. The newest from Intel gave 25 to 30, and get the middle one. */
function byCard() {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return 'high';
  const plain = String(gl.getParameter(gl.RENDERER)), more = /^WebKit/.test(plain) && gl.getExtension('WEBGL_debug_renderer_info');
  const card = more ? String(gl.getParameter(more.UNMASKED_RENDERER_WEBGL)) : plain;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (/Intel.*(HD|UHD|Iris)|Radeon(\(TM\))? (Graphics|R[4-9]\b|Vega)|SwiftShader|llvmpipe|Basic Render/i.test(card)) return 'low';
  return /Intel(?!.*\bArc.* [AB]\d{3}\b)/i.test(card) ? 'medium' : 'high';
}
const asked = new URLSearchParams(location.search).get('q');
function first() {
  // an iPad with a keyboard says that it is a Mac with a mouse, but no Mac can be touched
  if (TOUCH || (navigator.maxTouchPoints > 1 && /Mac|iPad/.test(navigator.platform))) return 'phone';
  return byCard();
}
export const LEVEL = LEVELS[asked] ? asked : known() || first();

/** Phones get smaller pictures: a third of the download and a quarter of the memory. */
export const LIGHT = LEVEL === 'light' || LEVEL === 'least';
export const SMALL = LEVEL === 'phone' || LIGHT;
/** iPhones and iPads: a page gets little memory there, and loses its graphics when it wants too much at once. */
export const APPLE = SMALL && /iP(hone|ad|od)|Mac/.test(globalThis.navigator?.platform);
// An iPhone needs half a minute for all its shaders on a first visit. Half of them wait only for those of the first picture, to see how they take it (24 Dec 2026)
export const FEW = APPLE && Math.random() < 0.5;
/** Whose card chokes on triangles before it does on pixels: the same shapes with fewer of them. */
export const LEAN = SMALL || LEVEL === 'low';

const AGAIN = 'tarifas-again';
/** Whether the page has just started over by itself. */
export const restarted = (() => {
  try {
    const was = !!sessionStorage.getItem(AGAIN);
    sessionStorage.removeItem(AGAIN);
    return was;
  } catch {
    return false;
  }
})();
export function restart() {
  try {
    sessionStorage.setItem(AGAIN, '1');
  } catch {}
  location.reload();
}

/** From the next time the page opens, one level less. False if there is none. */
export function lower() {
  const level = BELOW[LEVEL];
  if (!level || asked) return false;
  try {
    localStorage.setItem(STORE, JSON.stringify({ level, at: Date.now() }));
  } catch {
    return false;
  }
  return true;
}
