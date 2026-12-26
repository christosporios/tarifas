// All textures are painted at start-up: nothing is downloaded.
import * as THREE from 'three';
import { LOOK } from '#look';
import { LIGHT, SMALL } from '../level.js';
import { housePictures } from './pictures.js';
import { cold, press } from './kiosk.js';
import { groundPictures } from './grounds.js';
import { quarterPictures } from './quarter-pictures.js';
import { LAYERS as SHOPS, paintShops } from './shop-pictures.js';
import { breathe } from '../breathe.js';
import { free, once } from './free.js';
import { spent } from './photo.js';

const N = 512;

function lattice(seed) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/** Tileable fractal noise, values 0..1. */
async function fbm(seed, base, octaves) {
  const out = new Float32Array(N * N);
  let amp = 1, sum = 0;
  for (let o = 0; o < octaves; o++) {
    const p = base << o;
    if (p > N) break;
    const r = lattice(seed + o * 17);
    const g = Float32Array.from({ length: p * p }, r);
    for (let y = 0; y < N; y++, await breathe()) {
      const fy = (y / N) * p, j = Math.floor(fy), v = fy - j, sv = v * v * (3 - 2 * v);
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * p, i = Math.floor(fx), u = fx - i, su = u * u * (3 - 2 * u);
        const i1 = (i + 1) % p, j1 = (j + 1) % p;
        const a = g[j * p + i], b = g[j * p + i1], c = g[j1 * p + i], d = g[j1 * p + i1];
        out[y * N + x] += amp * ((a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv);
      }
    }
    sum += amp;
    amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}
let soft, mid, grit;
/** What all the others are painted with: first of all. */
export async function noises() {
  soft = await fbm(3, 4, 6);
  mid = await fbm(11, 16, 5);
  grit = await fbm(23, 128, 3);
}

function layerCanvas(w = N, h = N) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  return g;
}

/**
 * A painter that draws colour, height and material masks together.
 * mask red = what it is (1 tintable plaster, .5 anything else, .25 curtain behind glass, 0 clear glass), blue = roughness.
 */
class Painter {
  constructor(fill) {
    this.c = layerCanvas();
    this.h = layerCanvas();
    this.m = layerCanvas();
    this.rect(0, 0, N, N, fill);
  }
  each(o, draw) {
    this.c.fillStyle = this.c.strokeStyle = o.color;
    const h = Math.round((o.h ?? 0.5) * 255);
    this.h.fillStyle = this.h.strokeStyle = `rgb(${h},${h},${h})`;
    const m = `rgb(${o.plaster ? 255 : o.glass ? 0 : o.cloth ? 64 : 128},0,${Math.round((o.rough ?? 0.85) * 255)})`;
    this.m.fillStyle = this.m.strokeStyle = m;
    for (const g of [this.c, this.h, this.m]) draw(g);
  }
  rect(x, y, w, h, o) {
    this.each(o, (g) => g.fillRect(x, y, w, h));
  }
  path(o, fn, stroke = 0) {
    this.each(o, (g) => {
      g.beginPath();
      fn(g);
      if (stroke) (g.lineWidth = stroke), g.stroke();
      else g.fill();
    });
  }
  /** Colour-only shading, e.g. reflections or stains. */
  shade(fn) {
    fn(this.c);
  }
  /** Dark to clear, downwards: the shadow a lintel or slab throws. */
  dusk(x, y, w, h, a = 0.5) {
    this.shade((g) => {
      const gr = g.createLinearGradient(0, y, 0, y + h);
      gr.addColorStop(0, `rgba(12,12,16,${a})`);
      gr.addColorStop(1, 'rgba(12,12,16,0)');
      g.fillStyle = gr;
      g.fillRect(x, y, w, h);
    });
  }
  /** Years of rain running off a ledge. */
  stains(x, y, w, seed, len = 110, a = 0.13) {
    const r = lattice(seed);
    this.shade((g) => {
      for (let i = 0; i < w / 7; i++) {
        const u = x + r() * w, l = len * (0.25 + 0.75 * r() * r()), b = 2 + r() * 7;
        const gr = g.createLinearGradient(0, y, 0, y + l);
        gr.addColorStop(0, `rgba(74,64,52,${a * (0.4 + r())})`);
        gr.addColorStop(1, 'rgba(74,64,52,0)');
        g.fillStyle = gr;
        g.fillRect(u, y, b, l);
      }
    });
  }
}

// Heights: the wall face is .6; glass sits well back in its opening, sills and mouldings stand proud.
const PL = { color: '#ffffff', h: 0.6, plaster: 1, rough: 0.92 };
const GLASS = { color: '#161c21', h: 0.3, glass: 1, rough: 0.05 };
const METAL = { color: '#d5d6d2', h: 0.35, rough: 0.42 };
const STONE = { color: '#ece6d9', h: 0.68, plaster: 1, rough: 0.7 };

function glass(p, x, y, w, h, curtain = 0, seed = 1) {
  p.rect(x, y, w, h, GLASS);
  if (!curtain) return;
  const cw = w * curtain, r = lattice(seed * 13 + 5);
  p.rect(x, y, cw, h, { color: '#dcd6c8', h: 0.3, cloth: 1, rough: 0.06 });
  p.shade((g) => {
    for (let i = x; i < x + cw; ) {
      const b = 5 + r() * 11;
      const gr = g.createLinearGradient(i, 0, i + b, 0);
      gr.addColorStop(0, 'rgba(70,62,52,.42)');
      gr.addColorStop(0.5, 'rgba(255,252,244,.2)');
      gr.addColorStop(1, 'rgba(70,62,52,.42)');
      g.fillStyle = gr;
      g.fillRect(i, y, Math.min(b, x + cw - i), h);
      i += b;
    }
    g.fillStyle = 'rgba(10,12,16,.25)';
    g.fillRect(x, y, cw, h);
  });
}
function slats(p, x, y, w, h, color, pitch = 9, lift = 0.44) {
  p.rect(x, y, w, h, { color, h: lift, rough: 0.55 });
  for (let i = y; i < y + h - 2; i += pitch) {
    p.each({ color: 'rgba(0,0,0,.34)', h: lift - 0.07, rough: 0.6 }, (g) => g.fillRect(x, i, w, 2.6));
    p.shade((g) => ((g.fillStyle = 'rgba(255,255,255,.16)'), g.fillRect(x, i + 2.6, w, 2)));
  }
}
/** Aluminium sliding window or balcony door with an outside roller blind. */
function windowUnit(p, x, y, w, h, opt = {}) {
  p.rect(x - 6, y - 6, w + 12, h + 12, { ...PL, color: '#f1efe9' });
  p.rect(x, y, w, h, { ...METAL, color: opt.frame || METAL.color });
  const n = opt.panes || 2, pw = (w - 8) / n, f = 7;
  for (let i = 0; i < n; i++) {
    glass(p, x + 4 + i * pw + f, y + 4 + f, pw - f * 2, h - 8 - f * 2, opt.curtain && (n < 2 || i !== 1) ? opt.curtain : 0, i + x);
    if (i) p.rect(x + 4 + i * pw - 2, y + 4, 4, h - 8, { color: 'rgba(0,0,0,.5)', h: 0.32, rough: 0.5 });
  }
  if (opt.blind) {
    const b = (h - 6) * opt.blind;
    slats(p, x + 3, y + 3, w - 6, b, opt.color || '#c9c3b4', 8);
    p.rect(x + 3, y + 3 + b - 6, w - 6, 6, { color: '#a9a598', h: 0.47, rough: 0.5 });
  }
  p.rect(x, y, w, 15, { color: opt.color || '#d8d5cb', h: 0.5, rough: 0.6 }); // blind box
  p.dusk(x, y + 12, w, 60, 0.55);
  if (opt.sill === false) return;
  p.rect(x - 12, y + h + 2, w + 24, 12, { color: '#e2ddd2', h: 0.72, rough: 0.6 });
  p.dusk(x - 12, y + h + 14, w + 24, 16, 0.35);
  p.stains(x - 10, y + h + 14, w + 20, x + y, 120, 0.16);
}
/** Two louvred leaves with rails; `open` folds them back against the wall. */
function shutters(p, x, y, w, h, color, open = false) {
  const leaf = (lx, lw) => {
    p.rect(lx, y, lw, h, { color, h: open ? 0.68 : 0.52, rough: 0.6 });
    for (const [py, ph] of [[y + 10, h * 0.46], [y + h * 0.5 + 8, h * 0.5 - 20]]) slats(p, lx + 9, py, lw - 18, ph, color, 8, open ? 0.66 : 0.5);
    p.shade((g) => ((g.fillStyle = 'rgba(0,0,0,.4)'), g.fillRect(lx + lw - 2, y, 2, h)));
  };
  if (open) leaf(x - w * 0.5 - 4, w * 0.5), leaf(x + w + 4, w * 0.5);
  else leaf(x, w / 2), leaf(x + w / 2, w / 2);
}
/** The bells of a block of flats, and the number of the house. */
function bells(p, x, y) {
  p.rect(x, y, 34, 98, { color: '#c9c6bb', h: 0.66, rough: 0.25 });
  for (let i = 0; i < 14; i++) p.rect(x + 4 + (i % 2) * 14, y + 6 + (i >> 1) * 13, 12, 8, { color: i % 5 ? '#f3efe2' : '#8f8b80', h: 0.68, rough: 0.4 });
  p.rect(x - 2, y - 52, 38, 28, { color: '#1c4a8e', h: 0.68, rough: 0.3 });
  p.shade((g) => ((g.fillStyle = '#f4f4f0'), (g.font = '700 21px Arial, sans-serif'), (g.textAlign = 'center'), g.fillText('27', x + 17, y - 31)));
}
/** Joints of cut stone. */
function ashlar(p, x, y, w, h, ch, cw, dark = '#b9b09f') {
  for (let j = 0, yy = y; yy < y + h; j++, yy += ch) {
    p.rect(x, yy, w, 4, { ...PL, color: dark, h: 0.5 });
    for (let xx = x + (j % 2 ? cw / 2 : 0); xx < x + w; xx += cw) p.rect(xx, yy, 3.5, Math.min(ch, y + h - yy), { ...PL, color: dark, h: 0.53 });
  }
}
function pavingGloss(p, x, y, w, h, base, vein, seed) {
  p.rect(x, y, w, h, { color: base, h: 0.62, rough: 0.28 });
  const r = lattice(seed);
  p.shade((g) => {
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = vein.replace('A', (0.08 + r() * 0.22).toFixed(2));
      g.lineWidth = 0.6 + r() * 2.4;
      let u = x + r() * w, v = y + r() * h;
      g.beginPath();
      g.moveTo(u, v);
      for (let k = 0; k < 4; k++) g.quadraticCurveTo(u + r() * 30, v + 20 * r(), (u += 10 + r() * 60), (v += -20 + r() * 60));
      g.stroke();
    }
    g.strokeStyle = 'rgba(30,26,22,.5)';
    g.lineWidth = 1.5;
    for (let yy = y; yy < y + h; yy += 98) g.strokeRect(x - 1, yy, w / 2, 98), g.strokeRect(x + w / 2, yy, w / 2 + 1, 98);
  });
}

const FACADE = [
  // 0 blank plaster
  () => new Painter(PL),
  // 1 window, blind down
  () => {
    const p = new Painter(PL);
    windowUnit(p, 146, 150, 220, 216, { blind: 1, color: '#bdb6a5' });
    return p;
  },
  // 2 window, blind half open
  () => {
    const p = new Painter(PL);
    windowUnit(p, 136, 146, 240, 222, { blind: 0.42, curtain: 0.5, color: '#d8d3c6' });
    return p;
  },
  // 3 balcony doors with curtains
  () => {
    const p = new Painter(PL);
    windowUnit(p, 74, 92, 364, 412, { panes: 3, curtain: 0.6, sill: false, frame: '#b9bab6' });
    return p;
  },
  // 4 balcony doors, blind mostly down
  () => {
    const p = new Painter(PL);
    windowUnit(p, 84, 92, 344, 412, { panes: 2, blind: 0.72, sill: false, color: '#cbc5b5', frame: '#6a5a48' });
    return p;
  },
  // 5 small bathroom window and a drain pipe
  () => {
    const p = new Painter(PL);
    windowUnit(p, 196, 156, 112, 120, { panes: 1, blind: 0.3 });
    p.rect(392, 0, 17, N, { color: '#c4beb1', h: 0.8, rough: 0.6 });
    for (const y of [90, 350]) p.rect(386, y, 29, 9, { color: '#8d877b', h: 0.84, rough: 0.6 });
    return p;
  },
  // 6 office strip glazing
  () => {
    const p = new Painter({ color: '#7f8587', h: 0.42, rough: 0.4 });
    p.rect(0, 0, N, 116, { ...PL, h: 0.66, color: '#f3f1ec' });
    p.rect(0, 112, N, 8, { color: '#8b8982', h: 0.7, rough: 0.6 });
    p.stains(0, 12, N, 77, 90, 0.14);
    for (let i = 0; i < 3; i++) glass(p, 5 + i * 170.6, 128, 161, 366, i === 1 ? 0.35 : 0, i + 3);
    p.dusk(0, 120, N, 90, 0.6);
    for (let i = 0; i < 3; i++) p.rect(5 + i * 170.6, 356, 161, 5, { color: '#7f8587', h: 0.4, rough: 0.4 });
    return p;
  },
  // 7 shop window in dark metal
  () => {
    const p = new Painter({ color: '#2f3234', h: 0.52, rough: 0.35 });
    p.rect(0, 0, N, 122, { color: '#e6e2da', h: 0.66, plaster: 1, rough: 0.7 });
    glass(p, 14, 134, 300, 346);
    glass(p, 330, 134, 166, 370);
    p.rect(0, 484, 320, 28, { color: '#77736c', h: 0.64, rough: 0.5 });
    p.rect(340, 290, 7, 74, { color: '#d0d0cc', h: 0.7, rough: 0.2 });
    p.dusk(0, 128, N, 80, 0.6);
    return p;
  },
  // 8 roller shutter with graffiti
  () => {
    const p = new Painter({ color: '#e6e2da', h: 0.62, plaster: 1, rough: 0.8 });
    slats(p, 24, 128, 464, 384, '#8f9698', 15);
    p.shade((g) => {
      const r = lattice(9);
      g.lineCap = g.lineJoin = 'round';
      // a filled throw-up first, tags over it
      for (const [fill, edge, w] of [['rgba(196,205,210,.92)', 'rgba(24,26,38,.95)', 9]]) {
        g.beginPath();
        let x = 70, y = 400;
        g.moveTo(x, y);
        for (let i = 0; i < 5; i++) g.bezierCurveTo(x - 20, y - 150 - r() * 40, x + 70, y - 170, x + 66, y - 40), g.quadraticCurveTo(x + 50, y + 26, (x += 72), (y = 392 + r() * 20));
        g.closePath();
        g.fillStyle = fill;
        g.fill();
        g.strokeStyle = edge;
        g.lineWidth = w;
        g.stroke();
      }
      for (let k = 0; k < 7; k++) {
        g.strokeStyle = ['rgba(28,30,60,.85)', 'rgba(150,30,40,.8)', 'rgba(15,15,18,.88)', 'rgba(30,96,130,.75)', 'rgba(236,236,236,.75)', 'rgba(15,15,18,.85)', 'rgba(60,120,60,.7)'][k];
        g.lineWidth = 3 + r() * 5;
        let x = 40 + r() * 330, y = 190 + r() * 270;
        g.beginPath();
        g.moveTo(x, y);
        for (let i = 0; i < 6; i++) g.quadraticCurveTo(x + r() * 40, y - 46 + r() * 90, (x += 8 + r() * 24), y - 24 + r() * 50);
        g.stroke();
      }
    });
    p.dusk(24, 128, 464, 60, 0.55);
    return p;
  },
  // 9 entrance of the fifties: two iron leaves with a pattern before the glass, in grey marble
  () => {
    const p = new Painter({ color: '#cdc6ba', h: 0.62, rough: 0.35 }), iron = { color: '#4a4239', h: 0.4, rough: 0.35 };
    pavingGloss(p, 0, 0, N, N, '#d2cbbe', 'rgba(108,92,76,A)', 19);
    p.rect(92, 96, 328, 416, { color: '#f1ede4', h: 0.7, rough: 0.3 });
    p.rect(112, 112, 288, 400, { color: '#5c5244', h: 0.36, rough: 0.35 });
    glass(p, 120, 184, 132, 316);
    glass(p, 260, 184, 132, 316);
    glass(p, 120, 120, 272, 52);
    for (const x of [120, 260]) {
      for (const u of [30, 62, 94]) p.rect(x + u, 184, 6, 316, iron);
      for (const y of [236, 330, 424]) p.path(iron, (g) => g.arc(x + 66, y, 30, 0, 7), 6);
      p.rect(x, 440, 132, 60, { color: '#5c5244', h: 0.38, rough: 0.35 });
    }
    for (let i = 0; i < 9; i++) p.rect(134 + i * 30, 120, 5, 52, iron);
    for (const x of [240, 264]) p.rect(x, 292, 8, 92, { color: '#e2c877', h: 0.62, rough: 0.18 });
    bells(p, 436, 232);
    p.dusk(112, 112, 288, 100, 0.5);
    return p;
  },
  // 10 neoclassical window with closed louvres under a pediment
  () => {
    const p = new Painter(PL);
    p.rect(126, 84, 260, 384, STONE);
    p.path({ ...STONE, color: '#f7f2e6', h: 0.8 }, (g) => (g.moveTo(100, 84), g.lineTo(256, 24), g.lineTo(412, 84), g.closePath()));
    p.path({ ...STONE, color: '#d9d0bd', h: 0.62 }, (g) => (g.moveTo(150, 76), g.lineTo(256, 38), g.lineTo(362, 76), g.closePath()));
    p.rect(106, 80, 300, 14, { ...STONE, color: '#fbf6ea', h: 0.86 });
    p.dusk(126, 94, 260, 30, 0.45);
    shutters(p, 154, 112, 204, 344, '#4f6b5c');
    p.dusk(154, 112, 204, 60, 0.45);
    p.rect(104, 460, 304, 18, { ...STONE, color: '#fbf6ea', h: 0.84 });
    p.dusk(104, 478, 304, 20, 0.4);
    p.stains(110, 478, 290, 31, 34, 0.2);
    p.rect(0, 0, N, 14, { ...STONE, h: 0.78 });
    p.dusk(0, 14, N, 14, 0.3);
    return p;
  },
  // 11 neoclassical ground floor: rusticated base and a panelled door
  () => {
    const p = new Painter(PL);
    ashlar(p, 0, 0, N, N, 74, 200);
    p.rect(132, 78, 248, 434, STONE);
    p.rect(112, 66, 288, 20, { ...STONE, color: '#fbf6ea', h: 0.82 });
    p.dusk(132, 86, 248, 34, 0.45);
    p.rect(162, 112, 188, 400, { color: '#5d3f29', h: 0.42, rough: 0.45 });
    for (const x of [172, 262]) for (const [y, h] of [[196, 96], [306, 70], [390, 104]]) {
      p.rect(x, y, 78, h, { color: '#4a301e', h: 0.36, rough: 0.45 });
      p.rect(x + 10, y + 10, 58, h - 20, { color: '#6a4930', h: 0.42, rough: 0.45 });
    }
    glass(p, 170, 118, 172, 62);
    for (let i = 0; i < 7; i++) p.rect(180 + i * 24, 118, 4, 62, { color: '#23201c', h: 0.36, rough: 0.5 });
    p.dusk(162, 112, 188, 70, 0.6);
    return p;
  },
  // 12 industrial glazing
  () => {
    const p = new Painter(PL);
    p.rect(40, 90, 432, 230, { color: '#5e6464', h: 0.42, rough: 0.5 });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) glass(p, 47 + i * 71, 97 + j * 74, 64, 67);
    p.rect(30, 322, 452, 12, { color: '#d5cfc2', h: 0.7, rough: 0.7 });
    p.stains(34, 334, 444, 12, 150, 0.2);
    return p;
  },
  // 13 church arched window
  () => {
    const p = new Painter(PL);
    const arch = (x, w, top, bot) => (g) => {
      g.moveTo(x, bot);
      g.lineTo(x, top + w / 2);
      g.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0);
      g.lineTo(x + w, bot);
      g.closePath();
    };
    p.path({ color: '#c08a68', h: 0.68, rough: 0.8 }, arch(170, 172, 90, 440));
    p.path({ ...GLASS, color: '#2b3440' }, arch(196, 120, 118, 424));
    p.rect(252, 118, 7, 306, { color: '#e8e2d4', h: 0.4, rough: 0.6 });
    return p;
  },
  // 14 clean roller shutter
  () => {
    const p = new Painter({ color: '#e6e2da', h: 0.62, plaster: 1, rough: 0.8 });
    slats(p, 24, 128, 464, 384, '#a7aaa8', 15);
    p.dusk(24, 128, 464, 60, 0.55);
    return p;
  },
  // 15 cafe or old shop: timber front with small panes above
  () => {
    const p = new Painter({ color: '#e6e2da', h: 0.62, plaster: 1, rough: 0.8 });
    p.rect(18, 110, 476, 402, { color: '#5a4230', h: 0.6, rough: 0.5 });
    for (let i = 0; i < 6; i++) glass(p, 34 + i * 75, 126, 66, 62);
    glass(p, 34, 206, 142, 220);
    glass(p, 192, 206, 128, 298);
    glass(p, 336, 206, 142, 220);
    for (const x of [34, 336]) p.rect(x, 442, 142, 58, { color: '#6d5039', h: 0.55, rough: 0.5 });
    p.rect(304, 320, 7, 70, { color: '#d8c890', h: 0.66, rough: 0.2 });
    p.dusk(18, 112, 476, 70, 0.5);
    return p;
  },
  // 16 cut stone and a tall window with surround and keystone
  () => {
    const p = new Painter(PL);
    ashlar(p, 0, 0, N, N, 73.2, 170);
    p.rect(140, 66, 232, 412, { ...STONE, h: 0.67 });
    p.rect(120, 54, 272, 18, { ...STONE, color: '#fbf6ea', h: 0.84 });
    p.path({ ...STONE, color: '#fbf6ea', h: 0.82 }, (g) => (g.moveTo(236, 72), g.lineTo(276, 72), g.lineTo(270, 104), g.lineTo(242, 104), g.closePath()));
    p.dusk(140, 72, 232, 26, 0.4);
    p.rect(166, 100, 180, 366, { color: '#e9e6dd', h: 0.36, rough: 0.5 });
    glass(p, 176, 176, 76, 280, 0.45, 8);
    glass(p, 260, 176, 76, 280, 0.0);
    glass(p, 176, 110, 160, 54);
    p.dusk(166, 100, 180, 90, 0.6);
    p.rect(126, 466, 260, 16, { ...STONE, color: '#fbf6ea', h: 0.8 });
    p.dusk(126, 482, 260, 18, 0.4);
    p.stains(130, 482, 250, 91, 30, 0.2);
    return p;
  },
  // 17 grand ground floor: an arched opening in heavy stone
  () => {
    const p = new Painter({ ...PL, color: '#f0ebdf' });
    ashlar(p, 0, 0, N, N, 62, 210, '#9d9484');
    const arch = (x, w, top) => (g) => {
      g.moveTo(x, N);
      g.lineTo(x, top + w / 2);
      g.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0);
      g.lineTo(x + w, N);
      g.closePath();
    };
    p.path({ ...STONE, h: 0.72 }, arch(70, 372, 54));
    p.path({ color: '#3a2e22', h: 0.4, rough: 0.4 }, arch(100, 312, 84));
    p.path({ ...GLASS }, arch(112, 288, 96));
    p.rect(100, 236, 312, 12, { color: '#3a2e22', h: 0.4, rough: 0.4 });
    for (const x of [178, 250, 322]) p.rect(x, 96, 10, 416, { color: '#3a2e22', h: 0.4, rough: 0.4 });
    p.rect(226, 40, 60, 60, { ...STONE, color: '#fbf6ea', h: 0.84 });
    p.dusk(100, 84, 312, 150, 0.55);
    return p;
  },
  // 18 office: deep concrete frame, window set far back
  () => {
    const p = new Painter({ ...PL, color: '#efece4', h: 0.74 });
    p.rect(40, 84, 432, 376, { ...PL, color: '#cfcac0', h: 0.34 });
    p.rect(54, 96, 404, 352, { ...METAL, color: '#4a4640', h: 0.26 });
    p.each({ ...GLASS, h: 0.2 }, (g) => (g.fillRect(64, 106, 184, 332), g.fillRect(262, 106, 186, 332)));
    p.dusk(40, 84, 432, 150, 0.7);
    p.stains(40, 462, 432, 15, 50, 0.2);
    p.stains(40, 2, 432, 25, 80, 0.12);
    return p;
  },
  // 19 neoclassical window, louvres folded open
  () => {
    const p = new Painter(PL);
    p.rect(166, 84, 180, 384, STONE);
    p.rect(140, 70, 232, 18, { ...STONE, color: '#fbf6ea', h: 0.84 });
    p.dusk(150, 88, 212, 26, 0.45);
    p.rect(182, 106, 148, 350, { color: '#e4dfd2', h: 0.36, rough: 0.5 });
    glass(p, 190, 170, 62, 278, 0.5, 4);
    glass(p, 260, 170, 62, 278, 0.35, 6);
    glass(p, 190, 114, 132, 46);
    p.dusk(182, 106, 148, 90, 0.55);
    shutters(p, 182, 106, 148, 350, '#7a4b33', true);
    p.rect(150, 458, 212, 16, { ...STONE, color: '#fbf6ea', h: 0.82 });
    p.stains(150, 474, 212, 3, 36, 0.2);
    p.rect(0, 0, N, 14, { ...STONE, h: 0.78 });
    return p;
  },
  // 20 fifties apartment window with wooden louvres
  () => {
    const p = new Painter(PL);
    p.rect(132, 134, 248, 246, { ...PL, color: '#efece4', h: 0.64 });
    shutters(p, 146, 146, 220, 222, '#7b6a4e');
    p.dusk(146, 146, 220, 50, 0.5);
    p.rect(122, 372, 268, 13, { color: '#dcd6ca', h: 0.76, rough: 0.6 });
    p.dusk(122, 385, 268, 16, 0.4);
    p.stains(126, 385, 260, 44, 120, 0.17);
    return p;
  },
  // 21 bank or office at street level: polished stone and sheet glass
  () => {
    const p = new Painter({ color: '#6d655c', h: 0.62, rough: 0.2 });
    pavingGloss(p, 0, 0, N, N, '#756a60', 'rgba(210,196,180,A)', 47);
    p.rect(30, 96, 452, 416, { color: '#25282a', h: 0.42, rough: 0.35 });
    glass(p, 38, 104, 214, 400);
    glass(p, 262, 104, 212, 400);
    p.dusk(30, 96, 452, 130, 0.65);
    return p;
  },
  // 22 entrance since the seventies: one sheet of glass and a door in it, white marble round them, letter boxes behind
  () => {
    const p = new Painter({ color: '#e9e5dc', h: 0.62, rough: 0.3 }), frame = { color: '#b9a878', h: 0.42, rough: 0.28 };
    pavingGloss(p, 0, 0, N, N, '#ebe7de', 'rgba(96,104,112,A)', 63);
    p.rect(64, 100, 350, 412, frame);
    glass(p, 74, 110, 132, 392);
    glass(p, 218, 176, 184, 326);
    glass(p, 218, 110, 184, 54);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) p.rect(84 + i * 29, 236 + j * 26, 26, 22, { color: j + i === 3 ? '#8f8676' : '#a89f8d', h: 0.32, rough: 0.4 });
    p.rect(218, 330, 184, 7, frame);
    p.rect(228, 268, 9, 130, { color: '#e9e4d2', h: 0.62, rough: 0.16 });
    p.rect(210, 110, 9, 392, frame);
    bells(p, 440, 236);
    p.dusk(64, 100, 350, 80, 0.45);
    return p;
  },
  // 23 a window that was bricked up, with a board over what is left open
  () => {
    const p = new Painter(PL), r = lattice(57);
    p.rect(126, 78, 260, 396, STONE);
    p.rect(106, 66, 300, 16, { ...STONE, color: '#e9e2d2', h: 0.82 });
    p.rect(154, 108, 204, 348, { color: '#8d8579', h: 0.44, rough: 0.95 });
    for (let j = 0; j < 12; j++) for (let i = -1; i < 4; i++) {
      const x = Math.max(156, 156 + i * 68 + (j % 2) * 34), w = Math.min(356, 156 + i * 68 + (j % 2) * 34 + 63) - x, c = 0.75 + 0.3 * r();
      if (w > 6) p.rect(x, 112 + j * 29, w, 25, { color: `rgb(${Math.round(176 * c)},${Math.round(104 * c)},${Math.round(72 * c)})`, h: 0.47 + 0.05 * r(), rough: 0.95 });
    }
    for (const [y, t] of [[96, -9], [150, 7]]) p.each({ color: '#9b8766', h: 0.58, rough: 0.85 }, (g) => (g.save(), g.translate(256, y + 20), g.rotate((t * Math.PI) / 180), g.fillRect(-124, -17, 248, 34), g.restore()));
    p.rect(104, 460, 304, 16, { ...STONE, color: '#e3dccb', h: 0.8 });
    p.dusk(126, 82, 260, 60, 0.45);
    p.stains(110, 476, 290, 73, 36, 0.3);
    return p;
  },
];

/** Called for some six million dots before the start, so nothing in here is made anew for each of them. */
function normalInto(hd, i, x, y, strength, out, o) {
  const E = N - 1, row = y * N; // N is a power of two: & E goes round at the edges
  const dx = (hd[(row + ((x + 1) & E)) * 4] - hd[(row + ((x - 1) & E)) * 4]) * strength;
  const dy = (hd[(((y + 1) & E) * N + x) * 4] - hd[(((y - 1) & E) * N + x) * 4]) * strength;
  const l = 127 / Math.sqrt(dx * dx + dy * dy + 255 * 255);
  out[o] = 128 - dx * l;
  out[o + 1] = 128 + dy * l;
}

/** The same layers at half the size, in place of the others. */
function halved(data, layers) {
  const M = N / 2, out = new Uint8Array(layers * M * M * 4);
  for (let l = 0, o = 0; l < layers; l++)
    for (let y = 0; y < M; y++)
      for (let x = 0; x < M; x++) {
        const i = ((l * N + y * 2) * N + x * 2) * 4;
        for (let k = i; k < i + 4; k++) out[o++] = (data[k] + data[k + 4] + data[k + N * 4] + data[k + N * 4 + 4]) / 4;
      }
  free(data);
  return out;
}

function arrayTex(data, layers, srgb, half = false) {
  const size = half ? N / 2 : N;
  const t = new THREE.DataArrayTexture(half ? halved(data, layers) : data, size, size, layers);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return once(t);
}

/** Lets the page breathe between two pictures, so that the menu answers and the photographs unpack. */
/** Gives what is clear the colour of what is not, or everything would have a black edge from further away. */
function edged(dots) {
  let n = 0, r = 0, g = 0, b = 0;
  for (let i = 0; i < dots.length; i += 7) if (dots[i] >>> 24 > 200) n++, (r += dots[i] & 255), (g += (dots[i] >> 8) & 255), (b += (dots[i] >> 16) & 255);
  const mean = n ? Math.round(r / n) | (Math.round(g / n) << 8) | (Math.round(b / n) << 16) : 0;
  for (let i = 0; i < dots.length; i++) if (!(dots[i] >>> 24)) dots[i] = mean;
}

/** Where the pictures begin that only this city has, for its own kind of houses (LOOK.folk), and after them the shops in the colours: they have no other picture. */
export const FOLK = FACADE.length;
export let SHOP = FOLK;
export async function facadeTextures() {
  if (LOOK.folk && SHOP === FOLK) SHOP = FACADE.push(...LOOK.folk.pictures({ Painter, glass, PL, N }));
  const L = FACADE.length, S = N * N * 4;
  const col = new Uint8Array((L + SHOPS) * S), mat = new Uint8Array(L * S);
  for (const [l, make] of FACADE.entries()) {
    await breathe();
    const p = make();
    await breathe();
    const c = p.c.getImageData(0, 0, N, N).data;
    const h = p.h.getImageData(0, 0, N, N).data;
    const m = p.m.getImageData(0, 0, N, N).data;
    for (let y = 0; y < N; y++, await breathe())
      for (let x = 0; x < N; x++) {
        // canvas rows run downwards, texture rows upwards
        const i = (y * N + x) * 4, o = l * S + ((N - 1 - y) * N + x) * 4, k = y * N + x;
        const pl = m[i] > 200 ? 1 : 0;
        const g = 1 - pl * (0.12 * mid[k] + 0.1 * grit[k]);
        col[o] = c[i] * g;
        col[o + 1] = c[i + 1] * g;
        col[o + 2] = c[i + 2] * g;
        col[o + 3] = m[i];
        normalInto(h, i, x, y, 1.6, mat, o);
        if (pl) mat[o] += (grit[k] - 0.5) * 16;
        mat[o + 2] = m[i + 2];
        mat[o + 3] = h[i];
      }
    free(p.c, p.h, p.m, c, h, m);
  }
  for (let l = 0; l < SHOPS; l++) {
    await breathe();
    const g = layerCanvas();
    paintShops(g, l, N, lattice);
    await breathe();
    const c = new Uint32Array(g.getImageData(0, 0, N, N).data.buffer), out = new Uint32Array(col.buffer, (L + l) * S, N * N);
    for (let y = 0; y < N; y++) out.set(c.subarray((N - 1 - y) * N, (N - y) * N), y * N);
    free(g, c);
    if (l >= SHOPS / 2) edged(out);
  }
  return { map: arrayTex(col, L + SHOPS, true, SMALL), mat: arrayTex(mat, L, false, SMALL) };
}

export const SURF = { asphalt: 0, walk: 1, ped: 2, grass: 3, forest: 4, pitch: 5, water: 6, rock: 7, ground: 8, kerb: 9 };
export const SURF_SCALE = [5, 4, 4, 6, 6, 5, 9, 9, 7, 2]; // metres per repeat

/** Ground surfaces: each entry returns [r, g, b, roughness, height]. */
function surfacePainters() {
  const slab = lattice(77);
  const slabs = Float32Array.from({ length: 64 }, slab);
  const bricks = Float32Array.from({ length: 256 }, slab);
  const crack = layerCanvas();
  crack.fillStyle = '#000';
  crack.fillRect(0, 0, N, N);
  crack.strokeStyle = '#fff';
  const r = lattice(31);
  for (let k = 0; k < 5; k++) {
    let x = 60 + r() * 390, y = 60 + r() * 390, a = r() * 6.28;
    crack.lineWidth = 1 + r() * 1.4;
    crack.beginPath();
    crack.moveTo(x, y);
    for (let i = 0; i < 22; i++) {
      a += (r() - 0.5) * 1.1;
      x += Math.cos(a) * 9;
      y += Math.sin(a) * 9;
      crack.lineTo(x, y);
    }
    crack.stroke();
  }
  const cd = crack.getImageData(0, 0, N, N).data;
  return [
    (x, y, k) => {
      const g = 104 + (grit[k] - 0.5) * 50 + (soft[k] - 0.5) * 20 - (cd[k * 4] / 255) * 34;
      return [g * 1.01, g, g * 0.985, 0.86 - (mid[k] - 0.5) * 0.18, 120 + (grit[k] - 0.5) * 130 - (cd[k * 4] / 255) * 60];
    },
    (x, y, k) => {
      const s = N / 8, i = Math.floor(x / s), j = Math.floor(y / s), u = x % s, v = y % s;
      const joint = u < 2 || v < 2;
      const g = 158 + (slabs[j * 8 + i] - 0.5) * 26 + (grit[k] - 0.5) * 20 - (soft[k] > 0.6 ? (soft[k] - 0.6) * 110 : 0) - (joint ? 48 : 0);
      return [g * 1.01, g * 0.985, g * 0.94, 0.88, joint ? 60 : 150 + (grit[k] - 0.5) * 24];
    },
    (x, y, k) => {
      const j = Math.floor(y / 32), xo = (x + (j % 2) * 32) % N, i = Math.floor(xo / 64), u = xo % 64, v = y % 32;
      const joint = u < 2 || v < 2;
      const g = 164 + (bricks[(j * 8 + i) % 256] - 0.5) * 44 + (grit[k] - 0.5) * 20 - (joint ? 50 : 0);
      return [g * 1.02, g * 0.96, g * 0.86, 0.8, joint ? 60 : 150];
    },
    (x, y, k) => {
      const t = mid[k] * 0.6 + soft[k] * 0.4, f = grit[k];
      return [70 + t * 88 + (f - 0.5) * 60, 82 + t * 62 + (f - 0.5) * 56, 40 + t * 40 + (f - 0.5) * 34, 0.98, 90 + f * 130];
    },
    (x, y, k) => {
      const t = mid[k], f = grit[k];
      return [96 + t * 46 + (f - 0.5) * 52, 80 + t * 36 + (f - 0.5) * 44, 56 + t * 26 + (f - 0.5) * 34, 0.98, 90 + f * 130];
    },
    (x, y, k) => [52 + grit[k] * 26, 96 + grit[k] * 34, 58 + grit[k] * 22, 0.92, 120 + grit[k] * 20],
    (x, y, k) => [44 + soft[k] * 22, 74 + soft[k] * 26, 74 + soft[k] * 24, 0.08, soft[k] * 255],
    (x, y, k) => {
      const g = 142 + (soft[k] - 0.5) * 100 + (mid[k] - 0.5) * 60 + (grit[k] - 0.5) * 22;
      return [g * 1.02, g * 0.98, g * 0.9, 0.95, soft[k] * 150 + mid[k] * 90];
    },
    (x, y, k) => {
      // cast concrete plates
      const s = N / 8, i = Math.floor(x / s), j = Math.floor(y / s), u = x % s, v = y % s, joint = u < 2 || v < 2;
      const g = 140 + (slabs[(j * 8 + i + 13) % 64] - 0.5) * 22 + (soft[k] - 0.5) * 34 + (grit[k] - 0.5) * 34 - (joint ? 46 : 0);
      return [g * 1.02, g * 0.985, g * 0.925, 0.93, joint ? 60 : 130 + grit[k] * 40];
    },
    (x, y, k) => {
      const g = 184 + (mid[k] - 0.5) * 38 + (grit[k] - 0.5) * 20 - (x < 3 ? 60 : 0);
      return [g, g * 0.985, g * 0.95, 0.8, x < 3 ? 60 : 150];
    },
  ];
}

/** `photographed(l)`: layers that a photograph replaces anyway, not worth painting. */
export async function surfaceTextures(photographed = () => false) {
  const painters = surfacePainters();
  const L = painters.length, S = N * N * 4;
  const col = new Uint8ClampedArray(L * S), mat = new Uint8ClampedArray(L * S);
  const hd = new Uint8ClampedArray(S);
  for (const [l, paint] of painters.entries()) {
    if (photographed(l)) continue;
    for (let y = 0, k = 0; y < N; y++, await breathe())
      for (let x = 0; x < N; x++, k++) {
        const o = l * S + k * 4;
        const v = paint(x, y, k);
        col[o] = v[0];
        col[o + 1] = v[1];
        col[o + 2] = v[2];
        col[o + 3] = 255;
        mat[o + 2] = v[3] * 255;
        mat[o + 3] = 255;
        hd[k * 4] = v[4];
      }
    for (let y = 0; y < N; y++, await breathe()) for (let x = 0; x < N; x++) normalInto(hd, 0, x, y, 0.75, mat, l * S + (y * N + x) * 4);
  }
  return { map: arrayTex(new Uint8Array(col.buffer), L, true), mat: arrayTex(new Uint8Array(mat.buffer), L, false) };
}

/** Large-scale dirt and wear, sampled at several scales to hide tiling. */
export function noiseTexture() {
  const d = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    d[i * 4] = soft[i] * 255;
    d[i * 4 + 1] = mid[i] * 255;
    d[i * 4 + 2] = grit[i] * 255;
    d[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

// Layers used by balconies, awnings and street furniture. Alpha is cut-out.
export const PROP = { plain: 0, bars: 1, ornate: 2, stripes: 3, canvas: 4, solar: 5, ac: 6, plant: 7, glass: 8, press: 9, fridge: 10, cabinet: 11, poster: 12, slats: 13, globe: 14 };
export async function propTextures() {
  const make = [
    (g) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, N, N);
    },
    (g) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, N, 30);
      g.fillRect(0, N - 60, N, 24);
      for (let i = 0; i < 16; i++) g.fillRect(i * 32 + 8, 0, 13, N - 40);
    },
    (g) => {
      g.fillStyle = g.strokeStyle = '#fff';
      g.fillRect(0, 0, N, 30);
      g.fillRect(0, N - 40, N, 26);
      g.lineWidth = 13;
      for (let i = 0; i < 4; i++) {
        const x = i * 128;
        g.fillRect(x + 4, 0, 14, N - 20);
        g.beginPath();
        g.ellipse(x + 74, 170, 38, 92, 0, 0, 7);
        g.stroke();
        g.beginPath();
        g.ellipse(x + 74, 360, 38, 92, 0, 0, 7);
        g.stroke();
      }
    },
    // 3 striped awning cloth: where it is not quite solid the material leaves it undyed
    (g) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, N, N);
      for (let i = 0; i < 8; i++) {
        for (const [x, w] of [[i * 64 + 34, 26], [i * 64 + 4, 3], [i * 64 + 24, 3]]) g.clearRect(x, 0, w, N), (g.fillStyle = 'rgba(255,255,255,.7)'), g.fillRect(x, 0, w, N);
        g.fillStyle = 'rgba(0,0,0,.05)';
        g.fillRect(i * 64 + 12, 0, 6, N);
      }
    },
    (g) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, N, N);
      g.fillStyle = 'rgba(0,0,0,.07)';
      for (let i = 0; i < 6; i++) g.fillRect(i * 90 + 20, 0, 26, N);
    },
    (g) => {
      g.fillStyle = '#c9ccd0';
      g.fillRect(0, 0, N, N);
      g.fillStyle = '#141c33';
      g.fillRect(14, 14, N - 28, N - 28);
      g.fillStyle = 'rgba(120,140,190,.35)';
      for (let i = 1; i < 8; i++) g.fillRect(14 + i * 60, 14, 4, N - 28);
    },
    (g) => {
      g.fillStyle = '#e9e8e2';
      g.fillRect(0, 0, N, N);
      g.fillStyle = '#4b4e50';
      g.beginPath();
      g.arc(200, 256, 172, 0, 7);
      g.fill();
      g.strokeStyle = '#d9d8d2';
      g.lineWidth = 7;
      for (let r = 30; r < 172; r += 24) {
        g.beginPath();
        g.arc(200, 256, r, 0, 7);
        g.stroke();
      }
      g.fillStyle = '#c4c3bd';
      for (let i = 0; i < 9; i++) g.fillRect(410, 60 + i * 44, 80, 16);
    },
    (g) => {
      const r = lattice(41);
      for (let i = 0; i < 420; i++) {
        const a = r() * 6.28, d = Math.sqrt(r()) * 215;
        g.fillStyle = `hsl(${88 + r() * 36},${34 + r() * 26}%,${18 + r() * 24}%)`;
        g.save();
        g.translate(256 + Math.cos(a) * d, 270 + Math.sin(a) * d * 0.9);
        g.rotate(r() * 6.28);
        g.beginPath();
        g.ellipse(0, 0, 25, 10, 0, 0, 7);
        g.fill();
        g.restore();
        if (r() < 0.05) {
          g.fillStyle = '#c9365a';
          g.beginPath();
          g.arc(256 + Math.cos(a) * d, 270 + Math.sin(a) * d * 0.9, 10, 0, 7);
          g.fill();
        }
      }
    },
    (g) => {
      g.fillStyle = '#7e9298';
      g.fillRect(0, 0, N, N);
      g.fillStyle = '#d8dcdc';
      g.fillRect(0, 0, N, 26);
      g.fillRect(0, 0, 14, N);
    },
    // 9 and 10 what a periptero sells
    (g) => press(g, lattice(71)),
    (g) => cold(g, lattice(83)),
    // 11 telecom cabinet, tagged and postered
    (g) => {
      const r = lattice(97);
      g.fillStyle = '#b9bab2';
      g.fillRect(0, 0, N, N);
      g.fillStyle = 'rgba(40,40,36,.6)';
      g.fillRect(N / 2 - 2, 14, 4, N - 28);
      for (let i = 0; i < 7; i++) g.fillRect(40, 40 + i * 13, 170, 5), g.fillRect(300, 40 + i * 13, 170, 5);
      for (const [x, y, w, h, c] of [[50, 190, 130, 180, '#e8e2d0'], [150, 240, 120, 170, '#d94f3a'], [320, 180, 120, 170, '#e7d56a']]) {
        g.save();
        g.translate(x, y);
        g.rotate((r() - 0.5) * 0.12);
        g.fillStyle = c;
        g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(20,20,24,.78)';
        g.fillRect(10, 14, w - 20, 26);
        for (let k = 0; k < 6; k++) g.fillRect(10, 56 + k * 17, (w - 20) * (0.5 + r() * 0.5), 6);
        g.restore();
      }
      g.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        g.strokeStyle = ['#16181c', '#7a1f2a', '#1c3d6b', '#16181c'][k];
        g.lineWidth = 6 + r() * 6;
        let x = 40 + r() * 220, y = 300 + r() * 140;
        g.beginPath();
        g.moveTo(x, y);
        for (let i = 0; i < 6; i++) g.quadraticCurveTo(x + r() * 50, y - 70 + r() * 140, (x += 16 + r() * 34), y - 30 + r() * 60);
        g.stroke();
      }
    },
    // 12 the panels of the bus shelters: their pictures are in ads.js
    () => {},
    // 13 wooden slats
    (g) => {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = `hsl(28,${28 + i * 2}%,${32 + (i % 3) * 4}%)`;
        g.fillRect(0, i * 86 + 4, N, 74);
      }
    },
    // 14 lamp globe
    (g) => {
      g.fillStyle = '#efece2';
      g.fillRect(0, 0, N, N);
    },
    // 15 and on: for the houses, see houses.js
    ...housePictures(mid, !SMALL),
    ...groundPictures(lattice(61)),
    ...quarterPictures(lattice(29)),
  ];
  const S = N * N * 4;
  const data = new Uint8Array(make.length * S);
  for (const [l, f] of make.entries()) {
    await breathe();
    const g = layerCanvas();
    f(g);
    const d = g.getImageData(0, 0, N, N).data;
    for (let y = 0; y < N; y++) data.set(d.subarray(y * N * 4, (y + 1) * N * 4), l * S + (N - 1 - y) * N * 4);
    free(g, d);
  }
  return arrayTex(data, make.length, true, LIGHT);
}

/** Leaf clusters for trees: 0 nerantzia (bitter orange), 1 broadleaf, 2 pine. A corner is kept white for bark-less bits such as fruit. */
export function leafTexture(sort) {
  const g = layerCanvas(1024, 1024);
  const r = lattice(53 + sort * 8);
  g.scale(2, 2);
  const blade = (len, wide, hue) => {
    // pointed leaf with a pale midrib and one side in shade
    const L = 0.6 + 0.4 * r(), c = hue.map((v) => v * L);
    const half = (sgn, k) => {
      g.fillStyle = `rgb(${c.map((v) => Math.round(Math.min(255, v * k))).join()})`;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(len * 0.42, sgn * wide, len, 0);
      g.fill();
    };
    half(1, 1.12);
    half(-1, 0.72);
    g.strokeStyle = `rgba(${c.map((v) => Math.round(Math.min(255, v * 1.6))).join()},.8)`;
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(len * 0.94, 0);
    g.stroke();
  };
  if (sort === 2) {
    for (let i = 0; i < 700; i++) {
      const a = r() * 6.28, d = Math.pow(r(), 0.6) * 190, lit = 0.5 + 0.5 * r();
      g.save();
      g.translate(256 + Math.cos(a) * d, 256 + Math.sin(a) * d);
      g.rotate(r() * 6.28);
      g.strokeStyle = `rgb(${Math.round(86 * lit)},${Math.round(116 * lit)},${Math.round(58 * lit)})`;
      g.lineWidth = 1.7;
      g.beginPath();
      for (let k = -5; k <= 5; k++) g.moveTo(0, 0), g.lineTo(34 - Math.abs(k), k * 4.4);
      g.stroke();
      g.restore();
    }
  } else {
    // sprigs: a twig with leaves on both sides, dark ones first
    const count = sort ? 46 : 40;
    for (let i = 0; i < count; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * 150, depth = i / count;
      g.save();
      g.translate(256 + Math.cos(a) * d, 256 + Math.sin(a) * d);
      g.rotate(a + (r() - 0.5) * 2.2);
      const n = 7 + Math.floor(r() * 4), young = depth > 0.7 && r() < 0.4;
      const hue = sort ? (young ? [132, 160, 70] : [84, 118, 48]) : young ? [112, 146, 44] : [44 + 24 * depth, 82 + 30 * depth, 30 + 8 * depth];
      g.strokeStyle = 'rgb(70,72,40)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-26, 0);
      g.lineTo(34, 0);
      g.stroke();
      for (let k = 0; k < n; k++) {
        g.save();
        g.translate(-24 + (k / n) * 60, 0);
        g.rotate((k % 2 ? 1 : -1) * (0.55 + r() * 0.7));
        blade(sort ? 26 + r() * 14 : 32 + r() * 16, sort ? 13 : 12.5, hue);
        g.restore();
      }
      g.restore();
      if (!sort && r() < 0.16) {
        const x = 256 + Math.cos(a) * d * 0.9, y = 256 + Math.sin(a) * d * 0.9;
        const gr = g.createRadialGradient(x - 5, y - 6, 2, x, y, 17);
        gr.addColorStop(0, 'rgb(255,190,84)');
        gr.addColorStop(0.45, 'rgb(246,136,20)');
        gr.addColorStop(1, 'rgb(170,72,6)');
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, 16, 0, 7);
        g.fill();
      }
    }
  }
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 44, 44);
  const t = spent(new THREE.CanvasTexture(g.canvas));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
