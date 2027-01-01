// The driver's nails as a nail salon has left them (game/nails.js): the lacquer of hands.js gets a picture with five nails side by side, first finger to little finger and then the thumb, and a man gets short ones painted over his own.
// Nothing of it is made for whoever has never been there, and the shader is the one that the lacquer has anyway.
import * as THREE from 'three';
import { colourOf } from '../game/nails.js';
import { SMALL } from '../level.js';
import { coats, LONG_NAIL, SHORT_NAIL, wears } from './hands.js';

const WIDE = SMALL ? 96 : 176, OWN = { her: '#b40d2a', his: '#cf9a84' }; // pixels across one nail, and the colour under a picture for whoever wanted no colour with it
const INK = '#17181b', TAXI = '#ffc414', CREAM = '#fff8ec';

/** One nail, as wide as 1 and as high as h, its root at the bottom. g: a canvas that is set up so. i: which finger. */
export function paint(g, { colour, art }, woman, i, h) {
  const base = colourOf(colour)?.[2] ?? (woman ? OWN.her : OWN.his), dark = /^(cherry|green|navy|black|blue|red|fuchsia)$/.test(colour) || (!colour && woman), y = woman ? h * 0.6 : h * 0.52, tip = woman ? 0.5 : 0.28; // y: where a picture has its middle, from above. tip: how far down what is at the edge comes
  const box = (x, y, w, h, c) => { g.fillStyle = c, g.fillRect(x, y, w, h); }, disc = (x, y, r, c) => { g.fillStyle = c, g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); };
  const shape = (c, ...p) => { g.fillStyle = c, g.beginPath(), p.forEach(([a, b], k) => g[k ? 'lineTo' : 'moveTo'](a, b)), g.closePath(), g.fill(); };
  const checks = (top, rows, n = 6) => { box(0, top, 1, rows / n, TAXI); for (let r = 0; r < rows; r++) for (let k = r % 2; k < n; k += 2) box(k / n, top + r / n, 1 / n + 0.002, 1 / n + 0.002, INK); };
  box(0, 0, 1, h, base);
  ({
    taxi() {
      if (i === 1 || i === 3) return checks(y - 0.17, 2);
      g.save(), g.translate(0.5, y), g.scale(0.98, 0.98), g.lineJoin = 'round', g.lineWidth = 0.05, g.strokeStyle = INK;
      const body = new Path2D('M-.44 .12V-.02Q-.43 -.07 -.36 -.08L-.24 -.1L-.15 -.25Q-.13 -.28 -.09 -.28H.12Q.17 -.28 .19 -.25L.29 -.09Q.43 -.07 .44 0V.12Z');
      g.fillStyle = TAXI, g.stroke(body), g.fill(body);
      shape('#243540', [-0.17, -0.1], [-0.1, -0.22], [0.01, -0.22], [0.01, -0.1]), shape('#243540', [0.05, -0.1], [0.05, -0.22], [0.13, -0.22], [0.21, -0.1]);
      box(-0.1, -0.38, 0.22, 0.1, INK), box(-0.075, -0.36, 0.17, 0.055, CREAM);
      for (let k = 0; k < 8; k++) box(-0.42 + k * 0.105, k % 2 ? 0.02 : -0.02, 0.105, 0.04, INK);
      for (const x of [-0.25, 0.26]) disc(x, 0.13, 0.105, INK), disc(x, 0.13, 0.045, '#d4d6d8');
      g.restore();
    },
    meter() {
      if (i === 1 || i === 3) return checks(y - 0.17, 2);
      box(0.08, y - 0.28, 0.84, 0.56, '#3b3e43'), box(0.1, y - 0.26, 0.8, 0.52, INK), box(0.15, y - 0.2, 0.7, 0.27, '#2a0505');
      const on = { 3: 'abgcd', 5: 'afgcd', 8: 'abcdefg' }, digit = (x, n) => { for (const s of on[n]) { const [a, b, w, t] = { a: [0, 0, 1, 0], g: [0, 0.5, 1, 0], d: [0, 1, 1, 0], f: [0, 0, 0, 0.5], b: [1, 0, 0, 0.5], e: [0, 0.5, 0, 0.5], c: [1, 0.5, 0, 0.5] }[s]; box(x + a * 0.11, y - 0.165 + b * 0.18, w * 0.11 + 0.032, t * 0.18 + 0.032, '#ff3b25'); } };
      digit(0.2, 3), digit(0.43, 5), digit(0.66, 8), box(0.595, y + 0.01, 0.035, 0.035, '#ff3b25');
      ['#39b36b', '#f5b301', '#d9dcdf'].forEach((c, k) => box(0.17 + k * 0.24, y + 0.12, 0.17, 0.08, c));
    },
    eye() { for (const [r, c] of [[0.42, '#0c2a9c'], [0.27, '#f6f8fa'], [0.185, '#58aee6'], [0.1, '#05060a']]) disc(0.5, y, r, c); disc(0.4, y - 0.12, 0.035, '#fff'); },
    checks() { checks(0, 99); },
    french() { g.fillStyle = colour === 'white' ? '#efb7c4' : CREAM, g.beginPath(), g.moveTo(0, 0), g.lineTo(1, 0), g.lineTo(1, h * tip * 0.8), g.quadraticCurveTo(0.5, h * tip * 1.35, 0, h * tip * 0.8), g.fill(); },
    greek() {
      const c = dark || colour === 'gold' ? CREAM : '#14409c', w = 0.055, top = y - 0.2;
      box(0, top - 0.1, 1, w, c), box(0, top + 0.47, 1, w, c);
      for (let k = 0; k < 2; k++) { const x = 0.04 + k * 0.48; for (const [a, b, e, f] of [[0, 0, w, 0.4], [0, 0, 0.4, w], [0.4 - w, 0, w, 0.28], [0.14, 0.28 - w, 0.26, w], [0.14, 0.13, w, 0.15], [0, 0.4 - w, 0.48, w]]) box(x + a, top + b, e, f, c); }
    },
    hearts() {
      const c = /red|cherry|fuchsia/.test(colour) || (!colour && woman) ? '#ffe3ec' : '#d3163a';
      for (const [x, v, s] of [[0.5, y, 0.5], [0.24, y - 0.42, 0.24], [0.76, y + 0.36, 0.22]]) g.fillStyle = c, g.beginPath(), g.moveTo(x, v + s * 0.5), g.bezierCurveTo(x - s * 0.95, v - s * 0.1, x - s * 0.45, v - s * 0.7, x, v - s * 0.2), g.bezierCurveTo(x + s * 0.45, v - s * 0.7, x + s * 0.95, v - s * 0.1, x, v + s * 0.5), g.fill();
    },
    flames() {
      const at = h, tall = Math.min(h * 0.72, 1.25);
      for (const [k, c] of [[1, '#e5391a'], [0.72, '#ff9a1f'], [0.44, '#ffe25a']]) g.fillStyle = c, g.beginPath(), g.moveTo(0, at), g.lineTo(0, at - tall * 0.42 * k), g.quadraticCurveTo(0.14, at - tall * 0.5 * k, 0.16, at - tall * 0.8 * k), g.quadraticCurveTo(0.3, at - tall * 0.56 * k, 0.34, at - tall * 0.44 * k), g.quadraticCurveTo(0.5, at - tall * 0.62 * k, 0.52, at - tall * k), g.quadraticCurveTo(0.68, at - tall * 0.66 * k, 0.7, at - tall * 0.42 * k), g.quadraticCurveTo(0.84, at - tall * 0.5 * k, 0.88, at - tall * 0.74 * k), g.quadraticCurveTo(0.94, at - tall * 0.5 * k, 1, at - tall * 0.4 * k), g.lineTo(1, at), g.fill();
    },
    daisies() {
      for (const [x, v, r] of [[0.5, y + 0.06, 0.13], [0.22, y - 0.38, 0.085], [0.8, y - 0.3, 0.07], [0.18, y + 0.44, 0.07]]) { for (let k = 0; k < 8; k++) disc(x + Math.cos(k * 0.785) * r * 1.5, v + Math.sin(k * 0.785) * r * 1.5, r * 0.72, colour === 'white' ? '#f1a7c0' : '#fffdf6'); disc(x, v, r * 0.85, '#f3b010'); }
    },
    leopard() {
      const ring = colour === 'black' ? '#d9a441' : INK, fill = colour === 'black' ? '#8a5a1e' : '#8a4f1d';
      for (let k = 0; k < 24; k++) { const x = ((k % 4) + 0.5 * (Math.floor(k / 4) % 2) + 0.12 + ((i * 7 + k * 13) % 5) * 0.03) / 4, v = (Math.floor(k / 4) + 0.5) * 0.36 + ((k * 7) % 5) * 0.02, a = k * 1.9 + i; disc(x, v, 0.07, fill), (g.strokeStyle = ring), (g.lineWidth = 0.05), g.beginPath(), g.arc(x, v, 0.09, a, a + 2.1), g.stroke(), g.beginPath(), g.arc(x, v, 0.09, a + 2.7, a + 5), g.stroke(); }
    },
  })[art]?.();
}
/** The picture of all five. */
function sheet(look, woman) {
  const c = document.createElement('canvas'), high = woman ? LONG_NAIL : SHORT_NAIL, H = Math.round(WIDE * high), g = (c.width = WIDE * 5, c.height = H, c.getContext('2d'));
  for (let i = 0; i < 5; i++) {
    g.save(), g.beginPath(), g.rect(i * WIDE, 0, WIDE, H), g.clip();
    g.translate(i * WIDE, 0), g.scale(WIDE, WIDE), paint(g, look, woman, i, high), g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  return Object.assign(t, { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
}

/** Puts that on one lacquer. sheets: those that are painted already, for her and for him. */
export function dip(m, look, woman, sheets = {}) {
  const [, , , rough = 0.16, metal = 0] = colourOf(look.colour) ?? [];
  m.map = sheets[woman] ??= sheet(look, woman);
  m.color.set(0xffffff), (m.roughness = rough), (m.metalness = metal);
  return sheets;
}

let on = '', hung = {};
/** Paints the nails of both hands, or gives back those of before. cabin: whose hands those are. */
export function varnish({ hands }, look) {
  const key = JSON.stringify([look, coats.length]); // the hands that let go of the wheel come later than those on it
  if (on !== key) {
    const was = hung;
    (on = key), (hung = {});
    for (const { m, woman, plain, was } of coats) {
      const tint = colourOf(look?.colour)?.[2];
      if (!plain) m.userData.none = !woman && !look;
      if (look && !plain) dip(m, look, woman, hung);
      else Object.assign(m, was.as), m.color.copy(was.color), tint && m.color.set(tint); // the hands of before have no place for a picture
    }
    for (const t of Object.values(was)) t.dispose();
  }
  for (const h of hands) {
    const { skin, woman, free } = h.userData;
    for (const all of [h.children.filter((m) => skin.includes(m.material)), free?.free ?? []]) {
      const there = all.some((m) => m.visible && !coats.some((c) => c.m === m.material)); // the flesh is: this hand is the one that one sees now
      for (const m of all) if (coats.some((c) => c.m === m.material)) m.visible = there && wears(m, woman);
    }
  }
}
