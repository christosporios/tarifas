// Παύλου Μελά and Μητροπόλεως, measured on panoramas of Monday 4 and Tuesday 5 May 2026 (mapillary 2058356525562976, 1518015143276342, 2563322597416116, 958767823716752, 1280709163644407, 985476790672405, 1011580664530185, 2505029879925502).
import { BAKERY, BIG, CLOTHES, DOOR, MARKET, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [623, 427], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---- the old house at the crossing, two houses on the map and one behind its front: 98 Sport Street and Artworks
const ROSE = 0xc7a78d, ROSY = '#c7a78d', SILL = 0xd9c3aa, IRON = 0x24221f, G0 = 5, G1 = 3.8;
const arch = (g, w, h, x, wide, top, col) => { (g.fillStyle = col), g.beginPath(), g.moveTo(x - wide / 2, h), g.lineTo(x - wide / 2, top + wide / 2), g.arc(x, top + wide / 2, wide / 2, Math.PI, 0), g.lineTo(x + wide / 2, h), g.fill(); };
const OLD = {
  arched: [130, 170, (g, w, h) => {
    ground(g, w, h, ROSY), arch(g, w, h, w / 2, 118, 4, '#d8bda3'), arch(g, w, h, w / 2, 98, 14, '#f0eee8'), arch(g, w, h, w / 2, 88, 19, '#5d7688');
    (g.fillStyle = '#f0eee8'), g.fillRect(16, 60, 98, 6), g.fillRect(w / 2 - 5, 60, 10, h), g.fillRect(38, 60, 5, h), g.fillRect(87, 60, 5, h), g.fillRect(w / 2 - 2, 16, 4, 46), g.fillRect(20, 112, 90, 5);
  }],
  tall: [150, 150, (g, w, h) => {
    ground(g, w, h, '#d8bda3'), (g.fillStyle = '#4a3428'), g.fillRect(6, 8, 34, h - 8), g.fillRect(w - 40, 8, 34, h - 8), (g.fillStyle = 'rgba(0,0,0,.35)'); for (let y = 13; y < h; y += 6) g.fillRect(9, y, 28, 2), g.fillRect(w - 37, y, 28, 2);
    (g.fillStyle = '#eceae4'), g.fillRect(42, 8, w - 84, h), (g.fillStyle = '#4c5f6c'); for (const x of [47, 78]) g.fillRect(x, 13, 25, 34), g.fillRect(x, 52, 25, 44), g.fillRect(x, 101, 25, 49);
  }],
  sport: [330, 80, (g, w, h) => { ground(g, w, h, '#17171a'), says(g, '98', w * 0.13, h * 0.5, 46, 'comic', 36, '#e8705c'), says(g, 'sport', w * 0.42, h * 0.48, 130, 'slab', 50, '#f4f2ee'), says(g, '+', w * 0.65, h * 0.32, 30, 'fat', 34, '#e8705c'), g.save(), g.translate(w * 0.81, h * 0.62), g.rotate(-0.06), says(g, 'street', 0, 0, 100, 'comic', 34, '#e8705c'), g.restore(); }],
};
/** Of each bay: the balconies of three storeys, and what their doors are. */
const bays = (f, us) => ({
  boxes: [
    ...us.flatMap((u) => up(3, (k) => [['N', u - (k === 2 ? 0.85 : 1.25), u + (k === 2 ? 0.85 : 1.25), G0 + 0.05 + G1 * k, G0 + 0.25 + G1 * k, 0, 0.85, SILL], ['N', u - 0.75, u - 0.5, G0 - 0.4 + G1 * k, G0 + 0.05 + G1 * k, 0, 0.55, SILL], ['N', u + 0.5, u + 0.75, G0 - 0.4 + G1 * k, G0 + 0.05 + G1 * k, 0, 0.55, SILL]])),
  ].map(([, ...q]) => [f, ...q]),
  rails: us.flatMap((u) => up(3, (k) => { const a = k === 2 ? 0.83 : 1.23; return [[f, u - a, u + a, G0 + 0.25 + G1 * k, 0.9, 0.83, 'ornate', IRON]]; })),
  boards: us.flatMap((u) => [[f, u - 0.95, u + 0.95, G0 + 0.25, G0 + 2.75, 0.05, 'arched'], [f, u - 1.1, u + 1.1, G0 + 0.25 + G1, G0 + 2.55 + G1, 0.05, 'tall'], [f, u - 0.95, u + 0.95, G0 + 0.25 + 2 * G1, G0 + 2.4 + 2 * G1, 0.05, 'tall']]),
});
/** The joints of its plaster as far up as the first storey, the band over it, the red frieze and the cornice. */
const trim = (f, len) => [...up(6, (k) => [[f, 0, len, G0 + 0.55 * k + 0.4, G0 + 0.55 * k + 0.44, 0, 0.03, 0x9c7f69]]), [f, 0, len, G0 + G1 - 0.2, G0 + G1, 0, 0.14, SILL], [f, 0, len, G0 + 3 * G1 - 0.75, G0 + 3 * G1 - 0.3, 0, 0.05, 0x9c4636], [f, 0, len, G0 + 3 * G1 - 0.28, G0 + 3 * G1 + 0.15, -0.3, 0.75, SILL]];
const SHOE = (f, a, z) => ({ panes: [[f, a, z, 0.1, 3.2, 0.05, BIG, CLOTHES, 2]], boxes: [[f, a - 0.1, a, -0.2, 3.3, 0, 0.12, 0x17171a], [f, z, z + 0.1, -0.2, 3.3, 0, 0.12, 0x17171a]], cloths: [[f, a - 0.1, z + 0.1, 4.45, 0.75, 0.5, 0x17171a]], boards: [[f, a - 0.1, z + 0.1, 3.2, 3.98, 0.78, 'sport', 0.5]] });
const bN = bays('N', [2.4, 6.2]), bE = bays('E', [1.7, 4.5, 7.5]), bS = bays('S', [2.1, 6.5, 10.9]), s1 = SHOE('N', 1, 3.9), s2 = SHOE('E', 6.1, 8.9);
const sport = {
  name: 'mela-mitropoleos sport', at: AT, seed: 14836, levels: 4, gf: G0, fh: G1, back: 0, first: 9, paint: ROSE, worn: 0.2,
  ring: [[-25.8, 11.9, 2], [-24.2, 8.2, 0], [-14.7, -3.96, 1], [-8.2, 0.8, 1], [-6.4, 10, 1], [-13.7, 20.7, 0]], frames: { N: { wall: 2 }, E: { wall: 3 }, S: { wall: 4 } }, storeys: { 2: [[8.06, 'blind']], 3: [[9.37, 'blind']], 4: [[12.95, 'blind']] },
  plain: [['N', 0, null, -0.8, G0, 0, ROSE, 0.2], ['E', 0, null, -0.8, G0, 0, ROSE, 0.2], ['S', 0, null, -0.8, G0, 0, ROSE, 0.2]],
  panes: [...s1.panes, ...s2.panes, ['N', 5, 7.4, 0.3, 2.9, 0.05, BIG, SMALL, 1], ['E', 0.5, 2.9, 0.4, 3.3, 0.05, BIG, CLOTHES, 1], ...[2.1, 6.5, 10.9].map((u) => ['S', u - 1.4, u + 1.4, 0.4, 3.3, 0.05, BIG, CLOTHES, 2])],
  boxes: [...bN.boxes, ...bE.boxes, ...bS.boxes, ...s1.boxes, ...s2.boxes, ...trim('N', 8.06), ...trim('E', 9.37), ...trim('S', 12.95), ...up(7, (k) => [[0, 0.85], [4.25, 4.85], [7.55, 8.06]].map(([a, z]) => ['N', a, z, 0.1 + 0.6 * k, 0.14 + 0.6 * k, 0, 0.03, 0x9c7f69])), ...up(7, (k) => [[0, 0.4], [3.1, 3.7], [5.4, 5.9], [9.05, 9.37]].map(([a, z]) => ['E', a, z, 0.1 + 0.6 * k, 0.14 + 0.6 * k, 0, 0.03, 0x9c7f69])),
    ['N', 4.9, 7.5, 2.9, 3.05, 0, 0.12, 0xe0d2bc], ['N', 4.88, 5, 0.1, 3, 0, 0.1, 0xe0d2bc], ['N', 7.4, 7.52, 0.1, 3, 0, 0.1, 0xe0d2bc]],
  cloths: [...s1.cloths, ...s2.cloths], rails: [...bN.rails, ...bE.rails, ...bS.rails],
  boards: [...bN.boards, ...bE.boards, ...bS.boards, ...s1.boards, ...s2.boards, ['N', 5, 7.4, 3.1, 3.6, 0.06, 'artworks', 0.1], ['E', 3.7, 5.3, 0, 4.2, 0.05, 'portal'], ['E', 0.4, 3, 3.2, 4.4, 0.06, 'fan', 0], ...[2.1, 6.5, 10.9].map((u) => ['S', u - 1.5, u + 1.5, 3.2, 4.4, 0.06, 'fan', 0]), ['N', 4.3, 4.8, 1.2, 1.9, 0.04, 'tag', 0]],
  pictures: {
    ...OLD, artworks: plate(250, 52, '#d2b8a0', [['ARTWORKS', 0.52, 'wide', 30, '#2a2523']]),
    // the glass of the shop goes up into an arch
    fan: [220, 88, (g, w, h) => { ground(g, w, h, ROSY), (g.fillStyle = '#4a4038'), g.beginPath(), g.ellipse(w / 2, h, w * 0.49, h * 0.92, 0, Math.PI, 0), g.fill(), (g.fillStyle = '#343a3a'), g.beginPath(), g.ellipse(w / 2, h, w * 0.455, h * 0.82, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#b9b39f'), (g.lineWidth = 2), g.beginPath(), g.arc(w / 2, h * 0.7, 18, 0, 7), g.stroke(); }],
    portal: [130, 340, (g, w, h) => { ground(g, w, h, ROSY), arch(g, w, h, w / 2, 122, 8, '#b3927a'), (g.fillStyle = '#3d332c'); for (let y = 70; y < h; y += 26) g.fillRect(7, y, 9, 11), g.fillRect(w - 16, y, 9, 11); arch(g, w, h, w / 2, 88, 26, '#1d1a18'), (g.strokeStyle = '#6a5b4c'), (g.lineWidth = 3), g.strokeRect(27, 100, 36, h - 108), g.strokeRect(67, 100, 36, h - 108); }],
    tag: [50, 70, (g, w, h) => { ground(g, w, h, ROSY), (g.strokeStyle = '#2b2826'), (g.lineWidth = 3), g.beginPath(), g.moveTo(6, 40), g.quadraticCurveTo(14, 14, 22, 42), g.quadraticCurveTo(30, 60, 34, 26), g.lineTo(46, 44), g.stroke(); }],
  },
  glows: [['N', 2.4, 1.2, 3, 2.3, 2, 1.7], ['N', 6.2, 1.2, 2.8, 2.6, 1.8, 0.9], ['E', 7.4, 1.2, 3, 2.3, 2, 1.7], ['S', 6.5, 1.2, 3, 2.1, 1.8, 1.4]],
};
const b9 = bays('N', [2.4]);
const door = {
  name: 'mela-mitropoleos door', at: AT, seed: 9066, levels: 4, gf: G0, fh: G1, back: 0, first: 9, paint: ROSE, worn: 0.2,
  ring: [[-18.4, -7, 1], [-14.7, -3.96, 0], [-24.2, 8.2, 2], [-28.1, 4.8, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[4.79, 'blind']] },
  plain: [['N', 0, null, -0.8, G0, 0, ROSE, 0.2]],
  boxes: [...b9.boxes, ...trim('N', 4.79), ...up(7, (k) => [[0, 1.2], [3.6, 4.79]].map(([a, z]) => ['N', a, z, 0.1 + 0.6 * k, 0.14 + 0.6 * k, 0, 0.03, 0x9c7f69]))], rails: b9.rails,
  boards: [...b9.boards, ['N', 1.4, 3.4, 0, 4.3, 0.05, 'portal'], ['N', 3.85, 4.4, 1.6, 2.7, 0.06, 'red', 0]],
  pictures: {
    arched: OLD.arched, tall: OLD.tall, portal: [150, 320, (g, w, h) => { ground(g, w, h, ROSY), arch(g, w, h, w / 2, 136, 6, '#a98a72'), arch(g, w, h, w / 2, 112, 18, '#151312'), (g.strokeStyle = '#5a5048'), (g.lineWidth = 2); for (let k = 0; k < 5; k++) g.beginPath(), g.arc(w / 2, 78, 10 + k * 10, Math.PI, 0), g.stroke(); (g.fillStyle = '#6a5a4a'), g.fillRect(19, 86, 112, 8); }],
    red: [56, 110, (g, w, h) => { ground(g, w, h, '#c2382e'), (g.fillStyle = '#f2ddd6'); for (const [y, l] of [[0.14, 0.4], [0.4, 0.7], [0.5, 0.6], [0.6, 0.7], [0.82, 0.5]]) g.fillRect(w * (0.5 - l / 2), h * y, w * l, 5); }],
  },
  glows: [['N', 2.4, 1, 2.6, 1.6, 1.4, 1]],
};

// ---- flats next to it, with a gallery and In House
const inhouse = {
  name: 'mela-mitropoleos inhouse', at: AT, seed: 14837, levels: 10, gf: 4.4, fh: 3.02, back: 1, first: 1, paint: 0xcfccc2, slab: [0.25, 0xbdbab0], flats: { rail: 'wall', iron: 0xbfbcb2, cloth: false },
  ring: [[-32, 9.5, 2], [-41, 2.1, 0], [-27.5, -14.5, 1], [-18.4, -7, 0]], frames: { N: { wall: 2 } }, storeys: { 2: [[0.8, 'blind'], [11, 'flats', { deep: 1.2 }], [11.79, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.4, 0, 0x7d7b75]],
  panes: [['N', 0.6, 4.3, 0.1, 3, 0.05, BIG, SMALL, 1], ['N', 7.9, 9.6, 0.1, 3, 0.05, BIG, SMALL, 1], ['N', 9.8, 11.4, 0.1, 3, 0.05, BIG, SMALL, 1]],
  boxes: [['N', 0.1, 4.8, 3.05, 3.9, 0, 0.35, 0x2c2c2d], ['N', 0.1, 0.55, -0.6, 3.05, 0, 0.3, 0x2c2c2d], ['N', 4.35, 4.8, -0.6, 3.05, 0, 0.3, 0x2c2c2d], ['N', 7.4, 11.79, 3.05, 4, 0, 0.35, 0x77756f], ['N', 7.4, 7.85, -0.6, 3.05, 0, 0.3, 0x77756f], ['N', 11.4, 11.79, -0.6, 3.05, 0, 0.3, 0x77756f]],
  boards: [['N', 5.2, 7, 0, 3.1, 0.06, 'wood', 0], ['N', 8.1, 11.2, 3.2, 3.8, 0.37, 'name', 0.4], ['N', 0.12, 0.53, 1.7, 2.6, 0.32, 'red', 0.1]],
  pictures: {
    wood: [150, 260, (g, w, h) => { ground(g, w, h, '#4b4a46'), (g.fillStyle = '#6d3d22'), g.fillRect(12, 50, w - 24, h - 50), (g.fillStyle = '#2a211c'); for (const x of [22, 80]) for (const y of [62, 128, 194]) g.fillRect(x, y, 48, 54); }],
    name: plate(330, 64, '#77756f', [['IN HOUSE', 0.53, 'thin', 44, '#f0eee8']]), red: [50, 110, (g, w, h) => { ground(g, w, h, '#7e2a28'), (g.strokeStyle = '#ecd9d2'), (g.lineWidth = 4), g.beginPath(), g.arc(w / 2, h * 0.4, 16, 0, 7), g.arc(w / 2, h * 0.4, 8, 0, 7), g.stroke(); }],
  },
  glows: [['N', 2.4, 1.2, 3, 2.4, 1.9, 1.3], ['N', 9.6, 1.2, 3, 2.2, 1.9, 1.5]],
};

// ---- the pointed house between the two streets: Κωνσταντινίδης in dark red, balconies all round
const BLOOD = 0x5c1820, SAND = 0xd9cdb8, K0 = 5.9, K1 = 3;
const pastry = (seed) => (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h), r = dice(seed); f.addColorStop(0, '#3d3222'), f.addColorStop(0.5, '#8f7547'), f.addColorStop(1, '#3f3122'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  (g.fillStyle = '#fff2cf'); for (let k = 0; k < 9; k++) g.beginPath(), g.arc(w * r(), h * (0.06 + 0.3 * r()), 3.4, 0, 7), g.fill();
  for (const y of [0.7, 0.8, 0.9]) { (g.fillStyle = '#3c2a1c'), g.fillRect(0, h * y, w, 3); for (let x = 5; x < w - 8; x += 13) (g.fillStyle = ['#e9d3a4', '#8a4a24', '#f1e6cc', '#b8412e', '#d9a24e'][Math.floor(5 * r())]), g.fillRect(x, h * y - 9, 10, 9); }
  (g.fillStyle = '#6e1d26'), g.fillRect(0, 0, w, 7), g.fillRect(0, h - 7, w, 7), g.fillRect(0, h * 0.42, w, 13), g.fillRect(0, h * 0.2, w, 4); for (let k = 0; k <= 4; k++) g.fillRect((w * k) / 4 - 3, 0, 6, h);
};
const row = (seed) => [420, 42, (g, w, h) => {
  ground(g, w, h, '#b9a88f'); const r = dice(seed); for (let k = 0; k < 13; k++) { const x = k * 32 + 4, q = r(); if (q < 0.16) continue; (g.fillStyle = q < 0.55 ? '#2b3034' : q < 0.8 ? '#7c5b42' : '#d8d2c4'), g.fillRect(x, 5, 24, h - 5), (g.fillStyle = 'rgba(0,0,0,.35)'), g.fillRect(x + 11, 5, 2, h); }
}];
const point = {
  name: 'mela-mitropoleos point', at: AT, seed: 16028, levels: 9, gf: K0, fh: K1, back: 0, first: 9, paint: 0xc4b49a,
  ring: [[-37.7, -42, 0], [-29.7, -53.1, 2], [-26.8, -48.2, 2], [-24.2, -49.8, 2], [-27.1, -54.6, 0], [-19, -55.8, 1], [-15.1, -33.7, 1], [-22.3, -29.3, 1]], frames: { E: { wall: 5 }, N: { wall: 6 }, M: { wall: 7 } }, storeys: { 5: [[22.44, 'blind']], 6: [[8.44, 'blind']], 7: [[19.96, 'blind']] },
  plain: [['N', 0, null, -0.8, K0, 0, BLOOD], ['E', 0, 6.4, -0.8, K0, 0, BLOOD], ['E', 6.4, null, -0.8, K0, 0, 0xa39a8a], ['M', 9.6, null, -0.8, K0, 0, BLOOD], ['M', 5.2, 9.6, -0.8, K0, 0, 0x3a3631], ['M', 0, 5.2, -0.8, K0, 0, 0x1f2b27]],
  panes: [['E', 6.9, 9, 0.1, 2.9, 0.05, BIG, SMALL, 1], ['E', 9.8, 12.6, 0.1, 2.9, 0.05, BIG, SMALL, 1], ['E', 13.4, 16.8, 0.1, 2.9, 0.05, BIG, CLOTHES, 2], ['E', 17.6, 21.6, 0.1, 2.9, 0.05, BIG, SMALL, 2], ['M', 0.5, 2.3, 0.7, 2.7, 0.05, BIG, SMALL, 1], ['M', 2.7, 4.7, 0.7, 2.7, 0.05, BIG, SMALL, 1], ['M', 6, 9, 0, 2.8, 0.05, DOOR]],
  boxes: [
    ['N', 0, 0.9, -0.8, 5.5, 0, 0.12, BLOOD], ['N', 7.3, 8.44, -0.8, 5.5, 0, 0.12, BLOOD], ['E', 0, 0.8, -0.8, 5.5, 0, 0.12, BLOOD], ['E', 5.6, 6.4, -0.8, 5.5, 0, 0.12, BLOOD], ['M', 9.6, 11.6, -0.8, 5.5, 0, 0.12, BLOOD], ['M', 14.2, 14.9, -0.8, 5.5, 0, 0.12, BLOOD], ['M', 18.6, 19.96, -0.8, 5.5, 0, 0.12, BLOOD],
    ['N', 0, 8.44, -0.8, 0.45, 0, 0.16, 0xb8a585], ['M', 9.6, 19.96, -0.8, 0.45, 0, 0.16, 0xb8a585], ['E', 0, 6.4, -0.8, 0.45, 0, 0.16, 0xb8a585], ['N', 3.4, 5.1, 0, 2.7, 0.05, 0.12, 0x5e2a22], ['M', 5.2, 9.6, 3, 3.3, 0, 0.3, 0xa89a82],
    ['E', 9.6, 12.8, 3, 4, 0, 0.25, 0xd4622a], ['E', 6.5, 9.4, 3, 3.9, 0, 0.2, 0xe2dfd6], ['E', 13.1, 22.2, 3, 3.9, 0, 0.2, 0x55524c],
  ],
  sweeps: up(8, (k) => [{ path: [['M', 0], ['M'], ['N'], ['E', 22.4]], col: SAND, profile: [[0, K0 - 0.3 + K1 * k], [1.45, K0 - 0.3 + K1 * k], [1.45, K0 + 0.5 + K1 * k], [1.33, K0 + 0.5 + K1 * k], [1.33, K0 - 0.05 + K1 * k], [0, K0 - 0.06 + K1 * k]] }]).concat([{ path: [['M', 0], ['M'], ['N'], ['E', 22.4]], col: SAND, profile: [[0, 29.6], [1.2, 29.6], [1.2, 30.1], [0, 30.12]] }]),
  rails: up(8, (k) => [['M', 0, 19.96, K0 + 0.5 + K1 * k, 0.45, 1.39, 'bars', 0x9b968a], ['N', 0, 8.44, K0 + 0.5 + K1 * k, 0.45, 1.39, 'bars', 0x9b968a], ['E', 0, 22.4, K0 + 0.5 + K1 * k, 0.45, 1.39, 'bars', 0x9b968a]]),
  cloths: [[1, 'E', 1, 7], [3, 'E', 8, 15], [4, 'N', 1, 7], [5, 'M', 9, 16], [2, 'E', 14, 21], [6, 'M', 3, 8]].map(([k, f, a, z]) => [f, a, z, K0 + K1 * (k + 1) - 0.35, 1.5, 0.7, 0xc9a77c]),
  boards: [
    ...up(8, (k) => [['M', 0.3, 19.6, K0 + 0.05 + K1 * k, K0 + 2.4 + K1 * k, 0.04, k % 2 ? 'rowA' : 'rowB', k % 3 ? 0 : 0.1], ['N', 0.4, 8, K0 + 0.05 + K1 * k, K0 + 2.4 + K1 * k, 0.04, 'nose', k % 3 === 1 ? 0.1 : 0], ['E', 0.3, 22, K0 + 0.05 + K1 * k, K0 + 2.4 + K1 * k, 0.04, k % 2 ? 'rowB' : 'rowA', k % 3 === 2 ? 0.1 : 0]]),
    ['N', 0.9, 3.4, 0.45, 4.3, 0.06, 'cakes', 0.5], ['N', 5.1, 7.3, 0.45, 4.3, 0.06, 'cakes', 0.5], ['N', 3.4, 5.1, 0, 2.7, 0.13, 'way', 0.4], ['E', 0.8, 3.1, 0.45, 5.4, 0.06, 'cakes', 0.5], ['E', 3.3, 5.6, 0.45, 5.4, 0.06, 'cakes', 0.5], ['M', 11.6, 14.2, 0.45, 5.4, 0.06, 'cakes', 0.5], ['M', 14.9, 18.6, 0.45, 5.4, 0.06, 'cakes', 0.5],
    ['N', 0.3, 8.1, 4.55, 5.4, 0.3, 'name', 0.6], ['E', 0.5, 6.2, 4.6, 5.35, 0.35, 'name2', 0.6], ['N', 2.9, 5.7, 3.1, 4.25, 0.2, 'sepia', 0.1], ['M', 0.2, 5, 3.3, 4.6, 0.12, 'gold', 0.3], ['M', 2.6, 4.9, 2.75, 3.3, 0.1, 'white', 0.1],
  ],
  pictures: {
    rowA: row(5), rowB: row(77), nose: [180, 42, (g, w, h) => { ground(g, w, h, '#b9a88f'), (g.fillStyle = '#2b3034'), g.fillRect(16, 5, 52, h), g.fillRect(112, 5, 52, h), (g.fillStyle = '#d8d2c4'), g.fillRect(40, 5, 4, h), g.fillRect(136, 5, 4, h); }], cakes: [160, 230, pastry(17)],
    way: [110, 180, (g, w, h) => { ground(g, w, h, '#6e1d26'); for (const x of [8, 58]) (g.fillStyle = '#c9a869'), g.fillRect(x, 10, 44, h - 40), (g.fillStyle = '#4a3a28'), g.fillRect(x + 6, h * 0.5, 32, 40); }],
    name: [700, 76, (g, w, h) => { ground(g, w, h, '#2a0f13'), (g.fillStyle = '#c9553c'), g.beginPath(), g.arc(42, h / 2, 26, 0, 7), g.fill(), says(g, 'ΚΩΝΣΤΑΝΤΙΝΙΔΗΣ', w * 0.54, h * 0.54, w * 0.82, 'didot', 62, '#dcd9d2'); }],
    name2: [560, 74, (g, w, h) => { ground(g, w, h, '#1b1112'), (g.fillStyle = '#c9553c'), g.beginPath(), g.arc(38, h / 2, 24, 0, 7), g.fill(), says(g, 'ΚΩΝΣΤΑΝΤΙΝΙΔΗΣ', w * 0.55, h * 0.54, w * 0.8, 'didot', 52, '#f0eee8'); }],
    // the shop's own old photograph over the door: a car and the people of the shop
    sepia: [270, 110, (g, w, h) => { ground(g, w, h, '#b9ad97'), (g.fillStyle = '#d9d0bd'), g.fillRect(6, 6, w - 12, h * 0.45), (g.fillStyle = '#4a4238'), g.fillRect(70, 40, 150, 34), g.beginPath(), g.arc(52, 66, 25, 0, 7), g.fill(), (g.fillStyle = '#c9bea8'), g.beginPath(), g.arc(52, 66, 15, 0, 7), g.fill(), (g.fillStyle = '#6b6152'); for (let k = 0; k < 7; k++) g.fillRect(92 + k * 20, 20 + (k % 3) * 4, 12, 30); }],
    gold: [430, 116, (g, w, h) => { ground(g, w, h, '#1f2b27'), (g.strokeStyle = '#c9a552'), (g.lineWidth = 6), g.beginPath(); for (let k = 0; k < 9; k++) g.moveTo(60 + k * 38, 90), g.lineTo(60 + k * 38 + (k % 3) * 7, 62); g.stroke(), g.beginPath(), g.arc(w / 2 - 14, 30, 14, 0, 7), g.arc(w / 2 + 14, 30, 14, 0, 7), g.stroke(); }], white: [210, 50, (g, w, h) => { ground(g, w, h, '#eceae2'), (g.fillStyle = '#b98f3e'), g.fillRect(20, 12, 34, 26), (g.fillStyle = '#4c6b58'), g.fillRect(74, 14, 110, 7), g.fillRect(84, 28, 90, 6); }],
  },
  glows: [['N', 2.4, 1.4, 3.4, 2.6, 1.7, 0.9], ['N', 6, 1.4, 3.4, 2.6, 1.7, 0.9], ['E', 3.2, 1.4, 3.4, 2.6, 1.7, 0.9], ['M', 16, 1.4, 3.4, 2.6, 1.7, 0.9], ['E', 15, 1.2, 3, 2, 1.9, 1.7]],
};

// ---- the white house of ΑΒ, round at both ends of its front
const LIME = 0xeeece5, BAND = 0xf5f3ed, A0 = 5, A1 = 3.1, SHUT = 0x9d9078, R = 3;
const round = (r, y0, y1, col, ...more) => [['S', 0, -R, r, y0, y1, col, -70.4, 0, ...more], ['S', 8.38, -R, r, y0, y1, col, 0, 60.4, ...more]];
const elysia = [70, 560, (g, w, h) => { ground(g, w, h, '#e4e1d8'); [...'ΗΛΥΣΙΑ'].forEach((c, k) => says(g, c, w / 2, h * (0.09 + k * 0.165), 60, 'plain', 78, '#8a3a30')); }];
const market = {
  name: 'mela-mitropoleos market', at: AT, seed: 22117, levels: 8, gf: A0, fh: A1, back: 0, first: 9, paint: LIME,
  ring: [[21.5, -21.7, 2], [23.4, -21.4, 2], [24.8, -23.6, 0], [34.3, -16, 1], [24.59, -3.77, 1], [21.77, -2.67, 1], [13.49, -3.97, 1], [11.01, -6.38, 1], [8.4, -20.2, 0], [21.4, -23.5, 2]],
  frames: { E: { wall: 3 }, S: { wall: 5 }, W: { wall: 7 }, cr: { wall: 4 }, cl: { wall: 6 }, b1: { wall: 5, from: [10.45, -0.85], to: [11.25, -0.05] }, b2: { wall: 5, from: [11.25, -0.05], to: [10.45, -0.85] }, b3: { wall: 5, from: [-2.95, -0.05], to: [-2.15, -0.85] }, b4: { wall: 5, from: [-2.15, -0.85], to: [-2.95, -0.05] } },
  storeys: { 3: [[15.62, 'blind']], 4: [[3.03, 'blind']], 5: [[8.38, 'blind']], 6: [[3.46, 'blind']], 7: [[14.06, 'blind']] },
  plain: [['S', 0, null, -0.8, A0, 0, LIME], ['W', 0, null, -0.8, A0, 0, LIME, 0.2], ['E', 0, null, -0.8, A0, 0, LIME, 0.3], ['cr', 0, null, -0.8, A0, 0, LIME], ['cl', 0, null, -0.8, A0, 0, LIME]],
  panes: [
    ['S', 2.4, 6, 0, 3.4, 0.05, BIG, MARKET, 2], ['E', 2, 5, 0.6, 3, 0.05, BIG, OFFICE, 2], ['E', 7, 9, 0, 2.8, 0.05, DOOR], ['E', 10.5, 14, 0.4, 3, 0.05, BIG, SMALL, 2],
    ...up(4, (k) => [['S', 1, 7.4, A0 + 9.4 + A1 * k, A0 + 11.6 + A1 * k, 0.05, BIG, OFFICE, 4, k + 4], ['W', 1, 8.6, A0 + 9.4 + A1 * k, A0 + 11.6 + A1 * k, 0.05, BIG, OFFICE, 4, k + 4], ['W', 10.6, 12.4, A0 + 9.9 + A1 * k, A0 + 11.4 + A1 * k, 0.05, BIG, OFFICE, 2, k + 4], ['E', 2, 13, A0 + 9.4 + A1 * k, A0 + 11.6 + A1 * k, 0.05, BIG, OFFICE, 5, k + 4]]),
  ],
  rounds: [
    ...round(R, -0.8, A0 + 9.3, LIME), ...round(R - 0.02, A0 + 9.3, 26.6, LIME), ...up(3, (k) => round(R + 0.03, A0 + 1.1 + A1 * k, A0 + 2.5 + A1 * k, 0, BIG, 5, OFFICE, k + 1)),
    ...up(3, (k) => [...round(R + 0.16, A0 + 0.75 + A1 * k, A0 + 1.05 + A1 * k, BAND), ...round(R + 0.16, A0 + 2.55 + A1 * k, A0 + 2.75 + A1 * k, BAND)]), ...round(R + 1.3, A0 - 0.35, A0 - 0.05, BAND), ...up(4, (k) => round(R + 1.2, A0 + 9.1 + A1 * k, A0 + 10.1 + A1 * k, BAND)),
  ],
  boxes: [
    ['S', 0, 8.38, A0 - 0.35, A0 - 0.05, 0, 1.3, BAND], ['W', 0, 14.06, A0 - 0.35, A0 - 0.05, 0, 1.3, BAND], ['E', 0, 15.62, A0 - 0.35, A0 - 0.05, 0, 1.3, BAND],
    ...up(3, (k) => [['W', 0, 14.06, A0 + 0.75 + A1 * k, A0 + 1.05 + A1 * k, 0, 0.16, BAND], ['W', 0, 14.06, A0 + 2.55 + A1 * k, A0 + 2.75 + A1 * k, 0, 0.16, BAND], ['W', 2, 4.8, A0 + 1.15 + A1 * k, A0 + 2.45 + A1 * k, 0, 0.05, SHUT], ['W', 8, 10.8, A0 + 1.15 + A1 * k, A0 + 2.45 + A1 * k, 0, 0.05, SHUT], ['E', 0, 15.62, A0 + 0.75 + A1 * k, A0 + 1.05 + A1 * k, 0, 0.16, BAND], ['E', 3, 6, A0 + 1.15 + A1 * k, A0 + 2.45 + A1 * k, 0, 0.05, SHUT], ['E', 9, 12, A0 + 1.15 + A1 * k, A0 + 2.45 + A1 * k, 0, 0.05, SHUT]]),
    ...up(4, (k) => [['S', 0, 8.38, A0 + 9.1 + A1 * k, A0 + 10.1 + A1 * k, 0, 1.2, BAND], ['W', 0, 9.4, A0 + 9.1 + A1 * k, A0 + 10.1 + A1 * k, 0, 1.2, BAND], ['E', 0, 15.62, A0 + 9.1 + A1 * k, A0 + 10.1 + A1 * k, 0, 1.2, BAND]]), ['S', 0, 8.38, 26.4, 26.9, -0.5, 0.9, BAND], ['W', 0, 14.06, 26.4, 26.9, -0.5, 0.9, BAND],
    // the middle of the front stands forward, and its strips of glass between ribs
    ['S', 1.2, 7.2, A0 + 0.05, A0 + 9.1, 0, 0.5, LIME], ...[2.6, 3.6, 4.6, 5.55].map((u) => ['S', u, u + 0.24, A0 + 3.2, A0 + 8.4, 0.5, 0.62, BAND]), ['S', 0.6, 7.8, A0 - 0.02, A0 + 0.9, 0, 0.75, BAND],
    ['W', 0.2, 5.3, 6.9, 9.6, 0, 0.45, 0xf4f3ef], ['S', 2.1, 2.4, -0.4, 3.5, 0, 0.15, 0x8d9092], ['S', 6, 6.3, -0.4, 3.5, 0, 0.15, 0x8d9092],
    ...[[0.8, 5.2], [6.7, 8.9], [10.7, 12.9]].flatMap(([a, z]) => [['W', a - 0.25, z + 0.25, 3.5, 3.72, 0, 0.16, BAND], ['W', a - 0.25, a, 0.9, 3.5, 0, 0.12, BAND], ['W', z, z + 0.25, 0.9, 3.5, 0, 0.12, BAND]]),
  ],
  cloths: [['W', 0.3, 8.8, A0 + 12.1, 1.5, 0.7, 0x4f6f5c], ['S', 0.6, 7.8, A0 + 12.1, 1.5, 0.7, 0x4f6f5c]],
  boards: [
    ['S', 2.1, 6.3, 3.65, 4.4, 0.18, 'super', 0.6], ['S', 2.7, 6, A0 + 1.3, A0 + 2.2, 0.53, 'ab', 0.5], ['W', 0.6, 4.9, 7.6, 8.9, 0.48, 'ab2', 0.5], ...[2.84, 3.84, 4.84].map((u) => ['S', u, u + 0.73, A0 + 3.3, A0 + 8.3, 0.53, 'strip', 0]),
    ...[[0.8, 5.2], [6.7, 8.9], [10.7, 12.9]].map(([a, z]) => ['W', a, z, 0.95, 3.5, 0.05, z - a > 3 ? 'frost' : 'pane', 0]), ['W', 5.6, 6.6, 0, 1.7, 0.08, 'pink', 0], ['W', 9.3, 10.4, 0.1, 1.3, 0.08, 'scrawl', 0], ['S', 6.7, 8.2, 1.4, 3, 0.05, 'pane', 0], ['S', 0.2, 1.7, 1.4, 3, 0.05, 'pane', 0],
    ...['b1', 'b2', 'b3', 'b4'].map((f) => [f, 0.1, 1, A0 + 2, A0 + 9, 0.01, 'elysia', 0]),
  ],
  pictures: {
    elysia, super: plate(420, 75, '#1f4f9c', [['SUPER MARKET', 0.54, 'plain', 50, '#f4f6fa']]),
    ab: [330, 90, (g, w, h) => { ground(g, w, h, '#efede6'), (g.fillStyle = '#234f96'), g.fillRect(6, 10, 56, 68), says(g, 'A', 24, 32, 30, 'fat', 34, '#ffffff'), says(g, 'B', 44, 56, 30, 'fat', 34, '#ffffff'), says(g, 'Βασιλόπουλος', w * 0.6, h * 0.4, 250, 'fat', 38, '#d2362c'), (g.fillStyle = '#7f93b3'), g.fillRect(78, 62, 210, 7); }],
    ab2: [420, 126, (g, w, h) => { ground(g, w, h, '#f4f3ef'), (g.fillStyle = '#234f96'), g.fillRect(14, 30, 56, 68), says(g, 'A', 32, 52, 30, 'fat', 34, '#ffffff'), says(g, 'B', 52, 76, 30, 'fat', 34, '#ffffff'), says(g, 'Βασιλόπουλος', w * 0.58, h * 0.46, 310, 'fat', 48, '#d2362c'), (g.fillStyle = '#7f93b3'), g.fillRect(96, 86, 280, 8); }],
    strip: [40, 250, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#4f5c66'), f.addColorStop(1, '#2f383f'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#c9c7be'); for (let y = 0; y < h; y += 31) g.fillRect(0, y, w, 2); }],
    frost: [260, 150, (g, w, h) => { ground(g, w, h, '#8f9a94'), (g.fillStyle = '#6a746f'), g.fillRect(0, 0, w, 10), (g.strokeStyle = '#c4574a'), (g.lineWidth = 4); const r = dice(3); for (let k = 0; k < 6; k++) g.beginPath(), g.moveTo(20 + k * 38, 100 + 20 * r()), g.quadraticCurveTo(30 + k * 38, 60 + 20 * r(), 48 + k * 38, 105 + 20 * r()), g.stroke(); }],
    pane: [130, 150, (g, w, h) => { ground(g, w, h, '#39413f'), (g.fillStyle = '#93a39b'), g.fillRect(4, h * 0.45, w - 8, h * 0.52), (g.fillStyle = '#6a7570'), g.fillRect(12, 12, 40, 50); }],
    pink: [90, 150, (g, w, h) => { ground(g, w, h, '#5c2447'); const r = dice(12); (g.strokeStyle = '#c86a9c'), (g.lineWidth = 5); for (let k = 0; k < 9; k++) g.beginPath(), g.moveTo(w * r(), h * r()), g.quadraticCurveTo(w * r(), h * r(), w * r(), h * r()), g.stroke(); }],
    scrawl: [100, 110, (g, w, h) => { ground(g, w, h, '#dedcd4'), (g.strokeStyle = '#4a82b8'), (g.lineWidth = 4), g.beginPath(), g.moveTo(24, 16), g.quadraticCurveTo(50, 36, 22, 54), g.quadraticCurveTo(48, 70, 26, 98), g.stroke(), (g.strokeStyle = '#2f2c2b'), g.beginPath(), g.arc(68, 46, 14, 0, 6), g.moveTo(66, 60), g.quadraticCurveTo(86, 76, 62, 92), g.stroke(); }],
  },
  street: [['kiosk', 'S', 10.6, 5.4, 2.8]],
  glows: [['S', 4.2, 1.4, 3.2, 2.2, 2.1, 1.9], ['E', 12, 1.2, 3, 2, 1.9, 1.6]],
};

// ---- the other side of Παύλου Μελά: Media Strom, and Τερκενλής
const strom = {
  name: 'mela-mitropoleos strom', at: AT, seed: 8219, levels: 8, gf: 5, fh: 3, back: 1, first: 1, paint: 0xe0d6c0, slab: [0.3, 0xe6dfcf], flats: { rail: 'wall', iron: 0xe2d8c2, cloth: 0xc48a4c },
  ring: [[8.4, -20.2, 1], [5.9, -32.9, 0], [19, -35.8, 2], [21.4, -23.5, 0]], frames: { W: { wall: 0 } }, storeys: { 0: [[0.4, 'blind'], [12.5, 'flats', { deep: 1.5 }], [12.94, 'blind']] },
  plain: [['W', 0, null, -0.8, 5, 0, 0x4c5450]],
  panes: [['W', 0.4, 3.6, 0.1, 3.1, 0.05, BIG, SMALL, 1], ['W', 3.8, 6.6, 0.1, 3.1, 0.05, BIG, SMALL, 1], ['W', 9.6, 11, 0.1, 3.1, 0.05, BIG, SMALL, 1], ['W', 0.4, 11, 4.2, 4.85, 0.05, BIG, OFFICE, 4], ['W', 11.5, 12.7, 0, 2.7, 0.05, DOOR]],
  boxes: [['W', 0, 0.35, -0.6, 4.2, 0, 0.2, 0x8fa398], ['W', 11, 11.4, -0.6, 4.2, 0, 0.2, 0x8fa398], ['W', 6.7, 9.5, 2.95, 3.15, 0, 0.2, 0xeceae4], ['W', 6.6, 6.85, -0.4, 3, 0, 0.2, 0xeceae4], ['W', 9.35, 9.6, -0.4, 3, 0, 0.2, 0xeceae4]],
  boards: [['W', 0.2, 6.9, 3.15, 4.2, 0.22, 'red', 0.5], ['W', 9.3, 11.2, 3.15, 4.2, 0.22, 'red', 0.5], ['W', 6.9, 9.3, 3.1, 4.55, 0.24, 'name', 0.6], ['W', 6.85, 9.35, 0, 2.95, 0.08, 'doors', 0.2]],
  pictures: {
    red: [60, 30, (g, w, h) => ground(g, w, h, '#d23a28')], name: [260, 155, (g, w, h) => { ground(g, w, h, '#f1efea'), says(g, 'MEDIA', w * 0.46, h * 0.34, 220, 'wide', 62, '#d23a28'), says(g, 'STROM', w * 0.62, h * 0.72, 170, 'fat', 42, '#d23a28'); }],
    doors: [200, 235, (g, w, h) => { ground(g, w, h, '#c8923c'), (g.fillStyle = '#e0b05a'), g.fillRect(8, 8, 88, h - 8), g.fillRect(104, 8, 88, h - 8), (g.fillStyle = '#241f1b'), g.beginPath(), g.arc(w / 2, h * 0.6, 44, 0, 7), g.fill(), (g.fillStyle = '#d9d6cf'), g.fillRect(w / 2 - 10, h * 0.42, 4, 90), g.fillRect(w / 2 + 6, h * 0.42, 4, 90); }],
  },
  glows: [['W', 2.4, 1.3, 3.2, 2.4, 2, 1.7], ['W', 8.2, 1.3, 3.2, 2.4, 1.8, 1.2]],
};
const MILK = 0xe9e2d2;
const sweet = {
  name: 'mela-mitropoleos sweet', at: AT, seed: 8220, levels: 5, gf: 5, fh: 3.6, back: 0, first: 9, paint: MILK, worn: 0.2,
  ring: [[19, -35.8, 0], [5.9, -32.9, 1], [2.9, -48.3, 0], [19.7, -52.5, 2], [24.2, -36.9, 2], [19.7, -32.4, 0]], frames: { W: { wall: 1 } }, storeys: { 1: [[15.69, 'blind']] },
  plain: [['W', 0, null, -0.8, 5, 0, MILK]],
  panes: [['W', 0.6, 3, 0.1, 3.2, 0.05, BIG, SMALL, 1], ['W', 4, 7.4, 0.1, 3.3, 0.05, BIG, BAKERY, 1], ['W', 8.6, 13.2, 0.1, 3.3, 0.05, BIG, BAKERY, 2], ...up(4, (k) => [1.8, 5.6, 9.9, 13.8].filter((_, n) => (n + k) % 3 === 0).map((u) => ['W', u - 0.6, u + 0.6, 5.35 + 3.6 * k, 7.7 + 3.6 * k, 0.06, BIG, OFFICE, 1, k + 1]))],
  boxes: [
    ...[[0, 0.5], [3.1, 3.9], [7.5, 8.5], [13.3, 15.69]].map(([a, z]) => ['W', a, z, -0.8, 4.7, 0, 0.2, 0xf1ece0]), ['W', 0, 15.69, 4.7, 5, 0, 0.35, 0xf3efe4], ['W', 3.9, 7.5, 3.3, 3.55, 0, 0.14, 0x26241f], ['W', 8.5, 13.3, 3.3, 3.55, 0, 0.14, 0x26241f],
    ...up(4, (k) => [['W', 3.6, 11.9, 4.98 + 3.6 * k, 5.22 + 3.6 * k, 0, 1.15, 0xf1ece0], ['W', 0.8, 2.8, 4.98 + 3.6 * k, 5.22 + 3.6 * k, 0, 0.8, 0xf1ece0], ['W', 12.8, 14.8, 4.98 + 3.6 * k, 5.22 + 3.6 * k, 0, 0.8, 0xf1ece0]]), ['W', 0, 15.69, 19.2, 19.7, -0.3, 0.7, 0xf3efe4],
  ],
  rails: up(4, (k) => [['W', 3.6, 11.9, 5.22 + 3.6 * k, 0.95, 1.12, 'ornate', 0x52695c], ['W', 0.8, 2.8, 5.22 + 3.6 * k, 0.95, 0.77, 'ornate', 0x52695c], ['W', 12.8, 14.8, 5.22 + 3.6 * k, 0.95, 0.77, 'ornate', 0x52695c]]),
  cloths: [['W', 4, 11.5, 8.3, 1.5, 0.7, 0xdcd4c0]],
  boards: [...up(4, (k) => [1.8, 5.6, 9.9, 13.8].map((u) => ['W', u - 0.8, u + 0.8, 5.25 + 3.6 * k, 7.9 + 3.6 * k, 0.04, 'win', 0])), ['W', 9.6, 12.2, 3.65, 4.35, 0.08, 'script', 0.2], ['W', 4.4, 7, 3.65, 4.35, 0.08, 'script', 0.2], ['W', 11.4, 12.6, 1.9, 3.1, 0.14, 'disc', 0.5], ['W', 4.05, 6.4, 0.2, 2.4, 0.07, 'mint', 0.4]],
  pictures: {
    win: [80, 130, (g, w, h) => { ground(g, w, h, '#f4f1e8'), (g.fillStyle = '#7c6a55'), g.fillRect(7, 8, w - 14, h), (g.fillStyle = 'rgba(0,0,0,.3)'); for (let y = 12; y < h; y += 6) g.fillRect(9, y, w - 18, 2); (g.fillStyle = '#f4f1e8'), g.fillRect(w / 2 - 2, 8, 4, h); }],
    script: plate(260, 70, '#e9e2d2', [['Τερκενλής', 0.52, 'brush', 48, '#1f1c1a']]), disc: [120, 120, (g, w, h) => { ground(g, w, h, '#4b443a'), (g.fillStyle = '#e8cfa4'), g.beginPath(), g.arc(w / 2, h / 2, 56, 0, 7), g.fill(), says(g, 'Τερκενλής', w / 2, h * 0.52, 98, 'brush', 27, '#2a211a'); }],
    mint: [220, 200, (g, w, h) => { ground(g, w, h, '#5f9c86'), (g.fillStyle = '#f0c987'), g.fillRect(104, 40, 5, 26), g.beginPath(), g.arc(106, 36, 9, 0, 7), g.fill(), (g.fillStyle = '#c9a26a'), g.fillRect(0, h * 0.78, w, h * 0.22); const r = dice(8); for (let y = 0; y < 2; y++) for (let x = 6; x < w - 14; x += 18) (g.fillStyle = ['#8a4a24', '#e9d3a4', '#b8412e', '#f1e6cc'][Math.floor(4 * r())]), g.fillRect(x, h * (0.72 + y * 0.12), 13, 10); }],
  },
  glows: [['W', 5.7, 1.3, 3.2, 2.5, 1.9, 1.1], ['W', 10.9, 1.3, 3.2, 2.5, 1.9, 1.1]],
};

export const PORTRAITS = { '23_28': { 14836: sport, 9066: door, 14837: inhouse, 16028: point, 22117: market, 8219: strom, 8220: sweet } };
